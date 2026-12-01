import {RoutingGraph} from './dynamic-routing.mjs';
// Single-area point-to-point abstraction; rounds are not real OSPF timers.
export class OspfControl {
 constructor(graph){this.graph=graph;this.db=new Map([...graph.nodes].map(n=>[n,new Map()]));this.seq=new Map();this.adjacencies=new Set();}
 synchronize(){
  const events=[],g=this.graph,active=new Set();
  for(const l of g.links.values())if(l.up){
   const key=g.key(l.a,l.b);active.add(key);
   if(!this.adjacencies.has(key))for(const state of ['Init','2-Way','ExStart','Exchange','Loading','Full'])events.push({type:'adjacency',link:key,state});
  }
  for(const key of this.adjacencies)if(!active.has(key))events.push({type:'adjacency',link:key,state:'Down'});
  this.adjacencies=active;
  for(const n of g.nodes){
   const links=g.neighbors(n),row=this.db.get(n),old=row.get(n);
   if(!old||JSON.stringify(old.links)!==JSON.stringify(links)){
    const seq=(this.seq.get(n)??0)+1;this.seq.set(n,seq);row.set(n,{origin:n,seq,links});events.push({type:'originate',router:n,seq});
   }
  }
  for(let round=1;round<=g.nodes.size;round++){
   const updates=[];
   for(const n of g.nodes)for(const {id} of g.neighbors(n))for(const lsa of this.db.get(n).values())
    if((this.db.get(id).get(lsa.origin)?.seq??0)<lsa.seq)updates.push({from:n,to:id,lsa});
   if(!updates.length)break;
   for(const {from,to,lsa} of updates){const row=this.db.get(to);if((row.get(lsa.origin)?.seq??0)>=lsa.seq)continue;row.set(lsa.origin,structuredClone(lsa));events.push({type:'LSU',from,to,origin:lsa.origin,round},{type:'LSAck',from:to,to:from,origin:lsa.origin,round});}
  }
  return events;
 }
 routes(source){
  const row=this.db.get(source);if(!row)throw Error('unknown router');
  const g=new RoutingGraph();for(const n of this.graph.nodes)g.addRouter(n);
  for(const [n,lsa] of row)for(const {id,cost} of lsa.links){
   const reverse=row.get(id)?.links.find(l=>l.id===n);
   if(reverse&&reverse.cost===cost)g.connect(n,id,cost);
  }
  return g.shortest(source);
 }
}
