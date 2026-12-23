const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const script=fs.readFileSync('public/academy-v6/runtime.mjs','utf8'),guest=JSON.parse(fs.readFileSync('public/academy-v6/guest.json','utf8')),content=guest;
const handlers={},winHandlers={},store=new Map();const node=(extra={})=>({dataset:{},innerHTML:'',textContent:'',value:'',open:false,showModal(){this.open=true},close(){this.open=false},setAttribute(){},addEventListener(){},classList:{add(){},remove(){}},scrollIntoView(){},focus(){},isConnected:true,...extra});
let root=node(),nodes=new Map(),auth=node(),review=node(),authBody=node(),reviewBody=node(),toast=node();let currentHtml='';const renderedLinks=new Set();
Object.defineProperty(root,'innerHTML',{get(){return currentHtml},set(value){currentHtml=value;for(const m of value.matchAll(/data-route="([^"]+)"/g))renderedLinks.add(m[1]);nodes.clear();const ids=[...value.matchAll(/\bid="([\w-]+)"/g)].map(m=>m[1]);for(const id of ids){nodes.set('#'+id,node())}for(const id of ['practice-q','explore-search','profile-name','lab-values','lab-param']){if(!nodes.has('#'+id))continue;const m=value.match(new RegExp('id="'+id+'"[^>]*value="([^"]*)"'));nodes.get('#'+id).value=m?.[1]||''}
for(const id of ['practice-edition','practice-difficulty','practice-module','practice-format','practice-topic','practice-grading']){if(!nodes.has('#'+id))continue;const m=value.match(new RegExp('id="'+id+'"[^>]*>(.*?)<\\/select>','s'));if(!m)continue;let op=[...m[1].matchAll(/<option([^>]*)>(.*?)<\/option>/gs)];const sel=op.find(x=>x[1].includes('selected'))||op[0];const attr=sel?.[1].match(/value="([^"]*)"/);nodes.get('#'+id).value=attr?attr[1]:(sel?.[2]||'');}
if(nodes.has('#editor'))nodes.get('#editor').value=value.match(/id="editor"[^>]*>([\s\S]*?)<\/textarea>/)?.[1]||'';}});
const loc={hash:''};let hIndex=0;const hEntries=[{state:null,hash:''}];const history={get state(){return hEntries[hIndex].state},pushState(state,_b,h){hEntries.splice(hIndex+1);hEntries.push({state,hash:h});hIndex++;loc.hash=h},replaceState(state,_b,h){hEntries[hIndex]={state,hash:h};loc.hash=h},back(){if(hIndex>0){hIndex--;loc.hash=hEntries[hIndex].hash;winHandlers.popstate();winHandlers.hashchange()}},forward(){if(hIndex<hEntries.length-1){hIndex++;loc.hash=hEntries[hIndex].hash;winHandlers.popstate();winHandlers.hashchange()}}};const doc={getElementById(id){return id==="academy-host"?{dataset:{apiBase:"http://test/api/v1"}}:null},querySelector(s){return {'#app':root,'#auth-dialog':auth,'#review-dialog':review,'#auth-body':authBody,'#review-body':reviewBody,'#toast':toast}[s]||nodes.get(s)||null},documentElement:{dataset:{}},activeElement:node(),addEventListener(k,v){const prev=handlers[k];handlers[k]=prev?async e=>{await prev(e);return v(e)}:v}};
let spoken=[],cancelCount=0;class Utterance {constructor(text){this.text=text}}
const synth={speak(u){spoken.push(u)},cancel(){cancelCount++},getVoices(){return [{lang:'en-US',voiceURI:'device-test',name:'Device test voice',localService:true}]}};
let runtimeFixture=[{version:21,enabled:false,guestEnabled:false}];let providerStatus=200;const requests=[];const profile={id:'test-user',displayName:'Yash Test',email:'test@example.test',level:'BEGINNER'};const mockFetch=async(url,opt={})=>{requests.push([url,opt]);let val={};let status=200;if(url.startsWith('/academy-v6/guest.json'))val=guest;else if(url.endsWith('/auth/v6/providers')){status=providerStatus;val={emailRegistration:true,google:true,github:true}}else if(url.endsWith('/public/runtimes'))val=runtimeFixture;else if(url.endsWith('/public/knowledge-check/mockito-doubles'))val=opt.method==='POST'?{score:100,feedback:[{correctOption:1,explanation:'Controlled response'}]}:[{prompt:'What is a stub?',optionA:'Database',optionB:'Controlled response',optionC:'Live integration',optionD:'Thread'}];else if(url.endsWith('/public/run'))val={status:{id:3,description:'Accepted'},stdout:'fixture output',stderr:'',compile_output:'',message:''};else if(url.endsWith('/learning/insights'))val={topics:[{slug:'collections',completed:true,latestScore:75,due:1}],coding:{attempted:1,solved:0}};else if(url.endsWith('/learning/reviews'))val=[{id:'review-fixture',slug:'collections',title:'Collections',prompt:'Which contract?',optionA:'A',optionB:'B',optionC:'C',optionD:'D'}];else if(url.endsWith('/learning/reviews/review-fixture'))val={correct:true,explanation:'Review fixture',completed:false,nextInDays:3};else if(url.endsWith('/practice/v7-idempotent-total/grade'))val={passed:4,total:4,feedback:[{case:1,passed:true,status:'Accepted'}]};else if(url.endsWith('/editorial/queue'))val=[{id:1,revision:1,title:'Example draft',status:'DRAFT',body:'Private evidence',source:'example',releaseNotes:'Evidence from provider'}];else if(url.includes('/public/lesson-updates/'))val=[{title:'Reviewed update <script>',body:'A reviewed note',revision:2,url:'https://dev.java/learn/'}];else if(url.endsWith('/capstones/progress'))val=[{project:'inventory-api',checkpoint:'run'}];else if(url.endsWith('/feedback')&&opt.method==='GET')val=[{id:'feedback-1',category:'CONTENT',rating:4,context:'Topic',detail:'<img src=x>',status:'NEW'}];else if(url.endsWith('/editorial/curriculum'))val=[{id:1,lesson:'Maven',sourceTitle:'Release',url:'https://github.com/apache/maven/releases/tag/test',evidence:'Private <img>',status:'PENDING',revision:1,reviewedText:''}];else if(url.endsWith('/editorial/health'))val={status:'SUCCESS',drafts:1,published:0,aiDraftEnabled:false};else if(url.endsWith('/editorial/community'))val=[{id:'fixture',title:'<img src=x>',body:'Post',category:'IDEA',status:'PENDING',author:'Reader',reports:0}];else if(url.endsWith('/auth/me'))val=profile;else if(url.endsWith('/academy/v6/content')){if(!opt.headers.Authorization){status=401;val={error:'Sign in required'}}else val=content}else if(url.endsWith('/academy/v6/state'))val={completed:['java-basics'],'v54-bookmarks':['lesson/21/java-basics']};else if(url.endsWith('/notebook'))val={notes:[]};else if(url.endsWith('/feed/mine')||url.endsWith('/public/community'))val=[];else if(url.endsWith('/discovery'))val={updates:[]};else if(url.endsWith('/auth/login'))val={token:'test-token',user:profile};else if(url.includes('/academy/v6/state/'))val={ok:true};else if(url.endsWith('/auth/logout'))val={ok:true};return {ok:status===200,status,json:async()=>val}};
const c={fetch:mockFetch,AbortSignal,URL,URLSearchParams,SpeechSynthesisUtterance:Utterance,document:doc,location:loc,history,window:{speechSynthesis:synth,scrollY:0,scrollTo(x){this.scrollY=x.top||0},addEventListener(k,v){winHandlers[k]=v}},sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},console,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){}};vm.createContext(c);(async()=>{await vm.runInContext('(async()=>{'+script+'\nglobalThis.evalAcademy=(x)=>eval(x);})()',c);const run=s=>c.evalAcademy(s);const eq=(expr,val)=>assert.equal(run(expr),val,expr);const nav=r=>run(`navigate(${JSON.stringify(r)})`);const act=(a,d={})=>run(`handleAction(${JSON.stringify(a)},{dataset:${JSON.stringify(d)}})`);const has=(str,t)=>assert(str.includes(t),`missing ${t}`);const gate=t=>{assert(auth.open);has(authBody.innerHTML,t)};let tests=0;const pass=s=>{tests++;console.log('PASS',s)};


has(root.innerHTML,'From first line');has(root.innerHTML,'Java<span> Brew</span>');eq('session',null);eq('BANK.length',1017);eq('BANK.filter(b=>b.grading==="runner-required").length',24);eq('Object.keys(CATALOG).length',198);eq('MODULES.length',13);has(root.innerHTML,'993');assert(!requests.some(([p])=>p.endsWith('/academy/v6/content')||p.endsWith('/academy/v6/state')));pass('guest homepage and audited public counts with no private fetch');
const pub=['courses','course/21','course/27','module/21/core-java','lesson/21/collections','foundation/bytecode','dsa-topic/binary','paths','roadmaps','practice-hub','practice/all/Beginner','challenge/21/duplicate-transactions','career','detail/system-design','detail/interview','detail/projects','detail/mock','explore','knowledge','studio/bug','studio/predict','detail/evolution','detail/community','detail/playground','search',...['about','faq','contact','privacy','terms','status'].map(x=>'policy/'+x)];
for(const r of pub){nav(r);eq('route',r);assert(!auth.open,r);has(root.innerHTML,'<h1>');assert(!root.innerHTML.includes('Open Lesson')&&!root.innerHTML.includes('Public lesson'),r)}pass(pub.length+' public destinations and tagless pages');
nav('course/27');has(root.innerHTML,"What's new in Java 27");nav('lesson/27/java27-structured-concurrency');eq('route','lesson/27/java27-structured-concurrency');nav('practice/27/All');eq('route','practice/27/All');pass('Java 27 course, lesson and practice routes published');
const lessonRoutes=run('RELEASED_EDITIONS.flatMap(e=>Object.keys(CATALOG).filter(k=>CATALOG[k].min<=e.v).map(k=>"lesson/"+e.v+"/"+k))');
for(const r of lessonRoutes){nav(r);eq('route',r);has(root.innerHTML,'<h1>');assert(!auth.open,r)}pass(lessonRoutes.length+' released-edition lesson routes render for guests');
const challengeRoutes=run('BANK.map(b=>"challenge/"+Math.max(21,b.min)+"/"+b.id)');
for(const r of challengeRoutes){nav(r);has(root.innerHTML,'Acceptance criteria');assert(!auth.open,r)}pass(challengeRoutes.length+' public practice problem routes');
const addRoutes=run('foundationIds.map(k=>"foundation/"+k).concat(DSA_IDS.map(k=>"dsa-topic/"+k),Object.keys(STUDIOS).map(k=>"studio/"+k),Object.keys(LLD).map(k=>"lld-topic/"+k),Object.keys(PATHS).map(k=>"path/"+k),Object.keys(REFERENCES).map(k=>"reference/"+k),Object.keys(DEEP).map(k=>"deep-topic/"+k),Object.keys(PROJECTS).map(k=>"project/"+k),Object.keys(NEW_CHALLENGES).map(k=>"challenge-preview/"+k))');
for(const r of addRoutes){nav(r);has(root.innerHTML,'<h1>');assert(!auth.open,r)}pass(addRoutes.length+' foundations, DSA, studios, paths, references and additional tasks');
nav('search');const search=run('searchResults("HashMap")');assert(search.includes('data-route='));assert(run('searchResults("zzzz_not_a_topic")').includes('No matches'));nodes.get('#global-q').value='HashMap';await handlers.input({target:{id:'global-q',value:'HashMap'}});const match=nodes.get('#global-results').innerHTML.match(/data-route="([^"]+)"/)[1];nav(match);act('nav-back');eq('route','search');eq('document.querySelector("#global-q").value','HashMap');await handlers.keydown({ctrlKey:true,metaKey:false,key:'k',preventDefault(){}});eq('route','search');pass('public search, empty state, keyboard shortcut and restored query');
nav('studio/bug');act('studio-choice',{choice:'1'});act('studio-check');nav('lesson/21/object-contract');act('nav-back');eq('route','studio/bug');eq('choice','1');eq('showStudioAnswer',true);
nav('foundation/bytecode');act('lesson-tab',{tab:'visual'});act('diagram-next');eq('step',1);has(root.innerHTML,'Editorial review date not recorded');has(root.innerHTML,'Report a content issue');has(root.innerHTML,'min read');pass('contextual Back, lesson controls, review and reading metadata');
const privateRoutes=['dashboard','account','detail/notebook','detail/tutor','detail/portfolio','revision','bookmarks'];
for(const r of privateRoutes){nav(r);gate('CONTINUE TO'.replace('CONTINUE TO',r==='dashboard'?'AFTER SIGN-IN':'CONTINUE TO'));eq('route','foundation/bytecode');act('close-auth')}
const writes=requests.filter(([p,o])=>['POST','PUT','DELETE'].includes(o.method)).length;
for(const a of ['complete-foundation','bookmark-toggle','project-check','choose-goal','runner-run','runner-grade','guided-review','community-submit','save-draft']){assert(await run('liveAction('+JSON.stringify(a)+',{dataset:{}})'));assert(auth.open,a);has(authBody.innerHTML,'requires a free account');eq('route','foundation/bytecode');act('close-auth');eq('step',1)}
assert.equal(requests.filter(([p,o])=>['POST','PUT','DELETE'].includes(o.method)).length,writes);pass('private route/action guards: no guest account writes or execution requests');
await run("liveAction('bookmark-toggle',{dataset:{}})");gate('Bookmarking this topic');await run("signIn({token:'test-token'})");eq('route','foundation/bytecode');eq('step',1);eq('session.displayName','Yash Test');eq('completed.includes("java-basics")',true);pass('verified backend session, original progress hydration and exact return');
nav('lesson/21/collections');await run("liveAction('complete-lesson',{dataset:{}})");assert(requests.some(([p,o])=>p.endsWith('/academy/v6/lesson/complete')&&o.headers.Authorization==='Bearer test-token'));eq('completed.includes("collections")',true);await run("liveAction('bookmark-toggle',{dataset:{}})");assert(requests.some(([p,o])=>p.endsWith('/academy/v6/lesson/bookmark')&&o.headers.Authorization==='Bearer test-token'));await run('saveQueue');pass('registered completion and bookmark use real API contracts');
nav('challenge/21/duplicate-transactions');nodes.get('#editor').value='class DraftExample {}';await run("liveAction('save-draft',{dataset:{}})");assert(requests.some(([p,o])=>p.endsWith('/academy/v6/state/v61-drafts')&&o.method==='PUT'&&JSON.parse(o.body)['draft-duplicate-transactions']==='class DraftExample {}'));eq('stateCache["v61-drafts"]["draft-duplicate-transactions"]','class DraftExample {}');eq('getStore("draft-duplicate-transactions",null)','class DraftExample {}');pass('explicit account draft sync with isolated account key');
await run('logout()');eq('session',null);assert(run('getStore("draft-duplicate-transactions",null)')!=='class DraftExample {}');assert(run('typeof CATALOG.collections.markdown==="string"'));eq('completed.length',0);assert(requests.some(([p])=>p.endsWith('/auth/logout')));pass('logout clears private state but public lessons remain available');
nav('detail/playground');nodes.get('#editor').value='edited source';act('example-output');has(nodes.get('#execution-output').textContent,'Your edited code was not executed');eq('document.querySelector("#editor").value','edited source');act('reset-example');has(nodes.get('#editor').value,'Hello, Java!');pass('guest playground expected output is never presented as execution');
nav('challenge/21/duplicate-transactions');act('challenge-hint');eq('challengeHint',1);act('challenge-answer');eq('challengeAnswer',true);has(root.innerHTML,'Reference solution');pass('guest hints and reference solutions');
nav('home');has(root.innerHTML,'Recently viewed');act('clear-recent');assert(!root.innerHTML.includes('Recently viewed'));act('theme');eq('theme','light');pass('recent topics, clear history and theme');
nav('policy/privacy');has(root.innerHTML,'Accounts store identity details');assert(!root.innerHTML.includes('offline simulations'));nav('policy/about');has(root.innerHTML,'independent learning project');nav('policy/faq');has(root.innerHTML,'<details');nav('policy/contact');has(root.innerHTML,'confidential support address');pass('trust copy describes actual early-access data flows');
nav('lesson/21/mockito-doubles');act('lesson-tab',{tab:'visual'});has(root.innerHTML,'bespoke-scene');has(root.innerHTML,'PriceService');has(root.innerHTML,'v62-player');assert(!root.innerHTML.includes('narration-panel'));act('diagram-next');has(root.innerHTML,'Invoke the service');pass('topic-specific visual and compact player with captions');
for(const id of run('Object.keys(CATALOG).filter(id=>CATALOG[id].min===27)')){nav('lesson/27/'+id);act('lesson-tab',{tab:'visual'});has(root.innerHTML,'bespoke-scene');has(root.innerHTML,'Transcript & chapters');has(root.innerHTML,'Official feature reference');assert(run('currentVisual().stages.length')===4)}pass('nine Java 27 topic-specific visual scenes and source links');
nav('lesson/21/mockito-doubles');act('lesson-tab',{tab:'check'});await run('ensureKnowledge()');for(let j=0;j<10;j++)await Promise.resolve();has(root.innerHTML,'What is a stub?');await run("liveAction('knowledge-pick',{dataset:{q:'0',choice:'1'}})");await run("liveAction('knowledge-submit',{dataset:{},disabled:false})");has(root.innerHTML,'100%');has(root.innerHTML,'Controlled response');assert(requests.some(([p,o])=>p.endsWith('/public/knowledge-check/mockito-doubles')&&o.method==='POST'&&JSON.parse(o.body).answers[0]===1&&!o.headers.Authorization));pass('guest scored assessment uses backend response and explicit selected answers');
nav('detail/playground');
runtimeFixture=[{version:21,enabled:false,guestEnabled:false}];await run("liveAction('playground-run',{dataset:{}})");has(nodes.get('#execution-output').textContent,'No code was executed');
runtimeFixture=[{version:21,enabled:true,guestEnabled:false,provider:'jdoodle',sharedRemaining:15}];await run("liveAction('playground-run',{dataset:{}})");assert(auth.open);act('close-auth');
runtimeFixture=[{version:21,enabled:true,guestEnabled:true,provider:'jdoodle',sharedRemaining:15}];await run("liveAction('playground-run',{dataset:{}})");has(nodes.get('#execution-output').textContent,'fixture output');assert(requests.some(([p,o])=>p.endsWith('/public/run')&&o.method==='POST'&&!o.headers.Authorization));pass('runner disabled, sign-in-required and opt-in guest execution (mock provider response)');
for(let j=0;j<10;j++)await Promise.resolve();
runtimeFixture=[{version:21,enabled:true,guestEnabled:true,provider:'jdoodle',sharedRemaining:0}];
await run('loadRuntimes()');has(nodes.get('#runner-state').textContent,'JDoodle configured · 0 shared runs remaining');
const priorRuns=requests.filter(([p,o])=>p.endsWith('/public/run')&&o.method==='POST').length;
await run("liveAction('playground-run',{dataset:{}})");has(nodes.get('#execution-output').textContent,'shared execution budget is exhausted');assert.equal(requests.filter(([p,o])=>p.endsWith('/public/run')&&o.method==='POST').length,priorRuns);pass('JDoodle shared quota display and zero-budget execution guard');
nav('install');has(root.innerHTML,'Add to Home Screen');has(root.innerHTML,'Offline reading');
nav('lesson/21/collections');has(root.innerHTML,'Production case study');
nav('journal');has(root.innerHTML,'Brew Journal');run("journalRows=[{id:1,title:'<script>bad</script>',body:'<img src=x>',url:'javascript:alert(1)',revision:1}];journalError=''");const journal=run('journalMarkup()');has(journal,'&lt;script&gt;');assert(!journal.includes('javascript:'));assert(!journal.includes('<img src=x>'));
pass('installation instructions, original case study, and escaped approved journal rendering');
nav('atlas');has(root.innerHTML,'Engineering atlas');has(root.innerHTML,'All field guides');for(const k of run('Object.keys(V7_CONTENT.guides)')){nav('field-guide/'+k);has(root.innerHTML,'Acceptance criteria');assert(!auth.open)};for(const k of run('Object.keys(V7_LABS)')){nav('incident/'+k);has(root.innerHTML,'Run model');assert(!auth.open)};pass('8 atlas lanes, 13 field guides, 6 incident lab routes public');
eq('v7Simulation("retry",10,3,2).metrics[0][1]',60);eq('v7Simulation("concurrency",50,10,100).metrics[1][1]',500);eq('v7Simulation("cache",100,80,15).metrics[2][1]',-5);eq('v7Simulation("transaction",5,4,4).metrics[2][1]',1);nav('incident/retry');await run("v7Action('v7-mitigate',{dataset:{choice:'0'}})");assert(nodes.get('#v7-lab-feedback').innerHTML.length>0);pass('deterministic incident calculations and interactive feedback');
nav('insights');assert(auth.open);await run("signIn({token:'test-token'})");nav('insights');await run('v7LoadEvidence(true)');for(let i=0;i<10;i++)await Promise.resolve();has(run('v7EvidenceMarkup()'),'75');nav('revision');await run('v7LoadReviews(true)');for(let i=0;i<10;i++)await Promise.resolve();has(run('v7ReviewMarkup()'),'Which contract?');await run("v7SubmitReview({dataset:{id:'review-fixture',option:'1'}})");has(run('v7ReviewMarkup()'),'Scheduled again in 3');pass('authenticated evidence and saved spaced review');
nav('challenge-preview/idempotent-total');nodes.get('#new-code').value='class Solution {}';await run("liveAction('save-draft',{dataset:{}})");eq('getStore("draft-v6-idempotent-total",null)','class Solution {}');await run("liveAction('runner-grade',{dataset:{}})");has(nodes.get('#execution-output').textContent,'Passed 4 / 4');assert(requests.some(([p,o])=>p.endsWith('/practice/v7-idempotent-total/grade')&&o.headers.Authorization==='Bearer test-token'));pass('additional coding route uses actual coding id and account draft key');
nav('editorial');await run('ensureEditorial(true)');for(let i=0;i<20;i++)await Promise.resolve();has(run('editorialMarkup()'),'Save draft');has(run('v7EditorialHealth()'),'SUCCESS');await run('loadModeration()');has(nodes.get('#v7-mod-queue').innerHTML,'&lt;img');await run('logout()');eq('v7EvidenceOwner','');eq('v7ReviewOwner','');pass('owner UI evidence, moderation escaping, and logout private state reset');

nav('engineering-hub');has(root.innerHTML,'Engineering learning map');for(const k of run('Object.keys(PLUS_CONTENT)')){nav('masterclass/'+k);has(root.innerHTML,'Hands-on exercise');assert(!auth.open);has(root.innerHTML,'Primary reference')};for(const k of run('Object.keys(PLUS_PROJECTS)')){nav('capstone/'+k);has(root.innerHTML,'Download complete project');has(root.innerHTML,'Checkpoint evidence');assert(!auth.open)}
eq('Object.keys(NEW_CHALLENGES).length',36);has(run('verifiedChallengeMarkup("cache","Advanced")'),'Count LRU cache misses');assert(!run('verifiedChallengeMarkup("cache","Beginner")').includes('Count LRU cache misses'));pass('38 applied masterclasses, 4 source capstones, 36 additional coding tasks and filtering');
nav('lesson/21/rest-idempotency');has(root.innerHTML,'Idempotency as an API contract');await run("plusAction('plus-updates',{dataset:{}})");has(nodes.get('#plus-updates').innerHTML,'&lt;script&gt;');assert(!nodes.get('#plus-updates').innerHTML.includes('<script>'));
nav('feedback');has(root.innerHTML,'Sign in to send feedback');await run("plusAction('plus-signin',{dataset:{}})");assert(auth.open);await run("signIn({token:'test-token'})");eq('route','feedback');await run("plusAction('plus-feedback-load',{dataset:{}})");has(nodes.get('#plus-feedback-list').innerHTML,'&lt;img');nav('capstone/inventory-api');await run('plusLoadProgress()');for(let j=0;j<10;j++)await Promise.resolve();has(run('plusProgressMarkup("inventory-api")'),'1 / 5');nav('review-center');await run("plusAction('plus-review-load',{dataset:{}})");has(nodes.get('#plus-review-results').innerHTML,'Private &lt;img&gt;');await run('logout()');eq('plusOwner','');eq('plusProgress.length',0);pass('published addenda escaping, authenticated private feedback, account-scoped checkpoints, review evidence and logout isolation');
nav('path/beginner');eq('nextPathStep(PATHS.beginner)','foundation/'+run('foundationIds[0]'));
nav('incident/retry');has(root.innerHTML,'Run model');assert(!nodes.get('#v7-model').dataset.run);
for(const [i,value] of [10,3,2].entries())nodes.get('#v7-param-'+i).value=String(value);
await run("v7Action('v7-simulate',{dataset:{}})");has(nodes.get('#v7-model').innerHTML,'Model run #1 complete');has(nodes.get('#v7-model').innerHTML,'60');
nodes.set('#lab-run-status',node());nodes.get('#v7-param-1').value='1';run('v71MarkLabStale()');has(nodes.get('#lab-run-status').textContent,'stale');
await run("v7Action('v71-compare',{dataset:{}})");has(nodes.get('#v7-model').innerHTML,'Previous baseline');has(nodes.get('#v7-model').innerHTML,'Model run #2 complete');
pass('explicit incident execution, stale inputs, baseline comparison and foundation path continuation');
// v7.2: default visual-first workspace, all public DSA routes, model validation and exact Back.
nav('dsa');has(root.innerHTML,'84 custom-input labs');has(root.innerHTML,'brew-dsa-chapter');
for(const id of run('DSA_IDS')){
 nav('dsa-topic/'+id);eq('lessonTab','visual');has(root.innerHTML,'State explorer');has(root.innerHTML,'Java reference');
 const n=run('currentVisual().stages.length');assert(n>0,id);
 for(let k=0;k<n;k++){run('step='+k+';render()');has(root.innerHTML,'Step '+(k+1)+' of '+n)}
}
pass('all 84 DSA topics default to visual workbench and every authored/computed state renders');
nav('dsa-topic/binary');nodes.get('#lab-values').value='1,3,5,7,9';nodes.get('#lab-param').value='7';act('lab-build');
eq('sceneOverride.result',3);act('diagram-next');eq('step',1);has(root.innerHTML,'aria-current="step"');
nav('dsa-topic/window-fixed');act('nav-back');eq('route','dsa-topic/binary');eq('sceneOverride.result',3);eq('step',1);
nodes.get('#lab-values').value='7,1';nodes.get('#lab-param').value='2';act('lab-build');has(nodes.get('#brew-dsa-input-status').textContent,'sorted');eq('sceneOverride.result',3);
act('lab-reset');eq('sceneOverride',null);eq('step',0);eq('currentVisual().trace.result',5);
pass('custom input, code highlight, invalid input feedback, reset and exact Back preserve trace');
const trace=(id,a,p='')=>JSON.parse(run('JSON.stringify(v72Trace('+JSON.stringify(id)+','+JSON.stringify(a.join(','))+','+JSON.stringify(String(p))+'))'));
const cases=[[1],[4,3,2,1],[2,2,-3,0,2],[-9,-7,-3],[0,0,0],[-4,7,-2,4,-9,8]];
let seed=721;for(let i=0;i<35;i++){seed=(seed*16807)%2147483647;const a=Array.from({length:1+seed%10},()=>{seed=(seed*16807)%2147483647;return seed%21-10});cases.push(a)}
for(const a of cases){
 const sorted=[...a].sort((x,y)=>x-y);
 for(const id of ['bubble','insertion','selection'])assert.deepEqual(trace(id,a).result,sorted,id);
 for(const target of [a[0],a[a.length-1],2000]){const t=trace('binary',sorted,target).result;assert(t===-1?!sorted.includes(target):sorted[t]===target);}
 for(const target of [0,3,-7,100]){const expect=a.some((x,i)=>a.some((y,j)=>j>i&&x+y===target));assert.equal(trace('two-pointers',sorted,target).result,expect);}
 for(const k of [1,a.length,Math.max(1,Math.floor(a.length/2))]){const sums=Array.from({length:a.length-k+1},(_,i)=>a.slice(i,i+k).reduce((x,y)=>x+y,0));assert.equal(trace('window-fixed',a,k).result,Math.max(...sums));}
 let best=-Infinity;for(let i=0;i<a.length;i++)for(let j=i+1;j<=a.length;j++)best=Math.max(best,a.slice(i,j).reduce((x,y)=>x+y,0));assert.equal(trace('kadane',a).result,best);
 assert.deepEqual(trace('prefix',a).result,[0,...a.map((_,i)=>a.slice(0,i+1).reduce((x,y)=>x+y,0))]);
 assert.deepEqual(trace('stack',a).result,[...a].reverse());assert.deepEqual(trace('queue',a).result,a);assert.deepEqual(trace('hashset',a).result,[...new Set(a)]);
 for(const id of Object.keys(run('V72_LABS'))){const cfg=run('V72_LABS['+JSON.stringify(id)+']');const t=trace(id,['binary','two-pointers'].includes(id)?sorted:a,cfg.label?(id==='window-fixed'?1:0):'');assert(t.states.every(x=>x.line>=0&&x.line<cfg.code.length&&x.marks.every(n=>n>=0&&n<x.values.length))); }
}
assert.throws(()=>trace('window-fixed',[1],2));assert.throws(()=>trace('binary',[2,1],1));assert.throws(()=>run('v72Trace("bubble","<script>")'));
pass('11 computed labs match independent reference results across 41 deterministic edge/random input sets');

const extra=(id,input,param='')=>JSON.parse(run('JSON.stringify(extraDsaTrace('+[id,String(input),String(param)].map(JSON.stringify).join(',')+'))'));
const engResult=(id,input,param)=>JSON.parse(run('JSON.stringify(engTrace('+[id,String(input),String(param)].map(JSON.stringify).join(',')+'))'));
eq('Object.keys(V72_EXTRA).length',73);
for(const id of run('Object.keys(V72_EXTRA)')){
 const cfg=run('V72_EXTRA['+JSON.stringify(id)+']'),t=extra(id,cfg.input,cfg.param);
 assert(t.states.length>=2&&t.states.length<=250,id);assert(Object.hasOwn(t,'result'),id);
 assert(t.states.every(x=>x.marks.every(i=>i>=0&&i<x.values.length)),id);
}
for(const a of cases){
 for(const id of ['merge','quick','heap-sort'])assert.deepEqual(extra(id,a.join(',')).result,[...a].sort((x,y)=>x-y),id);
}
for(const [id,input,param,expected] of [
 ['rotate','1,2,3,4,5','2',[4,5,1,2,3]],['lru','1,2,1,3,2,4','2',5],
 ['coin','1,3,4','6',2],['knapsack','2,3,3,4,4,7','5',7],
 ['edit-distance','kitten','sitting',3],['lcs','abcde','ace',3],['lis','3,1,5,2,6,4','',3],
 ['fenwick','3,1,4,2,5','4',10],['segment','3,1,4,2,5','4',10],['kmp','ababcababa','aba',[0,5,7]],['rolling-hash','ababcababa','aba',[0,5,7]],['z-algorithm','ababcababa','aba',[0,5,7]]
]) assert.deepEqual(extra(id,input,param).result,expected,id);
assert.throws(()=>extra('dijkstra','0:1:-1','0'));assert.throws(()=>extra('subsets','1,2,3,4,5,6,7,8,9',''));
pass('73 new default traces validate bounded states and independent algorithm examples');
const mapped=run('Object.keys(ENGINEERING_ROUTE).filter(id=>CATALOG[id]||FOUNDATION[id])');
for(const id of mapped){
 const cfg=run('ENGINEERING_LABS[ENGINEERING_ROUTE['+JSON.stringify(id)+']]'),result=engResult(id,cfg.input,cfg.param);
 assert(result.states.length>0&&Object.hasOwn(result,'result'),id);
 const dest=run('Boolean(FOUNDATION['+JSON.stringify(id)+'])')?'foundation/'+id:'lesson/27/'+id;
 nav(dest);act('lesson-tab',{tab:'visual'});has(root.innerHTML,'Interactive model');
 for(let j=0;j<result.states.length;j++){run('step='+j+';render()');has(root.innerHTML,'Step '+(j+1)+' of '+result.states.length)}
}
for(const [id,input,param,expected] of [
 ['gc','3','3',{reachable:false}],['gc','3','2',{reachable:true}],
 ['threads','6','0',{counter:1,expected:6,lost:5}],['threads','6','1',{counter:6,expected:6,lost:0}],
 ['jpa-fetching-nplusone','8','0',9],['jpa-fetching-nplusone','8','1',1],
 ['jpa-transactions','4','0',0],['jpa-transactions','4','1',4],
 ['kafka-partitions','1,2,3,4','2',[[2,4],[1,3]]],['rate-limiting','10','3',{accepted:3,rejected:7}],
 ['spring-security','0','0',401],['spring-security','1','0',403],['spring-security','1','1',200]
])assert.deepEqual(engResult(id,input,param).result,expected,id);
assert.throws(()=>engResult('gc','2','3'));
pass(mapped.length+' mapped engineering route models and independent contrasting scenario outcomes');
nav('foundation/gc');act('lesson-tab',{tab:'visual'});run('changeLanguage("te")');has(root.innerHTML,'Bundled translated narration');assert.notEqual(run('captionInfo(currentVisual()).lang'),'en');
nav('dsa-topic/binary');has(root.innerHTML,'English fallback');await run('enableTranslation()');has(run('translationStatus'),'not available');
run('window.Translator={availability:async()=>"available",create:async()=>({translate:async s=>"translated fixture "+s,destroy(){}})}');await run('enableTranslation()');eq('captionInfo(currentVisual()).lang','te');has(run('captionInfo(currentVisual()).text'),'translated fixture');
run('changeLanguage("en")');eq('captionInfo(currentVisual()).lang','en');pass('language preference, bundled caption, unsupported browser fallback, mock translation and English reset');
providerStatus=503;await run('refreshProviderStatus(true)');eq('providerState','error');eq('Object.keys(providers).length',0);
providerStatus=200;await run('refreshProviderStatus(true)');eq('providerState','ready');eq('providers.google',true);pass('sign-in provider status failure and recovery');


// v7.2.2: every lesson visual entry point, actual model-specific scenes and narration.
for(const id of run('Object.keys(CATALOG)')){
 const edition=run('Math.max(21,CATALOG['+JSON.stringify(id)+'].min||8)');
 nav('lesson/'+edition+'/'+id);act('lesson-tab',{tab:'visual'});
 has(root.innerHTML,'classroom-workbench');has(root.innerHTML,'Teacher’s explanation');
 const n=run('currentVisual().stages.length');for(let j=0;j<n;j++){run('step='+j+';render()');assert(run('sourceStep(currentVisual()).trim().length')>12,id)}
}
for(const id of run('foundationIds')){nav('foundation/'+id);act('lesson-tab',{tab:'visual'});has(root.innerHTML,'classroom-workbench');has(root.innerHTML,'Teacher’s explanation')}
nav('lesson/21/spring-di');act('lesson-tab',{tab:'visual'});has(root.innerHTML,'classroom-di');has(root.innerHTML,'Spring ApplicationContext');has(run('sourceStep(currentVisual())'),'order service');
nodes.get('#lab-values').value='3';nodes.get('#lab-param').value='0';act('eng-build');act('diagram-next');has(root.innerHTML,'Repository missing');has(run('sourceStep(currentVisual())'),'fails to initialize');assert.equal(run('currentVisual().trace.result'),false);
nodes.get('#lab-param').value='1';act('eng-build');run('step=currentVisual().stages.length-1;render()');assert.equal((root.innerHTML.match(/classroom-wire-branch wired/g)||[]).length,3);has(run('sourceStep(currentVisual())'),'All 3');
for(const [id,marker] of [['bubble','diagram-sort-bar'],['binary','classroom-array'],['window-fixed','classroom-array'],['matrix','classroom-matrix'],['edit-distance','classroom-dp-table'],['bst','Binary search tree'],['graph-bfs','classroom-graph'],['stack','classroom-stack'],['queue','classroom-queue'],['linked-list','classroom-chain'],['bits','classroom-bit-display'],['intervals','classroom-intervals']]){
 nav('dsa-topic/'+id);has(root.innerHTML,marker);has(root.innerHTML,'Teacher’s explanation');
}
nav('dsa-topic/strings');has(root.innerHTML,'␣');nav('dsa-topic/graph-bfs');has(root.innerHTML,'Current distance estimates');
const dp=extra('edit-distance','kitten','sitting');assert.equal(dp.states.at(-1).matrix.at(-1).at(-1),3);
const sourceCss=require('node:fs').readFileSync('public/academy-v6/academy.css','utf8');has(sourceCss,'last-child:nth-child(odd){grid-column:1/-1}');
pass('v7.2.2 classroom entry points, DI success/failure, distinct DSA layouts, DP snapshot, space and odd-grid fix');
// v7.2.3: ordered sections retain the canonical curriculum and all edition restrictions.
for(const m of guest.MODULES){
 const ids=run('JSON.stringify(MODULES.find(m=>m.id==='+JSON.stringify(m.id)+').topics.map(t=>t.id))');
 assert.deepEqual(JSON.parse(ids).sort(),m.topics.map(t=>t.id).sort(),m.id);
 for(const v of [8,11,17,21,25,27]){
  const groups=JSON.parse(run('JSON.stringify(moduleGroups(MODULES.find(m=>m.id==='+JSON.stringify(m.id)+'),'+v+'))'));
  assert(groups.every(g=>g.title!=='Additional topics'),m.id);
  const actual=groups.flatMap(g=>g.topics.map(t=>t.id));
  assert.equal(new Set(actual).size,actual.length,m.id);
  assert.deepEqual(actual.sort(),m.topics.filter(t=>t.min<=v).map(t=>t.id).sort(),m.id+' '+v);
 }
}
eq('DSA_UNITS.length',14);eq('new Set(DSA_UNITS.flatMap(([, ,rows])=>rows.map(r=>r[0]))).size',84);
eq('moduleGroups(MODULES.find(m=>m.id==="system-design"),21).length',7);
nav('module/21/core-java');has(root.innerHTML,'Language essentials');has(root.innerHTML,'Generics and collections');assert(root.innerHTML.indexOf('Language essentials')<root.innerHTML.indexOf('Object-oriented design'));
nav('lesson/21/java-basics');has(root.innerHTML,'curriculum-sidebar-group');has(root.innerHTML,'aria-current="page"');has(run('lessonNeighbors()'),'lesson/21/java-types');
for(const [dest,marker] of [['foundation/gc','ROOT REFERENCES'],['foundation/bytecode','Source to execution'],['lesson/21/spring-di','Spring dependency wiring'],['lesson/21/spring-security','Authentication and authorization'],['lesson/21/streams-lambdas','Stream pipeline']]){
 nav(dest);act('lesson-tab',{tab:'visual'});assert(root.innerHTML.includes('diagram-canvas'),dest);has(root.innerHTML,marker);
}
nav('dsa-topic/binary');has(root.innerHTML,'Indexed array with operation pointers');act('diagram-next');has(root.innerHTML,'diagram-pointer');
nav('dsa-topic/bubble');has(root.innerHTML,'Sorting values by position');
pass('v7.2.3 curriculum coverage, edition ordering, next lesson and topology-based diagrams');
// v7.3 curriculum coverage, graph and compatibility integrity.
eq('Object.keys(ROADMAP_TRACKS).length',12);
eq('new Set(ROADMAP_STAGES.flatMap(x=>x[2])).size',12);
eq('Object.values(ROADMAP_TRACKS).flatMap(t=>t.modules||[]).length',13);
assert(run('Object.values(ROADMAP_TRACKS).every(t=>t.requires.every(r=>Object.hasOwn(ROADMAP_TRACKS,r)))'));
assert(run('Object.keys(ROADMAP_TRACKS).every(k=>trackTopicRoutes(k).every(valid))'));
assert(run('Object.values(ROADMAP_TRACKS).every(t=>(t.links||[]).every(l=>valid(l[1])))'));
assert(run('Object.keys(CATALOG).every(id=>valid(topicRoute(id)))'));
for(const k of run('Object.keys(ROADMAP_TRACKS)')){nav('track/'+k);has(root.innerHTML,'How this connects to Java');assert(!auth.open)}
for(const e of [8,11,17,21,25,27]){nav('course/'+e);assert(!root.innerHTML.includes('data-route="module/'));assert(!auth.open)}
nav('course/21');has(root.innerHTML,'Virtual threads');assert(!root.innerHTML.includes('data-route="lesson/21/spring-di"'));
nav('lesson/8/generics-enums-records');has(root.innerHTML,'record example requires Java 16');
nav('roadmaps');has(root.innerHTML,'Your Java engineering roadmap');
pass('v7.3 12 roadmap tracks, 13 modules, existing topic links, public access and release isolation');
console.log('ALL '+tests+' release runtime test groups passed (mock HTTP/DOM; not live backend or browser verification).');
})().catch(e=>{console.error(e);process.exitCode=1});
