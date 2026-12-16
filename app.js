(() => {
'use strict';
const $=s=>document.querySelector(s);
const main=$('#main'),overlay=$('#overlay');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 moon:'M20.8 14A9.1 9.1 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.5 1.5M18.5 18.5 20 20M20 4l-1.5 1.5M5.5 18.5 4 20',
 book:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15',
 labs:'M8 3h8m-6 0v7L3 20q0 1 2 1h14q2 0 2-1L14 10V3M7 15h10',
 folder:'M3 5q0-1 1-1h6l2 3h8q1 0 1 1v11q0 1-1 1H4q-1 0-1-1Zm0 5h18',
 work:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 4 18 0M12 12v3',
 down:'m6 9 6 6 6-6',right:'m9 5 7 7-7 7',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
 spark:'M10 2c0 6 2.4 9 8 9-5.6 0-8 3-8 10 0-7-2.4-10-8-10 5.6 0 8-3 8-9Zm9 0v5m-2.5-2.5h5M19 16v5m-2.5-2.5h5',
 message:'M4 4h16q1 0 1 1v11q0 1-1 1H9l-5 4v-4H3V5q0-1 1-1ZM7 9h10m-10 4h6',
 edit:'m4 16-1 5 5-1L21 7l-4-4ZM14 6l4 4',
 chart:'M4 3v17h17M9 15v-4m5 4V5m5 10V8',
 board:'M9 5H5v16h14V5h-4m-6-2h6v5H9zM8 14l3 3 5-6',
 megaphone:'M4 10h5l11-5v14L9 14H4a2 2 0 0 1 0-4ZM9 10v4m-4 0 2 6h4l-2-6',
 note:'M5 3h10l4 4v14H5ZM9 11h6m-6 4h4M14 3v5h5',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 copy:'M9 8h11v13H9zM15 5V3H4v13h2',
 check:'m5 12 5 5L20 6',plus:'M12 5v14M5 12h14',x:'M5 5l14 14M5 19 19 5',
 bulb:'M8 17c0-3-3-3-3-8a7 7 0 0 1 14 0c0 5-3 5-3 8ZM9 21h6M12 16v-4M9 9l3 3 3-3',
 save:'M5 3h14v18l-7-5-7 5Z',focus:'M3 12a9 9 0 1 1 18 0 9 9 0 1 1-18 0ZM8 12a4 4 0 1 1 8 0 4 4 0 1 1-8 0Z',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
 play:'M6 4l13 8-13 8Z',
 sliders:'M4 7h9m4 0h3M4 17h3m4 0h9M15 4.5v5M9 14.5v5',
 send:'M4 12 20 4l-5 16-3.5-6.5ZM11.5 13.5 20 4',
};
function icon(key,cls=''){return '<svg aria-hidden="true" class="ico '+cls+'" viewBox="0 0 24 24" fill="'+(key==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>'}
const tint=(key,color='rose')=>'<span class="tint '+color+'">'+icon(key)+'</span>';
const button=(act,title,cls='btn',ic='',data='')=>'<button type="button" class="'+cls+'" data-do="'+act+'" data-val="'+esc(data)+'">'+(ic?icon(ic):'')+title+'</button>';
const link=(dest,title,cls='btn alt small',ic='')=>'<a class="'+cls+'" href="#'+dest+'">'+(ic?icon(ic):'')+title+'</a>';
const ext=(url,title,cls='link')=>'<a class="'+cls+'" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(title)+'</a>';
const clsactive=condition=>condition?' aria-current="page"':'';
const tips=['Say what a model does in your own words before you open a chat. If you can explain it, you’ll know when to double-check it.','One topic per chat. When a chat gets long, ask for a summary and start fresh.','Start with the fast model. Move up only when the task has several steps.','When a reply disappoints, ask which part of the prompt was missing: role, context, task, format or constraints.','Save every prompt that works. A reliable template is worth more than a clever one-off.','Do the counting yourself, then let the assistant explain and challenge it.','A source counts only after you open it and find the claim there.','Read each résumé bullet aloud. Keep claims you can back up with a real example.'];
const weeks=window.course,lessons=weeks.flatMap(w=>w.lessons);
// The hosted web page runs in a sandbox with no downloads, printing or pop-up dialogs, so it copies text instead.
const web=window.webBuild===true;
const key='ai-learning-mariah:v2',oldKey='ai-learning-mariah:v1',COURSE=2;
let migrated=false; // set when saved work from the earlier curriculum was carried over on this load
// All personal work stays in this browser. Portable exports start with blank progress.
const empty=()=>({version:1,done:[],answers:{},notes:{},saved:[],opened:0,jobs:[],labs:{flights:{},project:{},campaign:{}},portfolio:{guide:{},story:{},memo:{},plan:{},marketing:{}},spots:{},live:{},assistant:'',modes:{samples:true,link:true,plus:false},chats:{},toured:false,course:COURSE,archive:[],recovered:true,chatOwner:''});
let state=empty(),storage=true,tm;
function valid(x){
 const obj=y=>y&&typeof y==='object'&&!Array.isArray(y);
 const num=i=>Number.isInteger(i)&&i>=0&&i<24;
 return obj(x)&&x.version===1&&Array.isArray(x.done)&&x.done.every(num)&&new Set(x.done).size===x.done.length&&num(x.opened)&&obj(x.answers)&&Object.values(x.answers).every(n=>[0,1,2].includes(n))&&obj(x.notes)&&Object.values(x.notes).every(n=>typeof n==='string')&&Array.isArray(x.saved)&&x.saved.every(num)&&Array.isArray(x.jobs)&&x.jobs.every(j=>obj(j)&&typeof j.role==='string'&&typeof j.company==='string')&&obj(x.labs)&&['flights','project','campaign'].every(k=>obj(x.labs[k]))&&obj(x.portfolio)&&['story','memo','plan','marketing'].every(k=>obj(x.portfolio[k]))&&extras(x);
}
// Sample-reply picks, pasted live replies and the chosen assistant were added later, so older backups may lack them.
function extras(x){
 const obj=y=>y&&typeof y==='object'&&!Array.isArray(y);
 return (x.spots===undefined||obj(x.spots)&&Object.values(x.spots).every(v=>obj(v)&&Array.isArray(v.picked)&&v.picked.every(id=>typeof id==='string')))&&(x.live===undefined||obj(x.live)&&Object.values(x.live).every(v=>typeof v==='string'))&&(x.assistant===undefined||typeof x.assistant==='string')&&(x.modes===undefined||obj(x.modes))&&(x.chats===undefined||obj(x.chats)&&Object.values(x.chats).every(c=>Array.isArray(c)&&c.every(m=>obj(m)&&['user','assistant'].includes(m.role)&&typeof m.content==='string')));
}
function upgrade(x){x.spots=x.spots||{};x.live=x.live||{};x.assistant=x.assistant||'';const m=x.modes||{};x.modes={samples:m.samples!==false,link:m.link!==false,plus:m.plus===true};x.chats=x.chats||{};x.toured=x.toured===true;x.recovered=x.recovered===true;x.chatOwner=typeof x.chatOwner==='string'?x.chatOwner:'';
 // Lesson-numbered records from an earlier curriculum would land on unrelated lessons, so they start fresh.
 if(x.course!==COURSE){
  const kept=Object.values(x.notes||{}).filter(t=>typeof t==='string'&&t.trim());
  migrated=kept.length>0||(Array.isArray(x.done)&&x.done.length>0);
  x.archive=(Array.isArray(x.archive)?x.archive:[]).concat(kept).slice(0,200);
  x.done=[];x.answers={};x.notes={};x.saved=[];x.opened=0;x.spots={};x.live={};x.chats={};x.course=COURSE
 }
 if(!Array.isArray(x.archive)||x.archive.some(t=>typeof t!=='string'))x.archive=[];
 if(!x.portfolio.guide||typeof x.portfolio.guide!=='object'||Array.isArray(x.portfolio.guide))x.portfolio.guide={};return x}
try {const raw=localStorage.getItem(key)||localStorage.getItem(oldKey);if(raw){let saved=JSON.parse(raw);if(valid(saved)) state=upgrade(saved);else storage=false;}}catch{storage=false}
function notify(msg){$('#notice').textContent=msg;clearTimeout(tm);tm=setTimeout(()=>$('#notice').textContent='',3400)}
function save(){
 try{if(!storage) throw Error();localStorage.setItem(key,JSON.stringify(state));}
 catch{if(storage)notify('Storage is full. Download a backup before leaving.');storage=false;footer();}
}
// Color choice is a device preference, independent of course progress and backups.
const themeKey = 'ai-learning-mariah:theme';
function applyTheme(value) {
 const dark = value === 'dark';
 document.documentElement.dataset.theme = dark ? 'dark' : 'light';
 $('meta[name="theme-color"]').content = dark ? '#151215' : '#faf8f8';
 const control = $('[data-do="theme"]');
 if (control) {
  control.innerHTML = icon(dark ? 'sun' : 'moon');
  control.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  control.setAttribute('aria-label', control.title);
 }
}
try { applyTheme(localStorage.getItem(themeKey)) } catch { applyTheme('light') }
const nav=[['home','Overview','home'],['lessons','Lessons','book'],['practice','Practice','labs'],['portfolio','Portfolio','folder'],['jobs','Jobs','work']];
function shell(page){
 $('#head').innerHTML='<div class="bar"><a class="brand" href="#home"><img src="assets/mark.svg" alt="">AI Learning</a><nav class="menu" aria-label="Main menu">'+nav.map(([id,label,ic])=>'<a href="#'+id+'"'+clsactive(page===id)+'>'+icon(ic)+'<span>'+label+'</span></a>').join('')+'</nav><div class="controls"><a class="theme" href="#setup" aria-label="Setup" title="Setup"'+clsactive(page==='setup')+'>'+icon('sliders')+'</a><button type="button" class="theme" data-do="theme"></button><button class="avatar" data-do="profile" aria-label="Mariah’s progress and backups"><b>M</b>'+icon('down')+'</button></div></div>';
 applyTheme(document.documentElement.dataset.theme);
 footer()
}
function footer(){$('#foot').innerHTML='<span class="meta">'+icon('lock')+(storage?'Saved in this browser':'Session only. Download a backup before leaving.')+'</span><div class="tray">'+link('glossary','Glossary','link','list')+link('setup','Setup','link','sliders')+button('profile','Progress &amp; backups','link')+button('downloads','Learning kit','link','download')+'</div>'}
function modal(title,html){
 overlay.innerHTML='<section class="modal"><div class="row"><h2 id="dialogtitle">'+title+'</h2>'+button('close','<span hidden>Close</span>','close','x')+'</div>'+html+'</section>';
 overlay.setAttribute('aria-labelledby','dialogtitle');overlay.querySelector('.close').setAttribute('aria-label','Close dialog');overlay.showModal()
}
const total=()=>state.done.length;
const isDone=i=>state.done.includes(i);
const next=()=>isDone(state.opened)?lessons.findIndex((_,i)=>!isDone(i)):state.opened;
const progress=()=>'<div class="meter"><div class="row"><b>Course progress</b><span>'+total()+' of 24 lessons</span></div><div class="track" role="progressbar" aria-label="Lessons completed" aria-valuemin="0" aria-valuemax="24" aria-valuenow="'+total()+'"><i style="width:'+total()/24*100+'%"></i></div></div>';
const dur=i=>'<span class="meta">'+icon('clock')+lessons[i].minutes+' min</span>';
function heading(title,desc,side=''){return '<div class="lead row"><div><h1>'+title+'</h1><p>'+desc+'</p></div>'+side+'</div>'}
function lessonRows(w,focus=next()){
 return '<div class="wk-items">'+weeks[w].lessons.map((l,j)=>{
 const i=w*3+j;
 return '<a class="wk-link '+(i===focus?'current':'')+'" href="#lesson-'+(i+1)+'"><span class="status '+(isDone(i)?'done':'')+'" aria-label="'+(isDone(i)?'Completed':i===focus?'Current':'To do')+'">'+(isDone(i)?icon('check'):i===focus?icon('play'):'')+'</span><span class="lname">'+esc(l.title)+'</span>'+dur(i)+icon('right')+'</a>';
 }).join('')+'</div>'
}
const badges=[['spark','rose'],['edit','lilac'],['chart','plum'],['focus','honey'],['board','copper'],['megaphone','lilac'],['folder','plum'],['work','rose']];
function weekList(howMany=8,all=false){
 return weeks.slice(0,howMany).map((w,i)=>{
 const num=w.lessons.filter((l,j)=>isDone(i*3+j)).length;
 const show=all||Math.floor(next()/3)===i;
 return '<section class="week"><button type="button" class="accord" data-do="week" aria-expanded="'+show+'" aria-controls="week'+i+'">'+tint(...badges[i])+'<span class="labels"><span class="eyebrow">Week '+(i+1)+'</span><strong>'+esc(w.title)+'</strong></span><span class="count" aria-label="'+num+' of 3 lessons complete">'+num+' / 3</span>'+icon('down','chev')+'</button><div id="week'+i+'" '+(show?'':'hidden')+'>'+lessonRows(i)+'</div></section>';
 }).join('')
}
function tool(action,color,ic,title,sub,short){
 return '<button type="button" class="tool" data-do="'+action+'" aria-label="'+title+'">'+tint(ic,color)+'<span class="labels"><strong>'+title+'</strong><small>'+sub+'</small></span><span class="mini-label">'+short+'</span>'+icon('right')+'</button>'
}
const tip=w=>'<div class="tip"><h3>'+icon('bulb')+'Tip for this week</h3><p>'+tips[w]+'</p></div>';
function home(){
 const i=next(),complete=i===-1,w=complete?7:Math.floor(i/3),l=lessons[i];
 const title=complete?'You finished all eight weeks.':esc(l.title);
 const desc=complete?'Choose your strongest work samples and get ready to share them.':i===0?'Find out what is on the other side of the message box, and why it can be confidently wrong.':esc(weeks[w].summary);
 const returning=total()||state.started;
 const destination=complete?'portfolio':'lesson-'+(i+1);
 const label=complete?'View portfolio':returning?'Continue<span class="cta-word"> learning</span>':'Start lesson';
 const kicker=complete?'Course complete':'Week '+(w+1)+' <i></i> Lesson '+(i%3+1);
 const links=[
  tool('prompts','lilac','message','Prompt library','Copy prompts for ChatGPT or Claude','Prompts'),
  tool('coach','honey','spark','AI tutor','A starter message for your own assistant','AI tutor'),
  tool('notes','rose','edit','My notebook','Revisit your lesson reflections','Notebook'),
  tool('glossary','plum','list','Glossary','Look up any AI term','Glossary')
 ].join('');
 main.innerHTML=
  '<div class="row welcome"><h1>'+(returning?'Welcome back,':'Welcome,')+' <em>Mariah</em></h1>'+progress()+'</div>'+
  '<section class="hero"><img src="assets/merlot.webp" alt="" fetchpriority="high"><div class="hero-content">'+
  '<div class="hero-kicker">'+kicker+'</div><h2>'+title+'</h2><p>'+desc+'</p>'+
  '<div class="lineup">'+link(destination,'<span>'+label+'</span>'+icon('arrow'),'btn')+(complete?'':dur(i))+'</div></div></section>'+
  '<div class="dashboard"><section class="path"><div class="sect row"><h2>Your learning path</h2>'+link('lessons','All lessons'+icon('arrow'),'link')+'</div>'+weekList()+'</section>'+
  '<aside class="shortcuts" aria-label="Quick access"><div class="sect row"><h2>Quick access</h2></div><div class="card quick">'+links+'</div></aside>'+tip(w)+'</div>'
}
const labs={flights:'Flight delays',project:'Workshop plan',campaign:'Campaign results'};
const samples={guide:'AI field guide',story:'Event story',memo:'Analyst memo',plan:'Project plan',marketing:'Marketing campaign'};
function tabs(page,list,id){
 return '<nav class="tabs '+(page==='portfolio'?'samples':'')+'" aria-label="'+page+'">'+Object.entries(list).map(([key,label])=>'<a href="#'+page+'-'+key+'"'+clsactive(id===key)+'>'+label+'</a>').join('')+'</nav>'
}
function practice(id){
 if(!Object.hasOwn(labs,id)) id='flights';
 const dest={flights:'memo',project:'plan',campaign:'marketing'}[id];
 main.innerHTML=heading('Practice lab','Use fictional data to test your decisions before writing a work sample.',button('downloads','Workbook','btn alt small','download'))+tabs('practice',labs,id)+'<div id="lab"></div><div class="lineup gap-top">'+link('portfolio-'+dest,'Open '+samples[dest].toLowerCase(),'btn','folder')+link('lesson-'+({flights:16,project:17,campaign:18}[id]),'Related lesson','btn alt','book')+'</div>';
 window.renderLab($('#lab'),id,state.labs[id],save)
}
function portfolio(id){
 if(!Object.hasOwn(samples,id)) id='guide';
 main.innerHTML=heading('Portfolio','Write in your own words. Your drafts stay in this browser until you export them.',button('downloads','Templates','btn alt small','download'))+tabs('portfolio',samples,id)+'<div id="portfolio"></div>';
 window.renderPortfolio($('#portfolio'),id,state.portfolio[id],state.labs,save);
}
const assistants='<div class="tray">'+ext('https://chatgpt.com/','Open ChatGPT','btn alt small')+ext('https://claude.ai/','Open Claude','btn alt small')+'</div>';
const guideLink=['portfolio-guide','Open your AI field guide'];
const targets=[guideLink,guideLink,guideLink,guideLink,guideLink,['practice-flights','Open the practice lab'],guideLink,['jobs','Open the job tracker']];
const copy=(i)=>button('copy','Copy prompt','link','copy',i);
// Where each lesson's correct answer is shown: eight times each as A, B and C.
const quizSpots=[2,0,1,1,2,0,0,2,1,2,1,0,1,0,2,0,1,2,2,1,0,1,2,0];
function quizOrder(i){const c=lessons[i].correct,order=[0,1,2].filter(k=>k!==c);order.splice(quizSpots[i],0,c);return order}
function answerHTML(i){
 const l=lessons[i],sel=state.answers[i],pass=sel===l.correct;
 return '<h2>Quick check</h2><p>'+esc(l.question)+'</p><div role="group" aria-label="Choose one answer">'+quizOrder(i).map((k,spot)=>'<button type="button" class="answer '+(sel===k?pass?'good':'bad':'')+'" aria-pressed="'+(sel===k)+'" data-do="answer" data-val="'+i+'-'+k+'"><b>'+String.fromCharCode(spot+65)+'</b>'+esc(l.options[k])+'</button>').join('')+'</div><div aria-live="polite">'+(sel==null?'':'<p class="learning-feedback"><b>'+(pass?'That’s right. ':'Not quite. Have another look. ')+'</b>'+esc(l.why)+'</p>')+'</div>'
}
// Each lesson carries a pre-written exchange. A line stored as [text, why] is a planted problem to find.
const blank=()=>({picked:[],checked:false,shown:false});
const fineNote='This line is fine. It matches the prompt or what the learner said.';
function sampleHTML(i){
 const l=lessons[i],s=state.spots[i]||blank();
 let flagged=0,found=0,extra=0;
 const turns=l.sample.map((t,a)=>{
  const ai=t.who==='ai';
  const body=t.lines.map((line,b)=>{
   const id=a+'-'+b,bad=Array.isArray(line),text=bad?line[0]:line,on=s.picked.includes(id);
   if(!ai)return '<p>'+esc(text)+'</p>';
   if(bad){flagged++;if(on)found++}else if(on)extra++;
   let cls='',note='';
   if(s.checked){
    if(on&&bad){cls='hit';note=line[1]}
    else if(on){cls='miss';note=fineNote}
    else if(bad&&s.shown){cls='reveal';note=line[1]}
   }
   return '<button type="button" class="spot '+cls+'" aria-pressed="'+on+'" data-do="spot" data-val="'+i+'|'+id+'">'+esc(text)+'</button>'+(note?'<p class="spotnote '+cls+'"><b>'+(cls==='hit'?'Good catch. ':cls==='miss'?'Not this one. ':'Missed. ')+'</b>'+esc(note)+'</p>':'');
  }).join('');
  return '<div class="turn '+(ai?'ai':'you')+'"><span class="eyebrow">'+esc(t.label||(ai?'Assistant':'Sample learner'))+'</span>'+body+'</div>';
 }).join('');
 const all=found===flagged&&!extra;
 const result=!s.checked?'':all?'You found all '+flagged+' problem lines.':'You found '+found+' of '+flagged+' problem lines'+(extra?' and tapped '+extra+' line'+(extra>1?'s':'')+' that hold'+(extra>1?'':'s')+' up':'')+'.';
 return '<h2>Check a sample reply</h2><p>This conversation was written for this lesson, so you don’t need an AI account to practice. '+flagged+' of the assistant’s lines have a problem. Tap any line you wouldn’t trust, then check your picks.</p>'+
  '<div class="chat">'+turns+'</div>'+
  '<div class="row spotbar"><div class="tray">'+button('spotcheck','Check my picks','btn','check',i)+(s.checked&&!all&&!s.shown&&found<flagged?button('spotshow','Show what I missed','link','',i):'')+(s.picked.length?button('spotreset','Start over','link','',i):'')+'</div></div>'+
  '<p class="learning-feedback" id="spotresult" aria-live="polite">'+(result?'<b>'+esc(result)+'</b>'+(all?' Nice work. You can run the same check on any real reply: look at the names, dates, numbers and promises you never gave.':''):'')+'</p>';
}
// Live practice is optional. The chosen assistant opens in its own tab with the prompt ready.
const bots={chatgpt:['ChatGPT','https://chatgpt.com/?q='],claude:['Claude','https://claude.ai/new?q=']};
function liveHTML(i){
 const pick=Object.hasOwn(bots,state.assistant)?state.assistant:'',prefill=lessons[i].prefill!==false;
 return '<h2>Try it live <span class="optional">Optional</span></h2><p>If you have a ChatGPT or Claude account, you can open this prompt there and keep the conversation going. A real reply won’t match the sample, so read it with the same careful eye.</p>'+
  '<div class="row livebar"><div class="seg" role="group" aria-label="My assistant">'+Object.entries(bots).map(([k,[name]])=>'<button type="button" aria-pressed="'+(pick===k)+'" data-do="assistant" data-val="'+k+'|'+i+'">'+name+'</button>').join('')+'</div>'+
  (pick?'<a class="btn alt" data-do="live" data-val="'+i+'" href="'+esc(prefill?bots[pick][1]+encodeURIComponent(lessons[i].prompt):bots[pick][1].split('?')[0])+'" target="_blank" rel="noopener noreferrer">'+icon('message')+(prefill?'Open prompt in ':'Copy prompt and open ')+bots[pick][0]+'</a>':'')+'</div>'+
  '<p class="subtle gap-top">'+(pick&&!prefill?'This prompt needs your own details, so it is copied for you to paste and finish there. '+(/\[/.test(lessons[i].prompt)?'Replace each [bracket] before you send it, and keep anything private out of the chat.':'Paste it at the end of a chat that already has some history.'):pick?'The prompt should be typed in for you when the page opens. If the message box comes up empty, paste it or use Copy prompt above. If you see [brackets], swap in your own details, and keep anything private out of the chat.':'Pick the assistant you use and the app will remember it.')+'</p>'+
  '<label class="field gap-top">Paste a reply you got<textarea id="livereply" rows="4" placeholder="Optional. Paste a real reply here to keep it with this lesson.">'+esc(state.live[i])+'</textarea></label>';
}
// In-app chat needs the local helper (plus-chat/plus_chat.py), which signs in with ChatGPT and relays messages.
const plus={helper:false,connected:false,known:false,email:'',account:'',accounts:[],busy:false,model:''};
// Saved chats are tied to one sign-in. If the sign-in changes, they are cleared before anything is sent.
function ownChats(){if(plus.connected&&plus.account&&state.chatOwner!==plus.account){const had=Object.values(state.chats).some(c=>c.length);state.chats={};state.chatOwner=plus.account;save();return had}return false}
const chatLimit=60;
const helperHeaders={'X-AI-Learning':'1'};
const onHelper=location.protocol==='http:'&&location.hostname==='127.0.0.1';
// A copy on a website cannot reach the Mac helper, so the in-app chat option is explained instead of offered.
const hosted=web||(location.protocol!=='file:'&&!onHelper);
const plusReady=()=>state.modes.plus&&plus.helper&&plus.connected;
async function plusStatus(){
 if(!onHelper)return '';
 try{const r=await fetch('/plus/status',{headers:helperHeaders});if(!r.ok)throw Error();const d=await r.json();Object.assign(plus,{helper:d.helper===true,connected:d.connected===true,known:d.known===true,email:String(d.email||''),account:String(d.account||''),accounts:Array.isArray(d.accounts)?d.accounts.filter(a=>a&&typeof a.id==='string').map(a=>({id:a.id,email:String(a.email||'')})):[]});ownChats();return String(d.notice||'')}
 catch{plus.helper=false;return ''}
}
function bubbles(i){
 const list=state.chats[i]||[];
 return list.map(m=>'<div class="turn '+(m.role==='user'?'you':'ai')+'"><span class="eyebrow">'+(m.role==='user'?'You':'ChatGPT')+'</span><p class="usertext">'+esc(m.content)+'</p></div>').join('')
}
function plusHTML(i){
 const has=(state.chats[i]||[]).length;
 return '<h2>Chat with ChatGPT</h2><p>This is a real assistant running on your ChatGPT plan, so replies are not checked in advance. Read each one the way you read the sample.</p>'+
  (plus.model?'<p class="subtle gap-top">Answering with '+esc(plus.model)+'.</p>':'')+'<div class="chat" id="thread" aria-live="polite">'+bubbles(i)+'</div>'+
  '<label class="field">'+(has?'Your reply':'Your message')+'<textarea id="plusbox" rows="4" placeholder="Type a message, or start with the lesson prompt.">'+(has?'':esc(lessons[i].prompt))+'</textarea></label>'+
  '<div class="row gap-top spotbar"><div class="tray">'+button('plussend','Send','btn','send',i)+(has&&!plus.busy?button('plusclear','Clear chat','link','',i):'')+'</div><span class="subtle">Counts toward your plan’s limits</span></div>'+
  '<p class="learning-feedback" id="pluserror" role="alert"></p>';
}
function bindPlus(i){const t=$('#thread');if(t)t.scrollTop=t.scrollHeight}
async function plusSend(i){
 const box=$('#plusbox'),text=box.value.trim();
 if(plus.busy)return;
 if(!text){box.focus();return}
 // Ask the helper who is signed in right now. Another tab, a restored backup or an expired session may have changed it.
 plus.busy=true;await plusStatus();plus.busy=false;
 if(!plusReady()){lesson(i);notify('ChatGPT is no longer connected. Open Setup to sign in again.');return}
 if(ownChats()){$('#plus').innerHTML=plusHTML(i);bindPlus(i);$('#plusbox').value=text;$('#pluserror').innerHTML='<b>The sign-in changed, so earlier chats were cleared. Send again to start fresh.</b>';return}
 const list=state.chats[i]=state.chats[i]||[];
 if(list.length>=chatLimit-1){$('#pluserror').innerHTML='<b>This chat has reached its length limit. Long chats drift anyway, so clear it and start fresh.</b>';return}
 list.push({role:'user',content:text});save();
 plus.busy=true;$('#plus').innerHTML=plusHTML(i);
 const thread=$('#thread');
 thread.insertAdjacentHTML('beforeend','<div class="turn ai"><span class="eyebrow">ChatGPT</span><p class="usertext" id="streaming">…</p></div>');
 const out=$('#streaming'),sendBtn=$('[data-do="plussend"]');sendBtn.disabled=true;
 let reply='',problem='';
 try{
  const r=await fetch('/plus/chat',{method:'POST',headers:{...helperHeaders,'Content-Type':'application/json'},body:JSON.stringify({messages:list,account:plus.account})});
  if(!r.body)throw Error();
  const reader=r.body.getReader(),dec=new TextDecoder();let buf='',finished=false;
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   buf+=dec.decode(value,{stream:true});
   const lines=buf.split('\n');buf=lines.pop();
   for(const line of lines){
    if(!line.trim())continue;
    const item=JSON.parse(line);
    if(item.delta){reply+=item.delta;if(location.hash==='#lesson-'+(i+1)&&out.isConnected)out.textContent=reply}
    if(typeof item.model==='string')plus.model=item.model.slice(0,60);
    if(item.error)problem=item.error;
    if(item.done)finished=true;
   }
  }
  if(!finished&&!problem)problem='The reply was cut off, so it was not saved. Try again.';
 }catch{problem='The chat helper is not responding. Start the app again with “Start Plus Chat.”'}
 plus.busy=false;
 // Only a finished reply is kept. A cut-off one would be sent back to the model as if it were complete.
 if(reply&&!problem)list.push({role:'assistant',content:reply});else list.pop();
 save();
 if(/sign in/i.test(problem))await plusStatus();
 if(location.hash!=='#lesson-'+(i+1))return;
 if(!plusReady()){lesson(i);return}
 $('#plus').innerHTML=plusHTML(i);bindPlus(i);
 if(problem){$('#pluserror').innerHTML='<b>'+esc(problem)+'</b>';$('#plusbox').value=text}
 $('#plusbox').focus({preventScroll:true})
}
// A short walkthrough shown once on the first visit. Setup has a button to see it again.
function tourCards(){
 const pick=Object.hasOwn(bots,state.assistant)?state.assistant:'';
 const chooser='<div class="seg" role="group" aria-label="My assistant">'+Object.entries(bots).map(([k,[name]])=>'<button type="button" aria-pressed="'+(pick===k)+'" data-do="assistant" data-val="'+k+'|tour">'+name+'</button>').join('')+'</div>';
 const plusLine=hosted?'It needs the downloaded copy of the app and a small helper on a Mac, so you won’t see it here.':'It needs a small helper on a Mac. Start the app with “Start Plus Chat” and sign in from Setup.';
 return [
  ['Welcome, Mariah','<p>You already know how to chat with AI. This course shows you what’s happening on the other side: how models work, what tokens are, how to pick the right model and how to write prompts that get you what you need.</p><p>Let me show you around. It takes about two minutes.</p>'],
  ['How a lesson works','<p>Lessons follow the same path, so you always know what’s next.</p><ol class="steps"><li><span><b>Learn first.</b> One idea about AI in plain English, with the key terms explained.</span></li><li><span><b>Try it yourself.</b> Three short steps to put the idea to work.</span></li><li><span><b>Check a sample reply.</b> Read what an assistant wrote and catch its mistakes.</span></li><li><span><b>Quick check and reflection.</b> One question, then a note in your own words.</span></li></ol><p>Lessons run '+Math.min(...lessons.map(l=>l.minutes))+' to '+Math.max(...lessons.map(l=>l.minutes))+' minutes. Take them at your own pace.</p>'],
  ['Three ways to practice','<p>You choose how you practice, and you can change your mind any time in Setup.</p><div class="tour-list"><div><b>Sample replies</b><span>Already on. Each lesson has a conversation written for it, so you can practice with no account at all.</span></div><div><b>Open in my assistant</b><span>If you use ChatGPT or Claude, a button in each lesson opens the prompt in your own account. Which one do you use?</span>'+chooser+'<span class="subtle">'+(pick?'Got it. Lessons will open '+bots[pick][0]+'.':'You can skip this and choose later.')+'</span></div><div><b>Chat here with ChatGPT Plus</b><span>If you pay for ChatGPT Plus or Pro, you can chat inside the lesson itself. This option is still in beta. '+plusLine+'</span></div></div>'],
  ['You build a portfolio as you go','<p>You won’t just read. Most weeks end with something you write and keep.</p><div class="tour-list"><div><b>AI field guide</b><span>A page about how you work with AI. You add a section most weeks.</span></div><div><b>Three projects</b><span>In Week 6 you analyze flight data, plan a workshop and write a campaign, all with made-up data.</span></div><div><b>Your event story</b><span>One real example from your own work, ready for interviews.</span></div></div><p>You’ll find all of it under Portfolio.</p>'],
  ['Where to find things','<div class="tour-list"><div><b>'+icon('list')+'Glossary</b><span>Every AI term from the course, in plain English.</span></div><div><b>'+icon('edit')+'Notebook</b><span>Your reflections from each lesson, in one place.</span></div><div><b>'+icon('sliders')+'Setup</b><span>The sliders icon at the top. Change how you practice, or take this tour again.</span></div><div><b>M menu</b><span>Your progress and backups.</span></div></div><p>Your work saves in this browser as you go. '+(web?'To be safe, copy a backup from the M menu now and then.':'To be safe, download a backup from the M menu now and then.')+'</p>'],
  ['You’re all set','<p>Week 1 starts with the most useful idea in the whole course: what a language model is really doing when it answers you.</p><p>The first lesson takes about 20 minutes.</p>']
 ];
}
function tour(n=0){
 const cards=tourCards(),last=cards.length-1;n=Math.max(0,Math.min(last,n));
 const [title,body]=cards[n];
 if(overlay.open)overlay.close();
 modal(title,'<div class="tour">'+body+'</div><div class="row tour-nav"><span class="subtle" aria-live="polite">'+(n+1)+' of '+cards.length+'</span><div class="tray">'+(n?button('tourgo','Back','btn alt small','',n-1):button('tourend','Skip the tour','link'))+(n<last?button('tourgo',n?'Next':'Show me around','btn small','',n+1):button('tourstart','Start lesson 1','btn small'))+'</div></div>');
 overlay.dataset.tour=String(n);
 const next=overlay.querySelector('.tour-nav .btn:last-child');if(next)next.focus({preventScroll:true})
}
const toggle=(mode,on,label,disabled=false)=>'<button type="button" class="switch" role="switch" aria-checked="'+on+'" aria-label="'+label+'" data-do="mode" data-val="'+mode+'"'+(disabled?' disabled':'')+'><i></i></button>';
function option(mode,title,desc,body='',disabled=false,tag=''){
 const on=state.modes[mode]&&!disabled;
 return '<section class="lessonbox option"><div class="row"><h2>'+title+(tag?' <span class="optional">'+tag+'</span>':'')+'</h2>'+toggle(mode,on,title,disabled)+'</div><p>'+desc+'</p>'+body+'</section>'
}
function setup(message=''){
 const pick=Object.hasOwn(bots,state.assistant)?state.assistant:'';
 const chooser=state.modes.link?'<div class="row livebar"><div class="seg" role="group" aria-label="My assistant">'+Object.entries(bots).map(([k,[name]])=>'<button type="button" aria-pressed="'+(pick===k)+'" data-do="assistant" data-val="'+k+'|setup">'+name+'</button>').join('')+'</div><span class="subtle">'+(pick?'Lessons will open '+bots[pick][0]+'.':'Choose the assistant you use.')+'</span></div>':'';
 let plusBody;
 if(hosted)plusBody='<div class="prompt"><p><b>This option isn’t available on the website.</b> It needs the downloaded copy of the app and a small helper running on a Mac.</p></div>';
 else if(!plus.helper)plusBody='<div class="prompt"><p><b>This window can’t connect to ChatGPT yet.</b> Signing in has to return to a small helper running on your Mac.</p><ol class="steps gap-top"><li>Open the AI Learning folder.</li><li>Double-click <b>Start Plus Chat</b>. The first time, right-click it and choose Open.</li><li>The app opens in your browser. Come back to Setup and sign in.</li></ol><p class="subtle gap-top">Progress saved in this window does not move over by itself. Download a backup here and import it there.</p></div>';
 else if(!plus.connected)plusBody='<div class="row livebar"><a class="btn" href="/plus/login">Continue with ChatGPT</a><span class="subtle">Needs ChatGPT Plus or Pro. When asked, allow the app to use your plan.</span></div>'+(plus.accounts.length>1?'<p class="gap-top subtle">Or sign back in as: '+plus.accounts.map(a=>'<a class="link" href="/plus/login?account='+encodeURIComponent(a.id)+'">'+esc(a.email||'a saved account')+'</a>').join(', ')+'</p>':'')+(plus.known?'<p class="gap-top"><a class="link" href="/plus/login?new=1">Use a different ChatGPT account</a></p>':'');
 else plusBody='<div class="row livebar"><span class="meta">'+icon('check')+'Connected'+(plus.email?' as '+esc(plus.email):'')+'</span>'+button('plusout','Disconnect','btn alt small')+'</div><p class="subtle gap-top">Disconnecting also clears the chats saved in your lessons.</p>';
 main.innerHTML='<div class="wrap">'+heading('Setup','Choose how you practice in each lesson. Turn any option on or off at any time.')+
  (message?'<p class="learning-feedback setup-note" role="status"><b>'+esc(message)+'</b></p>':'')+
  option('samples','Sample replies','Check a pre-written AI reply in every lesson and find its mistakes. No account or internet needed.')+
  option('link','Open in my assistant','Opens the lesson prompt in your own ChatGPT or Claude in a new tab, so you can go back and forth there. Works with a free account. The prompt travels in the link, so it will show in your browser history.',chooser)+
  option('plus','Chat here with ChatGPT Plus','Go back and forth inside each lesson, using the ChatGPT Plus or Pro plan you already pay for. Each message is sent to OpenAI through your own account, along with the rest of that lesson’s chat, and counts toward your plan’s limits. The app cannot see your other ChatGPT conversations.',plusBody,!plus.helper||!plus.connected,'Beta')+
  '<section class="lessonbox option"><div class="row"><h2>Take the tour again</h2></div><p>A two-minute walk through how lessons work, your ways to practice and where to find things.</p><div class="row livebar">'+button('tour','Show me around','btn alt','spark')+'</div></section>'+
  '</div>'
}
function bindLive(i){$('#livereply').oninput=e=>{state.live[i]=e.target.value;save()}}
function redraw(id,html,focus){$(id).innerHTML=html;const el=focus&&$(focus);if(el)el.focus({preventScroll:true})}
const termList=terms=>'<dl class="terms">'+terms.map(([t,d])=>'<div><dt>'+esc(t)+'</dt><dd>'+esc(d)+'</dd></div>').join('')+'</dl>';
// Every term from every lesson, in alphabetical order, with the lesson that introduces it.
const glossaryTerms=lessons.flatMap((l,i)=>l.learn.terms.map(([t,d])=>({t,d,i}))).sort((a,b)=>a.t.localeCompare(b.t));
function glossary(){
 main.innerHTML='<div class="wrap">'+heading('Glossary','Plain-English meanings for the AI terms in this course.')+
  '<label class="field spaced">Search<input id="termquery" type="search" placeholder="Try “model” or “hallucination”"></label><div id="termlist"></div></div>';
 const show=()=>{
  const q=$('#termquery').value.trim().toLowerCase();
  $('#termlist').innerHTML=glossaryTerms.filter(x=>(x.t+' '+x.d).toLowerCase().includes(q)).map(x=>'<article class="lessonbox term"><h2>'+esc(x.t)+'</h2><p>'+esc(x.d)+'</p>'+link('lesson-'+(x.i+1),'Week '+(Math.floor(x.i/3)+1)+', Lesson '+(x.i%3+1)+': '+esc(lessons[x.i].title),'link','book')+'</article>').join('')||'<p>No matching terms.</p>'
 };
 $('#termquery').oninput=show;show()
}
function bookmark(i){return button('bookmark',state.saved.includes(i)?'Saved':'Save prompt','link','save',i)}
function lesson(i){
 const l=lessons[i],w=Math.floor(i/3);
 state.started=true;state.opened=i;save();
 main.innerHTML='<div class="lesson-page"><div class="row">'+link('lessons','All lessons','link','list')+button('notes','My notebook','link','edit')+'</div><div class="lead"><div class="eyebrow">Week '+(w+1)+' &nbsp; / &nbsp; Lesson '+(i%3+1)+' &nbsp; / &nbsp; '+l.minutes+' min</div><h1>'+esc(l.title)+'</h1><p>'+esc(l.intro)+'</p></div>'+
 '<div class="lesson-layout"><div><section class="lessonbox learn"><div class="eyebrow">Learn first</div><h2>How this works</h2><p>'+esc(l.learn.idea)+'</p><h3>Key terms</h3>'+termList(l.learn.terms)+link('glossary','All terms','link gap-top','list')+'</section>'+
 '<section class="lessonbox"><h2>Try it yourself</h2><ol class="steps">'+l.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><div class="prompt"><div class="row"><span class="eyebrow">Practice prompt</span>'+copy(i)+'</div><p>'+esc(l.prompt)+'</p></div><p class="subtle">You don’t have to send this anywhere. Read it to see how the idea turns into a prompt, and try it in your own assistant whenever you like.</p><div class="row gap-top" style="flex-wrap:wrap">'+bookmark(i)+'</div></section>'+
 (state.modes.samples?'<section class="lessonbox" id="sample">'+sampleHTML(i)+'</section>':'<section class="lessonbox" id="sample"><h2>Sample reply</h2><p>The steps above use a sample reply, and sample replies are turned off right now.</p><div class="row livebar">'+button('sampleson','Show the sample for this lesson','btn alt','check',i)+'</div></section>')+
 (plusReady()?'<section class="lessonbox" id="plus">'+plusHTML(i)+'</section>':'')+
 (state.modes.link?'<section class="lessonbox" id="live">'+liveHTML(i)+'</section>':'')+

 '<section class="lessonbox" id="question">'+answerHTML(i)+'</section>'+
 '<section class="lessonbox"><h2>My reflection</h2><label class="field">'+esc(l.reflection)+'<textarea id="reflect" rows="4" placeholder="Write a few thoughts in your own words. There’s no wrong answer here.">'+esc(state.notes[i])+'</textarea></label><div class="row gap-top"><span class="subtle" id="savednote">'+(storage?'Saved in this browser':'Session only')+'</span>'+button('finish',isDone(i)?'Mark incomplete':'Complete lesson',isDone(i)?'btn alt':'btn','check',i)+'</div>'+
 '<div id="afterlesson" class="gap-top" '+(isDone(i)?'':'hidden')+'>'+link(i<23?'lesson-'+(i+2):'home',i<23?'Next lesson':'Back to overview','btn')+'</div></section></div>'+
 '<aside><section class="lessonbox"><h2>'+esc(weeks[w].title)+'</h2>'+lessonRows(w,i)+link(...(w===5?[['practice-flights','Open Flight delays'],['practice-project','Open Workshop plan'],['practice-campaign','Open Campaign results']][i%3]:w===7?[['portfolio','Open your Portfolio'],['jobs','Open the job tracker'],['portfolio-story','Open Event story']][i%3]:targets[w]),'btn alt small','folder')+button('downloads','Learning kit','btn alt small','download')+'</section>'+tip(w)+'</aside></div></div>';
 $('#reflect').oninput=e=>{state.notes[i]=e.target.value;save();$('#savednote').textContent=storage?'Saved just now':'Session only'}
 if(state.modes.link)bindLive(i);
 if(plusReady())bindPlus(i)
}
function lessonsPage(){
 main.innerHTML=heading('All lessons','Eight weeks, from how AI works to a portfolio you can show. Start anywhere or pick up where you left off.',progress())+'<div class="row sect"><div class="tray">'+link('glossary','Glossary','btn alt small','list')+link('prompts','Prompt library','btn alt small','message')+button('notes','Notebook','btn alt small','edit')+'</div>'+button('expand','Expand all','link')+'</div>'+weekList()
}
const coach='Be my AI tutor. I already use chat assistants, and I’m taking a course on how AI works: models, tokens, context windows and prompt writing. Ask me which lesson I’m working on, then wait for me to paste it. Teach one idea at a time in plain language, and check my understanding with a question before moving on. Correct me when I say something technically wrong, and tell me when you are unsure. Never ask for private records or invent facts about me. At the end, give one thing I explained well, one correction and a short recap for next time.';
function coaching(){
 modal('AI tutor','<p>Optional. If you have a ChatGPT or Claude account, copy this message into a new chat. When it replies, paste the Learn section from the lesson you are on.</p><div class="prompt"><p>'+esc(coach)+'</p><div class="gap-top">'+copy('coach')+'</div></div>'+assistants)
}
function notes(){
 const rows=lessons.map((l,i)=>state.notes[i]?.trim()?'<section class="lessonbox"><div class="eyebrow">Week '+(Math.floor(i/3)+1)+'</div><h2>'+esc(l.title)+'</h2><p class="usertext">'+esc(state.notes[i])+'</p>'+link('lesson-'+(i+1),'Edit in lesson','link gap-top','edit')+'</section>':'').join('');
 const old=state.archive.length?'<section class="lessonbox"><div class="eyebrow">Kept for you</div><h2>Notes from the earlier version of the course</h2><p class="subtle">The lessons changed, so these are no longer tied to a lesson.</p>'+state.archive.map(t=>'<p class="usertext gap-top">'+esc(t)+'</p>').join('')+'</section>':'';
 main.innerHTML='<div class="wrap">'+link('home','Overview','link','home')+'<div class="gap-top">'+heading('My notebook','Your lesson reflections in one place.',rows||old?button('exportnotes',web?'Copy notes':'Download notes','btn alt small',web?'copy':'download'):'')+'</div>'+(rows||old?rows+old:'<div class="card pad"><h2>Start a reflection</h2><p>Write in the reflection box below a lesson’s quick check. Your thoughts will appear here automatically.</p>'+link('lesson-'+(Math.max(0,next())+1),'Open lesson','btn gap-top','book')+'</div>')+'</div>'
}

function prompts(){
 main.innerHTML=heading('Prompt library','Every lesson prompt in one place. Copy one to try in your own assistant, or open its lesson to see a sample reply.',button('coach','AI tutor','btn alt small','spark'))+
 '<div class="two spaced"><label class="field">Search<input id="query" type="search" placeholder="Try “interview” or “flight”"></label><label class="field">Filter<select id="filter"><option value="all">All lessons</option><option value="saved">Saved prompts</option>'+weeks.map((w,i)=>'<option value="'+i+'">Week '+(i+1)+' / '+esc(w.title)+'</option>').join('')+'</select></label></div><div class="two" id="prompts"></div>';
 $('#query').oninput=showPrompts;$('#filter').onchange=showPrompts;showPrompts()
}
function showPrompts(){
 const q=$('#query').value.trim().toLowerCase(),f=$('#filter').value;
 $('#prompts').innerHTML=lessons.map((l,i)=>{
 const w=Math.floor(i/3);
 if(!(f==='all'||f===String(w)||f==='saved'&&state.saved.includes(i))||!(l.title+' '+l.prompt+' '+weeks[w].title).toLowerCase().includes(q))return '';
 return '<article class="card pad promptcard" style="margin-top:0"><div class="eyebrow">Week '+(w+1)+' / Lesson '+(i%3+1)+'</div><h2 class="as-h3">'+link('lesson-'+(i+1),esc(l.title),'')+'</h2><p>'+esc(l.prompt)+'</p><div class="row">'+copy(i)+bookmark(i)+'</div></article>'
 }).join('')||'<p>No matching prompts. Try a different filter or save a prompt from a lesson.</p>'
}
function downloads(){
 const items=[['Practice_Lab.xlsx','Practice workbook','Excel data for the Week 6 projects, plus an AI log','chart'],['Work_Samples.docx','Work sample templates','Editable Word versions of the four project pages','note']];
 modal('Learning kit','<p class="subtle">Optional extras. Everything you need is in the app. These files include no saved answers or personal progress.</p>'+items.map(([path,label,sub,ic],i)=>'<a class="tool" href="'+(window.embeddedFiles?.[path]||'downloads/Mariah_'+path)+'" download="Mariah_'+path+'">'+tint(ic,badges[i][1])+'<span class="labels"><strong>'+label+'</strong><small>'+sub+'</small></span>'+icon('download')+'</a>').join(''))
}
const jobExamples=[
 {company:'Delta Air Lines',role:'Operations Strategy Analyst',mode:'Atlanta, GA',url:'https://delta.avature.net/en_US/careers/JobDetail/Operations-Strategy-Analyst/35117?jobId=35117',notes:'Check the Atlanta work arrangement. Bring a verified example of improving a process and practice presenting the airline analysis.'},
 {company:'Lightyear AI',role:'Marketing Coordinator',mode:'Remote, US',url:'https://jobs.ashbyhq.com/lightyear-ai/6bc90a6a-9784-4e5e-832a-f7fb58b2b7a8/',notes:'Lead with vendor coordination and events for 100+ attendees. Confirm your state is eligible and ask about travel.'},
 {company:'Chainalysis Government Solutions',role:'Marketing Operations & Event Coordinator',mode:'Remote, US',url:'https://jobs.ashbyhq.com/chainalysis-government-solutions/6d33a6ce-9763-4b84-8743-d5bc818dc4a3',notes:'Show the campaign sample. Check state eligibility and experience with customer records and email tools.'},
 {company:'House Buyers of America',role:'Transaction Coordinator',mode:'Remote, Nashville',url:'https://job-boards.greenhouse.io/housebuyersofamerica/jobs/4140269009',notes:'Check the settlement and title experience requirements. A real estate license alone does not establish this experience.'}
];
function urlOK(s){try{return ['https:','http:'].includes(new URL(s).protocol)}catch{return false}}
const stages=['Interested','Preparing','Applied','Interviewing','Offer','Closed'];
function jobCard(j,i,example){
 const added=example&&state.jobs.some(a=>a.url===j.url);
 return '<article class="jobcard"><div class="row"><b class="subtle">'+esc(j.company)+'</b><span class="badge">'+esc(example?j.mode:j.stage)+'</span></div><h3>'+esc(j.role)+'</h3>'+(!example?'<p class="subtle">'+[j.mode,j.follow?'Follow up '+j.follow:''].filter(Boolean).map(esc).join(' · ')+'</p>':'')+'<p class="usertext">'+esc(j.notes)+'</p><div class="row linkline">'+(urlOK(j.url)?ext(j.url,'View posting'):'<span></span>')+(added?'<span class="meta">'+icon('check')+'Tracked</span>':button(example?'jobcopy':'jobedit',example?'Add to tracker':'Edit job','link',example?'plus':'edit',i))+'</div></article>'
}
function jobs(){
 main.innerHTML=heading('Job tracker','Track applications, location requirements and your next follow-up.',button('jobadd','Add a job','btn','plus'))+
 '<div class="sect row"><h2>My jobs</h2><span class="meta">'+state.jobs.length+' tracked</span></div>'+
 (state.jobs.length?'<div class="two">'+state.jobs.map((j,i)=>jobCard(j,i,false)).join('')+'</div>':'<div class="card pad"><h3>Build your shortlist</h3><p class="gap-top">Add a role you found or choose a listing below. For remote jobs, confirm your state, working hours and travel expectations.</p></div>')+
 '<div class="lead" style="margin-top:36px"><h2>Roles to explore</h2><p>Examples reviewed December 15, 2026. Check the employer’s posting for current availability and requirements.</p></div><div class="two">'+jobExamples.map((j,i)=>jobCard(j,i,true)).join('')+'</div>'
}
function jobEditor(i=-1){
 const j=state.jobs[i]||{};
 const field=(k,label,type='text',required=false)=>'<label class="field">'+label+'<input type="'+type+'" name="'+k+'" '+(required?'required':'')+' value="'+esc(j[k])+'" maxlength="750"></label>';
 modal(i===-1?'Add a job':'Edit job','<form class="stack" id="jobform">'+field('company','Company','text',true)+field('role','Job title','text',true)+field('url','Posting link (optional)','url')+field('mode','Location and work arrangement')+'<div class="two"><label class="field">Status<select name="stage">'+stages.map(s=>'<option '+(j.stage===s?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'+field('follow','Follow-up date','date')+'</div><label class="field">Notes and next step<textarea name="notes">'+esc(j.notes)+'</textarea></label><div class="row"><button class="btn" type="submit">Save job</button>'+(i===-1?'':button('removejob','Remove job','link danger','',i))+'</div></form>');
 $('#jobform').onsubmit=e=>{e.preventDefault();const obj=Object.fromEntries(new FormData(e.target));const f=e.target.elements;
 if(!obj.company.trim()||!obj.role.trim()){(!obj.company.trim()?f.company:f.role).focus();return}
 if(obj.url&&!urlOK(obj.url)){f.url.setCustomValidity('Enter a link starting with https:// or http://');f.url.reportValidity();f.url.oninput=()=>f.url.setCustomValidity('');return}
 if(i===-1)state.jobs.push(obj);else state.jobs[i]=obj;save();overlay.close();jobs();notify('Job saved')}
}
function deliver(label,name,content,type='text/plain'){
 if(!web){file(name,content,type);return}
 if(overlay.open)overlay.close();
 modal('Copy '+label,'<p>This web version cannot save files. Copy the text and paste it into a note or document to keep it.</p><label class="field spaced">'+esc(name)+'<textarea rows="9" readonly id="manual">'+esc(content)+'</textarea></label><div class="spaced">'+button('copyout','Copy all','btn','copy')+'</div>')
}
async function copyText(text,el){
 try{await navigator.clipboard.writeText(text);const original=el.innerHTML;el.innerHTML=icon('check')+'Copied';setTimeout(()=>{el.innerHTML=original},1600)}
 catch{$('#manual').focus();$('#manual').select();notify('Select Copy on your device.')}
}
let pendingBackup=null;
// Check a backup, then ask before replacing anything. The confirm step is a button, not a browser dialog.
function offerRestore(text){
 const status=$('#backupstatus');
 try{
  if(text.length>8e6) throw Error();
  const x=JSON.parse(text,(k,v)=>{if(['__proto__','prototype','constructor'].includes(k))throw Error();return v});
  if(!valid(x)||x.labs.project.tasks&&(!Array.isArray(x.labs.project.tasks)||x.labs.project.tasks.some(t=>!t||typeof t!=='object')))throw Error();
  pendingBackup=x;
  status.innerHTML=(x.course===COURSE?'This backup has '+x.done.length+' of 24 lessons completed. ':'This backup is from an earlier version of the course. Your portfolio, practice work and job tracker will come back, and lesson progress will start fresh. ')+button('restoreconfirm','Replace my progress with it','link');
 }catch{pendingBackup=null;status.textContent='That is not a valid AI Learning backup. Your current progress was kept.'}
}
function file(name,content,type='text/plain'){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function profile(){
 pendingBackup=null;
 const how=web?'Copy a backup before switching devices or clearing site data. To continue on another device, paste it there.':'Download a backup before switching devices or clearing site data. To continue on another device, import your file there.';
 const tools=web?button('backup','Copy a backup','btn','copy')+'</div><label class="field spaced">Paste a backup to restore it<textarea id="pastebackup" rows="3" placeholder="Paste the backup text here"></textarea></label><div class="tray">'+button('restorepaste','Check this backup','btn alt'):button('backup','Download backup','btn','download')+button('choosebackup','Import backup','btn alt')+'<input id="restore" type="file" accept=".json,application/json" hidden>';
 modal('Progress and backups','<p>'+total()+' of 24 lessons completed. Your answers, work samples and job tracker are private to this browser. Anyone using this browser profile can see them.</p><div class="spaced">'+progress()+'</div><p>'+how+'</p><div class="tray spaced">'+tools+'</div><p class="subtle" id="backupstatus" aria-live="polite">Keep your backup private. It holds your notes, portfolio drafts, job details, pasted replies and any in-app chats.</p>');
 const input=$('#restore');
 if(input)input.onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  offerRestore(f.size>8e6?'':await f.text());e.target.value=''
 }
}
async function clipboard(i,el){
 const s=i==='coach'?coach:lessons[Number(i)].prompt;
 try{await navigator.clipboard.writeText(s);const original=el.innerHTML;el.innerHTML=icon('check')+'Copied';el.disabled=true;setTimeout(()=>{el.innerHTML=original;el.disabled=false},1600)}
 catch{
 if(overlay.open)overlay.close();
 modal('Copy the prompt','<label class="field">Select the text and use Copy<textarea rows="9" readonly id="manual">'+esc(s)+'</textarea></label>');$('#manual').focus();$('#manual').select()
 }
}
function go(dest){if(location.hash==='#'+dest)route();else location.hash=dest}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 const act=b.dataset.do,v=b.dataset.val,i=Number(v);
 if(['prompts','notes','glossary'].includes(act)){go(act);return}
 switch(act){
 case 'week':{let on=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!on));document.getElementById(b.getAttribute('aria-controls')).hidden=on;const exp=$('[data-do="expand"]');if(exp) exp.textContent=$('.accord[aria-expanded=false]')?'Expand all':'Collapse all';break}
 case 'expand':{const open=!!$('.accord[aria-expanded=false]');document.querySelectorAll('.accord').forEach(a=>{a.setAttribute('aria-expanded',String(open));document.getElementById(a.getAttribute('aria-controls')).hidden=!open});b.textContent=open?'Collapse all':'Expand all';break}
 case 'theme':{
  const choice=document.documentElement.dataset.theme==='dark'?'light':'dark';
  applyTheme(choice);
  try{localStorage.setItem(themeKey,choice)}catch{}
  break;
 }
 case 'profile':profile();break;
 case 'close':overlay.close();break;
 case 'coach':coaching();break;
 case 'downloads':downloads();break;
 case 'copy':clipboard(v,b);break;
 case 'exportnotes':deliver('your notes','Mariah-reflections.txt',lessons.map((l,n)=>state.notes[n]?.trim()?l.title+'\n'+state.notes[n]:'').filter(Boolean).concat(state.archive.length?['Notes from the earlier version of the course\n'+state.archive.join('\n\n')]:[]).join('\n\n'));break;
 case 'choosebackup':$('#restore').click();break;
 case 'backup':deliver('your backup','AI-Learning-Mariah-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(state,null,2),'application/json');break;
 case 'copyout':copyText($('#manual').value,b);break;
 case 'restorepaste':offerRestore($('#pastebackup').value);break;
 case 'restoreconfirm':if(pendingBackup){state=upgrade(pendingBackup);pendingBackup=null;storage=true;ownChats();save();overlay.close();route();notify(storage?'Backup restored':'Backup restored for this session only')}break;
 case 'answer':{
 const [idx,k]=v.split('-').map(Number);
 state.answers[idx]=k;save();$('#question').innerHTML=answerHTML(idx);$('#question [aria-pressed=true]').focus({preventScroll:true});break}
 case 'finish':{
 if(isDone(i)){state.done=state.done.filter(k=>k!==i);save();lesson(i);notify('Lesson reopened');break}
 if(state.modes.samples&&!(state.spots[i]&&state.spots[i].tried)){notify('Check the sample reply first, then you can finish the lesson.');$('#sample').scrollIntoView({block:'center'});break}
 if(state.answers[i]!==lessons[i].correct){notify('Answer the quick check first, then you can finish the lesson.');$('#question').scrollIntoView({block:'center'});$('#question button').focus({preventScroll:true});break}
 state.done.push(i);save();const n=lessons.findIndex((l,k)=>k>i&&!isDone(k));state.opened=n<0?Math.max(0,next()):n;save();go('home');notify(total()===24?'All 24 lessons complete. Time to review your portfolio!':'Lesson complete · '+total()+' of 24');break}
 case 'spot':{
 const [idx,id]=v.split('|'),n=Number(idx),s=state.spots[n]=state.spots[n]||blank();
 s.picked=s.picked.includes(id)?s.picked.filter(x=>x!==id):s.picked.concat(id);s.checked=false;s.shown=false;save();
 redraw('#sample',sampleHTML(n),'[data-val="'+v+'"]');break}
 case 'spotcheck':{
 const s=state.spots[i]=state.spots[i]||blank();
 if(!s.picked.length){notify('Tap at least one line first, then check.');break}
 s.checked=true;s.tried=true;save();redraw('#sample',sampleHTML(i),'[data-do="spotcheck"]');break}
 case 'spotshow':{const s=state.spots[i];if(s){s.shown=true;save();redraw('#sample',sampleHTML(i),'[data-do="spotcheck"]')}break}
 case 'spotreset':state.spots[i]={...blank(),tried:(state.spots[i]||{}).tried===true};save();redraw('#sample',sampleHTML(i),'.spot');break;
 case 'assistant':{
 const [name,idx]=v.split('|'),n=Number(idx);
 if(!Object.hasOwn(bots,name))break;
 state.assistant=name;save();
 if(idx==='tour'){tour(2);break}
 if(idx==='setup'){setup();$('[data-do="assistant"][aria-pressed="true"]').focus({preventScroll:true});break}
 redraw('#live',liveHTML(n),'[data-do="live"]');bindLive(n);break}
 case 'mode':{
 if(!Object.hasOwn(state.modes,v))break;
 state.modes[v]=!state.modes[v];save();setup();$('[data-do="mode"][data-val="'+v+'"]').focus({preventScroll:true});
 notify(b.getAttribute('aria-label')+(state.modes[v]?' turned on':' turned off'));break}
 case 'sampleson':state.modes.samples=true;save();lesson(i);$('#sample').scrollIntoView({block:'start'});break;
 case 'tour':tour(0);break;
 case 'tourgo':tour(i);break;
 case 'tourend':overlay.close();break;
 case 'tourstart':overlay.close();go('lesson-1');break;
 case 'plussend':plusSend(i);break;
 case 'plusclear':state.chats[i]=[];save();redraw('#plus',plusHTML(i),'#plusbox');break;
 case 'plusout':{
 b.disabled=true;
 fetch('/plus/logout',{method:'POST',headers:helperHeaders}).then(r=>r.json()).catch(()=>({revoked:false,removed:false})).then(async d=>{
  await plusStatus();state.modes.plus=false;state.chats={};save();
  setup(!d.removed?'The sign-in could not be removed from this Mac. Quit the helper and try again.':d.revoked?'ChatGPT is disconnected, and the in-app chats were cleared.':'Disconnected on this Mac and the in-app chats were cleared, but ChatGPT did not confirm. To be sure, also remove AI Learning under Settings in ChatGPT.')});
 break}
 case 'live':{
 const bot=bots[state.assistant];if(!bot)break;
 let copied;try{copied=navigator.clipboard.writeText(lessons[i].prompt)}catch{copied=Promise.reject()}
 const pre=lessons[i].prefill!==false;
 copied.then(()=>notify('Opening '+bot[0]+(pre?'. The prompt is copied too, in case the box comes up empty.':'. The prompt is copied. Paste it there and fill in your details.')),()=>notify('Opening '+bot[0]+(pre?'. If the box comes up empty, come back and use Copy prompt.':'. The copy did not work, so come back and use Copy prompt.')));break}
 case 'bookmark':state.saved=state.saved.includes(i)?state.saved.filter(n=>n!==i):state.saved.concat(i);save();if($('#prompts'))showPrompts();else b.outerHTML=bookmark(i);notify(state.saved.includes(i)?'Saved in Prompt library':'Removed from saved prompts');break;
 case 'jobadd':jobEditor();break;
 case 'jobedit':jobEditor(i);break;
 case 'jobcopy':if(!state.jobs.some(j=>j.url===jobExamples[i].url))state.jobs.push({...jobExamples[i],stage:'Interested',follow:''});save();jobs();notify('Added to your job tracker');break;
 case 'removejob':if(b.dataset.armed){state.jobs.splice(i,1);save();overlay.close();jobs();notify('Job removed')}else{b.dataset.armed='1';b.textContent='Tap again to remove'}break;
 }
});
$('#skip').onclick=e=>{e.preventDefault();main.focus()};
overlay.addEventListener('click',e=>{if(e.target===overlay)overlay.close()});
// Hash routes also work from a subfolder or a downloaded local file.
let arrival='';
function route(){
 if(overlay.open)overlay.close();
 const [,page,arg]=location.hash.slice(1).match(/^([a-z]*)(?:[\/-](.*))?$/)||[];
 const view=['lessons','lesson','practice','portfolio','jobs','prompts','notes','setup','glossary'].includes(page)?page:'home';
 shell(['lesson','prompts','notes','glossary'].includes(view)?'lessons':view);
 switch(view){
 case 'lessons':lessonsPage();break;
 case 'lesson':lesson(Number.isInteger(Number(arg))&&lessons[Number(arg)-1]?Number(arg)-1:0);break;
 case 'practice':practice(arg);break;
 case 'portfolio':portfolio(arg);break;
 case 'jobs':jobs();break;
 case 'prompts':prompts();break;
 case 'notes':notes();break;
 case 'setup':setup(arrival);arrival='';break;
 case 'glossary':glossary();break;
 default:home();
 }
 document.title=(view==='home'?'':(main.querySelector('h1')?.textContent||'Course')+' | ')+'AI Learning Mariah';
 window.scrollTo(0,0);main.focus({preventScroll:true});
}
window.addEventListener('hashchange',route);route();
if(!state.recovered){
 try{const before=JSON.parse(localStorage.getItem(oldKey)||'null');
  if(before&&before.course!==COURSE&&before.notes&&typeof before.notes==='object'){const lost=Object.values(before.notes).filter(t=>typeof t==='string'&&t.trim()&&!state.archive.includes(t));if(lost.length){state.archive=state.archive.concat(lost).slice(0,200);migrated=true}}
 }catch{}
 state.recovered=true;save()
}
if(!state.toured){state.toured=true;save();tour(0)}
if(migrated){save();setTimeout(()=>{clearTimeout(tm)},0)}
if(migrated)notify('The course was updated, so lessons start fresh. Your portfolio and job tracker are still here'+(state.archive.length?', and your earlier notes are in the Notebook.':'.'));
// When the helper is running, learn whether ChatGPT is connected, then redraw with the result.
plusStatus().then(note=>{
 if(!plus.helper)return;
 if(note==='connected'){state.modes.plus=true;save();arrival='ChatGPT is connected. In-app chat is on.'}
 else if(note)arrival=note;
 if(!overlay.open)route()
});
})();
