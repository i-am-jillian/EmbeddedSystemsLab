import { concepts, byConcept, lectures, topics } from './course.mjs';
import { questions, questionById, types } from './questions.mjs';
import { confidenceLevels, examFormat, examParts, examPoints, examScore, examSections, fresh, grade, importProgress, isNumeric, modes, present, results, reviewCard, rubric, select, stats } from './engine.mjs';
import { chooseLab, drawWaves, labNames, labView } from './labs.mjs';

const app=document.querySelector('#app');
const key='cse321.embedded-systems-lab.v1';
let state=fresh(), storageMessage='';
try {
  const saved=localStorage.getItem(key);
  if(saved) state=importProgress(saved);
} catch { storageMessage='Saved progress could not be read. Export new progress before closing this tab.'; }
let run=state.active, review=null, last=null, notice='', selectedCard=null, revealed=false, activeLab='mcu',
  conceptFilter='', focusTarget=false, showMistakes=false;
let setup={mode:'diagnostic',lecture:2,topic:'FreeRTOS',difficulty:'',size:12,minutes:45,selectedTopics:[...topics]};
const evaluationModes=['diagnostic','lecture','topic','hardware','freertos','math','code','weak','random','custom'];
const e = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escText = s=>e(s).replaceAll('\n','<br>');
const isMarked = a=>a?.score!==null&&a?.score!==undefined;
const percent = n=>Math.round(n*100)+'%';
const label = score=>score===null?'Unscored':score===1?'Correct':score===0?'Incorrect':'Partially correct';
const date = n=>new Date(n).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'});
const subgroup = q=>byConcept[q.concept];
const simulation = q=>q.lab || subgroup(q).lab;
const nav = (href,name,cls='secondary')=>'<a class="button '+cls+'" href="#'+href+'">'+name+'</a>';
const button = (action,name,cls='primary',more='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+more+'>'+name+'</button>';
const options = (items,chosen)=>items.map(entry=>{
  const [value,text]=Array.isArray(entry)?entry:[entry,entry];
  return '<option value="'+e(value)+'" '+(String(value)===String(chosen)?'selected':'')+'>'+e(text)+'</option>';
}).join('');
const head=(k,t,desc)=>'<p class="eyebrow">'+k+'</p><h1>'+t+'</h1>'+(desc?'<p class="intro">'+desc+'</p>':'');
const current = ()=>run&&questionById[run.ids[run.index]];
const row = ()=>run?.entries[run.index];
const examPosition = i=>({question:Math.floor(i/examParts)+1, part:String.fromCharCode(97+i%examParts)});
const questionLabel = (session,i) => {
  const {question,part}=examPosition(i);
  return session.format===examFormat ? 'Q'+question+part : 'Question '+(i+1);
};
const examAnswered = (q,answer)=>q.slots ? Array.isArray(answer) && answer.some(Boolean) : present(q,answer);
const points = n=>Number(n.toFixed(2));

function persist() {
  state.active=run?.mode==='mock'?run:null;
  try { localStorage.setItem(key,JSON.stringify(state)); storageMessage=''; }
  catch { storageMessage='Browser storage is unavailable or full. Export progress from this tab.'; }
}
function go(view) {
  if(location.hash==='#'+view) render();
  else location.hash=view;
}
function viewHome() {
  return '<div class="hero">'+head('CSE 321 · Real Time and Embedded Operating Systems','Get ready for your final','Final exam · December 9, 2026. Start with a diagnostic, then use the results to decide what to study.')+
    '<div class="actions">'+button('diagnostic','Start course diagnostic')+nav('mock','Open timed mock')+'</div>'+
    '<div class="hero-graphic" aria-hidden="true"><div class="board decorative"><div class="headers">● ● ● ● ● ● ● ● ●</div><div class="die-title">ARM<span>CORTEX-M4</span></div><div class="headers">● ● ● ● ● ● ● ● ●</div></div></div></div>'+
    '<section class="stats-strip"><div><b>35 / 36</b><span>Lecture numbers with sources</span></div><div><b>'+questions.length+'</b><span>Evaluation questions</span></div><div><b>'+concepts.length+'</b><span>Tracked concepts</span></div></section>'+
    '<div class="section-title"><h2>Final exam study flow</h2><p>The mock follows the announced five-question final, with 20 points per question.</p></div>'+
    '<div class="worklist">'+
    [['evaluation','Take a diagnostic','Answer first. See what you can explain and apply independently.'],
    ['progress','Find weak concepts','Review missed answers, confidence and evidence by concept.'],
    ['labs','Run the related simulation','Change inputs and watch registers, timing or task behavior.'],
    ['flashcards','Retrieve key terms','Review cards due today and return to the ones you miss.'],
    ['practice','Work through problems','Use progressive hints and check your solution.'],
    ['evaluation','Retake with new questions','Retry missed concepts from the results or start a weak-concept evaluation.'],
    ['mock','Sit the timed mock','Submit the full exam before accessing feedback.']].map(([link,title,desc])=>
      '<a class="workflow" href="#'+link+'"><span><b>'+title+'</b><small>'+desc+'</small></span><span aria-hidden="true">↗</span></a>').join('')+'</div>';
}
function setupView() {
  const mode=setup.mode, continuing=run?'<div class="panel resume"><b>Session in progress</b> '+nav('run','Resume '+modes[run.mode])+'</div>':'';
  return head('Assess','Evaluation Center','Check independent understanding, compare confidence with accuracy, and find what to review next.')+continuing+
    '<div class="eval-layout"><div class="mode-list" aria-label="Evaluation modes">'+evaluationModes.map(x=>button('mode',modes[x],x===mode?'mode selected':'mode','data-id="'+x+'" aria-pressed="'+(x===mode)+'"')).join('')+'</div>'+
    '<form class="panel setup" id="setup"><h2>'+modes[mode]+'</h2>'+
    (mode==='diagnostic'?'<p>One question per available lecture, including Lecture 1’s learning outcomes. Lecture 16 is intentionally absent. You can leave and resume during this tab session.</p>':'')+
    (mode==='lecture'?'<label>Lecture<select name="lecture">'+options(lectures.filter(l=>l.available).map(l=>[l.number,'L'+l.number+' · '+l.title]),setup.lecture)+'</select></label>':'')+
    (mode==='topic'?'<label>Topic<select name="topic">'+options(topics,setup.topic)+'</select></label>':'')+
    (mode==='weak'?'<p>Recent misses and high-confidence errors come first. If you are starting fresh, the session samples broadly.</p>':'')+
    (mode==='custom'?'<fieldset><legend>Topics</legend><div class="checks">'+topics.map(t=>'<label><input type="checkbox" name="customTopics" value="'+e(t)+'" '+(setup.selectedTopics.includes(t)?'checked':'')+'> '+e(t)+'</label>').join('')+
      '</div></fieldset><label>Difficulty<select name="difficulty">'+options([['','Any'],'Intro','Medium','Hard'],setup.difficulty)+'</select></label>':'')+
    (mode!=='diagnostic'?'<label class="compact">Questions<input type="number" name="size" min="1" max="150" value="'+setup.size+'" required></label>':'')+
    '<div class="actions"><button class="primary">Start evaluation</button>'+nav('coverage','View lecture coverage')+'</div></form></div>';
}
function cardView(arg) {
  if(arg && byConcept[arg] && selectedCard!==arg) { selectedCard=arg; revealed=false; }
  const due=[...concepts].sort((a,b)=>(state.cards[a.id]?.due ?? 0)-(state.cards[b.id]?.due ?? 0));
  const c=byConcept[selectedCard]||due[0], card=state.cards[c.id];
  return head('Retrieve','Flashcards','Say or write the answer before you flip. Familiarity helps schedule cards and is tracked independently of evaluation mastery.')+
    '<div class="panel"><div class="filter-line"><label>Concept<select id="card">'+options(due.map(x=>[x.id,'L'+x.lecture+' · '+x.name]),c.id)+'</select></label>'+
    '<span class="tag">'+due.filter(x=>!state.cards[x.id]||state.cards[x.id].due<=Date.now()).length+' due</span></div>'+
    '<div class="flash"><p class="eyebrow">'+e(c.topic)+'</p><h2>'+e(c.name)+'</h2>'+
    (revealed?'<p>'+e(c.answer)+'</p><div class="actions">'+['Again','Hard','Known'].map(x=>button('rate',x,x==='Known'?'primary':'secondary','data-id="'+x+'" data-concept="'+c.id+'"')).join('')+'</div>':
      '<p>Define it and describe when it matters.</p>'+button('flip','Reveal answer','primary','data-id="'+c.id+'"'))+'</div>'+
    '<div class="actions">'+button('next-card','Next due card','secondary')+
    (c.lab?nav('labs/'+c.lab,'Open simulation'):'')+(card?'<span>Next review '+date(card.due)+'</span>':'')+'</div></div>';
}
function labPage(arg) {
  if(labNames[arg]) activeLab=arg;
  return head('Explore','Simulations','Change an input and trace its effect. These models isolate the behavior used in evaluations.')+
    '<div class="eval-layout"><div class="mode-list">'+Object.entries(labNames).map(([id,n])=>nav('labs/'+id,n,id===activeLab?'mode selected':'mode')).join('')+
    '</div><div>'+labView(activeLab)+'<div class="related"><h2>Related concepts</h2><div class="actions">'+
    concepts.filter(c=>c.lab===activeLab).map(c=>nav('flashcards/'+c.id,e(c.name))).join('')+'</div></div></div></div>';
}
function practiceView() {
  return head('Apply','Practice Problems','Work through exam-style problems with hints and worked solutions. Practice attempts inform review without counting as independent mastery.')+
    '<div class="panel"><label>Topic<select id="practiceTopic">'+options([['','Mix all topics'],...topics],conceptFilter)+'</select></label>'+
    '<div class="actions">'+button('practice','Start guided set')+(run?nav('run','Resume current session'):'')+'</div></div>';
}
function mockView() {
  return head('Simulate','Mock Final','Five questions worth 20 points each. In this mock, each question has four 5-point practice parts. Feedback opens after submission or time expiry.')+
    '<form id="mock-setup" class="panel setup"><ol class="exam-outline">'+
    examSections.map((title,i)=>'<li><span><b>Q'+(i+1)+'</b> '+e(title)+'</span><b>'+examPoints+' pts</b></li>').join('')+'</ol>'+
    '<label class="compact">Practice time (minutes)<input type="number" name="minutes" min="1" max="180" value="'+setup.minutes+'" required></label>'+
    '<div class="actions"><button class="primary">Start timed exam</button>'+(run?.mode==='mock'?nav('run','Resume mock final'):'')+'</div></form>';
}
function coverageView() {
  return head('Sources','Lecture coverage','Lecture 1 comes from the synced course reference. Lecture 16 was intentionally absent. The local project includes the complete inventory and source notes.')+
    '<div class="stack">'+lectures.map(l=>'<details class="panel lecture">'+
    '<summary><strong>L'+l.number+'</strong> '+e(l.title)+'</summary>'+
    (l.available?concepts.filter(c=>c.lecture===l.number).map(c=>'<p><b>'+e(c.name)+'</b> · '+e(c.pages)+'<br>'+e(c.answer)+' '+nav('flashcards/'+c.id,'Flashcard','text-button')+'</p>').join(''):
      '<p>No course source is expected for this lecture number.</p>')+'</details>').join('')+'</div>';
}
function summaryTable(title,groups) {
  return '<section class="panel summary-table"><h3>'+title+'</h3>'+
    '<dl>'+Object.entries(groups).map(([name,g])=>'<div><dt>'+e(title==='By lecture'?'L'+name:name)+'</dt><dd>'+
      (g.graded?percent(g.points/g.graded):'—')+' <small>· '+g.graded+'/'+g.total+' scored</small></dd></div>').join('')+'</dl></section>';
}
function progressView() {
  const where=conceptFilter && topics.includes(conceptFilter)?conceptFilter:'';
  const sorted=concepts.filter(c=>!where||c.topic===where).map(c=>[c,stats(state,c.id)]);
  return head('Review','Study progress','Mastery comes from varied, independent evaluation answers and delayed recall. Flashcard ratings have their own schedule.')+
    '<div class="panel"><div class="actions">'+button('export','Export progress','secondary')+
    '<label class="button secondary file-label">Import progress <input type="file" id="import" accept=".json,application/json"></label>'+
    '</div><p>An import replaces progress in this browser. Export your current progress first if you want to keep a backup.</p></div>'+
    '<h2>Evaluation history</h2><div class="stack">'+(state.history.filter(s=>s.mode!=='practice').length?
      state.history.slice().reverse().filter(s=>s.mode!=='practice').map(s=>'<div class="panel history"><div><b>'+modes[s.mode]+'</b><small>'+date(s.finished)+'</small></div>'+
        button('history','View results','secondary','data-id="'+e(s.id)+'"')+'</div>').join(''):'<p class="muted">No completed evaluations yet.</p>')+'</div>'+
    '<div class="filter-line"><h2>Concept evidence</h2><label>Topic<select id="progressFilter">'+options([['','All topics'],...topics],where)+'</select></label></div>'+
    '<div class="stack">'+sorted.map(([c,s])=>'<details class="panel lecture"><summary><strong>L'+c.lecture+'</strong> '+e(c.name)+
      ' <span class="tag mastery" data-level="'+s.level+'">'+s.level+'</span></summary><p>'+s.attempts+' attempts · '+s.correct+' correct · '+s.partial+
      ' partial · '+s.incorrect+' incorrect · '+s.independent+' independent evaluation successes · '+s.hinted+' hinted successes.</p>'+
      '<p>High-confidence misses in recent evaluation evidence: '+s.confidentMisses+'. Last attempt '+(s.last?date(s.last):'—')+
      '. Flashcard '+(s.card?e(s.card.rating)+' on '+date(s.card.last):'unrated')+'.</p>'+
      (s.attempts?'<ul>'+Object.entries(s.byType).map(([type,list])=>'<li>'+types[type]+' · '+list.length+' responses · '+list.filter(x=>x.score===1).length+' correct</li>').join('')+
      '</ul><p>Confidence history · '+confidenceLevels.map(level=>level+' '+Object.values(s.byType).flat().filter(a=>a.confidence===level).length).join(' · ')+'</p>':'')+
      (s.recentWrong?'<p>Review this misconception · '+e(c.misconception)+'</p>':'')+
      '<div class="actions">'+nav('flashcards/'+c.id,'Flashcard')+(c.lab?nav('labs/'+c.lab,'Simulation'):'')+
      button('concept','Evaluate concept','secondary','data-id="'+c.id+'"')+'</div></details>').join('')+'</div>';
}

function launch(mode,settings={}) {
  if(run && !window.confirm('Replace the active '+modes[run.mode]+' session? Its current responses will be discarded.')) return;
  const selected=select(mode,settings,state);
  if(!selected.length) { notice='No questions match these filters. Try another topic or difficulty.'; render(); return; }
  const now=Date.now();
  run={id:globalThis.crypto?.randomUUID?.() || String(now),mode,ids:selected.map(q=>q.id),started:now,index:0,entries:[],drafts:{},
    ...(mode==='mock'?{deadline:now+setup.minutes*60000,format:examFormat}:{})};
  review=null; showMistakes=false;
  notice=mode!=='diagnostic' && settings.size>selected.length ? 'Loaded all '+selected.length+' questions matching these settings.' : '';
  persist(); go('run');
}
function makeEntry(q,draft,score,skipped=false) {
  return {q:q.id,mode:run.mode,date:Date.now(),answer:draft.answer ?? '',score,
    hints:draft.hints || 0,confidence:draft.confidence || '',skipped};
}
function getDraft() {
  run.drafts ||= {};
  return run.drafts[run.index] ||= {answer:current()?.slots?Array(current().slots.length).fill(''):current()?.type==='multi'?[]:'',confidence:'',hints:0};
}
function finalize(reason) {
  if(!run) return;
  for(let i=0;i<run.ids.length;i++) {
    if(run.entries[i]) continue;
    const q=questionById[run.ids[i]], draft=run.drafts?.[i] || {};
    const answered=run.mode==='mock'?examAnswered(q,draft.answer):present(q,draft.answer);
    run.entries[i]=makeEntry(q,draft,answered?grade(q,draft.answer):0,!answered);
  }
  const completed={id:run.id,ids:run.ids,entries:run.entries,mode:run.mode,started:run.started,finished:Date.now(),reason,...(run.format?{format:run.format}:{})};
  state.history.push(completed);
  state.attempts.push(...completed.entries);
  state.attempts.sort((a,b)=>a.date-b.date);
  last=completed; run=null; review=null; showMistakes=false; persist(); go('results');
}
function answerUI(q,draft) {
  const answer=draft.answer;
  if(q.slots) return '<div class="slots">'+q.slots.map((name,i)=>'<label>'+e(name)+'<select name="slot" data-slot="'+i+'">'+
    options([['','Choose…'],...q.options],answer?.[i])+'</select></label>').join('')+'</div>';
  if(q.options?.length) return '<fieldset class="choices"><legend class="sr-only">Response</legend>'+
    q.options.map((v,i)=>'<label><input type="'+(q.type==='multi'?'checkbox':'radio')+'" name="choice" value="'+e(v)+'" '+(
      q.type==='multi'?answer?.includes(v)?'checked':'':answer===v?'checked':'')+'><span>'+e(v)+'</span></label>').join('')+'</fieldset>';
  if(rubric(q) && q.type==='truth') return '<fieldset><legend>Choose true or false</legend><div class="inline">'+['True','False'].map(x=>
    '<label><input type="radio" name="truth" value="'+x+'" '+(answer?.choice===x?'checked':'')+'> '+x+'</label>').join('')+
    '</div></fieldset><label>Justification<textarea name="reason" rows="4">'+e(answer?.reason)+'</textarea></label>';
  if(rubric(q) || q.codeMask) return '<label>Your answer<textarea rows="'+(q.type==='code'?5:4)+'" name="answer" '+(q.type==='code'?'spellcheck="false" class="mono"':'')+'>'+e(answer)+'</textarea></label>';
  return '<label>Your answer<input type="text" name="answer" '+(isNumeric(q)&&q.type!=='trace'?'inputmode="decimal"':'')+' value="'+e(answer)+'"></label>';
}
function hint(q,n) {
  if(n===1) {
    if(q.type==='wave') return 'Start with the horizontal distances on the plot. Convert milliseconds to seconds when finding hertz.';
    if(q.type==='timeline') return 'Write down which jobs have arrived and how much work each has left at every boundary.';
    if(q.type==='register') return 'Identify whether the question changes direction, data, or an address mapping.';
    if(q.codeMask || q.type==='trace') return 'Mark the target bits in binary. Apply each operation separately.';
    if(isNumeric(q)) return 'Write the known quantities with units. Work out which ratio or timed interval the question asks for.';
    return 'Identify the mechanism involved and state one concrete consequence. Focus on '+subgroup(q).name.toLowerCase()+'.';
  }
  if(q.type==='wave') return 'Compare the time spent high with the distance between consecutive rising edges.';
  if(q.type==='timeline') return 'Apply the stated priority policy only among Ready jobs. A preempted job keeps its remaining work.';
  if(isNumeric(q) && q.concept==='rta') return 'For utilization, add execution time divided by period. For response time, count all higher-priority releases in the current window.';
  if(isNumeric(q) && q.concept==='timercount') return 'Find the rate after the prescaler and account for the counter starting at zero.';
  if(q.codeMask || q.type==='trace') return 'A single shifted 1 selects a bit. OR sets, XOR toggles, and AND with the complement clears.';
  return 'Trace one concrete case and state why the observed result follows. For a comparison, test both mechanisms against the same case.';
}
function model(q) {
  if(q.slots) return q.answer.map((x,i)=>q.slots[i]+' → '+x).join('\n');
  if(Array.isArray(q.answer)) return q.answer.join(', ');
  if(typeof q.answer==='number') return String(Number(q.answer.toPrecision(7)))+(q.type==='trace'?' (0x'+q.answer.toString(16).toUpperCase()+')':'');
  return q.answer;
}
function shownResponse(value) {
  return Array.isArray(value)?value.join(' / '):typeof value==='object' && value?value.choice+' · '+value.reason:value;
}
function feedback(q,a,allowScore) {
  const c=subgroup(q);
  const controls=allowScore&&rubric(q)&&!a.skipped&&!isMarked(a)
    ? '<form class="rubric-form"><fieldset><legend>Mark every criterion your response meets</legend>'+q.criteria.map((x,i)=>
      '<label><input type="checkbox" name="criterion" value="'+i+'"> '+e(x)+'</label>').join('')+
      '</fieldset><p>Give one point per satisfied criterion. Equivalent technical wording earns credit.</p><button class="primary">Save rubric score</button></form>'
    : rubric(q)?'<ul>'+q.criteria.map(x=>'<li>'+e(x)+'</li>').join('')+'</ul>':'';
  return '<section class="panel feedback"><h2>'+(a.skipped?'Unanswered':rubric(q)&&!isMarked(a)?'Rubric review':label(a.score))+
    (isMarked(a)?' · '+percent(a.score):'')+'</h2>'+
    '<p><b>Your response</b></p><pre class="response">'+e(shownResponse(a.answer)||'—')+'</pre>'+
    '<p><b>Answer</b></p><pre class="response">'+e(model(q))+'</pre>'+
    (q.reveal?'<p>'+e(q.reveal)+'</p>':'')+(q.steps||[]).map(x=>'<p>'+e(x)+'</p>').join('')+
    '<p><b>Concept</b> · '+e(c.answer)+'</p><p><b>Common misconception</b> · '+e(c.misconception)+'</p>'+
    '<p class="source-note">Lecture '+c.lecture+' · '+e(lectures[c.lecture-1].title)+' · '+(c.lecture>=20&&c.lecture!==31?'page(s) ':'slide(s) ')+e(c.pages)+'</p>'+
    '<div class="actions">'+(simulation(q)?nav('labs/'+simulation(q),'Related simulation'):'')+nav('flashcards/'+c.id,'Related flashcard')+'</div>'+
    controls+'</section>';
}
function mockIndex(session) {
  const indexButton = i => {
    const name=questionLabel(session,i);
    const answered=examAnswered(questionById[session.ids[i]],session.drafts?.[i]?.answer);
    return button('jump',session.format===examFormat?examPosition(i).part.toUpperCase():String(i+1),
      i===session.index?'primary':answered?'answered':'secondary',
      'data-index="'+i+'" aria-label="'+name+'" title="'+(answered?'Answered':'Unanswered')+'"'+(i===session.index?' aria-current="step"':''));
  };
  const sections=session.format===examFormat?examSections.map((title,i)=>
    '<div class="mock-index-group"><h3>Q'+(i+1)+' · '+e(title)+'</h3><div class="index-grid">'+
    Array.from({length:examParts},(_,part)=>indexButton(i*examParts+part)).join('')+'</div></div>').join(''):
    '<div class="index-grid">'+session.ids.map((_,i)=>indexButton(i)).join('')+'</div>';
  return '<aside class="panel question-index"><h2>Exam questions</h2>'+sections+'<p>Your work is saved in this browser as you go.</p></aside>';
}
function runView() {
  if(!run) return head('Study session','No active session','')+nav('evaluation','Open Evaluation Center');
  const q=current(), draft=getDraft(), a=row(), mock=run.mode==='mock';
  const lab=simulation(q), visual=lab && !['definition','number'].includes(q.type) &&
    (q.lab || ['hardware','label','timeline','wave','match'].includes(q.type));
  const displayAnswer=a?.answer ?? draft.answer;
  const position=examPosition(run.index);
  const heading=run.format===examFormat
    ? 'Question '+position.question+' <small>of '+examSections.length+' · Part '+position.part.toUpperCase()+'</small>'
    : 'Question '+(run.index+1)+' <small>of '+run.ids.length+'</small>';
  return '<div class="session-top"><div><p class="eyebrow">'+modes[run.mode]+'</p><h1>'+heading+'</h1></div>'+
    (mock?'<div class="timer" id="timer" role="timer"></div>':'')+'</div>'+
    '<progress max="'+run.ids.length+'" value="'+(run.index+1)+'" aria-label="Session position"></progress>'+
    '<div class="question-layout"><section class="panel question"><div class="question-meta"><span class="tag">'+types[q.type]+'</span><span>L'+subgroup(q).lecture+' · '+e(subgroup(q).topic)+'</span></div>'+
    (run.format===examFormat?'<p class="mock-section-title">'+e(examSections[position.question-1])+' · '+examPoints/examParts+' points</p>':'')+
    '<h2>'+escText(q.prompt)+'</h2>'+
    (visual?'<div id="embedded-lab">'+labView(lab,q,displayAnswer,Boolean(a)&&!mock)+'</div>':'')+
    (a&&!mock?feedback(q,a,true):
    '<form id="answer-form">'+answerUI(q,draft)+
      '<label class="confidence">Confidence<select name="confidence">'+options([['','Choose confidence…'],...confidenceLevels],draft.confidence)+'</select></label>'+
      (draft.hints&&!mock?'<ol class="hints">'+Array.from({length:draft.hints},(_,i)=>'<li>'+e(hint(q,i+1))+'</li>').join('')+'</ol>':'')+
      '<div class="actions">'+(!mock||run.index!==run.ids.length-1?'<button class="primary">'+(mock?'Save and next':'Submit answer')+'</button>':'')+
      (!mock&&draft.hints<2?button('hint','Show hint','secondary'):'')+
      (mock?button('finish','Submit exam','secondary'):button('skip','Skip','secondary'))+'</div></form>')+
    (a&&!mock?'<div class="actions">'+button('next',run.index+1===run.ids.length?'See results':'Next question')+'</div>':'')+
    '</section>'+(mock?mockIndex(run):'')+'</div>';
}
function mockScorecard(session) {
  const sections=examScore(session);
  if (!sections) return '';
  const pending=sections.reduce((sum,s)=>sum+s.pending,0);
  const total=sections.reduce((sum,s)=>sum+s.earned,0);
  return '<section class="panel"><h2>Exam score · '+points(total)+' / '+(examSections.length*examPoints)+'</h2>'+
    (pending?'<p>'+pending+' written '+(pending===1?'part needs':'parts need')+' rubric scoring. The score updates as you mark them.</p>':'')+
    '<ol class="exam-outline">'+sections.map((s,i)=>'<li><span><b>Q'+(i+1)+'</b> '+e(s.title)+
      (s.pending?' <small>· '+s.pending+' unscored</small>':'')+'</span><b>'+points(s.earned)+' / '+s.maximum+'</b></li>').join('')+'</ol></section>';
}
function resultsView() {
  if(!last) return head('Review','Evaluation results','Choose a completed session from Progress.')+nav('progress','Open progress');
  const d=results(last);
  const due=[...new Set(d.wrong.map(r=>questionById[r.q].concept))].sort((a,b)=>stats(state,b).confidentMisses-stats(state,a).confidentMisses);
  const ungraded=d.rows.map((a,i)=>[a,i]).filter(([a])=>a.score===null);
  const suggestions=due.length?due:[...new Set(d.rows.map(a=>questionById[a.q].concept))].filter(id=>stats(state,id).level!=='Mastered').slice(0,3);
  return head('Session results',modes[last.mode],date(last.finished)+(last.reason==='Time expired'?' · Time expired':''))+
    mockScorecard(last)+
    '<div class="stats-strip"><div><b>'+(d.scored.length?percent(d.points/d.scored.length):'—')+'</b><span>Overall accuracy · '+d.scored.length+'/'+d.rows.length+' scored</span></div>'+
    '<div><b>'+d.wrong.length+'</b><span>Below full credit</span></div><div><b>'+d.hinted.length+'</b><span>Used hints</span></div></div>'+
    (ungraded.length?'<section class="panel"><h2>Score written answers</h2><p>Rubric-scored responses count after you mark their criteria.</p><div class="actions">'+ungraded.map(([a,i])=>
      button('review','Score '+questionLabel(last,i),'secondary','data-index="'+i+'"')).join('')+'</div></section>':'')+
    '<div class="actions dashboard">'+button('mistakes',showMistakes?'Show all responses':'Review mistakes','secondary')+
    button('retry','Retry incorrect concepts','primary',due.length?'':'disabled')+button('weak','Study weak topics','secondary')+
    button('another','Generate another evaluation','secondary')+nav('home','Continue studying')+nav('mock','Start a mock final')+'</div>'+
    '<div class="reports">'+summaryTable('By lecture',d.byLecture)+summaryTable('By topic',d.byTopic)+summaryTable('Hardware and software',d.byDomain)+
    summaryTable('Conceptual, mathematical and programming',d.bySkill)+summaryTable('Confidence versus accuracy',d.byConfidence)+'</div>'+
    '<section class="panel next-study"><h2>Recommended review</h2>'+
    (due.length?'<p>Try a different question on the missed concepts after revisiting the relevant models.</p>':'<p>Take a mixed evaluation to check transfer across more concepts.</p>')+
    suggestions.map(id=>'<div class="review-topic"><b>'+e(byConcept[id].name)+'</b><div class="actions">'+
      (byConcept[id].lab?nav('labs/'+byConcept[id].lab,'Simulation'):'')+nav('flashcards/'+id,'Flashcard')+'</div></div>').join('')+'</section>'+
    '<h2>'+(showMistakes?'Missed and hinted responses':'Responses')+'</h2><div class="stack">'+last.entries.map((a,i)=>{
      const q=questionById[a.q];
      if(showMistakes && !(a.hints || (isMarked(a)&&a.score<1))) return '';
      return '<div class="panel history"><div><b>'+questionLabel(last,i)+' · '+e(subgroup(q).name)+'</b><small>'+
        (a.skipped?'Unanswered':label(a.score))+' · '+a.hints+' hint'+(a.hints===1?'':'s')+' · '+e(a.confidence||'Unrated')+'</small></div>'+
        button('review',isMarked(a)?'Review response':'Open rubric','secondary','data-index="'+i+'"')+'</div>';
    }).join('')+'</div>';
}
function reviewView() {
  if(!last||review===null||!last.entries[review]) return resultsView();
  const a=last.entries[review], q=questionById[a.q];
  return head(questionLabel(last,review)+' response',e(subgroup(q).name),escText(q.prompt))+nav('results','Back to results')+
    (simulation(q)?labView(simulation(q),q,a.answer,true):'')+feedback(q,a,true);
}
function redrawEmbedded() {
  const box=document.querySelector('#embedded-lab'), q=current();
  if(box&&q) {
    box.innerHTML=labView(simulation(q),q,row()?.answer ?? getDraft().answer,Boolean(row())&&run.mode!=='mock');
    drawWaves(box);
  }
}
function nowTick() {
  if(run?.mode!=='mock') return;
  const sec=Math.max(0,Math.ceil((run.deadline-Date.now())/1000));
  const node=document.querySelector('#timer');
  if(node) node.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
  if(sec===0) finalize('Time expired');
}
function render() {
  const [page,arg]=location.hash.slice(1).split('/');
  document.querySelectorAll('nav a').forEach(a=>{
    if(a.getAttribute('href')==='#'+page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  const views={home:viewHome,evaluation:setupView,flashcards:cardView,labs:labPage,practice:practiceView,mock:mockView,coverage:coverageView,
    progress:progressView,run:runView,results:resultsView,review:reviewView};
  app.innerHTML=(storageMessage?'<p class="notice" role="status">'+e(storageMessage)+'</p>':'')+
    (notice?'<p class="notice" role="status">'+e(notice)+'</p>':'')+(views[page]||viewHome)(arg);
  drawWaves(app);
  if(focusTarget) { app.focus({preventScroll:true}); window.scrollTo(0,0); focusTarget=false; }
  nowTick();
}
window.addEventListener('hashchange',()=>{ focusTarget=true; render(); });
setInterval(nowTick,250);
app.addEventListener('input',ev=>{
  const input=ev.target;
  if(!run||!input.closest('#answer-form')) return;
  const draft=getDraft(), q=current();
  if(input.name==='choice') draft.answer=q.type==='multi'
    ? [...input.form.querySelectorAll('input[name=choice]:checked')].map(n=>n.value) : input.value;
  if(input.name==='slot') draft.answer[Number(input.dataset.slot)]=input.value;
  if(input.name==='answer') draft.answer=input.value;
  if(input.name==='confidence') draft.confidence=input.value;
  if(input.name==='truth'||input.name==='reason') {
    if(typeof draft.answer!=='object'||!draft.answer) draft.answer={choice:'',reason:''};
    draft.answer[input.name==='truth'?'choice':'reason']=input.value;
  }
  if(input.name==='slot') redrawEmbedded();
  if(run.mode==='mock') {
    const mark=document.querySelector('.index-grid [data-index="'+run.index+'"]');
    if(mark) mark.title=examAnswered(q,draft.answer)?'Answered':'Unanswered';
    persist();
  }
});
app.addEventListener('change',async ev=>{
  const input=ev.target;
  if(input.id==='card') { selectedCard=input.value; revealed=false; go('flashcards/'+selectedCard); }
  if(input.id==='practiceTopic'||input.id==='progressFilter') { conceptFilter=input.value; if(input.id==='progressFilter') render(); }
  if(input.closest('#setup') && input.name) {
    setup[input.name==='customTopics'?'selectedTopics':input.name]=input.name==='customTopics'?
      new FormData(input.form).getAll('customTopics'):input.value;
  }
  if(input.id==='import'&&input.files?.[0]) {
    const file=input.files[0];
    try {
      const next=importProgress(await file.text());
      if(!window.confirm('Replace saved progress in this browser with the imported file?')) return;
      state=next; run=state.active; last=null; review=null; persist(); notice='Progress imported.'; render();
    } catch(error) { notice=error.message; render(); }
  }
});
function submitQuestion(q,draft) {
  if(run.mode!=='mock' && (!present(q,draft.answer) || !draft.confidence)) {
    notice=present(q,draft.answer)?'Choose your confidence before submitting.':'Enter a complete answer first.';
    render(); return;
  }
  notice='';
  if(run.mode==='mock') {
    if(run.index<run.ids.length-1) run.index++;
    else finalize('Submitted');
    persist(); render(); return;
  }
  run.entries[run.index]=makeEntry(q,draft,grade(q,draft.answer)); focusTarget=true; render();
}
app.addEventListener('submit',ev=>{
  ev.preventDefault();
  const form=ev.target, data=new FormData(form);
  if(form.id==='setup') {
    const settings={lecture:data.get('lecture'),topic:data.get('topic'),size:Number(data.get('size')||35),
      difficulty:data.get('difficulty'),selectedTopics:data.getAll('customTopics')};
    launch(setup.mode,settings);
  }
  if(form.id==='mock-setup') {
    setup.minutes=Number(data.get('minutes'));
    launch('mock');
  }
  if(form.id==='answer-form') submitQuestion(current(),getDraft());
  if(form.classList.contains('rubric-form')) {
    const item=review!==null?last.entries[review]:row();
    item.score=grade(questionById[item.q],item.answer,data.getAll('criterion').map(Number));
    if(review!==null) {
      const copy=state.attempts.find(a=>a.date===item.date&&a.q===item.q&&a.mode===item.mode&&JSON.stringify(a.answer)===JSON.stringify(item.answer));
      if(copy) copy.score=item.score;
      persist();
    }
    focusTarget=true; render();
  }
});
app.addEventListener('click',ev=>{
  const lab=ev.target.closest('button[data-lab]');
  if(lab) {
    const {lab:id,key,value}=lab.dataset;
    chooseLab(id,key,value);
    if(location.hash==='#run') redrawEmbedded(); else render();
    [...app.querySelectorAll('button[data-lab]')].find(b=>b.dataset.lab===id&&b.dataset.key===key&&b.dataset.value===value)?.focus();
    return;
  }
  const node=ev.target.closest('button[data-action]');
  if(!node) {
    if(ev.target.closest('a[href^="#"]')) {
      notice='';
      if(!ev.target.closest('a[href="#review"]')) review=null;
    }
    return;
  }
  notice='';
  const {action,id,index,concept}=node.dataset;
  if(action==='diagnostic') launch('diagnostic');
  if(action==='mode') { setup.mode=id; render(); }
  if(action==='concept') launch('custom',{isolate:[id],size:5});
  if(action==='weak') { setup.mode='weak'; go('evaluation'); }
  if(action==='practice') launch('practice',{size:10,isolate:topics.includes(conceptFilter)?concepts.filter(c=>c.topic===conceptFilter).map(c=>c.id):[]});
  if(action==='hint') { getDraft().hints++; render(); }
  if(action==='skip') {
    run.entries[run.index]=makeEntry(current(),getDraft(),0,true); focusTarget=true; render();
  }
  if(action==='next') {
    if(row()?.score===null && !window.confirm('Continue with this response unscored? You can score it from Results.')) return;
    if(run.index+1===run.ids.length) finalize('Completed');
    else { run.index++; focusTarget=true; render(); }
  }
  if(action==='jump') { run.index=Number(index); persist(); focusTarget=true; render(); }
  if(action==='finish' && window.confirm('Submit this mock exam and unlock feedback?')) finalize('Submitted');
  if(action==='history') { last=state.history.find(s=>s.id===id); review=null; showMistakes=false; go('results'); }
  if(action==='review') { review=Number(index); go('review'); }
  if(action==='mistakes') { showMistakes=!showMistakes; render(); }
  if(action==='another') { setup.mode='random'; go('evaluation'); }
  if(action==='retry') {
    const missed=[...new Set(results(last).wrong.map(a=>questionById[a.q].concept))];
    launch('weak',{isolate:missed,previous:last.ids,size:Math.min(12,missed.length)});
  }
  if(action==='flip') { selectedCard=id; revealed=true; render(); }
  if(action==='rate') {
    reviewCard(state,concept,id); persist(); moveCard(concept);
  }
  if(action==='next-card') moveCard(selectedCard);
  if(action==='export') {
    persist();
    const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));
    const link=document.createElement('a'); link.href=url; link.download='cse321-progress.json'; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
});
function moveCard(exclude) {
  const next=[...concepts].filter(c=>c.id!==exclude).sort((a,b)=>(state.cards[a.id]?.due??0)-(state.cards[b.id]?.due??0))[0];
  selectedCard=next.id; revealed=false; go('flashcards/'+next.id);
}
render();
