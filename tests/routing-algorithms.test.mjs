import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shortestPaths} from '../routing-algorithms.mjs';
const nodes=['A','B','C','D','E'];
const links=[{a:'A',b:'B',cost:1},{a:'B',b:'C',cost:1},{a:'A',b:'D',cost:2},{a:'D',b:'C',cost:2}];
test('weighted route and next hop',()=>assert.deepEqual(shortestPaths(nodes,links,'A')[2],{destination:'C',cost:2,path:['A','B','C'],nextHop:'B'}));
test('failed link reroutes',()=>assert.deepEqual(shortestPaths(nodes,links.map((l,i)=>({...l,up:i!==1})),'A')[2].path,['A','D','C']));
test('unreachable and local',()=>{const r=shortestPaths(nodes,links,'A');assert.equal(r[4].cost,null);assert.deepEqual(r[0].path,['A']);});
test('invalid costs and endpoints',()=>{assert.throws(()=>shortestPaths(nodes,[{a:'A',b:'C',cost:0}],'A'));assert.throws(()=>shortestPaths(nodes,links,'Z'));});
