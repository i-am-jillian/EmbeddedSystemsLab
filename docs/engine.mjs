import { byConcept, concepts, lectures, topics } from './course.mjs';
import { questions, questionById } from './questions.mjs';

export const modes = {
  diagnostic:'Full course diagnostic', lecture:'Individual lecture', topic:'Topic-specific',
  hardware:'Hardware identification', freertos:'FreeRTOS', math:'Numerical calculation',
  code:'Embedded C and code', weak:'Weak concepts', random:'Random mixed topics', custom:'Custom',
  practice:'Practice Problems', mock:'Mock Final'
};
export const confidenceLevels = ['Guessing','Somewhat confident','Very confident'];
export const fresh = () => ({version:1, attempts:[], history:[], cards:{}, active:null});
const day = 86400000;
const label = q => byConcept[q.concept];
export const isNumeric = q => typeof q.answer === 'number';
export const rubric = q => Array.isArray(q.criteria);
const norm = value => String(value).trim().toLowerCase().replace(/[.!]+$/, '').replace(/\s+/g, ' ');
export const present = (q, answer) => rubric(q) && q.type === 'truth'
  ? Boolean(answer?.choice && answer?.reason?.trim())
  : Array.isArray(answer) ? answer.length > 0 && answer.every(Boolean) : Boolean(String(answer ?? '').trim());

function maskStatement(answer, rule) {
  const match = String(answer).trim().match(/^([a-zA-Z_]\w*)\s*(\^=|\|=)\s*([0-9a-fxXuUlL()<>\s]+)\s*;$/);
  if (!match || match[1] !== rule.variable || match[2] !== rule.operator) return false;
  let value = match[3].trim();
  while (value.startsWith('(') && value.endsWith(')')) value = value.slice(1,-1).trim();
  const parse = s => {
    const literal = s.match(/^(0x[\da-f]+|0b[01]+|0[0-7]*|[1-9]\d*)[uUlL]*$/i)?.[1];
    return literal && /^0[0-7]+$/.test(literal) ? parseInt(literal,8) : Number(literal);
  };
  const shift = value.match(/^([^<>]+)<<([^<>]+)$/);
  if (!shift) return parse(value) === rule.mask;
  const count = parse(shift[2].trim());
  return Number.isInteger(count) && count >= 0 && count < 32
    && parse(shift[1].trim()) * 2 ** count === rule.mask;
}

