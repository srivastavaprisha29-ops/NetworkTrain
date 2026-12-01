import {Simulator} from './simulator.mjs';
export const topics=['delay','bdp','stop-wait','window','fragmentation','switching'];
export function question(topic,seed=1,difficulty=1){
 if(!topics.includes(topic)||!Number.isInteger(difficulty)||difficulty<1||difficulty>3)throw Error('invalid question configuration');
 const rng=new Simulator(seed),pick=(a,b)=>a+Math.floor(rng.random()*(b-a+1));
 const bytes=pick(1,10*difficulty)*100,bps=pick(1,5)*1e6,km=pick(1,20*difficulty)*10,v=2e8,tx=bytes*8/bps,prop=km*1000/v;
 let prompt,answer,unit,steps;
 switch(topic){
 case 'delay':prompt='A '+bytes+' byte frame travels '+km+' km at '+bps/1e6+' Mbps with propagation speed 2×10^8 m/s. Find transmission plus propagation delay.';answer=(tx+prop)*1000;unit='ms';steps=['Transmission = '+bytes+' × 8 / '+bps+' s','Propagation = '+km+' × 1000 / '+v+' s','Add both and multiply by 1000.'];break;
 case 'bdp':prompt='Find the one-way bandwidth-delay product for '+bps/1e6+' Mbps and '+km+' km at 2×10^8 m/s.';answer=bps*prop;unit='bits';steps=['Propagation = distance / speed','BDP = bandwidth × propagation delay'];break;
 case 'stop-wait':case 'window':{const w=topic==='stop-wait'?1:pick(2,8*difficulty);prompt='Frame '+bytes+' bytes, rate '+bps/1e6+' Mbps, distance '+km+' km, speed 2×10^8 m/s, sender window '+w+'. Find utilization percentage assuming negligible ACK transmission and no errors.';answer=100*Math.min(1,w*tx/(tx+2*prop));unit='%';steps=['Ttx = '+tx+' s','Tprop = '+prop+' s','Utilization = min(1, W × Ttx / (Ttx + 2Tprop)) × 100'];break;}
 case 'fragmentation':{const mtu=[576,1000,1500][pick(0,2)],data=pick(2,8*difficulty)*1000,chunk=Math.floor((mtu-20)/8)*8;const fragments=Math.max(1,Math.ceil((data-(mtu-20))/chunk)+1);prompt='An IPv4 datagram carries '+data+' payload bytes, with a 20-byte header and MTU '+mtu+'. DF is clear. How many fragments are required?';answer=fragments;unit='fragments';steps=['Maximum non-final payload = floor(('+mtu+' − 20)/8) × 8 = '+chunk,'Final payload may be up to '+(mtu-20)+' bytes','Use the smallest fragment count that fits all '+data+' bytes.'];break;}
 case 'switching':{const hops=pick(2,4+difficulty),packets=pick(2,8*difficulty);prompt=packets+' equal packets of '+bytes+' bytes cross '+hops+' identical store-and-forward links at '+bps/1e6+' Mbps, each '+km+' km long, speed 2×10^8 m/s. Find time until last packet arrives, with pipelining and no other traffic.';answer=((hops+packets-1)*tx+hops*prop)*1000;unit='ms';steps=['Transmission slots = hops + packets − 1','Total propagation = hops × one-link propagation','Total = transmission slots × Ttx + total propagation'];break;}
 }
 return {topic,seed,difficulty,prompt,answer,unit,steps};
}
export function grade(q,value){return typeof value==='number'&&Number.isFinite(value)&&Math.abs(value-q.answer)<=Math.max(1e-8,Math.abs(q.answer)*.001);}
