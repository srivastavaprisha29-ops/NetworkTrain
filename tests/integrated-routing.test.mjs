import {test} from 'node:test';import assert from 'node:assert/strict';
import {RoutedNetwork} from '../routed-network.mjs';import {IntegratedRouting} from '../integrated-routing.mjs';
test('dynamic routes deliver and withdraw after router link failure',()=>{
 const n=new RoutedNetwork();for(const [id,type] of [['h','host'],['a','router'],['b','router'],['j','host']])n.addDevice(id,type);
 let i=0;function port(d,name,ip,segment,gateway=null){n.addInterface(d,name,{ip,prefix:24,segment,gateway,mac:'02:00:00:00:00:'+String(++i).padStart(2,'0')});}
 port('h','h0','10.0.0.2','left','10.0.0.1');port('a','a0','10.0.0.1','left');port('a','a1','10.0.1.1','middle');port('b','b1','10.0.1.2','middle');port('b','b0','10.0.2.1','right');port('j','j0','10.0.2.2','right','10.0.2.1');
 const s=new IntegratedRouting(n,[{a:'a1',b:'b1'}],[{router:'a',network:'10.0.0.0',prefix:24},{router:'b',network:'10.0.2.0',prefix:24}]);
 s.synchronize();assert.equal(s.ribs.get('a').selected().find(r=>r.network==='10.0.2.0').protocol,'ospf');assert.equal(s.send('h0','10.0.2.2').status,'delivered');
 s.setLink('a','b',false);s.synchronize();assert.equal(s.send('h0','10.0.2.2').reason,'no route');
 s.setLink('a','b',true);s.synchronize();assert.equal(s.send('h0','10.0.2.2').status,'delivered');
});
