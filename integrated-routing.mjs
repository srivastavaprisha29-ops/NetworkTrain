import {RoutedNetwork} from './routed-network.mjs';
import {RoutingGraph} from './dynamic-routing.mjs';
import {OspfControl} from './ospf-control.mjs';
import {RipConvergence} from './rip-convergence.mjs';
import {RouteSelection} from './route-selection.mjs';
import {matches} from './forwarding.mjs';
// Router links are dedicated two-interface Ethernet segments.
export class IntegratedRouting {
 constructor(network,links,advertisements){
  if(!(network instanceof RoutedNetwork))throw Error('invalid network');
  this.network=network;this.graph=new RoutingGraph();this.links=new Map();this.advertisements=advertisements.map(a=>({...a}));this.ribs=new Map();
  for(const [id,d] of network.devices)if(d.type==='router'){this.graph.addRouter(id);this.ribs.set(id,new RouteSelection());}
  for(const {a,b,cost=1} of links){
   const x=network.interfaces.get(a),y=network.interfaces.get(b);
   if(!x||!y||x.segment!==y.segment||!matches(x.ip,y.ip,y.prefix)||!matches(y.ip,x.ip,x.prefix)||[...network.interfaces.values()].filter(p=>p.segment===x.segment).length!==2)throw Error('invalid router link');
   const key=this.graph.key(x.device,y.device);if(this.links.has(key))throw Error('parallel links unsupported');
   this.graph.connect(x.device,y.device,cost);this.links.set(key,[x,y]);
  }
  for(const a of this.advertisements)if(!this.ribs.has(a.router))throw Error('invalid origin');
  this.ospf=new OspfControl(this.graph);this.rip=new RipConvergence(this.graph);
 }
 setLink(a,b,up){this.graph.setLink(a,b,up);}
 synchronize(){
  const events=this.ospf.synchronize(),rip=this.rip.run();
  const staged=new Map();
  for(const [id,d] of this.network.devices){
   if(d.type!=='router')continue;
   const rib=new RouteSelection(),down=new Set();
   for(const [key,ports] of this.links)if(!this.graph.links.get(key).up)for(const p of ports)down.add(p.name);
   // Reconstruct connected routes from interfaces, not previously installed FIB.
   const connected=new RoutedNetwork();connected.addDevice(id,'router');
   for(const name of d.ports)if(!down.has(name))connected.addInterface(id,name,this.network.interfaces.get(name));
   rib.replace('connected',connected.devices.get(id).table.routes.map(r=>({...r,protocol:'connected'})));
   for(const protocol of ['ospf','rip']){
    const routes=[];
    for(const a of this.advertisements){
     if(a.router===id)continue;
     const v=protocol==='ospf'?this.ospf.routes(id).get(a.router):this.rip.tables.get(id).get(a.router);
     const metric=protocol==='ospf'?v.cost:v.metric;
     if(!v.nextHop||!Number.isFinite(metric)||(protocol==='rip'&&metric>=16))continue;
     const ports=this.links.get(this.graph.key(id,v.nextHop));const local=ports.find(p=>p.device===id),remote=ports.find(p=>p.device===v.nextHop);
     routes.push({network:a.network,prefix:a.prefix,iface:local.name,nextHop:remote.ip,protocol,metric});
    }
    rib.replace(protocol,routes);
   }
   staged.set(id,rib);
  }
  for(const [id,rib] of staged){this.ribs.set(id,rib);this.network.devices.get(id).table=rib.fib();}
  return {events,ripConverged:rip.converged};
 }
 send(...args){return this.network.send(...args);}
}
