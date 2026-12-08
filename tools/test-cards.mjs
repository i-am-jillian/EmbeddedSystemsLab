import assert from 'node:assert/strict';
import { sections } from '../docs/cards.mjs';
import { emptyProgress, moveIndex, readProgress, saveProgress } from '../docs/progress.mjs';

assert.deepEqual(sections.map(s=>s.id),['whole','tta','protocols','freertos','cpu']);
assert.deepEqual(sections.map(s=>s.cards.length),[68,28,34,46,46]);
const cards=sections.flatMap(s=>s.cards);
assert.equal(cards.length,222);
assert.equal(new Set(cards.map(c=>c.id)).size,cards.length);
assert.ok(cards.every(c=>c.term && c.definition && c.group && c.source));
for(const pattern of [/RMS/,/DMS/,/EDF/,/RTA recurrence/,/FCFS/,/SRTF/,/Round robin/,/Waiting time/]) {
  assert.ok(sections[4].cards.some(c=>pattern.test(c.term)),String(pattern));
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
console.log('222 cards in five decks, references and CPU scheduling topics present. Tested navigation and legacy/local progress.');
