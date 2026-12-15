import fs from 'node:fs';
import { execFile } from 'node:child_process';
import path from 'node:path';
const npxScript=path.join(path.dirname(process.execPath),'node_modules/npm/bin/npx-cli.js');
if(!fs.existsSync(npxScript))throw Error('Supported Node/npm launcher unavailable.');
const deployment=process.argv[2];
if(!/^https:\/\/yourcnastory-[a-z0-9]+-wallysabrias-projects\.vercel\.app$/.test(deployment || ''))throw Error('Supply an exact private deployment URL.');
const secret=fs.readFileSync('.env.chatbot-evaluation-auth.local','utf8').trim();
if(!/^[a-f0-9]{64}$/.test(secret))throw Error('Invalid private evaluation authorization.');
const employer=process.argv.includes('--employers');
const fixtures=JSON.parse(fs.readFileSync(employer?'tests/chatbot/employers-draft.json':'tests/chatbot/regression.json','utf8'));
const all=employer?fixtures.cases.map(c=>({...c,kind:'conversation'})):[...fixtures.failed,...fixtures.sampled,...fixtures.feedback,...fixtures.handwritten];
const smoke=['sampled-1758','sampled-1305','hand-13','failed-042','failed-043','failed-047','sampled-1589'];
const selected=process.argv.includes('--full')||employer?all:all.filter(c=>smoke.includes(c.id));
const output='_source/chatbot/evaluation-'+deployment.split('/')[2]+'.json';
const rows=fs.existsSync(output)?JSON.parse(fs.readFileSync(output,'utf8')).results:[];
const queue=selected.filter(c=>!rows.some(r=>r.id===c.id));
let stopped=false;
function invoke(args){return new Promise((resolve,reject)=>execFile(process.execPath,[npxScript,...args],
 {encoding:'utf8',timeout:105000,maxBuffer:2000000,shell:false},(error,stdout)=>error?reject(Error('Authenticated evaluation request failed; credentials and command details suppressed.')):resolve(stdout)));}
async function worker(){
 while(queue.length && !stopped){
  const item=queue.shift();let result;
  if(!/^[a-z]+-(?:\d+|[a-z-]+)$/.test(item.id))throw Error('Invalid case identifier.');
  if(item.kind!=='conversation')result={id:item.id,status:'non-model-check-required',kind:item.kind};
  else{
   const requestFile='.env.chatbot-evaluation-request-'+item.id+'.local';
   fs.writeFileSync(requestFile,JSON.stringify({id:item.id}));
   try {
    const text=await invoke(['--yes','vercel@latest','curl','/api/internal/chatbot-evaluation',
      '--deployment',deployment,'--','--header','Authorization: Bearer '+secret,'--request','POST',
      '--header','Content-Type:application/json','--data-binary','@'+requestFile,
      '--silent','--show-error','--max-time','90']);
    result=JSON.parse(text);
   }catch{stopped=true;result={id:item.id,status:'transport-check-required'};}
  }
  rows.push(result);fs.mkdirSync('_source/chatbot',{recursive:true});
  fs.writeFileSync(output,JSON.stringify({deployment,model:'claude-sonnet-5-5',results:rows,correctness:'pending source review'},null,2)+'\n');
  console.log(JSON.stringify({completed:rows.length,id:item.id,status:result.status,code:result.code}));
  if(result.status==='storage-unavailable' || /^provider_http_(401|403|404|429|5)/.test(result.code || ''))stopped=true;
 }
}
await Promise.all([worker(),worker()]);
console.log('Private evaluation results saved; correctness is not automatically approved.');
