import {test} from 'node:test';import assert from 'node:assert/strict';import {checksum,ipv4,decodeIPv4,forwardIPv4,udp,ethernet,decodeEthernet,concat,ip4,hex,binary} from '../packets.mjs';
const source='192.0.2.1',destination='198.51.100.2';
test('RFC 1071 checksum example',()=>assert.equal(checksum(Uint8Array.of(0,1,0xf2,3,0xf4,0xf5,0xf6,0xf7)),0x220d));
test('IPv4 roundtrip and forwarding',()=>{const b=ipv4({source,destination,payload:Uint8Array.of(1,2,3)});assert.equal(decodeIPv4(b).length,23);const f=forwardIPv4(b);assert.equal(decodeIPv4(f).ttl,63);assert.equal(b[8],64);assert.equal(checksum(f.slice(0,20)),0);});
test('TTL and malformed header',()=>{const b=ipv4({source,destination,ttl:1});assert.throws(()=>forwardIPv4(b));b[12]^=1;assert.throws(()=>decodeIPv4(b));assert.throws(()=>decodeIPv4(b.slice(0,10)));});
test('UDP odd payload checksum',()=>{const b=udp({source,destination,sourcePort:1234,destinationPort:53,payload:Uint8Array.of(1,2,3)});assert.equal(b.length,11);assert.equal(checksum(concat(ip4(source),ip4(destination),Uint8Array.of(0,17,0,11),b)),0);});
test('Ethernet padding and decapsulation',()=>{const p=ipv4({source,destination});const b=ethernet({source:'02:00:00:00:00:01',destination:'02:00:00:00:00:02',payload:p});assert.equal(b.length,60);assert.equal(decodeIPv4(decodeEthernet(b).payload).length,20);});
test('display and invalid addresses',()=>{assert.equal(hex(Uint8Array.of(10,255)),'0a ff');assert.equal(binary(Uint8Array.of(10)),'00001010');assert.throws(()=>ip4('256.0.0.1'));});
