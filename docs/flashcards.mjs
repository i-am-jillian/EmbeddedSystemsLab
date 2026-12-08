import { sections } from './cards.mjs';
import { emptyProgress, moveIndex, readProgress, saveProgress } from './progress.mjs';

const app=document.querySelector('#app');
const navigation=document.querySelector('#decks');
const filters=[['all','All cards'],['starred','Starred'],['review','Study again']];
let progress=emptyProgress(), notice='', session;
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
  let section=sections.find(d=>d.id===route[0] || (route[0]==='flashcards' && d.id===route[1]));
  section ||= sections[0];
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
        button('known','Know it',{className:'button known-button'}):'')+'</div></div></div>';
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
    '</div></section>').join('');
}
function option(value,title,selected) {
  return '<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(title)+'</option>';
}
function render() {
  const {section,mode,group,filter,query}=session;
  navigation.innerHTML=sections.map(d=>'<a href="#'+d.id+'"'+(d===section?' aria-current="page"':'')+'>'+
    '<span class="question-number">Q'+d.number+'</span><span>'+esc(d.short)+'</span></a>').join('');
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
  if(target.id==='subtopic') session.group=target.value;
  else if(target.id==='card-filter') session.filter=target.value;
  else return;
  updateVisible(current()?.id);
  render(); document.getElementById(target.id)?.focus();
});
app.addEventListener('input',event=>{
  if(event.target.id==='term-query') { session.query=event.target.value; renderPlayer(); }
});
window.addEventListener('keydown',event=>{
  if(session.mode!=='cards'||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey||
      ['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName)||event.target.isContentEditable) return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight') {
    event.preventDefault(); step(event.key==='ArrowRight'?1:-1);
  }
});
window.addEventListener('hashchange',()=>{ setup(); render(); app.focus({preventScroll:true}); });
setup();
render();
