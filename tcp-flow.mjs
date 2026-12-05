export class FlowWindow{
constructor({capacity=12,start=206,cwnd=12}={}){for(const [n,min,max] of [[capacity,1,65535],[start,0,0xffffffff],[cwnd,1,65535]])if(!Number.isInteger(n)||n<min||n>max)throw RangeError('invalid configuration');Object.assign(this,{capacity,start,cwnd,sent:0,received:0,acked:0,read:0,advertised:capacity});}
snapshot(){const seq=n=>(this.start+n)>>>0;return {next:seq(this.sent),ack:seq(this.acked),receiverNext:seq(this.received),rwnd:this.advertised,free:this.capacity-(this.received-this.read),buffered:this.received-this.read,inFlight:this.sent-this.acked,available:Math.max(0,Math.min(this.cwnd,this.advertised)-(this.sent-this.acked)),sent:this.sent,received:this.received,acked:this.acked,read:this.read};}
amount(n){if(!Number.isInteger(n)||n<1||n>65535)throw RangeError('invalid byte count');}
send(n){this.amount(n);if(n>this.snapshot().available)throw Error('send window exhausted');this.sent+=n;return this.snapshot();}
receive(n){this.amount(n);if(n>this.sent-this.received||n>this.snapshot().free)throw Error('not enough in-flight bytes or receiver space');this.received+=n;return this.snapshot();}
consume(n){this.amount(n);if(n>this.received-this.read)throw Error('not enough buffered bytes');this.read+=n;return this.snapshot();}
acknowledge(){this.acked=this.received;this.advertised=this.snapshot().free;return this.snapshot();}
}
export function windowShrinks(oldAck,oldWindow,newAck,newWindow){for(const n of [oldAck,newAck])if(!Number.isInteger(n)||n<0||n>0xffffffff)throw RangeError('invalid ACK');for(const n of [oldWindow,newWindow])if(!Number.isInteger(n)||n<0||n>65535)throw RangeError('invalid window');const advance=(newAck-oldAck)>>>0;if(advance>=0x80000000)throw Error('stale or ambiguous ACK');return advance+newWindow<oldWindow;}
export function sequenceExercise(start,bytes,mss){if(!Number.isInteger(start)||start<0||start>0xffffffff||!Number.isInteger(bytes)||bytes<1||bytes>65535||!Number.isInteger(mss)||mss<1||mss>65535)throw RangeError('invalid exercise');const rows=[];for(let i=0;i<bytes;i+=mss){const size=Math.min(mss,bytes-i);rows.push({seq:(start+i)>>>0,size,ack:(start+i+size)>>>0});}return rows;}
