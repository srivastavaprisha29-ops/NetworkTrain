import test from 'node:test';import assert from 'node:assert/strict';import {inspectTCP,flags} from '../tcp-learning.mjs';
const c={source:'192.0.2.1',destination:'198.51.100.2',sourcePort:53000,destinationPort:80,seq:1000,ack:5000};
test('TCP payload and checksum',()=>{const x=inspectTCP({...c,flags:flags.ACK,payload:Uint8Array.of(1,2,3)});assert.equal(x.headerLength,20);assert.equal(x.next,1003);assert.equal(x.valid,true);assert.equal(x.ackValid,true);});
test('SYN FIN and wrap',()=>{assert.equal(inspectTCP({...c,seq:0xffffffff,flags:flags.SYN}).next,0);assert.equal(inspectTCP({...c,flags:flags.FIN}).next,1001);assert.equal(inspectTCP({...c,flags:flags.ACK}).next,1000);});
test('urgent pointer and invalid input',()=>{const x=inspectTCP({...c,flags:flags.URG,urgent:4});assert.equal(x.urgentValid,true);assert.equal(x.bytes[19],4);assert.equal(x.valid,true);assert.throws(()=>inspectTCP({...c,urgent:65536}));});
