import { sections } from './cards.mjs';
import { formulas } from './formulas.mjs';
import { gradeQuiz, quizzes, shuffled } from './quizzes.mjs';
import { emptyProgress, moveIndex, readProgress, saveProgress } from './progress.mjs';

const app=document.querySelector('#app');
const navigation=document.querySelector('#decks');
const filters=[['all','All cards'],['starred','Starred'],['review','Study again']];
let progress=emptyProgress(), notice='', session, view='deck', formulaDeck='';
const quizSessions=new Map();
try { progress=readProgress(localStorage,sections); }
catch { notice='Saved progress could not be read.'; }

const esc=value=>String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,{className='button',more=''}={})=>
  '<button type="button" class="'+className+'" data-action="'+action+'" '+more+'>'+label+'</button>';
const searchForm = c => [c.term,c.definition,c.group].filter(Boolean).join(' ').trim().normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const current=()=>session.visible[session.index];

function save() {
  try { saveProgress(localStorage,progress); notice=''; }
  catch { notice='Progress cannot be saved in this browser.'; }
}
function setup() {
  const route=location.hash.slice(1).split('/');
  formulaDeck=route[0]==='formulas' ? route[1] : '';
  const found=sections.find(d=>d.id===route[0] || (route[0]==='flashcards' && d.id===route[1]));
  view=route[0]==='formulas'?'formulas':found&&route[1]==='quiz'?'quiz':'deck';
  const section=found || session?.section || sections[0];
  if(session?.section===section) return;
  session={section, mode:'cards', group:'', filter:'all', order:[...section.cards],
    visible:[...section.cards], index:Math.max(0,section.cards.findIndex(c=>c.id===progress.last[section.id])),
    flipped:false, query:''};
}
function updateVisible(keep) {
  session.visible=session.order.filter(c=>
    (!session.group||session.group===c.group) &&
    (session.filter==='all'||(session.filter==='starred' ? progress.starred[c.id] : progress.marks[c.id]==='review'))
  );
  session.index=Math.max(0,session.visible.findIndex(c=>c.id===keep));
  session.flipped=false;
}
function shuffle() {
  for(let i=session.order.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [session.order[i],session.order[j]]=[session.order[j],session.order[i]];
  }
  updateVisible();
  remember();
}
function remember() {
  const card=current();
  if(card && session.filter==='all' && session.group==='') progress.last[session.section.id]=card.id;
  save();
}
function step(delta) {
  if(!session.visible.length) return;
  session.index=moveIndex(session.index,delta,session.visible.length);
  session.flipped=false;
  remember();
  renderPlayer();
  keepFocus(delta>0?'next':'previous');
}
function star(card) {
  if(progress.starred[card.id]) delete progress.starred[card.id];
  else progress.starred[card.id]=true;
  if(session.filter==='starred') updateVisible(card.id);
  save();
}
function rate(value) {
  const card=current();
  if(!card || !session.flipped) return;
  const index=session.index;
  progress.marks[card.id]=value;
  updateVisible(card.id);
  session.index = session.visible.some(c=>c.id===card.id)
    ? moveIndex(session.index,1,session.visible.length) : Math.min(index,Math.max(0,session.visible.length-1));
  remember();
  renderPlayer();
  keepFocus('flip');
}
function keepFocus(action) {
  app.querySelector('[data-action="'+action+'"]:not([disabled])')?.focus({preventScroll:true});
}
function starButton(card, detailed=false) {
  const starred=Boolean(progress.starred[card.id]);
  return button('star',starred?'★':'☆',{className:'icon star'+(starred?' starred':''),more:
    'data-id="'+card.id+'" aria-pressed="'+starred+'" aria-label="'+(starred?'Unstar':'Star')+(detailed?' '+esc(card.term):' card')+'"'});
}
function player() {
  const card=current(), size=session.visible.length;
  if(!card) return '<div class="empty"><p>'+ (session.filter==='starred'?'Star a card to find it here.':'There are no cards to review in this selection.')+
    '</p>'+button('clear','Show all cards')+'</div>';
  const mark=progress.marks[card.id];
  const side=session.flipped?'Definition':'Term';
  return '<div class="player">'+
    '<div class="position"><label for="deck-progress">'+(session.index+1)+' / '+size+'</label>'+
    (mark?'<span class="status '+mark+'">'+(mark==='known'?'Know it':'Study again')+'</span>':'')+'</div>'+
    '<progress id="deck-progress" value="'+(session.index+1)+'" max="'+size+'" aria-label="Card position"></progress>'+
    '<div class="card-frame">'+starButton(card)+
    '<button type="button" class="flashcard'+(session.flipped?' back':'')+'" data-action="flip" aria-label="'+(session.flipped?'Definition: '+esc(card.definition)+'. Show term':'Term: '+esc(card.term)+'. Show definition')+'">'+
      '<span class="card-side">'+side+'</span>'+
      '<span class="face '+(session.flipped?'definition':'term')+'">'+esc(session.flipped?card.definition:card.term)+'</span>'+
      '<span class="flip-hint">'+(session.flipped?esc(card.source):'Click to flip')+'</span>'+
    '</button></div>'+
    '<div class="controls"><div class="arrow-controls">'+button('previous','<span aria-hidden="true">←</span><span class="control-text">Previous</span>',{more:size<2?'disabled':''})+
      button('next','<span class="control-text">Next</span><span aria-hidden="true">→</span>',{more:size<2?'disabled':''})+'</div>'+
      '<div class="rating-controls">'+(session.flipped?
        button('review','Study again',{className:'button review-button'})+
        button('known','Know it',{className:'button known-button'}):'')+'</div></div>'+
    (session.index===size-1 && !session.group && session.filter==='all'?quizLink():'')+'</div>';
}
function terms() {
  const query=searchForm({term:session.query});
  const visible=new Set(session.visible.map(c=>c.id));
  const cards=session.section.cards.filter(c=>visible.has(c.id)&&searchForm(c).includes(query));
  if(!cards.length) return '<p class="empty">No terms match.</p>';
  const groups=new Map();
  for(const card of cards) {
    if(!groups.has(card.group)) groups.set(card.group,[]);
    groups.get(card.group).push(card);
  }
  return [...groups].map(([name,group])=>'<section class="term-group"><h2>'+esc(name)+'</h2><div class="term-box">'+
    group.map(c=>'<article class="term-row"><div><h3>'+esc(c.term)+'</h3><p>'+esc(c.definition)+'</p><small>'+esc(c.source)+'</small></div>'+
      '<div class="term-buttons">'+button('open-card','Study card',{className:'button link-button',more:'data-id="'+c.id+'"'})+starButton(c,true)+'</div></article>').join('')+
    '</div></section>').join('')+(!session.group&&session.filter==='all'&&!session.query?quizLink():'');
}
function option(value,title,selected) {
  return '<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(title)+'</option>';
}
function quizLink() {
  const {id,number}=session.section;
  return '<div class="deck-end"><a class="button known-button" href="#'+id+'/quiz">Take Q'+number+' quiz</a>'+
    '<span>'+quizzes[id].length+' multiple-choice questions</span></div>';
}

