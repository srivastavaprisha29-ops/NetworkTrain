import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BgpNetwork} from '../bgp.mjs';
const p='192.0.2.0/24';
function setup(){const b=new BgpNetwork();for(const n of [1,2,3,4])b.addAS(n);b.connect(1,2);b.connect(2,4);b.connect(1,3);b.connect(3,4);b.originate(4,p);return b;}
test('advertisements and loop-free paths',()=>{const b=setup();assert.ok(b.run().converged);assert.deepEqual(b.route(1,p).path,[1,2,4]);for(const n of [1,2,3,4]){const path=b.route(n,p).path;assert.equal(new Set(path).size,path.length);}});
test('local preference selects alternate peer',()=>{const b=setup();b.connect(1,3,{localPrefA:200});assert.ok(b.run().converged);assert.equal(b.route(1,p).nextHop,3);});
test('peering failure and withdrawal',()=>{const b=setup();b.run();b.disconnect(1,2);assert.ok(b.run().converged);assert.equal(b.route(1,p).nextHop,3);b.withdraw(4,p);assert.ok(b.run().converged);for(const n of [1,2,3,4])assert.equal(b.route(n,p),null);});
test('invalid prefix and ASN',()=>{const b=setup();assert.throws(()=>b.originate(4,'192.0.2.1/24'));assert.throws(()=>b.addAS(0));});
