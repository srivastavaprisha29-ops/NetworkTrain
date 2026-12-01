// Educational link-state shortest paths; not a full OSPF implementation.
export function shortestPaths(nodes, links, source) {
 const ids=new Set(nodes);
 if(ids.size!==nodes.length||!ids.has(source)) throw Error('invalid nodes/source');
 const adj=new Map(nodes.map(n=>[n,[]]));
 for(const {a,b,cost,up=true} of links){
  if(!ids.has(a)||!ids.has(b)||a===b||!Number.isFinite(cost)||cost<=0) throw Error('invalid link');
  if(up){adj.get(a).push([b,cost]);adj.get(b).push([a,cost]);}
 }
 const dist=new Map(nodes.map(n=>[n,Infinity])), prev=new Map(), pending=new Set(nodes);
 dist.set(source,0);
 while(pending.size){
  const u=[...pending].sort((a,b)=>dist.get(a)-dist.get(b)||String(a).localeCompare(String(b)))[0];
  if(!Number.isFinite(dist.get(u)))break;
  pending.delete(u);
  for(const [v,c] of adj.get(u)){
   const d=dist.get(u)+c;
   if(pending.has(v)&&d<dist.get(v)){dist.set(v,d);prev.set(v,u);}
  }
 }
 return nodes.map(destination=>{
  if(!Number.isFinite(dist.get(destination)))return {destination,cost:null,path:null,nextHop:null};
  const path=[destination];while(path[0]!==source)path.unshift(prev.get(path[0]));
  return {destination,cost:dist.get(destination),path,nextHop:path[1]??null};
 });
}
