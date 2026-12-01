import {ipNumber,prefixMask,RoutingTable,routePacket} from './forwarding.mjs';
export const DEFAULT_DISTANCE=Object.freeze({connected:0,static:1,ebgp:20,ospf:110,rip:120,ibgp:200});
export class RouteSelection {
 constructor(){this.sources=new Map();}
 replace(source,routes){
  if(typeof source!=='string'||!source)throw Error('invalid source');
  const validated=routes.map(r=>{
   if(!Object.hasOwn(DEFAULT_DISTANCE,r.protocol))throw Error('unknown protocol');
   const distance=r.distance??DEFAULT_DISTANCE[r.protocol],metric=r.metric??0;
   if(!Number.isInteger(distance)||distance<0||distance>255||!Number.isFinite(metric)||metric<0)throw Error('invalid preference');
   const t=new RoutingTable();t.add({network:r.network,prefix:r.prefix,iface:r.iface,nextHop:r.nextHop??null,metric});
   return {...t.routes[0],protocol:r.protocol,distance,source};
  });
  this.sources.set(source,validated);
 }
 withdraw(source){this.sources.delete(source);}
 candidates(){return [...this.sources.values()].flat().map(r=>({...r}));}
 selected(){
  const groups=new Map();
  for(const r of this.candidates()){
   if(r.distance===255)continue;
   const k=ipNumber(r.network)+'/'+r.prefix;
   if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);
  }
  return [...groups.values()].map(rs=>rs.sort((a,b)=>a.distance-b.distance||a.protocol.localeCompare(b.protocol)||a.metric-b.metric||a.source.localeCompare(b.source)||a.iface.localeCompare(b.iface)||String(a.nextHop).localeCompare(String(b.nextHop)))[0]);
 }
 fib(){const t=new RoutingTable();for(const r of this.selected())t.add(r);return t;}
 forward(args){return routePacket({...args,table:this.fib()});}
}
// Explicit redistribution policy with provenance guard, not a protocol daemon.
export function redistribute(route,target,{metric,router}){
 if(!Object.hasOwn(DEFAULT_DISTANCE,target)||!Number.isFinite(metric)||metric<0||typeof router!=='string'||!router)throw Error('invalid policy');
 const history=route.history??[route.protocol];
 if(history.includes(target)||(route.redistributors??[]).includes(router))return null;
 return {...route,protocol:target,distance:DEFAULT_DISTANCE[target],metric,history:[...history,target],redistributors:[...(route.redistributors??[]),router]};
}
