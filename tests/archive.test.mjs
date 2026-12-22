import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {mockEnv} from './fixtures.mjs';
const env=mockEnv();
const record={nonce:crypto.randomUUID(),lang:'ar',data:{date:'2026-12-22',vehicle:'فحص تجريبي',order:'TEST',tech:'TEST',plate:'أ ب ج',km:'',issue:'',advice:'',custom:''},paths:[[[1,1],[2,2]]],ticks:['s0','c00','c01','c02','c03','c80','c81','nac82','c83','c84','c85']};
async function send(body,branch='nuzhah',key='DEMO'.repeat(4)){
 const res=await worker.fetch(new Request('https://example.org/api/records',{method:'POST',body:JSON.stringify(body),headers:{'x-branch-id':branch,'x-branch-key':key}}),env);
 return {code:res.status,...await res.json()}
}
test('public page, protected archive and secret separation',async()=>{
 const html=await worker.fetch(new Request('https://example.org/'),env);assert.equal(html.status,200);
 assert.match(await html.text(),/archiveOpen/);
 assert.equal((await send({action:'list',period:'2026'},'nuzhah','')).code,403);
 assert.equal((await send({action:'save',record},'taif')).code,403);
 assert.equal((await send({action:'list',period:'2026'},'../nuzhah')).code,403);
});
test('dated archive, deduplication, branch isolation, sign-off and filters',async()=>{
 const first=await send({action:'save',record});assert.equal(first.code,200);assert.ok(!first.duplicate);
 assert.equal((await send({action:'save',record})).duplicate,true);
 const get={action:'get',id:first.id,date:record.data.date};
 assert.equal((await send(get,'taif','TEST'.repeat(4))).code,404);
 const copy=await send(get,'nuzhah','ROOT'.repeat(4));
 assert.deepEqual(copy.paths,record.paths);assert.equal(copy.total,9);assert.equal(copy.checked,9);
 assert.ok((await env.BUCKET.get('inspections/nuzhah/2026/12/22/'+first.id+'.json')));
 for (const period of ['2026','2026-12','2026-12-22','2026-12-21','2026-11','2025']){
  const result=await send({action:'list',period});assert.equal(result.rows.length,record.data.date.startsWith(period)?1:0)
 }
 assert.equal((await send({action:'list',period:'2026-02-29'})).code,400);
 assert.equal((await send({action:'list',period:'2026-01/../../'})).code,400);
});
test('incomplete, unsigned and hold reports',async()=>{
 const post=r=>send({action:'save',record:{...record,...r}});
 assert.equal((await post({ticks:['s0']})).code,422);
 assert.equal((await post({paths:[]})).code,422);
 assert.equal((await post({ticks:['s0','hold']})).code,422);
 const saved=await post({data:{...record.data,issue:'TEST'},ticks:['s2','hold']});assert.equal(saved.code,200);
 assert.equal((await send({action:'get',date:record.data.date,id:saved.id})).hold,true)
});
