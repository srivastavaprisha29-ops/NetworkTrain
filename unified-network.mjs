import {Simulator} from './simulator.mjs';
import {RoutedNetwork} from './routed-network.mjs';
// Replay protocol-generated frames on shared, timed Ethernet segments.
// Each run uses a fresh network so failed replay cannot contaminate later ARP state.
export function simulateRouted({configure,source,destination,payload=new Uint8Array(),ttl=64,segments={},seed=1}){
 const network=new RoutedNetwork();configure(network);const result=network.send(source,destination,payload,ttl),sim=new Simulator(seed),available=new Map();
 for(const [name,c] of Object.entries(segments)){if(!Number.isFinite(c.bps)||c.bps<=0||!Number.isFinite(c.propagation??0)||(c.propagation??0)<0||!Number.isFinite(c.loss??0)||(c.loss??0)<0||(c.loss??0)>1)throw Error('invalid segment '+name);}
 let status='pending',reason=null,bytes=0,frames=0;
 function next(i){if(i===result.trace.length){status=result.status;reason=result.reason??null;sim.schedule(0,status==='delivered'?'delivered':'dropped',{reason});return;}
 const event=result.trace[i],segment=network.interfaces.get(event.from).segment,c=segments[segment]??{bps:1e6,propagation:0,loss:0},length=event.frame.length+4,start=Math.max(sim.now,available.get(segment)??0),duration=length*8/c.bps;available.set(segment,start+duration);
 sim.schedule(start-sim.now,'transmit',{kind:event.type,segment,from:event.from,to:event.to??event.target??null,bytes:length,ttl:event.ttl??null},()=>{bytes+=length;frames++;const lost=sim.random()<(c.loss??0);sim.schedule(duration+(c.propagation??0),lost?'dropped':'received',{kind:event.type,segment,bytes:length,...(lost?{reason:'link loss'}:{})},()=>{if(lost){status='drop';reason='link loss';}else next(i+1);});});}
 sim.schedule(0,'created',{source,destination},()=>next(0));
 return {sim,summary:()=>({status,reason,frames,wireBytes:bytes,elapsed:sim.now,goodputBps:status==='delivered'&&sim.now>0?payload.length*8/sim.now:0})};
}
export function demoNetwork(n){for(const [id,type] of [['a','host'],['r','router'],['b','host']])n.addDevice(id,type);for(const [d,name,ip,segment,i,gateway] of [['a','a0','10.0.0.2','left',1,'10.0.0.1'],['r','r0','10.0.0.1','left',2],['r','r1','192.0.2.1','right',3],['b','b0','192.0.2.2','right',4,'192.0.2.1']])n.addInterface(d,name,{ip,prefix:24,segment,mac:'02:00:00:00:00:0'+i,gateway});}
