import {DhcpPool} from './dhcp-learning.mjs';
import {Resolver,dnsMessage} from './dns-learning.mjs';
import {DemoHttp,request} from './http-learning.mjs';
import {RoutedNetwork} from './routed-network.mjs';
import {tcp,writePcap} from './advanced-packets.mjs';
import {udp} from './packets.mjs';
const enc=new TextEncoder();
export function journey({name='www.example.test',path='/lesson',mss=64,ttl=64}={}){
if(!Number.isInteger(mss)||mss<16||mss>1460)throw Error('invalid MSS');
const stages=[],frames=[],clientMac='02:00:00:00:00:01',pool=new DhcpPool({addresses:['198.51.100.100'],server:'198.51.100.1'}),lease=pool.exchange(clientMac),client=lease.result.ip;
for(const x of lease.trace)stages.push({label:'DHCP '+x.type,bytes:x.bytes});
const resolver=new Resolver(),answer=resolver.resolve(name),server=answer.answers.find(x=>x.type==='A')?.value;
const net=new RoutedNetwork();for(const [id,type] of [['client','host'],['router','router'],['server','host']])net.addDevice(id,type);
net.addInterface('client','c',{ip:client,prefix:24,mac:clientMac,segment:'left',gateway:'198.51.100.1'});
net.addInterface('router','l',{ip:'198.51.100.1',prefix:24,mac:'02:00:00:00:00:02',segment:'left'});
net.addInterface('router','r',{ip:'192.0.2.1',prefix:24,mac:'02:00:00:00:00:03',segment:'right'});
net.addInterface('server','s',{ip:'192.0.2.20',prefix:24,mac:'02:00:00:00:00:04',segment:'right',gateway:'192.0.2.1'});
function route(label,from,dest,protocol,bytes){const x=net.send(from,dest,new Uint8Array(),ttl,{protocol,bytes});for(const t of x.trace){frames.push({time:frames.length/1000,bytes:t.frame});stages.push({label:label+' / '+t.type,from:t.from,to:t.to,ttl:t.ttl,bytes:t.frame});}if(x.status!=='delivered'){stages.push({label:'Dropped: '+x.reason});return false;}return true;}
const dnsIP='192.0.2.20',q=dnsMessage({name}),a=dnsMessage({name,answers:answer.answers,rcode:answer.status==='NXDOMAIN'?3:answer.status==='SERVFAIL'?2:0});
const finish=(status,httpStatus=null)=>({status,httpStatus,client,server,stages,frames,pcap:writePcap(frames)});
if(!route('DNS query','c',dnsIP,17,udp({source:client,destination:dnsIP,sourcePort:53001,destinationPort:53,payload:q}))||!route('DNS response','s',client,17,udp({source:dnsIP,destination:client,sourcePort:53,destinationPort:53001,payload:a})))return finish('network failure');
if(!server)return finish('DNS failure');
let seq=[1000,5000];function segment(i,flags,payload=new Uint8Array(),label='TCP'){const source=i?server:client,destination=i?client:server;const bytes=tcp({source,destination,sourcePort:i?80:53000,destinationPort:i?53000:80,seq:seq[i],ack:flags&16?seq[1-i]:0,flags,payload});if(!route(label,i?'s':'c',destination,6,bytes))return false;seq[i]=(seq[i]+payload.length+Number(!!(flags&2))+Number(!!(flags&1)))>>>0;return true;}
if(!segment(0,2,undefined,'TCP SYN')||!segment(1,18,undefined,'TCP SYN-ACK')||!segment(0,16,undefined,'TCP ACK'))return finish('network failure');
function transfer(i,data,label){for(let n=0;n<data.length;n+=mss)if(!segment(i,24,data.slice(n,n+mss),label)||!segment(1-i,16,undefined,'TCP data ACK'))return false;return true;}
const wire=request({host:name,path});if(!transfer(0,enc.encode(wire),'HTTP request'))return finish('network failure');
const response=new DemoHttp().handle({path});if(!transfer(1,enc.encode(response.wire),'HTTP response'))return finish('network failure');
if(!segment(0,17,undefined,'TCP FIN')||!segment(1,16,undefined,'TCP ACK')||!segment(1,17,undefined,'TCP FIN')||!segment(0,16,undefined,'TCP ACK'))return finish('network failure');
return finish('complete',response.status);}