export function grade(q, answer, checked) {
  if (rubric(q)) {
    if (!checked || !present(q,answer)) return null;
    const count = new Set(checked.filter(i => Number.isInteger(i) && i >= 0 && i < q.criteria.length)).size;
    return count / q.criteria.length;
  }
  if (isNumeric(q)) {
    const raw = String(answer ?? '').trim();
    const suffix = raw.match(/\s*(%|μs|µs|ms|hz|mw|bytes?)$/i);
    const inferredUnit = q.id.startsWith('wave-duty') || q.id.startsWith('util-') ? '%'
      : q.id.startsWith('wave-frequency') ? 'hz'
      : q.id.startsWith('uart-time') || q.id==='pwm-width' ? 'μs'
      : q.id.startsWith('power-average') ? 'mw'
      : ['hyperperiod','rta-interference','instructions'].includes(q.id) ? 'ms'
      : ['stack-size','queue-bytes'].includes(q.id) ? 'byte' : '';
    if (suffix && suffix[1].toLowerCase().replace('µ','μ').replace(/^bytes$/,'byte') !== (q.unit ?? inferredUnit)) return 0;
    const input = (suffix ? raw.slice(0,suffix.index) : raw).trim();
    const valid = /^(?:0x[\da-f]+|[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)$/i.test(input);
    return Number(valid && Math.abs(Number(input)-q.answer) <= (q.tolerance ?? 0));
  }
  if (q.codeMask) return Number(maskStatement(answer,q.codeMask));
  if (q.slots) return q.answer.filter((a,i) => answer?.[i] === a).length / q.answer.length;
  if (q.type === 'multi') {
    const selected = [...new Set(answer || [])];
    return Math.max(0,(selected.filter(x => q.answer.includes(x)).length -
      selected.filter(x => !q.answer.includes(x)).length)/q.answer.length);
  }
  return Number([q.answer,...(q.aliases || [])].some(x => norm(x) === norm(answer)));
}

export function stats(state, id, now = Date.now()) {
  const all = state.attempts.filter(a => questionById[a.q].concept === id);
  const evidence = all.filter(a => a.mode !== 'practice' && a.score !== null && !a.skipped);
  const recent = evidence.slice(-6);
  const correct = recent.filter(a => a.score === 1 && a.hints === 0);
  const wrong = recent.filter(a => a.score < 1);
  const confidentMisses = wrong.filter(a => a.confidence === confidenceLevels[2]).length;
  const unique = new Set(correct.map(a => a.q)).size;
  const correctTypes = new Set(correct.map(a => questionById[a.q].type));
  const formats = correctTypes.size;
  const applied = [...correctTypes].some(type => !['definition','blank','single','multi','truth'].includes(type));
  const last = evidence.at(-1);
  const firstSuccess = correct[0]?.date;
  const delayed = firstSuccess !== undefined && correct.at(-1).date - firstSuccess >= day;
  let level = 'Not evaluated';
  if (recent.length) {
    level = 'Developing';
    if (last.score < 1 && (unique === 0 || wrong.length >= 2)) level = 'Weak';
    else if (unique >= 3 && formats >= 2 && applied && delayed && last.score === 1 && last.hints === 0) level = 'Mastered';
    else if (unique >= 2 && formats >= 2 && applied && last.score === 1 && last.hints === 0) level = 'Proficient';
  }
  const strength = a => a.score === 1 && a.hints === 0;
  return {
    level, attempts:all.length, correct:all.filter(a=>a.score===1).length,
    partial:all.filter(a=>a.score>0&&a.score<1).length, incorrect:all.filter(a=>a.score===0).length,
    independent:evidence.filter(strength).length, hinted:all.filter(a=>a.score===1&&a.hints>0).length,
    last:all.at(-1)?.date, evidence, confidentMisses, recentWrong:wrong.length,
    due:!last || now >= last.date + (level === 'Mastered' ? 5 : level === 'Proficient' ? 2 : 1)*day,
    card:state.cards[id], byType:Object.fromEntries([...new Set(all.map(a=>questionById[a.q].type))]
      .map(type=>[type,all.filter(a=>questionById[a.q].type===type)]))
  };
}
const priorities = (a,b) => b.confidentMisses-a.confidentMisses || b.recentWrong-a.recentWrong ||
  Number(b.due)-Number(a.due) || (a.last ?? 0)-(b.last ?? 0);
const applicationFirst = q => ({timeline:6,code:6,debug:6,scenario:6,wave:6,register:5,hardware:5,label:5,trace:5,number:5,open:4,definition:1}[q.type] || 3);
const shuffled = (array, random) => {
  const copy = [...array];
  for (let i=copy.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return copy;
};

export const examFormat = 'five-question-v1';
export const examParts = 4;
export const examPoints = 20;
export const examSections = [
  'Whole-course short questions',
  'Time-triggered architecture and static scheduling',
  'On-chip communication protocols',
  'FreeRTOS queues, ITC and memory management',
  'CPU scheduling algorithms'
];
const target = (concepts, types) => q => concepts.includes(q.concept) && (!types || types.includes(q.type));
const idStarts = prefix => q => q.id.startsWith(prefix);
const examBlueprint = [
  [
    target(['deadline','determinism','mcu','address','vector'],['definition','single','number']),
    target(['gpio','masks','volatile','build','isr','context'],['definition','trace','blank','register','single','truth']),
    target(['clocks','jitter','wdt','power','pwm','softtimer'],['definition','blank','number','wave','single']),
    target(['hal','boot','dma','flash','dmabuffers','layers'],['definition','register','match'])
  ],
  [
    q=>q.id==='hyperperiod'||q.id.startsWith('tta-major-'), idStarts('tta-frame-'), idStarts('tta-grid-'),
    target(['static','minor','budget'],['scenario','open'])
  ],
  [
    target(['uart'],['number','order','open']),
    target(['i2c'],['order','open']),
    target(['spi'],['open','multi']),
    target(['serialchoice'],['open','definition'])
  ],
  [
    target(['queue','timeout'],['open','predict']),
    target(['notify'],['open','definition']),
    target(['heap','memory'],['open','single']),
    target(['stack','mpu','overflow'],['open','single','definition'])
  ],
  [
    target(['rr','metrics','policy'],['open','single','predict']),
    target(['policy','rms'],['timeline']),
    target(['rms','edf'],['open','predict']),
    target(['rta'],['number','single'])
  ]
];
function selectExam(ranked) {
  const chosen = new Set();
  return examBlueprint.flatMap(parts => parts.map(eligible => {
    const q = ranked.find(candidate => !chosen.has(candidate.id) && eligible(candidate));
    chosen.add(q.id);
    return q;
  }));
}

export function examScore(session) {
  if (session.format !== examFormat) return null;
  return examSections.map((title,i) => {
    const start=i*examParts;
    const scores=session.entries.slice(start,start+examParts).map(a=>a.score);
    return {
      title, maximum:examPoints,
      earned:scores.reduce((sum,value)=>sum+(value??0),0)*(examPoints/examParts),
      pending:scores.filter(value=>value===null).length
    };
  });
}

export function select(mode, options, state, random = Math.random) {
  const {lecture, topic, selectedTopics = [], difficulty, isolate, previous = [], size = 12} = options;
  let pool = [...questions];
  const specific = isolate?.length > 0;
  if (specific) pool = pool.filter(q => isolate.includes(q.concept));
  else if (mode === 'lecture') pool = pool.filter(q => label(q).lecture === Number(lecture));
  else if (mode === 'topic') pool = pool.filter(q => label(q).topic === topic);
  else if (mode === 'hardware') pool = pool.filter(q => label(q).topic === 'Hardware' || ['hardware','register','label','wave'].includes(q.type));
  else if (mode === 'freertos') pool = pool.filter(q => label(q).topic === 'FreeRTOS' || ['policy','rms','rta'].includes(q.concept));
  else if (mode === 'math') pool = pool.filter(isNumeric);
  else if (mode === 'code') pool = pool.filter(q => label(q).topic === 'Embedded C' || ['code','debug','trace'].includes(q.type));
  else if (mode === 'custom') pool = pool.filter(q => selectedTopics.includes(label(q).topic) && (!difficulty || q.difficulty === difficulty));

  const seen = new Map(state.attempts.map(a=>[a.q,a.date]));
  const byId = new Map(concepts.map(c => [c.id,stats(state,c.id)]));
  let ranked = shuffled(pool,random).sort((a,b) =>
    Number(previous.includes(a.id))-Number(previous.includes(b.id)) ||
    (mode==='weak' && !specific ? priorities(byId.get(a.concept),byId.get(b.concept)) : 0) ||
    Number(seen.has(a.id))-Number(seen.has(b.id)) ||
    (mode==='diagnostic'||mode==='mock'||mode==='practice' ? applicationFirst(b)-applicationFirst(a):0) ||
    (seen.get(a.id) ?? 0)-(seen.get(b.id) ?? 0));
  if (mode === 'weak' && !specific) {
    const struggling = ranked.filter(q => ['Weak','Developing'].includes(byId.get(q.concept).level));
    if (struggling.length) ranked = struggling;
  }
  const diverse = (bank, key, n) => {
    const used = new Set(), chosen=[];
    for (const q of bank) {
      if (chosen.length === n) break;
      const k=key(q);
      if (!used.has(k)) { chosen.push(q); used.add(k); }
    }
    return chosen;
  };
  const count = Math.min(ranked.length, Math.max(1,Math.min(150,Number(size)||12)));
  if (mode === 'diagnostic') return lectures.flatMap(l => ranked.find(q=>label(q).lecture === l.number) || []);
  if (mode === 'mock') return selectExam(ranked);
  if (mode === 'custom') return ranked.slice(0,count);
  const unique = diverse(ranked,q=>q.concept,count);
  const used = new Set(unique);
  return [...unique,...ranked.filter(q=>!used.has(q))].slice(0,count);
}

export function reviewCard(state,id,rating,now=Date.now()) {
  const card = state.cards[id] || {days:0,reps:0};
  const days = rating==='Again' ? 0 : rating==='Hard' ? Math.max(1,Math.round(card.days*1.25))
    : Math.max(2,Math.round(card.days*2.4));
  state.cards[id] = { rating, days, reps:card.reps+1, last:now, due:now+(rating==='Again'?600000:days*day) };
}

export function results(session) {
  const rows = session.entries.filter(Boolean);
  const scored = rows.filter(r=>r.score !== null);
  const groups = (source, key) => Object.fromEntries([...new Set(source.map(key))].map(k=>{
    const list=source.filter(a=>key(a)===k), marked=list.filter(a=>a.score!==null);
    return [k,{total:list.length,graded:marked.length,points:marked.reduce((sum,r)=>sum+r.score,0)}];
  }));
  const domain = q => ['Hardware','Buses','Timing'].includes(label(q).topic) || ['hardware','register','wave','label'].includes(q.type) ? 'Hardware' : 'Software / foundations';
  const skill = q => ['trace','code','debug'].includes(q.type) || label(q).topic==='Embedded C'
    ? 'Programming' : isNumeric(q) ? 'Mathematical' : 'Conceptual / applied';
  return {
    rows, scored, points:scored.reduce((sum,r)=>sum+r.score,0),
    byLecture:groups(rows,r=>label(questionById[r.q]).lecture),
    byTopic:groups(rows,r=>label(questionById[r.q]).topic),
    byDomain:groups(rows,r=>domain(questionById[r.q])),
    bySkill:groups(rows,r=>skill(questionById[r.q])),
    byConfidence:groups(rows,r=>r.confidence || 'Unrated'),
    wrong:scored.filter(r=>r.score<1), hinted:rows.filter(r=>r.hints>0)
  };
}

const validAttempt = a => Boolean(a && Object.hasOwn(questionById,a.q) && Object.hasOwn(modes,a.mode) &&
  Number.isFinite(a.date) && Number.isInteger(a.hints) && a.hints>=0 && a.hints<=2 &&
  (a.confidence==='' || confidenceLevels.includes(a.confidence)) &&
  (a.score===null || (typeof a.score==='number' && a.score>=0 && a.score<=1)));
const validSession = s => s && Object.hasOwn(modes,s.mode) && typeof s.id==='string' &&
  Number.isFinite(s.started) && Array.isArray(s.ids) && s.ids.length>0 && s.ids.every(id=>Object.hasOwn(questionById,id)) &&
  (s.format===undefined || (s.mode==='mock' && s.format===examFormat && s.ids.length===examParts*examSections.length)) &&
  Array.isArray(s.entries) && s.entries.length<=s.ids.length &&
  s.entries.every((a,i)=>a===null || (validAttempt(a)&&a.q===s.ids[i]&&a.mode===s.mode));
export function importProgress(raw) {
  const parsed=JSON.parse(raw);
  if (!parsed || parsed.version!==1 || !Array.isArray(parsed.attempts) || !parsed.attempts.every(validAttempt) ||
      !Array.isArray(parsed.history) || !parsed.history.every(s=>validSession(s)&&Number.isFinite(s.finished)) ||
      !parsed.cards || typeof parsed.cards!=='object' || Array.isArray(parsed.cards)) throw new Error('This file is not a compatible VisualLab progress export.');
  const cards = Object.fromEntries(Object.entries(parsed.cards).filter(([id,c]) => Object.hasOwn(byConcept,id) &&
    c && ['Again','Hard','Known'].includes(c.rating) && ['days','reps','last','due'].every(k=>Number.isFinite(c[k]))));
  const active=parsed.active;
  return {version:1,attempts:parsed.attempts.sort((a,b)=>a.date-b.date),history:parsed.history,cards,
    active:validSession(active) && Number.isInteger(active.index) && active.index>=0 && active.index<active.ids.length && active.mode==='mock' && Number.isFinite(active.deadline) ? active : null};
}
