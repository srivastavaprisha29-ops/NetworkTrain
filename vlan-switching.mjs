import {concat,mac} from './packets.mjs';
const vlan=v=>{if(!Number.isInteger(v)||v<1||v>4094)throw Error('invalid VLAN');return v;};
export function tagFrame(frame,id,pcp=0){vlan(id);if(frame.length<14||!Number.isInteger(pcp)||pcp<0||pcp>7||frame[12]===0x81&&frame[13]===0)throw Error('invalid frame');const t=(pcp<<13)|id;return concat(frame.slice(0,12),Uint8Array.of(0x81,0,t>>>8,t&255),frame.slice(12));}
export function untagFrame(frame){if(frame.length<18||frame[12]!==0x81||frame[13]!==0)throw Error('not tagged');const t=frame[14]*256+frame[15];return {vlan:vlan(t&4095),pcp:t>>>13,frame:concat(frame.slice(0,12),frame.slice(16))};}
export class VlanSwitch{
 constructor(){this.ports=new Map();this.table=new Map();}
 access(port,id){this.ports.set(port,{mode:'access',vlans:new Set([vlan(id)])});this.table.clear();}
 trunk(port,ids){this.ports.set(port,{mode:'trunk',vlans:new Set(ids.map(vlan))});this.table.clear();}
 forward(port,frame){const p=this.ports.get(port);if(!p||frame.length<14)throw Error('invalid ingress');const tagged=frame[12]===0x81&&frame[13]===0;let id,raw;if(p.mode==='access'){if(tagged)return [];id=[...p.vlans][0];raw=frame;}else{if(!tagged)return [];const t=untagFrame(frame);id=t.vlan;raw=t.frame;}if(!p.vlans.has(id))return [];const key=a=>id+':'+Array.from(a).join(':');if(!(raw[6]&1))this.table.set(key(raw.slice(6,12)),port);const hit=raw[0]&1?null:this.table.get(key(raw.slice(0,6)));return [...this.ports].filter(([n,q])=>n!==port&&q.vlans.has(id)&&(!hit||hit===n)).map(([n,q])=>({port:n,vlan:id,frame:q.mode==='trunk'?tagFrame(raw,id):raw.slice()}));}
}
// Centralized spanning-tree model, not an IEEE BPDU state machine.
export function spanningForest(bridges,links){const ids=new Set(bridges);if(ids.size!==bridges.length)throw Error('duplicate bridge');const parent=new Map(bridges.map(x=>[x,x]));const root=x=>{while(parent.get(x)!==x)x=parent.get(x);return x;};const seen=new Set();for(const l of links){if(!ids.has(l.a)||!ids.has(l.b)||l.a===l.b||!Number.isFinite(l.cost)||l.cost<=0||seen.has(l.id))throw Error('invalid link');seen.add(l.id);}const forwarding=[],blocked=[];for(const l of [...links].sort((a,b)=>a.cost-b.cost||String(a.id).localeCompare(String(b.id)))){const a=root(l.a),b=root(l.b);if(a===b)blocked.push(l.id);else{parent.set(a,b);forwarding.push(l.id);}}return {forwarding,blocked};}
