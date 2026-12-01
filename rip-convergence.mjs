// Synchronous educational RIP hop-count model; no wire packets or timers.
export class RipConvergence {
 constructor(graph,mode='poison-reverse'){
  if(!['none','split-horizon','poison-reverse'].includes(mode))throw Error('invalid mode');
  this.graph=graph;this.mode=mode;this.round=0;
  this.tables=new Map([...graph.nodes].map(n=>[n,new Map([...graph.nodes].map(d=>[d,{metric:n===d?0:16,nextHop:null}]))]));
 }
 step(){
  const next=new Map();let changes=0;
  for(const [n,row] of this.tables){
   const out=new Map();
   for(const [d,old] of row){
    let best={metric:n===d?0:16,nextHop:null};
    if(n!==d)for(const {id} of this.graph.neighbors(n)){
     const advertised=this.tables.get(id).get(d);
     if(this.mode!=='none'&&advertised.nextHop===n)continue;
     const metric=Math.min(16,advertised.metric+1);
     if(metric<best.metric)best={metric,nextHop:id};
    }
    if(old.metric!==best.metric||old.nextHop!==best.nextHop)changes++;
    out.set(d,best);
   }
   next.set(n,out);
  }
  this.tables=next;return {round:++this.round,changes,tables:structuredClone(next)};
 }
 run(limit=100){
  if(!Number.isSafeInteger(limit)||limit<1)throw Error('invalid limit');
  const history=[];for(let i=0;i<limit;i++){const s=this.step();history.push(s);if(!s.changes)return {converged:true,history};}
  return {converged:false,history};
 }
}
