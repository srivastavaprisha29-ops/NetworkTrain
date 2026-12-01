import {test} from 'node:test';import assert from 'node:assert/strict';
import {RoutingGraph} from '../dynamic-routing.mjs';
import {RipConvergence} from '../rip-convergence.mjs';
function setup(mode){const g=new RoutingGraph();for(const n of ['A','B','C'])g.addRouter(n);g.connect('A','B');g.connect('B','C');const r=new RipConvergence(g,mode);assert.ok(r.run().converged);return {g,r};}
test('hop count and recovery',()=>{const {g,r}=setup('poison-reverse');assert.equal(r.tables.get('A').get('C').metric,2);g.setLink('B','C',false);assert.ok(r.run().converged);assert.equal(r.tables.get('A').get('C').metric,16);g.setLink('B','C',true);assert.ok(r.run().converged);assert.equal(r.tables.get('A').get('C').metric,2);});
test('count to infinity without mitigation',()=>{const {g,r}=setup('none');g.setLink('B','C',false);const result=r.run();assert.ok(result.converged);assert.ok(result.history.length>5);assert.equal(r.tables.get('B').get('C').metric,16);});
test('split horizon prevents two-router feedback',()=>{const {g,r}=setup('split-horizon');g.setLink('B','C',false);assert.ok(r.run().history.length<=3);});
