import {Reno} from './tcp-congestion.mjs';
// Slotted RTT model: arrivals interleaved, FIFO tail drop, service budget per round.
// Outstanding TCP losses are retried in later rounds; feedback is aggregated per RTT.
export function compareTransport({rounds=30,capacity=20,service=10,udpRate=6,ssthresh=16,packetBytes=1000,payloadBytes=960}={}){
 for(const [v,min,max] of [[rounds,1,1000],[capacity,1,10000],[service,1,10000],[udpRate,0,10000],[packetBytes,1,65535],[payloadBytes,0,packetBytes]])if(!Number.isSafeInteger(v)||v<min||v>max)throw Error('invalid configuration');
 const tcp=new Reno({ssthresh}),history=[],queue=[];let retry=0,nextId=0,outstanding=0;const totals={tcp:{sent:0,delivered:0,dropped:0,retransmitted:0},udp:{sent:0,delivered:0,dropped:0}};
 for(let round=1;round<=rounds;round++){
 const row={round,cwndBefore:tcp.cwnd,tcpSent:0,udpSent:udpRate,tcpDropped:0,udpDropped:0,tcpDelivered:0,udpDelivered:0,retransmitted:0};
 const budget=Math.max(0,Math.floor(tcp.cwnd)-outstanding),count=Math.min(budget,10000);row.tcpSent=count;
 function arrive(kind){const s=totals[kind];s.sent++;let id;if(kind==='tcp'){if(retry){retry--;s.retransmitted++;row.retransmitted++;}id=nextId++;}if(queue.length>=capacity){s.dropped++;row[kind+'Dropped']++;if(kind==='tcp')retry++;}else{queue.push({kind,id});if(kind==='tcp')outstanding++;}}
 for(let i=0;i<Math.max(count,udpRate);i++){if(round%2===0){if(i<udpRate)arrive('udp');if(i<count)arrive('tcp');}else{if(i<count)arrive('tcp');if(i<udpRate)arrive('udp');}}
 row.peakOccupancy=queue.length;
 for(let i=0;i<service&&queue.length;i++){const p=queue.shift();totals[p.kind].delivered++;row[p.kind+'Delivered']++;if(p.kind==='tcp')outstanding--;}
 if(row.tcpDropped){tcp.timeout();row.feedback='loss: timeout approximation';}else{for(let i=0;i<row.tcpDelivered;i++)tcp.ack();row.feedback=row.tcpDelivered?'ACKs':'no ACK';}
 history.push({...row,cwnd:tcp.cwnd,ssthresh:tcp.ssthresh,queue:queue.length,retryPending:retry});
 }
 const rates=Object.fromEntries(Object.entries(totals).map(([k,s])=>[k,{...s,lossRate:s.sent?s.dropped/s.sent:0,goodputBitsPerRound:s.delivered*payloadBytes*8/rounds,throughputBitsPerRound:s.delivered*packetBytes*8/rounds}]));
 const a=rates.tcp.delivered,b=rates.udp.delivered;return {history,flows:rates,fairness:a+b?(a+b)**2/(2*(a*a+b*b)):null,pending:queue.length,retryPending:retry};
}
