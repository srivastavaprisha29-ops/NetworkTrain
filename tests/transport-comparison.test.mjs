import {test} from 'node:test';import assert from 'node:assert/strict';import {compareTransport} from '../transport-comparison.mjs';
test('queue overflow drives TCP reduction',()=>{const x=compareTransport({rounds:10,capacity:2,service:2,udpRate:5});assert.ok(x.history.some(r=>r.tcpDropped&&r.cwnd===1));assert.ok(x.flows.udp.dropped>0);});
test('conservation and bounded queue',()=>{const x=compareTransport({rounds:20,capacity:8,service:4,udpRate:6});assert.ok(x.history.every(r=>r.queue<=8&&r.peakOccupancy<=8));assert.equal(Object.values(x.flows).reduce((a,s)=>a+s.sent-s.delivered-s.dropped,0),x.pending);});
test('TCP grows without contention',()=>{const x=compareTransport({rounds:4,capacity:100,service:100,udpRate:0});assert.deepEqual(x.history.map(r=>r.cwnd),[2,4,8,16]);assert.equal(x.flows.tcp.dropped,0);});
test('determinism and validation',()=>{assert.deepEqual(compareTransport(),compareTransport());assert.throws(()=>compareTransport({service:0}));});
