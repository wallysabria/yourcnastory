import fs from 'node:fs';
import crypto from 'node:crypto';
import { load } from 'cheerio';
import { serialize } from './content-source.mjs';
const config=JSON.parse(fs.readFileSync('content/chatbot/config.json'));
const routes=JSON.parse(fs.readFileSync('content/routing/slug-map.json'));
const index=JSON.parse(fs.readFileSync('content/pages/index.json'));
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const placeholder=JSON.parse(fs.readFileSync('content/ui/employer-placeholder.json'));
const clean=n=>{
 if(n.type==='text')return n;
 if(n.tag==='form' && n.attrs.id==='fluentform_4')return {type:'text',value:placeholder.formNotice+' '+placeholder.formLabel};
 if(['form','iframe','script','style','audio','video'].includes(n.tag))return null;
 return {...n,children:n.children.map(clean).filter(Boolean)};
};
const sources=[];const linked=new Set();
// Owner-retired resources may still be mentioned in legacy FAQ/carousel copy. Never recommend them.
const retiredResource=/Development\s*(?:and|&)\s*Approval.{0,45}Facility.{0,25}NATP|Contracting with a Community.{0,20}NATP|Become a Clinical Rotation Hosting Site|Webinar for administrators seeking to establish a NATP/i;
for(const path of config.bots.employers.pages){
 const route=routes.find(r=>r.path===path && r.section==='employers' && r.locale==='en');
 const row=index.find(r=>r.path===path);if(!route||!row)throw Error('Invalid Employer KB scope: '+path);
 const page=JSON.parse(fs.readFileSync(row.file));
 const $=load(page.blocks.flatMap(b=>b.nodes||[]).map(clean).filter(Boolean).map(serialize).join(''));
 $('a[href]').each((_,e)=>{const u=new URL($(e).attr('href'),'https://yourcnastory.org');if(u.hostname==='yourcnastory.org' && /\.pdf$/i.test(u.pathname))linked.add(u.pathname);});
 $('h1,h2,h3,h4,h5,h6,p,li,td,th,div,section,article,details,summary,br').each((_,n)=>$(n).append('\n'));
 const text=[...new Set($.root().text().split('\n').map(t=>t.replace(/\s+/g,' ').trim()).filter(Boolean).filter(line=>!retiredResource.test(line)))].join('\n');
 sources.push({id:hash(path).slice(0,16),path,locale:'en',title:route.heading||page.metadata.title,text,sha256:hash(text),scope:'employers'});
}
const documents=JSON.parse(fs.readFileSync('content/chatbot/employer-documents.json'));
for(const path of linked){
 const document=documents.find(d=>d.path===path);
 if(!document||hash(fs.readFileSync('public'+path))!==document.sha256)throw Error('Refresh local PDF extraction before deploy: '+path);
 document.pages.forEach((text,i)=>{if(!text.trim())return;const url=path+'#page='+(i+1);sources.push({id:hash(url).slice(0,16),path:url,locale:'en',title:path.split('/').at(-1)+' (page '+(i+1)+')',text,sha256:hash(text),scope:'employers'});});
}
if(documents.some(d=>!linked.has(d.path)))throw Error('Unlinked document in Employer KB extraction');
if(sources.some(s=>/jobboard\.yourcnastory\.org|bolsa de trabajo|job[ -]board/i.test(s.text)))throw Error('Retired reference in Employer KB');
const artifact={schemaVersion:1,version:hash(JSON.stringify(sources)),sources,coverage:{pages:config.bots.employers.pages,pdfs:[...linked],externalFetches:0},limitations:['Only still-linked local PDFs are included; extraction is hash-verified every build. Text in diagrams/images may not extract. No external sites, removed webinar content, video transcripts or form submissions are used.']};
fs.mkdirSync('content/chatbot/generated',{recursive:true});fs.writeFileSync('content/chatbot/generated/employer-knowledge.json',JSON.stringify(artifact,null,2)+'\n');
console.log(JSON.stringify({employerPages:config.bots.employers.pages.length,employerDocuments:linked.size,employerSources:sources.length,characters:sources.reduce((n,s)=>n+s.text.length,0)}));
