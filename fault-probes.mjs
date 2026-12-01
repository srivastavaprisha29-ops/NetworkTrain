// Educational IPv4 probe model, not actual ICMP traffic.
export function probe({source,destination,routes,links,ttl=64,bytes=84,df=true}){
 if(!Number.isInteger(ttl)||ttl<1||ttl>255||!Number.isInteger(bytes)||bytes<20||bytes>65535)throw Error('invalid probe');
 const trace=[];let node=source,remaining=ttl;
 const finish=(status,reason)=>({status,reason,trace});
 while(node!==destination){
 const next=Object.hasOwn(routes,node)?routes[node]:null;
 if(!next)return finish('failed','missing-route');
 const link=links.find(l=>l.a===node&&l.b===next||l.b===node&&l.a===next);
 if(!link||link.up===false)return finish('failed','link-down');
 if(link.arp===false)return finish('failed','arp-unresolved');
 if(bytes>(link.mtu??1500)&&df)return finish('failed','fragmentation-needed');
 if(bytes>(link.mtu??1500))return finish('failed','fragmentation-not-modeled');
 trace.push({from:node,to:next,ttl:remaining});
 node=next;if(node!==destination&&--remaining===0)return finish('failed','ttl-expired');
 }
 return finish('delivered',null);
}
export function traceroute(config,max=30){if(!Number.isInteger(max)||max<1||max>255)throw Error('invalid limit');const rows=[];for(let ttl=1;ttl<=max;ttl++){const p=probe({...config,ttl});rows.push({ttl,hop:p.trace.at(-1)?.to??config.source,status:p.status,reason:p.reason});if(p.reason!=='ttl-expired')break;}return rows;}
export const faults=['none','link-down','arp-unresolved','missing-route','loop','mtu'];
export function scenario(fault='none'){if(!faults.includes(fault))throw Error('unknown fault');const routes={A:'R1',R1:'R2',R2:'B'},links=[{a:'A',b:'R1'},{a:'R1',b:'R2'},{a:'R2',b:'B'}];if(fault==='link-down')links[1].up=false;if(fault==='arp-unresolved')links[1].arp=false;if(fault==='missing-route')delete routes.R1;if(fault==='loop')routes.R2='R1';if(fault==='mtu')links[1].mtu=68;return {source:'A',destination:'B',routes,links};}
