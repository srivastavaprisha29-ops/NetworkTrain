import {test} from 'node:test';import assert from 'node:assert/strict';import {Topology} from '../topology.mjs';
function setup(){const t=new Topology();t.addNode({id:'a',type:'host',x:0,y:0,ip:'192.0.2.1',mac:'02:00:00:00:00:01'});t.addNode({id:'b',type:'host',x:2,y:0,ip:'192.0.2.2',mac:'02:00:00:00:00:02'});t.addNode({id:'s',type:'switch',x:1,y:0});t.connect('a','s');t.connect('s','b');return t;}
test('path and roundtrip',()=>{const t=setup();assert.deepEqual(Topology.import(t.export()).path('a','b'),['a','s','b']);});
test('encoded packet simulation',()=>{const {sim,frame}=setup().simulate('a','b',Uint8Array.of(1));sim.run();assert.equal(frame.length,60);assert.equal(sim.trace.at(-1).type,'delivered');assert.equal(sim.trace[0].bytes,64);});
test('invalid and disconnected links',()=>{const t=setup();assert.throws(()=>t.connect('s','a'));t.remove('s');assert.equal(t.path('a','b'),null);assert.throws(()=>t.simulate('a','b',new Uint8Array()));});