function formulasView() {
  const shown=sections.find(d=>d.id===formulaDeck);
  const links=[['','#formulas','All topics'],...sections.map(d=>[d.id,'#formulas/'+d.id,'Q'+d.number+' · '+d.short])];
  return '<div class="deck-title"><h1>Formulas you should know</h1><p class="description">Calculations and worked examples, grouped by exam topic.</p></div>'+
    '<nav class="formula-topics" aria-label="Formula topics">'+links.map(([id,url,label])=>
      '<a class="button" href="'+url+'"'+((shown?.id||'')===id?' aria-current="page"':'')+'>'+esc(label)+'</a>').join('')+'</nav>'+
    (shown?[shown]:sections).map(deck=>'<section class="formula-group"><h2>Q'+deck.number+' · '+esc(deck.short)+'</h2>'+
      formulas[deck.id].map(f=>'<article class="formula"><h3>'+esc(f.name)+'</h3><p>'+esc(f.rule)+'</p>'+
        '<p class="example">'+esc(f.example)+'</p><small>'+esc(f.source)+'</small></article>').join('')+'</section>').join('');
}
function sectionBack() {
  return '<a class="deck-back" href="#'+session.section.id+'">← Back to flashcards</a>';
}
function startQuiz() {
  const items=quizzes[session.section.id].map(item=>({...item,options:shuffled([item.answer,...item.distractors])}));
  quizSessions.set(session.section.id,{items,index:0,selected:{},finished:false});
  render(); focusQuestion();
}
function quizView() {
  const {section}=session;
  const quiz=quizSessions.get(section.id);
  const title='Q'+section.number+' · '+section.title;
  if(!quiz) return sectionBack()+'<div class="deck-title"><h1>'+esc(title)+'</h1><p class="description">'+quizzes[section.id].length+
    ' multiple-choice questions. Answers and explanations appear after submission.</p></div>'+
    button('start-quiz','Start quiz',{className:'button known-button'});
  if(quiz.finished) {
    const results=gradeQuiz(quiz.items,quiz.selected);
    const correct=results.filter(result=>result.correct).length;
    const groups=[...new Set(section.cards.map(c=>c.group))];
    const mistakes=results.filter(result=>!result.correct);
    return sectionBack()+'<div class="deck-title"><h1>Q'+section.number+' quiz results</h1><p class="quiz-score">'+correct+' / '+results.length+'</p></div>'+
      '<div class="quiz-actions">'+button('start-quiz','Retry quiz',{className:'button known-button'})+
      '<a class="button" href="#formulas/'+section.id+'">Review formulas</a></div>'+
      (mistakes.length?'<h2 class="quiz-review-title">Review missed questions</h2>':
        '<h2 class="quiz-review-title">Every answer correct</h2>')+
      mistakes.map(({question,selected})=>'<article class="formula"><small>'+esc(groups[question.group-1])+'</small><h3>'+esc(question.prompt)+'</h3>'+
        '<p>Your answer: '+esc(selected||'Unanswered')+'</p>'+
        '<p><strong>Correct: '+esc(question.answer)+'</strong></p><p>'+esc(question.explanation)+'</p></article>').join('')+
      '<details class="quiz-answers"><summary>See all answers</summary>'+
        '<ol>'+results.map(({question})=>'<li><strong>'+esc(question.answer)+'</strong> · '+esc(question.explanation)+'</li>').join('')+'</ol></details>';
  }
  const item=quiz.items[quiz.index], last=quiz.index===quiz.items.length-1;
  const chosen=quiz.selected[item.id];
  return sectionBack()+'<div class="deck-title"><h1>'+esc(title)+'</h1><p class="description">Question '+(quiz.index+1)+' of '+quiz.items.length+'</p></div>'+
    '<progress value="'+(quiz.index+1)+'" max="'+quiz.items.length+'" aria-label="Quiz position"></progress>'+
    '<form id="quiz-form"><fieldset class="quiz-question"><legend id="quiz-prompt" tabindex="-1">'+esc(item.prompt)+'</legend>'+
    item.options.map((value,index)=>'<label class="quiz-choice"><input type="radio" name="answer" value="'+index+'"'+(chosen===value?' checked':'')+
      '><span>'+esc(value)+'</span></label>').join('')+'</fieldset>'+
    '<div class="quiz-actions">'+button('previous-question','Previous',{more:quiz.index===0?'disabled':''})+
    '<button class="button known-button" type="submit"'+(chosen?'':' disabled')+'>'+(last?'Submit quiz':'Next question')+'</button></div></form>';
}
function focusQuestion(){
  (document.getElementById('quiz-prompt')||app)?.focus();
}
function render() {
  const {section,mode,group,filter,query}=session;
  navigation.innerHTML=sections.map(d=>'<a href="#'+d.id+'"'+(view!=='formulas'&&d===section?' aria-current="page"':'')+'>'+
    '<span class="question-number">Q'+d.number+'</span><span>'+esc(d.short)+'</span></a>').join('')+
    '<a class="formula-nav" href="#formulas"'+(view==='formulas'?' aria-current="page"':'')+'>Formulas</a>';
  if(view!=='deck') {app.innerHTML=view==='formulas'?formulasView():quizView();return;}
  app.innerHTML='<div class="deck-title"><p>Question '+section.number+' · 20 points</p><h1>'+esc(section.title)+'</h1>'+
    '<p class="description">'+esc(section.description)+'</p></div>'+
    '<div class="toolbar"><div class="view-switch" role="group" aria-label="Study view">'+
      button('cards','Flashcards',{className:'view-tab',more:'aria-pressed="'+(mode==='cards')+'"'})+
      button('terms','All terms',{className:'view-tab',more:'aria-pressed="'+(mode==='terms')+'"'})+'</div>'+
      '<div class="selects"><select id="subtopic" aria-label="Subtopic">'+option('','All subtopics',group)+
      [...new Set(section.cards.map(c=>c.group))].map(g=>option(g,g,group)).join('')+'</select>'+
      '<select id="card-filter" aria-label="Card filter">'+filters.map(([id,title])=>option(id,title,filter)).join('')+'</select>'+
      (mode==='cards'?button('shuffle','Shuffle',{className:'button shuffle',more:session.visible.length<2?'disabled':''}):'')+'</div></div>'+
      (mode==='terms'?'<label class="search">Search terms<input id="term-query" type="search" value="'+esc(query)+'" placeholder="Search this section"></label>':'')+
      '<p id="save-status" class="save-status" role="status"'+(notice?'':' hidden')+'>'+esc(notice)+'</p>'+
      '<div id="study-body">'+(mode==='cards'?player():terms())+'</div>';
}
function renderPlayer() {
  const status=app.querySelector('#save-status');
  status.textContent=notice;
  status.hidden=!notice;
  app.querySelector('#study-body').innerHTML=session.mode==='cards'?player():terms();
}
app.addEventListener('click',event=>{
  const control=event.target.closest('[data-action]');
  if (!control) return;
  const {action,id}=control.dataset;
  if(action==='start-quiz') {startQuiz();return;}
  if(action==='previous-question') {
    const quiz=quizSessions.get(session.section.id);
    quiz.index=Math.max(0,quiz.index-1);
    render();focusQuestion();return;
  }
  if(action==='cards'||action==='terms') {
    session.mode=action; render(); keepFocus(action);
  }
  if(action==='flip') {
    session.flipped=!session.flipped; renderPlayer(); keepFocus('flip');
  }
  if(action==='next'||action==='previous') step(action==='next'?1:-1);
  if(action==='review'||action==='known') rate(action);
  if(action==='shuffle') { shuffle(); renderPlayer(); keepFocus('flip'); }
  if(action==='clear') { session.filter='all'; session.group=''; updateVisible(); render(); keepFocus('flip'); }
  if(action==='star') {
    const card=session.section.cards.find(c=>c.id===id);
    if(card) {
      star(card); renderPlayer();
      app.querySelector('[data-action="star"][data-id="'+id+'"]')?.focus({preventScroll:true});
    }
  }
  if(action==='open-card') {
    session.mode='cards';
    updateVisible(id); remember(); render(); keepFocus('flip');
  }
});
app.addEventListener('change',event=>{
  const target=event.target;
  if(view==='quiz'&&target.name==='answer'){
    const quiz=quizSessions.get(session.section.id), item=quiz.items[quiz.index];
    quiz.selected[item.id]=item.options[Number(target.value)];
    target.form.querySelector('button[type="submit"]').disabled=false;
    return;
  }
  if(target.id==='subtopic') session.group=target.value;
  else if(target.id==='card-filter') session.filter=target.value;
  else return;
  updateVisible(current()?.id);
  render(); document.getElementById(target.id)?.focus();
});
app.addEventListener('submit',event=>{
  if(event.target.id!=='quiz-form') return;
  event.preventDefault();
  const quiz=quizSessions.get(session.section.id);
  if(!quiz.selected[quiz.items[quiz.index].id]) return;
  if(quiz.index===quiz.items.length-1) quiz.finished=true;
  else quiz.index++;
  render(); focusQuestion();
});
app.addEventListener('input',event=>{
  if(event.target.id==='term-query') { session.query=event.target.value; renderPlayer(); }
});
window.addEventListener('keydown',event=>{
  if(view!=='deck'||session.mode!=='cards'||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||
      ['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName)||event.target.isContentEditable) return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight') {
    event.preventDefault(); step(event.key==='ArrowRight'?1:-1);
  }
});
window.addEventListener('hashchange',()=>{ setup(); render(); window.scrollTo(0,0); app.focus({preventScroll:true}); });
setup();
render();
