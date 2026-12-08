const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require(process.env.CSE321_PLAYWRIGHT || 'playwright');
const url=process.env.CSE321_URL || 'http://127.0.0.1:8765/';
const snapshot=process.env.CSE321_SNAPSHOT;
const visible=locator=>locator.waitFor({state:'visible'});
const topic=(p,name)=>p.getByRole('navigation',{name:'Exam topics'}).getByRole('link',{name});
const control=(p,name)=>p.getByRole('button',{name,exact:true});

(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CSE321_CHROME || undefined});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:840}});
    page.setDefaultTimeout(8000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const response=await page.goto(url+'#flashcards');
    assert.equal(response.status(),200);
    await visible(page.getByRole('heading',{name:'Whole-course review'}));
    assert.equal(await page.locator('#decks a').count(),5);
    assert.equal(await page.getByText(/mock final|simulations/i).count(),0);
    await topic(page,/TTA/).click();
    await visible(page.getByRole('heading',{name:'Time-triggered architecture & static scheduling'}));
    await visible(page.getByText('1 / 44',{exact:true}));
    await control(page,'All terms').click();
    for(const [group,term] of [['How the scheduler works','Determinism'],['Reading the timeline','Release vs. start'],['What keeps it on time','Clear Timer on Compare Match (CTC)']]) {
      await page.getByLabel('Subtopic').selectOption(group);
      await page.getByLabel('Search terms').fill(term);
      await visible(page.getByRole('heading',{name:term,exact:true}));
    }
    await topic(page,/Communication/).click();
    await visible(page.getByRole('heading',{name:'On-chip communication protocols'}));
    await topic(page,/FreeRTOS/).click();
    await visible(page.getByRole('heading',{name:'FreeRTOS queues, ITC & memory'}));
    await visible(page.getByText('1 / 89',{exact:true}));
    await control(page,'All terms').click();
    for (const [group,term] of [['Queues','xQueueReset'],['ITC and synchronization','portYIELD_FROM_ISR'],['Memory management','vApplicationStackOverflowHook']]) {
      await page.getByLabel('Subtopic').selectOption(group);
      await page.getByLabel('Search terms').fill(term);
      await visible(page.getByRole('heading',{name:term,exact:true}));
    }
    await topic(page,/CPU scheduling/).click();
    await visible(page.getByRole('heading',{name:'CPU scheduling algorithms'}));
    await visible(page.getByText('1 / 57',{exact:true}));
    if(snapshot) await page.screenshot({path:path.join(snapshot,'cpu-desktop.png'),fullPage:true});
    const card=page.locator('.flashcard');
    await visible(card.getByText('CPU scheduler',{exact:true}));
    await card.click();
    await visible(card.getByText(/Chooses which eligible task/));
    await control(page,'Study again').click();
    await visible(card.getByText('Ready, Running and Blocked',{exact:true}));
    await page.keyboard.press('ArrowRight');
    await visible(card.getByText('Context switch',{exact:true}));
    await page.keyboard.press('ArrowLeft');
    await visible(card.getByText('Ready, Running and Blocked',{exact:true}));
    await page.reload();
    await visible(card.getByText('Ready, Running and Blocked',{exact:true}));
    await control(page,'Star card').click();
    await page.getByLabel('Card filter').selectOption('starred');
    await visible(page.getByText('1 / 1',{exact:true}));
    await visible(card.getByText('Ready, Running and Blocked',{exact:true}));
    await page.reload();
    await page.getByLabel('Card filter').selectOption('starred');
    await visible(control(page,'Unstar card'));
    await control(page,'Unstar card').click();
    await visible(page.getByText('Star a card to find it here.'));
    await control(page,'Show all cards').click();
    await page.getByLabel('Card filter').selectOption('review');
    await visible(card.getByText('CPU scheduler',{exact:true}));
    await card.click();
    await control(page,'Know it').click();
    await visible(page.getByText('There are no cards to review in this selection.'));
    await control(page,'Show all cards').click();
    await page.getByLabel('Subtopic').selectOption('Real-time algorithms');
    await visible(card.getByText('Relative vs. absolute deadline',{exact:true}));
    await control(page,'All terms').click();
    await page.getByLabel('Search terms').fill('dynamic');
    await visible(page.getByRole('heading',{name:'EDF',exact:true}));
    await page.getByLabel('Subtopic').selectOption('Worked scheduling practice');
    await page.getByLabel('Search terms').fill('worst-case response');
    await visible(page.getByRole('heading',{name:'Worked RTA iteration'}));
    assert.equal(await page.getByRole('heading',{name:'RMS',exact:true}).count(),0);
    if(snapshot) await page.screenshot({path:path.join(snapshot,'cpu-terms.png'),fullPage:true});
    await page.locator('.term-row').filter({has:page.getByRole('heading',{name:'Worked RTA iteration'})})
      .getByRole('button',{name:'Study card'}).click();
    await visible(card.getByText('Worked RTA iteration',{exact:true}));
    await topic(page,/TTA/).click();
    await page.getByLabel('Subtopic').selectOption('Frame checks and calculations');
    await visible(card.getByText('Hyperperiod calculation',{exact:true}));
    const mobile=await browser.newPage({viewport:{width:390,height:780},isMobile:true,deviceScaleFactor:1});
    await mobile.goto(url+'#cpu');
    await visible(mobile.getByRole('heading',{name:'CPU scheduling algorithms'}));
    assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
    if(snapshot) await mobile.screenshot({path:path.join(snapshot,'cpu-mobile.png'),fullPage:true});
    assert.deepEqual(errors,[]);
    console.log('Chrome passed: five public decks, obsolete route fallback, card flip/navigation/keyboard, rating, starring, persistence, subtopics, searchable terms, and 390 px layout.');
  } finally {await browser.close();}
})().catch(error=>{ console.error(error); process.exitCode=1; });
