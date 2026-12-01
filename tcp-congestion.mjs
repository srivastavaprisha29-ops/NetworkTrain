// Educational TCP Reno sender model; window measured in MSS units.
export class Reno {
 constructor({cwnd=1,ssthresh=16}={}){if(!Number.isFinite(cwnd)||cwnd<1||!Number.isFinite(ssthresh)||ssthresh<2)throw Error('invalid window');Object.assign(this,{cwnd,ssthresh,duplicates:0,recovery:false});}
 get phase(){return this.recovery?'fast recovery':this.cwnd<this.ssthresh?'slow start':'congestion avoidance';}
 ack(){this.duplicates=0;if(this.recovery){this.cwnd=this.ssthresh;this.recovery=false;}else this.cwnd+=this.cwnd<this.ssthresh?1:1/this.cwnd;return this.snapshot();}
 duplicateAck(){this.duplicates++;if(this.recovery)this.cwnd++;else if(this.duplicates===3){this.ssthresh=Math.max(2,Math.floor(this.cwnd/2));this.cwnd=this.ssthresh+3;this.recovery=true;return {...this.snapshot(),retransmit:true};}return this.snapshot();}
 timeout(){this.ssthresh=Math.max(2,Math.floor(this.cwnd/2));this.cwnd=1;this.duplicates=0;this.recovery=false;return {...this.snapshot(),retransmit:true};}
 snapshot(){return {cwnd:this.cwnd,ssthresh:this.ssthresh,phase:this.phase,duplicates:this.duplicates};}
}
export function simulateReno({rounds=20,lossRounds=[],timeoutRounds=[],cwnd=1,ssthresh=16}={}){if(!Number.isInteger(rounds)||rounds<1||rounds>1000||!Array.isArray(lossRounds)||!Array.isArray(timeoutRounds)||[...lossRounds,...timeoutRounds].some(n=>!Number.isInteger(n)||n<1||n>rounds))throw Error('invalid rounds');const r=new Reno({cwnd,ssthresh}),history=[];for(let round=1;round<=rounds;round++){const before=r.snapshot(),sent=Math.min(65535,Math.floor(r.cwnd));let event='ACKs',delivered=sent;if(timeoutRounds.includes(round)||lossRounds.includes(round)&&sent<4){r.timeout();event='timeout';delivered=0;}else if(lossRounds.includes(round)){for(let i=0;i<3;i++)r.duplicateAck();event='fast retransmit';delivered=sent-1;r.ack();}else for(let i=0;i<sent;i++)r.ack();history.push({round,sent,delivered,event,before:before.cwnd,...r.snapshot()});}return history;}
