import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Simulator} from '../simulator.mjs';
test('stable ordering and virtual time',()=>{const s=new Simulator();s.schedule(2,'later');s.schedule(1,'first');s.schedule(1,'second');s.run();assert.deepEqual(s.trace.map(x=>x.type),['first','second','later']);assert.equal(s.now,2);});
test('store and forward',()=>{const s=new Simulator();s.addLink('A','R',{bps:8000,propagation:0.25});s.addLink('R','B',{bps:8000,propagation:0.25});s.send(['A','R','B'],{id:'p',bytes:1000});s.run();assert.equal(s.now,2.5);assert.equal(s.trace.at(-1).type,'delivered');});
test('serialization queue',()=>{const s=new Simulator();s.addLink('A','B',{bps:8000});for(const id of ['a','b'])s.send(['A','B'],{id,bytes:1000});s.run();assert.deepEqual(s.trace.filter(x=>x.type==='delivered').map(x=>x.time),[1,2]);});
test('loss and missing links',()=>{const s=new Simulator();s.addLink('A','B',{loss:1});s.send(['A','B'],{id:'a',bytes:1});s.send(['B','C'],{id:'b',bytes:1});s.run();assert.equal(s.trace.filter(x=>x.type==='dropped').length,2);});
test('deterministic replay',()=>{const s=new Simulator(42);function run(){s.addLink('A','B',{loss:.5});for(let i=0;i<20;i++)s.send(['A','B'],{id:String(i),bytes:100});s.run();return structuredClone(s.trace);}const a=run();s.reset();assert.deepEqual(run(),a);});
test('step and bounded run',()=>{const s=new Simulator();s.schedule(1,'a');s.schedule(2,'b');assert.equal(s.step().type,'a');assert.equal(s.run(0).pending,1);assert.equal(s.run().pending,0);assert.throws(()=>s.schedule(-1,'bad'));});
