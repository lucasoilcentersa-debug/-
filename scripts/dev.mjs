import {createServer} from 'node:http';
import {mockEnv,branchTest,officeTest} from '../tests/fixtures.mjs';
import worker from '../dist/server/index.js';
const env=mockEnv();
const port=Number(process.argv.includes('--port')? process.argv[process.argv.indexOf('--port')+1] : process.env.PORT||4173);
createServer(async(req,res)=>{
 try{
  if(req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');res.end('<a href="/branches#'+branchTest+'">Branch preview</a> <a href="/admin#'+officeTest+'">Management preview</a>');return}
  const data=[];for await (const c of req)data.push(c);
  const response=await worker.fetch(new Request('http://localhost:'+port+req.url,{headers:req.headers,method:req.method,body:data.length?Buffer.concat(data):undefined}),env);
  res.writeHead(response.status,Object.fromEntries(response.headers.entries()));
  res.end(Buffer.from(await response.arrayBuffer()))
 }catch{res.writeHead(500);res.end()}
}).listen(port,'127.0.0.1');
