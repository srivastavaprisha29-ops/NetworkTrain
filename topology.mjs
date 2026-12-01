import {Simulator} from './simulator.mjs';
import {ipv4,udp,ethernet,ip4,mac} from './packets.mjs';
export class Topology {
 constructor(){this.nodes=new Map();this.links=[];}
 addNode(n){if(typeof n.id!=='string'||!n.id||this.nodes.has(n.id)||!['host','switch','router'].includes(n.type)||!Number.isFinite(n.x)||!Number.isFinite(n.y))throw Error('invalid device');if(n.type==='host'){ip4(n.ip);mac(n.mac);}this.nodes.set(n.id,{...n});}
 connect(a,b,{bps=1e6,propagation=.005,loss=0}={}){if(a===b||!this.nodes.has(a)||!this.nodes.has(b)||this.links.some(l=>l.a===a&&l.b===b||l.a===b&&l.b===a))throw Error('invalid or duplicate link');new Simulator().addLink(a,b,{bps,propagation,loss});this.links.push({a,b,bps,propagation,loss});}
 remove(id){this.nodes.delete(id);this.links=this.links.filter(l=>l.a!==id&&l.b!==id);}
 path(a,b){if(!this.nodes.has(a)||!this.nodes.has(b)||a===b)throw Error('invalid endpoints');const q=[[a]],seen=new Set([a]);while(q.length){const p=q.shift(),last=p.at(-1);if(last===b)return p;if(last!==a&&this.nodes.get(last).type==='host')continue;for(const l of this.links){const n=l.a===last?l.b:l.b===last?l.a:null;if(n!==null&&!seen.has(n)){seen.add(n);q.push([...p,n]);}}}return null;}
 simulate(a,b,payload,seed=42){const s=this.nodes.get(a),d=this.nodes.get(b);if(s?.type!=='host'||d?.type!=='host')throw Error('select two hosts');const route=this.path(a,b);if(!route)throw Error('no connected path');const segment=udp({source:s.ip,destination:d.ip,sourcePort:12345,destinationPort:53,payload});const packet=ipv4({source:s.ip,destination:d.ip,payload:segment});const frame=ethernet({source:s.mac,destination:d.mac,payload:packet});const sim=new Simulator(seed);for(const l of this.links){sim.addLink(l.a,l.b,l);sim.addLink(l.b,l.a,l);}sim.send(route,{id:'P1',bytes:frame.length+4});return {sim,route,frame};}
 export(){return JSON.stringify({version:1,nodes:[...this.nodes.values()],links:this.links},null,2);}
 static import(raw){const d=JSON.parse(raw);if(d.version!==1||!Array.isArray(d.nodes)||!Array.isArray(d.links)||d.nodes.length>100||d.links.length>500)throw Error('invalid topology');const t=new Topology();for(const n of d.nodes)t.addNode(n);for(const l of d.links)t.connect(l.a,l.b,l);return t;}
}
