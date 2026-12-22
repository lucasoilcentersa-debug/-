import {createHash} from 'node:crypto';
export const branchTest='DEMO'.repeat(8),officeTest='ROOT'.repeat(8);
export function mockEnv(){
 const storage=new Map();
 const digest=k=>createHash('sha256').update(k).digest('hex');
 return {INSPECTION_LINKS:JSON.stringify({submit:digest(branchTest),office:digest(officeTest)}),
 BUCKET:{
  async put(key,body,opts){if(storage.has(key)&&opts.onlyIf.etagDoesNotMatch==='*')return null;storage.set(key,{key,body,...opts});return {key}},
  async get(key){return storage.get(key)},
  async head(key){return storage.get(key)},
  async list({prefix,limit,cursor}){
   const arr=[...storage.values()].filter(i=>i.key.startsWith(prefix));
   const start=Number(cursor||0),end=start+limit;
   return {objects:arr.slice(start,end),truncated:end<arr.length,cursor:String(end)}
  }
 }}
}
