// Simplified synchronous eBGP model: exact prefixes, no iBGP or wire sessions.
import {ipNumber,prefixMask} from './forwarding.mjs';
function prefixKey(s){const [ip,p,...extra]=s.split('/');if(extra.length||!/^\d{1,2}$/.test(p??''))throw Error('invalid prefix');const n=ipNumber(ip),m=prefixMask(Number(p));if(((n&m)>>>0)!==n)throw Error('unaligned prefix');return n+'/'+Number(p);}
export class BgpNetwork {
 constructor(){this.nodes=new Map();this.links=new Map();this.tables=new Map();}
 addAS(asn){if(!Number.isSafeInteger(asn)||asn<1||asn>4294967295||this.nodes.has(asn))throw Error('invalid ASN');this.nodes.set(asn,new Map());this.tables.set(asn,new Map());}
 connect(a,b,{localPrefA=100,localPrefB=100,medA=0,medB=0}={}){if(a===b||!this.nodes.has(a)||!this.nodes.has(b)||[localPrefA,localPrefB,medA,medB].some(n=>!Number.isSafeInteger(n)||n<0))throw Error('invalid peering');this.links.set(this.key(a,b),{a,b,localPrefA,localPrefB,medA,medB});}
 key(a,b){return [a,b].sort((x,y)=>x-y).join(':');}
 disconnect(a,b){this.links.delete(this.key(a,b));}
 originate(asn,prefix){const n=this.nodes.get(asn);if(!n)throw Error('unknown AS');n.set(prefixKey(prefix),prefix);}
 withdraw(asn,prefix){this.nodes.get(asn).delete(prefixKey(prefix));}
 step(){
  const next=new Map();let changes=0;
  for(const [asn,origins] of this.nodes){
   const candidates=new Map();
   for(const [key,prefix] of origins)candidates.set(key,[{prefix,path:[asn],nextHop:null,localPref:Infinity,med:0}]);
   for(const l of this.links.values()){
    if(l.a!==asn&&l.b!==asn)continue;
    const left=l.a===asn,peer=left?l.b:l.a;
    for(const [key,r] of this.tables.get(peer)){
     if(r.path.includes(asn))continue;
     const route={prefix:r.prefix,path:[asn,...r.path],nextHop:peer,localPref:left?l.localPrefA:l.localPrefB,med:left?l.medB:l.medA};
     if(!candidates.has(key))candidates.set(key,[]);candidates.get(key).push(route);
    }
   }
   const row=new Map();
   for(const [key,rs] of candidates){
    // MED is comparable only for routes from the same neighboring AS.
    rs.sort((a,b)=>(b.localPref===a.localPref?0:b.localPref>a.localPref?1:-1)||a.path.length-b.path.length||(a.nextHop===b.nextHop?a.med-b.med:0)||(a.nextHop??0)-(b.nextHop??0));
    row.set(key,rs[0]);
   }
   const old=this.tables.get(asn);
   for(const key of new Set([...old.keys(),...row.keys()]))if(JSON.stringify(old.get(key))!==JSON.stringify(row.get(key)))changes++;
   next.set(asn,row);
  }
  this.tables=next;return changes;
 }
 run(limit=100){if(!Number.isSafeInteger(limit)||limit<1)throw Error('invalid limit');const history=[];for(let i=0;i<limit;i++){const changes=this.step();history.push(changes);if(!changes)return {converged:true,history};}return {converged:false,history};}
 route(asn,prefix){return structuredClone(this.tables.get(asn)?.get(prefixKey(prefix))??null);}
}
