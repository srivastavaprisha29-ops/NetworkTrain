// Deterministic discrete-event scheduler and store-and-forward link model.
export class Simulator {
  constructor(seed=1){if(!Number.isInteger(seed))throw new TypeError('integer seed required');this.seed=seed>>>0;this.reset();}
  reset(){this.now=0;this.sequence=0;this.queue=[];this.trace=[];this.state=this.seed;this.links=new Map();}
  random(){this.state=(Math.imul(1664525,this.state)+1013904223)>>>0;return this.state/4294967296;}
  schedule(delay,type,data={},handler=()=>{}){
    if(!Number.isFinite(delay)||delay<0||!Number.isFinite(this.now+delay))throw new RangeError('invalid delay');
    this.queue.push({time:this.now+delay,id:this.sequence++,type,data:structuredClone(data),handler});
    this.queue.sort((a,b)=>a.time-b.time||a.id-b.id);
  }
  step(){const e=this.queue.shift();if(!e)return null;this.now=e.time;const record={time:e.time,type:e.type,...structuredClone(e.data)};this.trace.push(record);e.handler(e.data);return record;}
  run(limit=100000){if(!Number.isSafeInteger(limit)||limit<0)throw new RangeError('invalid limit');let n=0;while(this.queue.length&&n<limit){this.step();n++;}return {processed:n,pending:this.queue.length,time:this.now};}
  addLink(from,to,{bps=1e6,propagation=0,loss=0}={}){
    if(!Number.isFinite(bps)||bps<=0||!Number.isFinite(propagation)||propagation<0||!Number.isFinite(loss)||loss<0||loss>1)throw new RangeError('invalid link');
    this.links.set(JSON.stringify([from,to]),{bps,propagation,loss,available:0});
  }
  send(path,{id,bytes}){
    if(!Array.isArray(path)||path.length<2||!Number.isSafeInteger(bytes)||bytes<=0||typeof id!=='string')throw new TypeError('invalid packet');
    const route=[...path];const packet={packet:id,bytes};
    const hop=i=>{
      if(i===route.length-1){this.schedule(0,'delivered',{...packet,node:route[i]});return;}
      const from=route[i],to=route[i+1],link=this.links.get(JSON.stringify([from,to]));
      if(!link){this.schedule(0,'dropped',{...packet,from,to,reason:'no link'});return;}
      const start=Math.max(this.now,link.available),duration=bytes*8/link.bps;
      link.available=start+duration;
      this.schedule(start-this.now,'transmit',{...packet,from,to},()=>{
        const lost=this.random()<link.loss;
        this.schedule(duration+link.propagation,lost?'dropped':'received',{...packet,from,to,...(lost?{reason:'link loss'}:{})},()=>{if(!lost)hop(i+1);});
      });
    };
    this.schedule(0,'created',{...packet,node:route[0]},()=>hop(0));
  }
}
