import assert from 'node:assert/strict';
import { formulas } from '../docs/formulas.mjs';
import { gradeQuiz, quizzes } from '../docs/quizzes.mjs';
import { sections } from '../docs/cards.mjs';
import { emptyProgress, moveIndex, readProgress, saveProgress } from '../docs/progress.mjs';

assert.deepEqual(sections.map(s=>s.id),['whole','tta','protocols','freertos','cpu']);
assert.deepEqual(sections.map(s=>s.cards.length),[84,36,44,88,47]);
const cards=sections.flatMap(s=>s.cards);
assert.equal(cards.length,299);
assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
assert.ok(cards.every(c=>c.term && c.definition && c.group && c.source));
for(const pattern of [/RMS/,/DMS/,/EDF/,/Response time in RTA/,/FCFS/,/SRTF/,/Round robin/,/Waiting time/]) {
  assert.ok(sections[4].cards.some(c=>pattern.test(c.term)),String(pattern));
}
const q5=sections[4];
const q5Groups={
  'How the CPU switches tasks':['CPU scheduler','Ready, Running and Blocked','Context switch','Context-switch cost','Preemption','Nonpreemptive scheduling','Cooperative scheduling','Fixed vs. dynamic priority'],
  'General-purpose algorithms':['FCFS','Convoy effect','SJF','SRTF','Priority scheduling','Round robin','Starvation','Time quantum and time-slicing','FreeRTOS and equal priorities','Multilevel feedback queue (MLFQ)'],
  'Real-time algorithms':['RMS','DMS','EDF','Relative vs. absolute deadline','Least laxity first (LLF)'],
  'Metrics and schedulability':['Release time','CPU burst, service time and remaining time','Waiting time for a CPU-only job','Response time in general scheduling metrics','Turnaround time','Throughput vs. utilization','Schedulability','Critical instant','Interference','Liu–Layland RMS bound','Response time in RTA'],
};
assert.deepEqual([...new Set(q5.cards.map(c=>c.group))],Object.keys(q5Groups));
for(const [group,terms] of Object.entries(q5Groups)) {
  for(const term of terms) assert.ok(q5.cards.some(c=>c.group===group&&c.term===term),group+': '+term);
}
assert.match(q5.cards.find(c=>c.term==='Response time in general scheduling metrics').definition,/first response.*release to completion/);
const q2=sections[1];
const q2Groups={
  'How the scheduler works':['Time-triggered architecture (TTA)','Event-triggered execution','Static schedule','Static cyclic executive','Dispatch','Non-preemptive execution','Determinism'],
  'Reading the timeline':['Task vs. job','Release vs. start','Period, WCET and deadline','Relative vs. absolute deadline','Minor cycle (frame)','Major cycle (hyperperiod)','Idle margin','Frame overrun'],
  'What keeps it on time':['Hardware timer, tick and timer ISR','Prescaler','Hardware timer compare','Clear Timer on Compare Match (CTC)','Latency','Scheduling jitter','Clock drift','Guard band','Watchdog'],
  'Frame checks':['Frame alignment','Frame capacity','Legal frame placement'],
};
assert.deepEqual([...new Set(q2.cards.map(c=>c.group))],Object.keys(q2Groups));
for(const [group,terms] of Object.entries(q2Groups)) {
  for(const term of terms) assert.ok(q2.cards.some(c=>c.group===group&&c.term===term),group+': '+term);
}
const q4=sections[3];
assert.deepEqual([...new Set(q4.cards.map(c=>c.group))],['Queues','ITC and synchronization','Memory management']);
const checklist={
  Queues:['payload','QueueHandle_t','FIFO','itemSize','Blocked','pdMS_TO_TICKS','portMAX_DELAY','xQueueCreate','xQueueSend','xQueueReceive','xQueueSendToFront','xQueuePeek','xQueueOverwrite','xQueueReset','uxQueueMessagesWaiting','uxQueueSpacesAvailable','pdPASS'],
  'ITC and synchronization':['reentrant','volatil','read–modify–write','taskENTER_CRITICAL','vTaskSuspendAll','binary semaphore','counting semaphore','mutex','priority inversion','priority inheritance','Task Control Block','xSemaphoreGive','xSemaphoreTake','xTaskNotify','xTaskNotifyGive','ulTaskNotifyTake','xTaskNotifyWait','xQueueSendFromISR','xTaskNotifyFromISR','portYIELD_FROM_ISR','gatekeeper','event group','no-overwrite'],
  'Memory management':['.text','.data','.bss','stack frame','stack pointer','pvPortMalloc','vPortFree','configTOTAL_HEAP_SIZE','First fit','best fit','coalescing','fragmentation','contiguous','alignment','vApplicationMallocFailedHook','buffer overflow','stack depth','uxTaskGetStackHighWaterMark','vApplicationStackOverflowHook','MemManage','BusFault','HardFault','MPU','heap_1','heap_2','heap_3','heap_4','heap_5']
};
for(const [group,terms] of Object.entries(checklist)) {
  const content=q4.cards.filter(c=>c.group===group).flatMap(c=>[c.term,c.definition]).join(' ').toLowerCase();
  for(const term of terms) assert.ok(content.includes(term.toLowerCase()),group+': '+term);
}
assert.deepEqual(sections.map(s=>formulas[s.id].length),[8,8,4,5,8]);
assert.deepEqual(sections.map(s=>quizzes[s.id].length),[17,15,15,15,17]);
assert.equal(sections.reduce((sum,s)=>sum+quizzes[s.id].length,0),79);
for(const s of sections) {
  const q=quizzes[s.id];
  const groups=new Set(s.cards.map(c=>c.group));
  assert.deepEqual([...new Set(q.map(x=>x.group))].sort(),Array.from({length:groups.size},(_,i)=>i+1),s.id);
  assert.ok(formulas[s.id].every(f=>f.name && f.rule && f.example && f.source));
  assert.ok(q.every(x=>x.prompt && x.answer && x.explanation && new Set([x.answer,...x.distractors]).size===4));
  assert.equal(gradeQuiz(q,Object.fromEntries(q.map(x=>[x.id,x.answer]))).filter(x=>x.correct).length,q.length);
  assert.equal(gradeQuiz(q,{}).filter(x=>x.correct).length,0);
}
assert.ok(sections.every(s=>s.cards.every(c=>!/^Worked | calculation$/i.test(c.term))));
assert.ok(sections[0].cards.some(c=>c.term==='Six firmware layers'));
assert.ok(sections[2].cards.some(c=>c.term==='I²C gatekeeper task'));
for(const deck of sections) assert.ok(new Set(deck.cards.map(c=>c.group)).size>=2,deck.id);
assert.equal(moveIndex(2,1,3),0);
assert.equal(moveIndex(0,-1,3),2);
assert.equal(moveIndex(0,1,0),0);
const bank=new Map();
const store={getItem:name=>bank.get(name),setItem:(name,value)=>bank.set(name,value)};
assert.deepEqual(readProgress(store,sections),emptyProgress());
store.setItem('cse321.embedded-systems-lab.v1',JSON.stringify({cards:{static:{rating:'Known'},notify:{rating:'Again'}}, history:['keep']}));
const migrated=readProgress(store,sections);
assert.equal(migrated.marks[sections[1].cards.find(c=>c.legacy==='static').id],'known');
assert.equal(migrated.marks[sections[3].cards.find(c=>c.legacy==='notify').id],'review');
migrated.starred[cards[0].id]=true;
migrated.last.whole=cards[0].id;
saveProgress(store,migrated);
assert.deepEqual(readProgress(store,sections),migrated);
assert.deepEqual(JSON.parse(store.getItem('cse321.embedded-systems-lab.v1')).history,['keep']);
console.log('299 cards in five decks, references and CPU scheduling topics present. Tested navigation and legacy/local progress.');
