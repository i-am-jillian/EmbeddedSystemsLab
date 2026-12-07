const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require(process.env.CSE321_PLAYWRIGHT || 'playwright');
const url = process.env.CSE321_URL || 'http://127.0.0.1:8765/';
const snapshot = process.env.CSE321_SNAPSHOT;
async function click(page, name) { await page.getByRole('button',{name,exact:true}).click(); }
async function nav(page, name) {
  if(['Evaluation','Practice Problems','Simulations','Progress'].includes(name)) {
    await page.locator('.tool-menu summary').click();
  }
  await page.getByRole('navigation').getByRole('link',{name,exact:true}).click();
}
async function has(locator) { await locator.waitFor({state:'visible'}); }
(async () => {
  const browser=await chromium.launch({
    executablePath:process.env.CSE321_CHROME || undefined,headless:true
  });
  try {
    const context=await browser.newContext({viewport:{width:1280,height:950},acceptDownloads:true});
    const page=await context.newPage();
    page.setDefaultTimeout(7500);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const ready=await page.goto(url);
    assert.equal(ready.status(),200);
    await has(page.getByRole('heading',{name:'Final exam prep'}));
    assert.equal(await page.locator('.exam-map .exam-link').count(),5);
    if(snapshot) await page.screenshot({path:path.join(snapshot,'lab-home.png'),fullPage:true});
    page.on('dialog',async d=>d.accept());
    await page.getByRole('link',{name:'Full-course diagnostic',exact:true}).click();
    await click(page,'Start evaluation');
    await has(page.getByRole('heading',{name:'Question 1 of 34'}));
    await click(page,'Skip');
    await click(page,'Next question');
    await has(page.getByRole('heading',{name:'Question 2 of 34'}));
    await nav(page,'Evaluation');
    for(const mode of ['Full course diagnostic','Individual lecture','Topic-specific','Hardware identification','FreeRTOS','Numerical calculation','Embedded C and code','Weak concepts','Random mixed topics','Custom']) {
      await page.getByLabel('Mode',{exact:true}).selectOption({label:mode});
      await has(page.getByRole('heading',{name:mode,exact:true}));
    }
    await page.getByLabel('Mode',{exact:true}).selectOption('math');
    await page.getByLabel('Questions').fill('1');
    await click(page,'Start evaluation');
    await page.getByLabel('Your answer').fill('999999999');
    await page.getByLabel('Confidence').selectOption('Very confident');
    await click(page,'Show hint');
    assert.equal(await page.locator('.hints li').count(),1);
    await click(page,'Submit answer');
    await has(page.getByRole('heading',{name:'Incorrect · 0%'}));
    await click(page,'See results');
    await page.getByText('Score breakdown',{exact:true}).click();
    await has(page.getByRole('heading',{name:'Confidence versus accuracy'}));
    await click(page,'Review mistakes');
    await has(page.getByRole('heading',{name:'Missed and hinted responses'}));
    await click(page,'Retry incorrect concepts');
    await has(page.getByRole('heading',{name:'Question 1 of 1'}));
    await nav(page,'Simulations');
    await page.getByRole('link',{name:'GPIO register bench',exact:true}).click();
    await click(page,'b3');
    await click(page,'Toggle direction');
    await click(page,'Toggle latch');
    await has(page.getByText('PB3 · Output HIGH',{exact:true}));
    await page.getByRole('link',{name:'Timer and waveform bench',exact:true}).click();
    await has(page.locator('canvas'));
    await page.getByRole('button',{name:'10',exact:true}).click();
    await has(page.getByText(/Period 10 ms/));
    await page.getByRole('link',{name:'Static schedule explorer',exact:true}).click();
    await click(page,'8 ms');
    await has(page.getByText(/8 ms major cycle has 4 frames/));
    await page.getByRole('link',{name:'Preemptive scheduler',exact:true}).click();
    await has(page.locator('.cells'));
    await page.getByRole('link',{name:'MCU and Uno R4 board',exact:true}).click();
    await click(page,'Tilt right');
    await has(page.locator('.angle-2'));
    if(snapshot) await page.screenshot({path:path.join(snapshot,'lab-simulation.png'),fullPage:true});
    await nav(page,'Flashcards');
    await page.getByRole('link',{name:/TTA & static scheduling/}).click();
    await has(page.getByText('Card 1 of 7',{exact:true}));
    await has(page.getByRole('heading',{name:'Static cyclic schedule'}));
    await click(page,'Reveal answer');
    await click(page,'Known');
    await has(page.getByText('Card 2 of 7',{exact:true}));
    await has(page.getByRole('heading',{name:'Major cycle and hyperperiod'}));
    assert.ok(JSON.parse(await page.evaluate(()=>localStorage.getItem('cse321.embedded-systems-lab.v1'))).cards.static);
    await click(page,'Previous');
    await has(page.getByText('Card 1 of 7',{exact:true}));
    await click(page,'Next');
    for(let i=2;i<7;i++) await click(page,'Next');
    await click(page,'Finish deck');
    await has(page.getByRole('heading',{name:'Deck complete'}));
    await page.getByRole('link',{name:'All flashcard decks',exact:true}).click();
    await page.getByRole('link',{name:/Communication protocols/}).click();
    await has(page.getByText('Card 1 of 5',{exact:true}));
    await has(page.getByRole('heading',{name:'UART framing and timing'}));
    if(snapshot) await page.screenshot({path:path.join(snapshot,'lab-deck.png'),fullPage:true});
    await nav(page,'Exam topics');
    await page.getByRole('link',{name:/TTA & static scheduling/}).click();
    await has(page.getByRole('heading',{name:'What to practice'}));
    await click(page,'Practice this topic');
    await has(page.getByRole('heading',{name:/Question 1 of 8/}));
    assert.ok(await page.getByText(/L(18|19|20) · (Scheduling|Timing)/).isVisible());
    await nav(page,'Mock Final');
    for (const name of ['Whole-course short questions','Time-triggered architecture and static scheduling','On-chip communication protocols','FreeRTOS queues, ITC and memory management','CPU scheduling algorithms']) {
      await has(page.locator('.exam-outline').getByText(name,{exact:false}));
    }
    await page.getByLabel('Practice time (minutes)').fill('2');
    await click(page,'Start timed exam');
    await has(page.getByRole('heading',{name:'Question 1 of 5 · Part A'}));
    await page.getByRole('button',{name:'Q2b',exact:true}).click();
    const frameTask=await page.locator('.question h2').textContent();
    const frameAnswer=frameTask.includes('T=8')?'4':'5';
    await page.getByLabel('Your answer').fill(frameAnswer);
    await page.reload();
    await has(page.getByRole('heading',{name:'Question 2 of 5 · Part B'}));
    assert.equal(await page.getByLabel('Your answer').inputValue(),frameAnswer);
    await page.getByRole('button',{name:'Q2c',exact:true}).click();
    await page.locator('select[name="slot"]').first().selectOption('A + B');
    await page.getByRole('button',{name:'Q4b',exact:true}).click();
    await page.getByLabel('Your answer').fill('A direct notification targets one task and is not a FIFO of messages.');
    assert.equal(await page.getByText('Rubric review',{exact:true}).count(),0);
    await click(page,'Submit exam');
    await has(page.getByRole('heading',{name:'Mock Final',exact:true}));
    await has(page.getByRole('heading',{name:/Exam score · (5\.83|6\.25) \/ 100/}));
    await click(page,'Score Q4b');
    await page.getByRole('checkbox').first().check();
    await click(page,'Save rubric score');
    await page.getByRole('link',{name:'Back to results'}).click();
    await has(page.getByRole('heading',{name:/Exam score · (?!5\.83|6\.25)/}));
    await nav(page,'Mock Final');
    await page.getByLabel('Practice time (minutes)').fill('1');
    await click(page,'Start timed exam');
    await page.clock.install();
    await page.clock.fastForward(61000);
    await has(page.getByText(/Time expired/));
    await has(page.getByRole('heading',{name:'Exam score · 0 / 100'}));
    await nav(page,'Progress');
    const dl=page.waitForEvent('download');
    await click(page,'Export progress');
    const file=await (await dl).path();
    await page.locator('#import').setInputFiles(file);
    await has(page.getByText('Progress imported.',{exact:true}));
    await page.reload();
    await has(page.getByRole('heading',{name:'Evaluation history'}));
    const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:1});
    await mobile.goto(url);
    assert.equal(await mobile.evaluate(()=>document.documentElement.scrollWidth),390);
    if(snapshot) await mobile.screenshot({path:path.join(snapshot,'lab-mobile.png'),fullPage:true});
    assert.deepEqual(errors,[]);
    console.log('Chrome passed: all evaluation setups, independent rubric and objective results, hints, targeted retry, 5 visual labs, topic decks and navigation, topic practice, five-question mock point totals, partial credit, rubric scoring, timer persistence and expiry, export/import, and mobile width.');
  } finally { await browser.close(); }
})().catch(error=>{ console.error(error); process.exitCode=1; });
