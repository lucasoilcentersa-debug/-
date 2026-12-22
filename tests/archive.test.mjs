import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {mockEnv,branchTest,officeTest} from './fixtures.mjs';
const env=mockEnv();
const record={nonce:crypto.randomUUID(),lang:'ar',data:{date:'2026-12-22',vehicle:'فحص تجريبي',order:'TEST',tech:'TEST',plate:'أ ب ج',km:'',issue:'',advice:'',custom:''},paths:[[[1,1],[2,2]]],ticks:['s0','c00','c01','c02','c03','c80','c81','nac82','c83','c84','c85']};
async function send(body,branch='nuzhah',key=branchTest){
 const res=await worker.fetch(new Request('https://example.org/api/records',{method:'POST',body:JSON.stringify(body),headers:{'x-branch-id':branch,'x-inspection-link':key}}),env);
 return {code:res.status,...await res.json()}
}
test('two roles, no access code inputs, no cross-role requests',async()=>{
 const staff=await worker.fetch(new Request('https://example.org/branches'),env);
 const office=await worker.fetch(new Request('https://example.org/admin'),env);
 const f=await staff.text(),o=await office.text();
 assert.match(f,/id="branch"/);assert.doesNotMatch(f,/type="password"|viewBranch|archiveOpen|viewCode|saveCode/);
 assert.match(o,/viewBranch/);assert.doesNotMatch(o,/type="password"|id="sheet"/);
 for(const [mode,token] of [['submit',branchTest],['office',officeTest]]){
  assert.equal((await send({action:'verify',mode},'',token)).valid,true);
  assert.equal((await send({action:'verify',mode},'',token===branchTest?officeTest:branchTest)).code,403)
 }
 assert.equal((await send({action:'save',record},'taif',officeTest)).code,403);
 assert.equal((await send({action:'list',period:'2026'},'nuzhah',branchTest)).code,403);
 assert.equal((await send({action:'save',record},'taif','')).code,403);
 assert.equal((await send({action:'list',period:'2026'},'nuzhah','ROOT'.repeat(4))).code,403);
 assert.equal((await send({action:'list',period:'2026'},'../nuzhah',officeTest)).code,403)
});
test('legacy archived report remains readable only via office link',async()=>{
 const id='a'.repeat(64),date='2025-11-13';
 await env.BUCKET.put('inspections/abha/2025/11/13/'+id+'.json',JSON.stringify({...record,id,version:1,branch:'abha'}),{customMetadata:{summary:encodeURIComponent(JSON.stringify({order:'OLD'}))}});
 const q={action:'get',id,date};
 assert.equal((await send(q,'abha',officeTest)).version,1);
 assert.equal((await send(q,'abha')).code,403);
 assert.equal((await send({action:'list',period:'2025-11'},'abha',officeTest)).rows[0].order,'OLD')
});
test('dated archive, deduplication, branch isolation, sign-off and filters',async()=>{
 const first=await send({action:'save',record});assert.equal(first.code,200);assert.ok(!first.duplicate);
 assert.equal((await send({action:'save',record})).duplicate,true);
 const get={action:'get',id:first.id,date:record.data.date};
 assert.equal((await send(get,'taif',officeTest)).code,404);assert.equal((await send(get)).code,403);
 const copy=await send(get,'nuzhah',officeTest);
 assert.deepEqual(copy.paths,record.paths);assert.equal(copy.total,9);assert.equal(copy.checked,9);
 assert.ok((await env.BUCKET.get('inspections/nuzhah/2026/12/22/'+first.id+'.json')));
 for (const period of ['2026','2026-12','2026-12-22','2026-12-21','2026-11','2025']){
  const result=await send({action:'list',period},'nuzhah',officeTest);assert.equal(result.rows.length,record.data.date.startsWith(period)?1:0)
 }
 assert.equal((await send({action:'list',period:'2026-02-29'},'nuzhah',officeTest)).code,400);
 assert.equal((await send({action:'list',period:'2026-01/../../'},'nuzhah',officeTest)).code,400);
});
test('incomplete, unsigned and hold reports',async()=>{
 const post=r=>send({action:'save',record:{...record,...r}});
 assert.equal((await post({ticks:['s0']})).code,422);
 assert.equal((await post({paths:[]})).code,422);
 assert.equal((await post({ticks:['s0','hold']})).code,422);
 const saved=await post({data:{...record.data,issue:'TEST'},ticks:['s2','hold']});assert.equal(saved.code,200);
 assert.equal((await send({action:'get',date:record.data.date,id:saved.id},'nuzhah',officeTest)).hold,true)
});
test('all eight branch destinations work with one submission link',async()=>{
 for(const branch of ['mohammadiyah','nuzhah','khurais','wadi','khobar','abha','makkah','taif']){
  const a=await send({action:'save',record},branch);
  assert.equal(a.code,200);
  const again=await send({action:'save',record:{...record,lang:'en'}},branch);
  assert.equal(again.duplicate,true);
  const report=await send({action:'get',id:a.id,date:record.data.date},branch,officeTest);
  assert.equal(report.branch,branch);
  assert.equal((await send({action:'list',period:'2026'},branch)).code,403);
 }
});
