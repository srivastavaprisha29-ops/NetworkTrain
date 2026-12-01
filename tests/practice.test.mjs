import {test} from 'node:test';import assert from 'node:assert/strict';import {allTopics,practiceQuestion,check,record} from '../practice.mjs';
test('all topics generate and grade',()=>{for(const t of allTopics)for(let d=1;d<=3;d++){const q=practiceQuestion(t,42,d);assert.deepEqual(q,practiceQuestion(t,42,d));assert.ok(check(q,q.answer));assert.equal(check(q,''),false);}});
test('binary grading preserves leading zeros',()=>{assert.equal(check({answer:'001'},'1'),false);assert.equal(check({answer:'001'},'001'),true);});
test('adaptive progress',()=>{let s={};for(let i=0;i<3;i++)s=record(s,'crc',true);assert.equal(s.crc.difficulty,2);s=record(s,'crc',false);assert.equal(s.crc.difficulty,1);assert.equal(s.crc.attempts,4);assert.equal(s.crc.correct,3);});
