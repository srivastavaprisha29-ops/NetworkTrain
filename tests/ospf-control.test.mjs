import {test} from 'node:test';import assert from 'node:assert/strict';
import {RoutingGraph} from '../dynamic-routing.mjs';import {OspfControl} from '../ospf-control.mjs';
function setup(){const g=new RoutingGraph();for(const n of ['A','B','C'])g.addRouter(n);g.connect('A','B',1);g.connect('B','C',1);g.connect('A','C',5);return {g,o:new OspfControl(g)};}
test('adjacency and database synchronization',()=>{const {o}=setup();const e=o.synchronize();assert.ok(e.some(x=>x.state==='Full'));assert.ok(e.some(x=>x.type==='LSAck'));assert.equal(o.db.get('A').size,3);assert.equal(o.routes('A').get('C').cost,2);assert.equal(o.synchronize().length,0);});
test('failure and recovery',()=>{const {g,o}=setup();o.synchronize();g.setLink('B','C',false);assert.ok(o.synchronize().some(x=>x.state==='Down'));assert.equal(o.routes('A').get('C').cost,5);g.setLink('B','C',true);o.synchronize();assert.equal(o.routes('A').get('C').cost,2);});
test('partition removes reachable path',()=>{const {g,o}=setup();o.synchronize();g.setLink('B','C',false);g.setLink('A','C',false);o.synchronize();assert.equal(o.routes('A').get('C').cost,Infinity);});
