import {simulateReno} from './tcp-congestion.mjs';
export class RtoEstimator{
 constructor({granularity=.001}={}){if(!Number.isFinite(granularity)||granularity<=0)throw Error('invalid granularity');this.g=granularity;this.srtt=null;this.variation=null;this.rto=1;}
 sample(seconds,{retransmitted=false}={}){if(!Number.isFinite(seconds)||seconds<=0)throw Error('invalid RTT');if(retransmitted)return this.snapshot();if(this.srtt===null){this.srtt=seconds;this.variation=seconds/2;}else{this.variation=.75*this.variation+.25*Math.abs(this.srtt-seconds);this.srtt=.875*this.srtt+.125*seconds;}this.rto=Math.max(1,this.srtt+Math.max(this.g,4*this.variation));return this.snapshot();}
 timeout(){this.rto*=2;return this.snapshot();}
 snapshot(){return {srtt:this.srtt,rttvar:this.variation,rto:this.rto};}
}
export function compareCongestion({rounds=20,lossRounds=[8],timeoutRounds=[15],ssthresh=16}={}){const reno=simulateReno({rounds,lossRounds,timeoutRounds,ssthresh});let cwnd=1,threshold=ssthresh;const tahoe=[];for(let round=1;round<=rounds;round++){const sent=Math.min(65535,Math.floor(cwnd));let event='ACKs';if(timeoutRounds.includes(round)||lossRounds.includes(round)){threshold=Math.max(2,Math.floor(cwnd/2));cwnd=1;event=timeoutRounds.includes(round)||sent<4?'timeout':'fast retransmit';}else for(let i=0;i<sent;i++)cwnd+=cwnd<threshold?1:1/cwnd;tahoe.push({round,cwnd,ssthresh:threshold,event});}return {reno,tahoe};}
