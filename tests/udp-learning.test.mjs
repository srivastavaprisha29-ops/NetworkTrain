import test from 'node:test';import assert from 'node:assert/strict';import {inspectUDP,deliverUDP} from '../udp-learning.mjs';
const config={source:'192.0.2.1',destination:'198.51.100.2',sourcePort:53000,destinationPort:53};
test('UDP odd payload and checksum',()=>{const x=inspectUDP({...config,payload:Uint8Array.of(1,2,3)});assert.equal(x.length,11);assert.equal(x.payloadLength,3);assert.equal(x.valid,true);assert.equal((~x.steps.at(-1).sum&65535)||65535,x.checksum);});
test('empty payload and invalid size',()=>{assert.equal(inspectUDP(config).length,8);assert.throws(()=>inspectUDP({...config,payload:new Uint8Array(65508)}));});
test('receiver port and queue',()=>{assert.equal(deliverUDP(53,[53],0),'delivered');assert.equal(deliverUDP(54,[53],0),'no listener');assert.equal(deliverUDP(53,[53],4),'queue full: dropped');});
