import {test} from 'node:test';import assert from 'node:assert/strict';import {fragmentTable,crcDivision,internetChecksum,windowLimits,tcpNext} from '../advanced-numericals.mjs';
test('fragment offsets and flags',()=>assert.deepEqual(fragmentTable(4000,1500),[{offset:0,payload:1480,total:1500,mf:1},{offset:185,payload:1480,total:1500,mf:1},{offset:370,payload:1040,total:1060,mf:0}]));
test('fragment boundaries',()=>{assert.equal(fragmentTable(980,1000).length,1);assert.equal(fragmentTable(981,1000)[1].offset,122);assert.throws(()=>fragmentTable(65535,1500));});
test('CRC known polynomial',()=>assert.equal(crcDivision('11010011101100','1011').remainder,'100'));
test('checksum carry and verification',()=>{const x=internetChecksum([0xffff,1]);assert.equal(x.checksum,65534);assert.equal(internetChecksum([0xffff,1,x.checksum]).checksum,0);});
test('window constraints and TCP wrap',()=>{assert.deepEqual(windowLimits(3),{sequenceSpace:8,goBackN:7,selectiveRepeat:4});assert.equal(tcpNext(4294967295,0,{syn:true}),0);assert.equal(tcpNext(100,50,{fin:true}),151);});
