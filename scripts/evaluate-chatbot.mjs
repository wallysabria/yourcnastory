import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const deployment=process.argv[2];
if(!/^https:\/\/yourcnastory-[a-z0-9]+-wallysabrias-projects\.vercel\.app$/.test(deployment || ''))throw Error('Supply an exact private deployment URL.');
const fixtures=JSON.parse(fs.readFileSync('tests/chatbot/regression.json','utf8'));
const all=[...fixtures.failed,...fixtures.sampled,...fixtures.feedback,...fixtures.handwritten];
const smoke=['sampled-1758','sampled-1305','hand-13'];
const selected=process.argv.includes('--full')?all:all.filter(c=>smoke.includes(c.id));
const output='_source/chatbot/evaluation-'+deployment.split('/')[2]+'.json';
const rows=fs.existsSync(output)?JSON.parse(fs.readFileSync(output,'utf8')).results:[];
for(const item of selected){
 if(rows.some(r=>r.id===item.id))continue;
 let result;
 if(item.kind!=='conversation')result={id:item.id,status:'non-model-check-required',kind:item.kind};
 else{
  fs.writeFileSync('.env.chatbot-evaluation-request.local',JSON.stringify({id:item.id}));
  let text;
  try { text=execFileSync('npx.cmd',['--yes','vercel@latest','curl','/api/internal/chatbot-evaluation',
    '--deployment',deployment,'--','--header','"Authorization: Bearer '+fs.readFileSync('.env.chatbot-evaluation-auth.local','utf8').trim()+'"','--request','POST',
    '--header','Content-Type:application/json','--data-binary','@.env.chatbot-evaluation-request.local',
    '--silent','--show-error','--max-time','90'],{encoding:'utf8',timeout:105000,maxBuffer:2000000,shell:true,stdio:['ignore','pipe','pipe']}); } catch { throw Error('Authenticated evaluation request failed; credentials and command details suppressed.'); }
  try{result=JSON.parse(text);}catch{throw Error('Evaluation endpoint did not return JSON; no automatic retry.');}
 }
 rows.push(result);
 fs.mkdirSync('_source/chatbot',{recursive:true});fs.writeFileSync(output,JSON.stringify({deployment,model:'claude-sonnet-5-5',results:rows,correctness:'pending source review'},null,2)+'\n');
 console.log(JSON.stringify({completed:rows.length,id:item.id,status:result.status,code:result.code}));
 if(!['answered','non-model-check-required'].includes(result.status))break;
}
console.log('Private evaluation results saved; correctness is not automatically approved.');
