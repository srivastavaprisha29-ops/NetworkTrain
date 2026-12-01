import {test} from 'node:test';import assert from 'node:assert/strict';import {Reno,simulateReno} from '../tcp-congestion.mjs';
test('slow start doubles per round',()=>{assert.deepEqual(simulateReno({rounds:3}).map(r=>r.cwnd),[2,4,8]);});
test('avoidance additive growth',()=>{const r=new Reno({cwnd:16,ssthresh:16});for(let i=0;i<16;i++)r.ack();assert.ok(r.cwnd>16.9&&r.cwnd<17.1);});
test('three duplicate ACKs trigger recovery',()=>{const r=new Reno({cwnd:12});r.duplicateAck();r.duplicateAck();assert.equal(r.duplicateAck().retransmit,true);assert.equal(r.cwnd,9);assert.equal(r.phase,'fast recovery');r.duplicateAck();assert.equal(r.cwnd,10);r.ack();assert.equal(r.cwnd,6);});
test('timeout resets window',()=>{const r=new Reno({cwnd:20});r.timeout();assert.equal(r.cwnd,1);assert.equal(r.ssthresh,10);});
test('scripted loss and invalid rounds',()=>{const h=simulateReno({rounds:5,lossRounds:[4],timeoutRounds:[5]});assert.equal(h[3].event,'fast retransmit');assert.equal(h[4].cwnd,1);assert.throws(()=>simulateReno({rounds:0}));});
