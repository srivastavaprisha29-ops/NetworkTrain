import {test} from 'node:test';import assert from 'node:assert/strict';import {simulateRouted,demoNetwork} from '../unified-network.mjs';
const args={configure:demoNetwork,source:'a0',destination:'192.0.2.2',payload:new Uint8Array(10),segments:{left:{bps:8000,propagation:.01},right:{bps:8000,propagation:.01}}};
test('timed ARP and UDP frames',()=>{const x=simulateRouted(args);assert.equal(x.summary().status,'pending');x.sim.run();const s=x.summary();assert.equal(s.status,'delivered');assert.equal(s.frames,6);assert.equal(s.wireBytes,384);assert.ok(Math.abs(s.elapsed-.444)<1e-9);assert.ok(s.goodputBps>0);});
test('loss stops subsequent protocol frames',()=>{const x=simulateRouted({...args,segments:{left:{bps:8000,loss:1}}});x.sim.run();assert.equal(x.summary().status,'drop');assert.equal(x.summary().frames,1);assert.equal(x.summary().goodputBps,0);});
test('deterministic replay',()=>{const a=simulateRouted(args),b=simulateRouted(args);a.sim.run();b.sim.run();assert.deepEqual(a.sim.trace,b.sim.trace);});
test('TTL failure is surfaced',()=>{const x=simulateRouted({...args,ttl:1});x.sim.run();assert.equal(x.summary().reason,'TTL expired');assert.equal(x.summary().frames,3);});
