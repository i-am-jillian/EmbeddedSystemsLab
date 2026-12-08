const key = 'cse321.flashcards.v1';
const legacyKey = 'cse321.embedded-systems-lab.v1';
export const emptyProgress = () => ({marks:{}, starred:{}, last:{}});
export const moveIndex = (index, delta, length) => length ? (index + delta + length) % length : 0;

function knownObject(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}
export function readProgress(storage, sections) {
  const validIds=new Set(sections.flatMap(section=>section.cards.map(card=>card.id)));
  const source=storage?.getItem(key);
  if(source) {
    const saved=JSON.parse(source);
    if (!knownObject(saved)) return emptyProgress();
    return {
      marks:Object.fromEntries(Object.entries(knownObject(saved.marks)?saved.marks:{}).filter(([id,value])=>validIds.has(id)&&['review','known'].includes(value))),
      starred:Object.fromEntries(Object.entries(knownObject(saved.starred)?saved.starred:{}).filter(([id,value])=>validIds.has(id)&&value===true)),
      last:Object.fromEntries(Object.entries(knownObject(saved.last)?saved.last:{}).filter(([deck,id])=>sections.some(s=>s.id===deck&&s.cards.some(c=>c.id===id))))
    };
  }
  const legacy=JSON.parse(storage?.getItem(legacyKey) || '{}')?.cards;
  const result=emptyProgress();
  if(knownObject(legacy)) {
    for(const card of sections.flatMap(section=>section.cards)) {
      const rating=card.legacy && legacy[card.legacy]?.rating;
      if(rating==='Known') result.marks[card.id]='known';
      if(rating==='Hard'||rating==='Again') result.marks[card.id]='review';
    }
  }
  return result;
}
export function saveProgress(storage, progress) {
  storage.setItem(key,JSON.stringify(progress));
}
