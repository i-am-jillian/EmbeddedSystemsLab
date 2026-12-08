import assert from 'node:assert/strict';
import { sections } from '../docs/cards.mjs';
import { emptyProgress, moveIndex, readProgress, saveProgress } from '../docs/progress.mjs';

assert.deepEqual(sections.map(s=>s.id),['whole','tta','protocols','freertos','cpu']);
assert.deepEqual(sections.map(s=>s.cards.length),[68,28,34,89,46]);
const cards=sections.flatMap(s=>s.cards);
assert.equal(cards.length,265);
assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
assert.ok(cards.every(c=>c.term && c.definition && c.group && c.source));
for(const pattern of [/RMS/,/DMS/,/EDF/,/RTA recurrence/,/FCFS/,/SRTF/,/Round robin/,/Waiting time/]) {
  assert.ok(sections[4].cards.some(c=>pattern.test(c.term)),String(pattern));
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
console.log('265 cards in five decks, references and CPU scheduling topics present. Tested navigation and legacy/local progress.');
