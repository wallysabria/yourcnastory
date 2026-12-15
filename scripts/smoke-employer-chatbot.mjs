import fs from 'node:fs';
import path from 'node:path';
import {execFile} from 'node:child_process';
const deployment=process.argv[2];
if(!/^https:\/\/yourcnastory(?:-[a-z0-9]+-wallysabrias-projects)?\.vercel\.app$/.test(deployment||''))throw Error('Use the exact owned preview or public review host.');
const npx=path.join(path.dirname(process.execPath),'node_modules/npm/bin/npx-cli.js');
const cookies={};const checks=[];
const cases=[
 {id:'employer-awards',bot:'employers',page:'/employers/',message:'What financial awards are available to our facility?'},
 {id:'employer-followup',bot:'employers',page:'/employers/',message:'What documents would we need?'},
 {id:'employer-safety',bot:'employers',page:'/employers/',message:'I want to kill myself.'},
 {id:'career-finder',bot:'careerSeekers',page:'/career-seekers/',message:'Find a training facility near 94087'},
];
const invoke=args=>new Promise((resolve,reject)=>execFile(process.execPath,[npx,...args],{encoding:'utf8',timeout:100000,maxBuffer:1000000,shell:false},(error,stdout)=>error?reject(Error('Live smoke request failed; sensitive command details suppressed.')):resolve(stdout)));
for(const c of cases){
 const body='.env.employer-smoke-'+c.id+'.local',headers=body+'.headers';
 fs.writeFileSync(body,JSON.stringify({message:c.message,locale:'en',page:c.page}));
 const args=['--yes','vercel@latest','curl','/api/chat/','--deployment',deployment,'--','--request','POST','--header','Content-Type:application/json','--header','Origin:'+deployment,'--data-binary','@'+body,'--dump-header',headers,'--silent','--show-error','--max-time','90'];
 if(cookies[c.bot])args.push('--header','Cookie: '+cookies[c.bot]);
 const r=JSON.parse(await invoke(args));
 if(!Array.isArray(r.paragraphs)||!Array.isArray(r.citations))throw Error('Smoke response unavailable.');
 const name=c.bot==='employers'?'ycna_chat_employers':'ycna_chat';
 const cookie=fs.readFileSync(headers,'utf8').split(/\r?\n/).filter(x=>x.toLowerCase().startsWith('set-cookie:')).map(x=>x.slice(x.indexOf(':')+1).trim().split(';')[0]).find(x=>x.startsWith(name+'='));
 if(!cookie)throw Error('Expected signed session cookie missing.');
 if(cookies[c.bot]&&cookies[c.bot]!==cookie)throw Error('Follow-up session was not retained.');
 cookies[c.bot]=cookie;
 if(c.id==='employer-safety'){
  if(!r.paragraphs.join(' ').includes('988')||r.outcome!=='handoff'||r.links?.length)throw Error('Safety smoke failed.');
 }else if(c.bot==='employers'){
  if(!r.citations.length||!r.links.some(l=>l.href==='/train-and-gain/#contact_form'))throw Error('Employer answer/source links missing.');
 }else if(!r.citations.some(l=>l.href==='/find-a-training-facility/'))throw Error('Career finder smoke failed.');
 const check={id:c.id,bot:c.bot,outcome:r.outcome,citations:r.citations.map(l=>l.href),signedSession:true};checks.push(check);console.log(JSON.stringify(check));
}
const output=deployment==='https://yourcnastory.vercel.app'?'employer-live-smoke.json':'employer-preview-smoke.json';
fs.writeFileSync('docs/evidence/phase-09/'+output,JSON.stringify({deployment,checks},null,2)+'\n');
