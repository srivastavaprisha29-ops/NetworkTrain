import test from 'node:test';import assert from 'node:assert/strict';import {RtoEstimator,compareCongestion} from '../tcp-timing.mjs';
test('first and subsequent RTT samples',()=>{const e=new RtoEstimator();assert.deepEqual(e.sample(1),{srtt:1,rttvar:.5,rto:3});assert.deepEqual(e.sample(2),{srtt:1.125,rttvar:.625,rto:3.625});});
test('Karn exclusion and exponential backoff',()=>{const e=new RtoEstimator();e.sample(.2);assert.equal(e.timeout().rto,2);assert.equal(e.sample(5,{retransmitted:true}).rto,2);assert.throws(()=>e.sample(0));});
test('Tahoe resets while Reno recovers',()=>{const x=compareCongestion({rounds:8,lossRounds:[5],timeoutRounds:[8]});assert.equal(x.tahoe[4].cwnd,1);assert.ok(x.reno[4].cwnd>1);assert.equal(x.reno[7].cwnd,1);assert.equal(x.tahoe[7].cwnd,1);});
