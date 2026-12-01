import {ip4,mac,decodeIPv4,forwardIPv4,ethernet} from './packets.mjs';
export const ipNumber=s=>[...ip4(s)].reduce((a,b)=>(a*256+b)>>>0,0);
export function prefixMask(p){if(!Number.isInteger(p)||p<0||p>32)throw Error('invalid prefix');return p===0?0:(0xffffffff<<(32-p))>>>0;}
export function matches(ip,network,prefix){const m=prefixMask(prefix);return (ipNumber(ip)&m)===(ipNumber(network)&m);}
export class RoutingTable{
 constructor(){this.routes=[];}
 add({network,prefix,iface,nextHop=null,metric=0}){const m=prefixMask(prefix),n=ipNumber(network);if((n&m)>>>0!==n||typeof iface!=='string'||!iface||!Number.isFinite(metric)||metric<0)throw Error('invalid route');if(nextHop!==null)ip4(nextHop);this.routes.push({network,prefix,iface,nextHop,metric});}
 lookup(ip){ip4(ip);return this.routes.filter(r=>matches(ip,r.network,r.prefix)).sort((a,b)=>b.prefix-a.prefix||a.metric-b.metric)[0]??null;}
}
export class LearningSwitch{
 constructor(ports,age=300){if(!Number.isFinite(age)||age<=0)throw Error('invalid age');this.ports=new Set(ports);this.age=age;this.table=new Map();}
 forward({source,destination,ingress,time}){if(!this.ports.has(ingress)||!Number.isFinite(time)||time<0)throw Error('invalid ingress/time');const s=mac(source),d=mac(destination);source=source.toLowerCase();destination=destination.toLowerCase();for(const [k,v] of this.table)if(time-v.time>=this.age)this.table.delete(k);if(!(s[0]&1))this.table.set(source,{port:ingress,time});const hit=this.table.get(destination);return !(d[0]&1)&&hit?(hit.port===ingress?[]:[hit.port]):[...this.ports].filter(p=>p!==ingress);}
}
export class ArpCache{
 constructor(age=60){if(!Number.isFinite(age)||age<=0)throw Error('invalid age');this.age=age;this.entries=new Map();}
 learn(iface,ip,address,time){ip4(ip);mac(address);if(!Number.isFinite(time)||time<0)throw Error('invalid time');this.entries.set(JSON.stringify([iface,ipNumber(ip)]),{address:address.toLowerCase(),time});}
 lookup(iface,ip,time){if(!Number.isFinite(time)||time<0)throw Error('invalid time');const k=JSON.stringify([iface,ipNumber(ip)]),e=this.entries.get(k);if(!e)return null;if(time-e.time>=this.age){this.entries.delete(k);return null;}return e.address;}
}
export function hostNextHop({ip,prefix,gateway},destination){if(matches(destination,ip,prefix))return destination;if(!gateway||!matches(gateway,ip,prefix))throw Error('no on-link gateway');return gateway;}
export function routePacket({packet,table,interfaces,arp,time}){const p=decodeIPv4(packet);if(p.ttl<=1)return {status:'drop',reason:'TTL expired'};const route=table.lookup(p.destination);if(!route)return {status:'drop',reason:'no route'};const iface=interfaces[route.iface];if(!iface)return {status:'drop',reason:'missing interface'};const nextHop=route.nextHop??p.destination;if(!matches(nextHop,iface.ip,iface.prefix))return {status:'drop',reason:'next hop off link'};const destination=arp.lookup(route.iface,nextHop,time);if(!destination)return {status:'arp-required',iface:route.iface,nextHop};const forwarded=forwardIPv4(packet);return {status:'forwarded',iface:route.iface,nextHop,packet:forwarded,frame:ethernet({source:iface.mac,destination,payload:forwarded})};}
