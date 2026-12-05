import {inspectTCP,flags} from './tcp-learning.mjs';
export function connectionTrace({client=1000,server=5000,request=100,response=200,close='half'}={}){
for(const n of [client,server])if(!Number.isInteger(n)||n<0||n>0xffffffff)throw RangeError('invalid ISN');
for(const n of [request,response])if(!Number.isInteger(n)||n<0||n>4096)throw RangeError('invalid payload size');
if(!['half','combined'].includes(close))throw Error('invalid close mode');
const seq=[client,server],states=['CLOSED','LISTEN'],rows=[];
function send(i,names,size=0,nextStates=states){const j=1-i,mask=names.reduce((n,k)=>n|flags[k],0),x=inspectTCP({source:i?'198.51.100.2':'192.0.2.1',destination:i?'192.0.2.1':'198.51.100.2',sourcePort:i?80:53000,destinationPort:i?53000:80,seq:seq[i],ack:mask&16?seq[j]:0,flags:mask,payload:new Uint8Array(size)});seq[i]=x.next;states.splice(0,2,...nextStates);rows.push({from:i?'Server':'Client',flags:names.join('+'),seq:x.seq,ack:x.ackValid?x.ack:null,size,next:x.next,states:[...states],bytes:x.bytes,valid:x.valid});}
send(0,['SYN'],0,['SYN-SENT','SYN-RECEIVED']);send(1,['SYN','ACK']);send(0,['ACK'],0,['ESTABLISHED','ESTABLISHED']);
if(request){send(0,['ACK','PSH'],request);send(1,['ACK']);}
if(close==='combined'){if(response){send(1,['ACK','PSH'],response);send(0,['ACK']);}send(0,['FIN','ACK'],0,['FIN-WAIT-1','CLOSE-WAIT']);send(1,['FIN','ACK'],0,['TIME-WAIT','LAST-ACK']);send(0,['ACK'],0,['TIME-WAIT','CLOSED']);}
else{send(0,['FIN','ACK'],0,['FIN-WAIT-1','CLOSE-WAIT']);send(1,['ACK'],0,['FIN-WAIT-2','CLOSE-WAIT']);if(response){send(1,['ACK','PSH'],response);send(0,['ACK']);}send(1,['FIN','ACK'],0,['TIME-WAIT','LAST-ACK']);send(0,['ACK'],0,['TIME-WAIT','CLOSED']);}
return rows;}
