/* Run with node tests/wedding-quest.js. Uses synthetic dates, records and cloud responses. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');
const Q = require('../wedding-quest.js');
const Core = require('../bloom-core.js');

const root = path.join(__dirname, '..');
const initial = { schemaVersion: 3, theme: 'light', page: 'today', welcomeSeen: true, userRecipes: [] };
const iso = '2026-12-06T12:00:00Z';
const record = page => page.evaluate(() => JSON.parse(localStorage.getItem('bloom-zen-v1')));
const click = async (page, key) => {
  if(key==='recovery'&&!await page.locator('[data-wedding="recovery"]').count()&&await page.locator('.home-clean').count()){
    await page.locator('.home-clean .wx3-opts > summary').click();
    await page.locator('.home-clean [data-view="training-camp-recovery"]').click();
  }
  await page.locator(`[data-wedding="${key}"]`).click();
};
// Seasonal guidance now has its own screen. Follow the real one-tap route in these regressions.
const seasonal = async page => {const link=page.locator('.camp-utilities [data-view="camp-seasonal"]');if(await link.count())await link.click();};
const campToday = page => page.locator('nav.bottom [data-page="today"]').click();
const today = async page => {await campToday(page);await seasonal(page)};
const home = async page => {
  await page.locator('nav.bottom [data-view="training"]').click();
  await page.locator('#content [data-view="wedding-home"]').click();
};
const stats = page => page.evaluate(() => window.BloomCore.trainingXP(JSON.parse(localStorage.getItem('bloom-zen-v1'))));
const mockConfig = { url: 'https://wedding-sync.test', key: 'synthetic', debounceMs: 60000 };

async function setup(browser, url, options = {}, seed = initial, cloud, launchTime = iso) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'UTC', ...options });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  if (options.serviceWorkers !== 'allow') {
    await context.route('**/*', route => route.request().url().startsWith(url) ? route.continue()
      : route.request().url().startsWith(mockConfig.url + '/') && cloud ? cloud(route) : route.abort());
  }
  await page.clock.install({ time: new Date(launchTime) });
  await page.addInitScript(({ seed, mockConfig }) => {
    window.RAIKIBA_SYNC_CONFIG = mockConfig;
    if (!sessionStorage.getItem('test-seeded')) {
      localStorage.setItem('bloom-zen-v1', JSON.stringify(seed));
      sessionStorage.setItem('test-seeded', '1');
    }
  }, { seed, mockConfig });
  await page.goto(url);
  await page.locator('#app.home-screen').waitFor();
  await seasonal(page);
  return { page, context, errors };
}

async function waitFor(page, predicate) {
  await page.waitForFunction(predicate, null, { timeout: 10000 });
}

async function firstOpen(browser, url) {
  const {page,context,errors}=await setup(browser,url,{timezoneId:'Australia/Sydney',viewport:{width:390,height:844}},initial,
    undefined,'2026-12-06T19:15:00+11:00');
  const assets='**/assets/companion/**';
  const body='**/assets/companion/layers/body.webp';
  const fail=route=>route.fulfill({status:404,body:'Fixture image missing'});
  try {
    const quest=page.locator('.wedding-quest .wedding-next');
    await quest.getByText('Your first quest',{exact:true}).waitFor();
    assert.equal(await quest.getByRole('button').count(),1);
    assert(await quest.getByRole('button',{name:'Join Wedding Ready',exact:true}).isVisible());
    await campToday(page);await page.locator('[data-view="camp-care"]').first().click();
    await page.locator('#luToday .lut-level').waitFor();
    assert(await page.locator('#luToday .lut-level').isVisible());
    await page.locator('#luToday').getByText('This week',{exact:true}).waitFor();
    await page.locator('.today-care').waitFor();
    await context.route(body,fail);
    await page.reload();
    await waitFor(page,()=>document.querySelector('#bloomCompanion .buddy-fallback')?.naturalWidth>0);
    await context.unroute(body,fail);
    await context.route(assets,fail);
    await page.reload();
    const mark=page.locator('#bloomCompanion .buddy-mini-mark');
    await mark.waitFor();
    assert(await page.locator('#bloomCompanion .buddy-art').isHidden());
    await context.unroute(assets,fail);
    await page.reload();
    await waitFor(page,()=>document.querySelector('#bloomCompanion .moss-body img')?.naturalWidth>0);
    await seasonal(page);
    await quest.getByRole('button',{name:'Join Wedding Ready',exact:true}).click();
    const start=quest.getByRole('button',{name:'Open evening skincare',exact:true});
    await start.waitFor();
    assert(await start.evaluate(button=>document.activeElement===button));
    await start.click();
    await page.getByRole('button',{name:'Finish routine',exact:true}).click();
    await page.getByText('Evening routine recorded',{exact:true}).waitFor();
    await page.reload();
    assert.equal(await page.getByRole('button',{name:'Join Wedding Ready',exact:true}).count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS fresh evening, visible weekly progress and care, companion fallback, join, log and return');
  }finally{await context.close()}
}

async function todayAndArchive(browser, url) {
  const { page, context, errors } = await setup(browser, url);
  try {
    await click(page, 'join');
    assert.equal(await page.locator('[data-wedding-detail="check-ins"],[data-wedding-choice]').count(), 0);
    assert.equal(await page.locator('.wedding-next button[data-view]').count(), 1);
    const before = await stats(page);
    await campToday(page);
    await page.getByRole('button', {name:'Go lighter'}).click();
    assert.match(await page.locator('.training-camp').innerText(), /short, comfortable walk/);
    await page.getByRole('button', {name:'See recovery options'}).click();
    await click(page, 'recovery');
    assert.equal((await record(page)).weddingQuest.days[Q.START].recovery,true);
    await home(page);
    await click(page, 'recovery');
    assert.equal((await record(page)).weddingQuest.days[Q.START],undefined);
    await today(page);
    await campToday(page);
    await page.getByRole('button', {name:'Usual session'}).click();
    await home(page);
    await click(page, 'recovery');
    await click(page, 'recovery');
    assert.equal((await record(page)).weddingQuest.days[Q.START], undefined);
    await click(page, 'recovery');
    await today(page);
    await page.locator('.wedding-chapters > summary').click();
    assert.equal(await page.locator('.wedding-note').count(),0);
    const settings = async () => {
      await page.locator('nav.bottom [data-page="library"]').click();
      await page.locator('[data-view="settings"]').click();
    };
    await settings();
    assert.equal(await page.locator('.wedding-note').count(),0);
    const phrase = 'synthetic-only-passphrase';
    await page.evaluate(({day,phrase})=>WeddingQuestNotes.edit(day,phrase,'save','synthetic private detail'),{day:Q.START,phrase});
    await page.reload();
    await settings();
    await page.getByText('Saved wedding notes',{exact:true}).click();
    const note = page.locator('.wedding-note-form');
    assert.equal(await note.locator('[name="date"]').inputValue(),Q.START);
    assert.equal(await note.locator('[name="note"]').getAttribute('readonly'),'');
    const privateAtRest = await page.evaluate(() => ({
      encrypted: localStorage.getItem('wedding-quest-encrypted-note-v1:2026-12-06'),
      sync: JSON.stringify(RaiKibaSync.snapshot())
    }));
    assert.equal(typeof JSON.parse(privateAtRest.encrypted).data, 'string');
    assert(!JSON.stringify(privateAtRest).includes('synthetic private detail'));
    assert(!privateAtRest.sync.includes('encrypted-note'));
    await note.locator('[name="phrase"]').fill('incorrect-phrase-test');
    await note.getByRole('button', { name: 'Unlock note' }).click();
    await waitFor(page, () => document.querySelector('.wedding-note [role="status"]').textContent.includes('Could not unlock'));
    await note.locator('[name="phrase"]').fill(phrase);
    await note.getByRole('button', { name: 'Unlock note' }).click();
    await waitFor(page, () => document.querySelector('.wedding-note textarea').value === 'synthetic private detail');
    await page.locator('.wedding-note summary').click();
    await waitFor(page, () => document.querySelector('.wedding-note textarea').value === '');
    console.log('PASS existing encrypted notes are available only in Settings, with wrong passphrase and clearing on close');

    await page.reload();
    assert.equal((await record(page)).weddingQuest.days[Q.START].recovery, true);
    assert.deepEqual(await stats(page), before);
    await settings();
    const downloading = page.waitForEvent('download');
    await page.locator('[data-action="export"]').click();
    const backup = fs.readFileSync(await (await downloading).path());
    assert.equal(JSON.parse(backup).weddingQuest.days[Q.START].recovery, true);
    assert(!backup.includes('encrypted-note') && !backup.includes('synthetic private detail'));
    await page.locator('nav.bottom [data-page="today"]').click();
    await home(page);
    await click(page, 'recovery');
    assert.equal((await record(page)).weddingQuest.days[Q.START], undefined);
    await settings();
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#importFile').setInputFiles({
      name: 'synthetic-wedding-backup.json', mimeType: 'application/json', buffer: backup
    });
    await waitFor(page, () => JSON.parse(localStorage.getItem('bloom-zen-v1')).weddingQuest?.days?.['2026-12-06']?.recovery);
    await page.locator('nav.bottom [data-page="today"]').click();
    console.log('PASS actual JSON file export and restore with quest progress and no private note');
    await home(page);
    await waitFor(page, () => document.querySelector('.home-clean .wx2-art img')?.naturalWidth > 0);
    const set = page.locator('.training-set-form[data-exercise="Dead bug"]');
    await set.locator('[name="reps"]').fill('6');
    await set.locator('button[type="submit"]').click();
    const homeLogs = (await record(page)).trainingLogs.filter(log => log.exercise === 'Dead bug');
    assert.equal(homeLogs.length, 1);
    assert.equal(homeLogs[0].reps, 6);
    await page.locator('.wx3-rest [data-r="skip"]').click();
    assert.match(await page.locator('.home-clean .wx2-set').innerText(), /Recorded/);
    await today(page);
    assert.match(await page.locator('.wedding-result').innerText(), /\+10 XP/);
    console.log('PASS illustrated home set saves to the existing training log');
    await page.locator('nav.bottom [data-view="beauty"]').click();
    assert.match(await page.locator('#content').innerText(), /Appearance/);
    await page.locator('[data-view="appearance-morning"]').click();
    await page.locator('[data-lazy-toggle="morning"]').check();
    assert.equal(await page.locator('.flow-steps li').count(), 4);
    assert.match(await page.locator('.flow-steps li').first().innerText(), /Brush your teeth.*two minutes/is);
    assert.equal(await page.getByRole('button', {name:'Finish routine'}).count(),1);
    await page.getByRole('button', { name: 'Finish routine' }).click();
    await page.locator('nav.bottom [data-page="today"]').click();
    assert.equal(await page.locator('[data-wedding="morning"]').count(), 0);
    await page.locator('nav.bottom [data-view="beauty"]').click();
    await page.locator('[data-view="appearance-morning"]').click();
    assert(await page.getByText('Saved for today.', {exact:true}).isVisible());
    await page.getByRole('button', { name: 'Undo last change' }).click();
    assert(await page.getByRole('button', { name: 'Finish routine' }).isVisible());
    await page.getByRole('button',{name:'Finish routine'}).click();
    await page.clock.setSystemTime(new Date('2026-12-06T09:00:00Z'));
    await today(page);
    await page.getByRole('button',{name:'Open focus plan'}).click();
    await page.getByRole('button',{name:'Start 30 minutes'}).click();
    assert(await page.getByRole('button',{name:'Save completed block'}).isDisabled());
    await page.clock.fastForward(20*60000);
    assert.match(await page.locator('#weddingFocusTime').innerText(),/20 seconds.*blink/);
    await page.clock.fastForward(10*60000);
    await page.getByRole('button',{name:'Save completed block'}).click();
    assert.equal((await record(page)).weddingQuest.days[Q.START].focus,true);
    await today(page);
    assert.match(await page.locator('.wedding-next').innerText(), /Confirm the arrival time/);
    await page.getByRole('button', {name:'I finished this task'}).click();
    assert.equal((await record(page)).weddingQuest.days[Q.START].prep,true);
    console.log('PASS morning routine completion and undo drive Today without a second check-in');
    await page.locator('nav.bottom [data-view="beauty"]').click();
    await page.getByText('Get ready', { exact: true }).click();
    await page.getByRole('button', { name: 'Light base' }).click();
    await page.getByRole('button', { name: 'Choose a look',exact:true }).click();
    await page.locator('#luApp').waitFor();
    await waitFor(page, () => !!document.querySelector('#luApp img.rk-locked'));
    assert(await page.locator('#luApp #hero').isHidden());
    assert(await page.locator('#luApp #steps .step').first().isVisible());
    assert.equal(await page.evaluate(() => window.RaiKibaSync.privateJson('content.json')), null);
    await page.locator('nav.bottom [data-view="dinner"]').click();
    assert(await page.locator('.food-browse-toolbar').isVisible());
    assert.equal(await page.locator('.food-mood-filter').getAttribute('open'),null);
    await today(page);
    await page.clock.setSystemTime(new Date('2026-12-07T12:00:00Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await waitFor(page, () => document.querySelector('.wedding-quest')?.dataset.day === '2026-12-07');
    await page.clock.setSystemTime(new Date('2026-12-07T20:00:00Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page.locator('.wedding-next [data-view="appearance-evening"]').waitFor();
    await page.locator('.wedding-next button').click();
    assert.equal(await page.locator('.flow-steps li').count(), 2);
    await page.getByRole('button', {name:'Finish routine'}).click();
    await today(page);
    assert.match(await page.locator('.wedding-next').innerText(), /bedtime and gaming cutoff/);
    await page.locator('.wedding-next [data-view="wedding-wind-down"]').click();
    await page.getByLabel('Usual bedtime').fill('02:00');
    await page.getByLabel('Time for sleep').selectOption('480');
    await page.getByRole('button',{name:'Save on this device'}).click();
    assert.match(await page.locator('#content').innerText(), /01:00.*02:00.*10:00/);
    assert(!JSON.stringify(await page.evaluate(()=>RaiKibaSync.snapshot())).includes('raikiba-wedding-schedule'));
    await page.clock.setSystemTime(new Date('2026-12-10T12:00:00Z'));
    await today(page);
    await page.locator('.wedding-chapters > summary').click();
    await page.getByRole('button',{name:'Bedtime plan and sleep report'}).click();
    assert.match(await page.locator('#content').innerText(), /00:30.*01:30.*09:30/);
    await page.getByRole('button',{name:'I met both targets last night'}).click();
    assert.equal((await record(page)).weddingQuest.days['2026-12-09'].sleep,true);
    await today(page);
    console.log('PASS three-day bedtime progression, one-hour gaming cutoff, private schedule and prior-night reporting');
    await page.clock.setSystemTime(new Date('2027-01-01T23:59:59Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await waitFor(page, () => document.querySelector('.wedding-quest')?.textContent.includes('1 day left'));
    await page.clock.setSystemTime(new Date('2027-01-02T00:00:00Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await waitFor(page, () => document.querySelector('.wedding-quest h2')?.textContent === 'Daily habits');
    assert.equal(await page.locator('[data-wedding="prep"]').count(), 0);
    await waitFor(page, () => Array.isArray(JSON.parse(localStorage.getItem('bloom-zen-v1')).weddingQuest.archive));

    assert.deepEqual(errors, []);
    console.log('PASS join, no checklist, undo, recovery, reload, navigation, XP and rollover');
  } finally { await context.close(); }
}

async function focusedCooking(browser, url) {
  const recipe = {
    id: 'preview-tofu', title: 'Garlic tofu bowl', servings: '2 servings',
    ingredients: ['200 g firm tofu', '100 g broccoli', '150 g cooked rice'],
    steps: ['Cook the rice. Pan-fry the tofu until golden.'],
    notes: '', createdAt: '2026-12-05T00:00:00Z', artworkId: 'garlic-tofu-bowl'
  };
  const { page, context, errors } = await setup(browser, url, {}, {
    ...initial,
    stockItems: [
      {id:'preview-veg', name:'cauliflower', amount:150, unit:'g', precision:'exact'},
      {id:'preview-original', name:'broccoli', amount:40, unit:'g', precision:'exact'}
    ],
    shoppingItems: ['100 g broccoli', 'Tea'],
    shoppingLinks: [{id:'preview-shopping',index:0,key:'broccoli|g',
      contributions:Core.plan([recipe],[]).find(item=>item.name==='broccoli').contributions}],
    userRecipes: [recipe],
    weddingQuest: {...Q.fresh(), joined:true}
  }, undefined, '2026-12-06T02:00:00Z');
  try {
    const quest = page.locator('.wedding-next');
    async function at(time) {
      await page.clock.setSystemTime(new Date(`2026-12-06T${time}:00Z`));
      await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    }
    await at('02:00');
    await page.getByText('Rest tonight',{exact:true}).waitFor();
    assert.equal(await page.getByText('Good morning, Boss.',{exact:true}).count(),0);
    await at('08:00');
    await page.getByText('Good morning, Boss.',{exact:true}).waitFor();
    await quest.locator('[data-view="appearance-morning"]').waitFor();
    await page.reload();
    await quest.locator('[data-view="appearance-morning"]').waitFor();
    await seasonal(page);
    assert.equal(await page.getByText('Good morning, Boss.',{exact:true}).count(),0);
    const overview=page.locator('.wedding-day-plan');
    await overview.getByText('Day ahead',{exact:true}).click();
    assert.equal(await overview.locator('dt').count(),5);
    assert.equal(await overview.locator('input').count(),0);
    assert.match(await overview.innerText(),/30 min career focus.*17:00.*19:00/s);
    await overview.getByText('Day ahead',{exact:true}).click();
    await at('12:00');
    await campToday(page);
    await page.locator('.training-camp [data-view="wedding-home"]').waitFor();
    assert.equal(await page.getByText('Good morning, Boss.',{exact:true}).count(),0);
    await at('15:00');
    await seasonal(page);
    await quest.locator('[data-view="wedding-focus"]').waitFor();
    await at('18:00');
    await quest.getByRole('button', {name:'Review recipe'}).waitFor();
    assert.match(await quest.innerText(), /Still needed:/);
    assert.match(await quest.innerText(), /200 g firm tofu.*100 g cauliflower/s);
    assert.doesNotMatch(await quest.innerText(), /Start ·/);
    await quest.getByRole('button', {name:'Review recipe'}).click();
    assert.match(await page.locator('#content').innerText(), /200 g firm tofu.*100 g cauliflower.*Pan-fry/s);
    await page.getByRole('button',{name:'Use cauliflower',exact:true}).click();
    await page.getByRole('button',{name:'Use original ingredient',exact:true}).waitFor();
    const updateAmount=async amount=>{
      await page.evaluate(amount=>{
        const state=JSON.parse(localStorage.getItem('bloom-zen-v1'));
        state.stockItems.find(item=>item.id==='preview-veg').amount=amount;
        localStorage.setItem('bloom-zen-v1',JSON.stringify(state));
      },amount);
      await page.reload();
      await seasonal(page);
    };
    await updateAmount(60);
    await quest.getByRole('button',{name:'Review recipe'}).click();
    await page.getByText('Your recipe or stock changed. Remove this swap to see available choices.',{exact:true}).waitFor();
    assert.equal((await record(page)).cookedMeals.length,0);
    await updateAmount(150);
    await quest.getByRole('button',{name:'Review recipe'}).click();
    await page.getByRole('button',{name:'Use original ingredient',exact:true}).waitFor();
    await page.getByText(/^Still needed ·/).click();
    await page.getByRole('button',{name:'Review shopping',exact:true}).click();
    await page.getByText('100 g cauliflower instead of broccoli',{exact:false}).waitFor();
    assert.equal(await page.getByLabel('Shopping suggestion for broccoli',{exact:true}).count(),0);
    assert.equal(await page.getByLabel('Shopping suggestion for cauliflower',{exact:true}).inputValue(),'');
    await page.getByRole('button',{name:'Update shopping list'}).click();
    const shopped=await record(page);
    assert(!shopped.shoppingItems.some(item=>/broccoli|cauliflower/i.test(item)));
    assert(shopped.shoppingItems.includes('Tea'));
    assert.equal(shopped.stockItems[0].amount,150);
    await today(page);
    await quest.getByRole('button',{name:'Review recipe'}).click();
    await page.getByRole('button', {name:'Log meal as cooked'}).click();
    const meals = (await record(page)).cookedMeals.filter(meal => meal.recipeId === recipe.id);
    assert.equal(meals.length, 1);
    assert.deepEqual(meals[0].pantrySwap,{name:'broccoli',substitute:'cauliflower',amount:100});
    assert.equal((await record(page)).stockItems[0].amount,150);
    await page.getByRole('button',{name:'View cooking record',exact:true}).click();
    await page.getByRole('button',{name:'Review ingredients used · optional',exact:true}).click();
    await page.getByRole('button',{name:'Confirm stock review'}).click();
    const cooked=await record(page);
    assert.equal(cooked.stockItems.find(item=>item.id==='preview-veg').amount,50);
    assert.equal(cooked.stockItems.find(item=>item.id==='preview-original').amount,40);
    assert.deepEqual((await record(page)).userRecipes[0].ingredients,recipe.ingredients);
    assert.match(await page.locator('#content').innerText(),/Used 100 g cauliflower instead of broccoli/);
    await today(page);
    assert.match(await page.locator('.wedding-result').innerText(), /Meal recorded.*Counts toward your chapter day/s);
    await page.getByText('You’re all set for now.',{exact:true}).waitFor();
    await at('19:00');
    await quest.locator('[data-view="appearance-evening"]').waitFor();
    await at('20:00');
    await quest.locator('[data-view="appearance-evening"]').waitFor();
    await quest.locator('[data-view="appearance-evening"]').click();
    await page.getByRole('button',{name:'Finish routine'}).click();
    await today(page);
    await quest.locator('[data-view="wedding-wind-down"]').waitFor();
    await page.clock.setSystemTime(new Date('2026-12-07T08:00:00Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));
    await page.getByText('Good morning, Boss.',{exact:true}).waitFor();
    await page.clock.fastForward(6000);
    assert.equal(await page.getByText('Good morning, Boss.',{exact:true}).count(),0);
    console.log('PASS pantry swap survives reload, updates linked shopping, and deducts only on confirmation');
    assert.deepEqual(errors, []);
    console.log('PASS once-daily greeting, read-only day ahead, meal logging and morning-to-bedtime flow');
  } finally { await context.close(); }
}

async function questResult(browser, url) {
  const quest = {...Q.fresh(), joined:true};
  for (const day of ['2026-12-06','2026-12-07','2026-12-08']) {
    for (const key of ['morning','meals','recovery','focus']) Q.editDay(quest,day,key,true);
  }
  for (const key of ['meals','recovery','focus']) Q.editDay(quest,'2026-12-09',key,true);
  const {page,context,errors} = await setup(browser,url,{}, {...initial,weddingQuest:quest}, undefined,'2026-12-09T08:00:00Z');
  try {
    const before=await stats(page);
    await page.locator('.wedding-next [data-view="appearance-morning"]').click();
    await page.getByRole('button',{name:'Finish routine'}).click();
    const result=page.locator('.wedding-result');
    await result.getByText('Foundation cleared',{exact:true}).waitFor();
    assert.equal(await result.locator('img').count(),1);
    assert.match(await result.innerText(), /\+25 XP/);
    assert.equal((await stats(page)).total,before.total+25);
    assert.deepEqual((await record(page)).weddingChapterAwards,[Q.START]);
    const tally=page.locator('.wedding-today-count');
    const chapters=page.locator('.wedding-chapters > summary');
    assert(await tally.isHidden());
    await chapters.click();
    assert.match(await tally.innerText(),/Today secured/);
    await chapters.click();
    await page.locator('nav.bottom [data-tab="appearance"]').click();
    await page.locator('#content [data-view="appearance-morning"]').click();
    await page.getByRole('button',{name:'Undo last change'}).click();
    await today(page);
    assert.match(await page.locator('.wedding-chapters > summary').innerText(),/3 of 4 days/);
    assert.equal((await stats(page)).chapterXP,25);
    await page.locator('.wedding-next [data-view="appearance-morning"]').click();
    await page.getByRole('button',{name:'Finish routine'}).click();
    assert.deepEqual((await record(page)).weddingChapterAwards,[Q.START]);
    await page.reload();
    assert.equal(await result.count(),0);
    await seasonal(page);
    assert.equal((await stats(page)).total,before.total+25);
    await page.clock.setSystemTime(new Date('2026-12-12T12:00:00Z'));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.getByText('Welcome back, Boss. Start here.',{exact:true}).waitFor();
    await page.locator('.wedding-next [data-view="appearance-morning"]').click();
    await page.getByRole('button',{name:'Finish routine'}).click();
    await result.getByText('Morning routine recorded',{exact:true}).waitFor();
    assert.equal(await page.getByText('Welcome back, Boss. Start here.',{exact:true}).count(),0);
    await page.locator('.wedding-chapters > summary').click();
    await page.getByRole('button',{name:'Bedtime plan and sleep report'}).click();
    await page.getByLabel('Usual bedtime').fill('22:00');
    await page.getByRole('button',{name:'Save on this device'}).click();
    await today(page);
    await page.clock.setSystemTime(new Date('2026-12-12T19:30:00Z'));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.locator('.wedding-bedtime-cue').waitFor();
    assert.equal(await page.locator('.wedding-bedtime-cue').innerText(),'Gaming off 21:00 · Bed 22:00');
    await page.clock.setSystemTime(new Date('2026-12-12T21:00:00Z'));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.locator('.wedding-next').getByText('Wind down tonight',{exact:true}).waitFor();
    assert.equal(await page.locator('.wedding-bedtime-cue').count(),0);
    const nextMorning = async date => {
      await page.clock.setSystemTime(new Date(date+'T08:00:00Z'));
      await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
      await page.locator('.wedding-next [data-view="appearance-morning"]').click();
      await page.getByRole('button',{name:'Finish routine'}).click();
      await page.locator('.wedding-next').getByText('Last night’s sleep targets',{exact:true}).waitFor();
    };
    await nextMorning('2026-12-13');
    await page.getByRole('button',{name:'I met both targets',exact:true}).click();
    assert.equal((await record(page)).weddingQuest.days['2026-12-12'].sleep,true);
    await result.getByText('Sleep targets recorded',{exact:true}).waitFor();
    await nextMorning('2026-12-14');
    await page.getByRole('button',{name:'Continue with today',exact:true}).click();
    assert.equal((await record(page)).weddingQuest.days['2026-12-13']?.sleep,undefined);
    await page.reload();
    assert.equal(await page.getByText('Last night’s sleep targets',{exact:true}).count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS chapter XP awarded once through undo and reload, quiet welcome back, bedtime cues and one-tap sleep reporting');
  } finally { await context.close(); }
}

async function dailySleep(browser, url) {
  const weddingQuest={...Q.fresh(),joined:true,archive:[4,4,4,2],days:{[Q.END]:{meals:true,recovery:true,focus:true}}};
  const {page,context,errors}=await setup(browser,url,{timezoneId:'Australia/Sydney',viewport:{width:320,height:650}},
    {...initial,weddingQuest},undefined,'2027-01-02T08:00:00+11:00');
  try {
    assert.equal((await stats(page)).chapterXP,75);
    await page.evaluate(()=>localStorage.setItem('raikiba-wedding-schedule-v1',JSON.stringify({
      start:'2026-12-30',bedtime:1410,duration:480
    })));
    await page.reload();
    const quest=page.locator('.wedding-next');
    const finishMorning=async()=>{
      await seasonal(page);
      await quest.getByRole('button',{name:'Start routine'}).click();
      await page.getByRole('button',{name:'Finish routine'}).click();
      await quest.getByText('Last night’s sleep targets',{exact:true}).waitFor();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.equal(await page.evaluate(()=>scrollY),0);
    };
    await seasonal(page);
    await page.getByRole('heading',{name:'Daily habits',exact:true}).waitFor();
    await finishMorning();
    await quest.getByRole('button',{name:'I met both targets'}).click();
    assert.deepEqual((await record(page)).weddingQuest.archive,[4,4,4,3]);
    assert.equal((await stats(page)).chapterXP,100);
    const finalResult=page.locator('.wedding-result');
    await finalResult.getByText('Final preparation cleared',{exact:true}).waitFor();
    assert.match(await finalResult.innerText(),/\+25 XP · Consistency achievement earned/);
    await page.getByText('Day ahead',{exact:true}).click();
    await page.getByRole('button',{name:'Bedtime plan and sleep report'}).click();
    assert.match(await page.locator('#content').innerText(),/22:30.*23:30.*07:30/s);
    await page.getByRole('button',{name:'Undo last night’s report'}).click();
    assert.deepEqual((await record(page)).weddingQuest.archive,[4,4,4,2]);
    await page.getByRole('button',{name:'I met both targets last night'}).click();
    await today(page);
    assert.equal((await stats(page)).chapterXP,100);
    await page.clock.setSystemTime(new Date('2027-01-03T06:30:00+11:00'));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await quest.getByText('Rest tonight',{exact:true}).waitFor();
    await page.clock.setSystemTime(new Date('2027-01-03T08:00:00+11:00'));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await finishMorning();
    await quest.getByRole('button',{name:'I met both targets'}).click();
    const after=(await record(page)).weddingQuest;
    assert.equal(after.days['2027-01-02'].sleep,true);
    assert.deepEqual(after.archive,[4,4,4,3]);
    assert.doesNotMatch(await page.locator('.wedding-result').innerText(),/chapter|\+\d+ XP/i);
    const sync=await page.evaluate(()=>JSON.stringify(RaiKibaSync.snapshot()));
    assert(!sync.includes('raikiba-wedding-schedule')&&!sync.includes('raikiba-sleep-report-skip'));
    assert.deepEqual(errors,[]);
    console.log('PASS daily sleep after the wedding, quiet hours, final chapter preservation, undo and device-only schedule');
  }finally{await context.close()}
}

async function everydayMeals(browser, url) {
  const stockItems=[['shelled edamame',300,'g'],['broccoli',300,'g'],['rice',500,'g'],['garlic clove',4,'pieces'],['soy sauce',50,'ml'],['olive oil',50,'ml']]
    .map(([name,amount,unit],i)=>({name,amount,unit,id:'meal-stock-'+i,precision:'exact'}));
  const oldToast={id:'old-toast',draftKey:'tomato-egg-toast',title:'Tomato eggs on toast',servings:'1 person',
    ingredients:['2 eggs','100 g tomatoes','2 slices wholemeal bread'],steps:['Cook eggs and tomatoes. Serve with toast.'],
    createdAt:'2026-12-05T00:00:00Z'};
  const {page,context,errors}=await setup(browser,url,{}, {...initial,stockItems,userRecipes:[oldToast]});
  try {
    await page.locator('nav.bottom [data-view="dinner"]').click();
    await page.getByRole('button',{name:'Food tools',exact:true}).click();
    await page.getByRole('button',{name:'Everyday meals',exact:true}).click();
    assert.equal(await page.locator('.everyday-meal').count(),18);
    assert.doesNotMatch(await page.locator('.everyday-meal').allTextContents().then(cards=>cards.join(' ')), /\btoast\b/i);
    assert.match(await page.locator('.everyday-meal').first().innerText(),/Broccoli and edamame rice bowl.*No known stock gaps/s);
    const filter=page.getByLabel('Show',{exact:true});
    await filter.selectOption('ready');
    assert.equal(await page.locator('.everyday-meal').count(),1);
    assert.match(await page.locator('.everyday-meal').first().innerText(),/Broccoli and edamame/);
    await filter.selectOption('breakfast');
    assert.equal(await page.locator('.everyday-meal').count(),3);
    await page.locator('.everyday-meal').filter({hasText:'Smoky tomato eggs and crispy potatoes'})
      .getByRole('button',{name:'View recipe'}).click();
    assert.match(await page.locator('#content').innerText(), /180 g potato.*smoked paprika.*golden/s);
    await page.getByRole('button',{name:'Back to Everyday meals'}).click();
    await filter.selectOption('all');
    const openOats=()=>page.locator('.everyday-meal').filter({hasText:'Apple and yoghurt oats'}).getByRole('button',{name:'View recipe'}).click();
    await openOats();
    assert.match(await page.locator('#content').innerText(),/40 g rolled oats/);
    await page.getByRole('button',{name:'Save and cook'}).click();
    await page.getByRole('button',{name:'Log meal as cooked'}).waitFor();
    await page.locator('nav.bottom [data-view="dinner"]').click();
    await page.getByRole('button',{name:'Food tools',exact:true}).click();
    await page.getByRole('button',{name:'Everyday meals',exact:true}).click();
    await openOats();
    await page.getByRole('button',{name:'Open saved recipe'}).click();
    const recipes=(await record(page)).userRecipes.filter(recipe=>recipe.draftKey==='apple-yoghurt-oats');
    assert.equal(recipes.length,1);
    await page.evaluate(()=>{
      const state=JSON.parse(localStorage.getItem('bloom-zen-v1'));
      state.userRecipes.find(recipe=>recipe.draftKey==='apple-yoghurt-oats').ingredients[0]='45 g rolled oats';
      localStorage.setItem('bloom-zen-v1',JSON.stringify(state));
    });
    await page.reload();
    await page.locator('nav.bottom [data-view="dinner"]').click();
    await page.getByRole('button',{name:'Food tools',exact:true}).click();
    await page.getByRole('button',{name:'Everyday meals',exact:true}).click();
    await openOats();
    assert.match(await page.locator('#content').innerText(),/45 g rolled oats/);
    await page.locator('nav.bottom [data-view="dinner"]').click();
    await page.getByRole('button',{name:'Food tools',exact:true}).click();
    await page.getByRole('button',{name:'Cook from your pantry',exact:true}).click();
    assert.doesNotMatch(await page.locator('#content').innerText(), /Tomato eggs on toast/);
    assert((await record(page)).userRecipes.some(recipe=>recipe.id===oldToast.id));
    const stocked=page.locator('.wedding-meal').filter({hasText:'Broccoli and edamame rice bowl'});
    await stocked.getByRole('button',{name:'Open recipe'}).click();
    await page.getByRole('button',{name:'Save and cook'}).click();
    await page.getByRole('button',{name:'Log meal as cooked'}).waitFor();
    assert.deepEqual(errors,[]);
    console.log('PASS 18 toast-free everyday recipes, stock ranking, saved edits and preserved old recipe');
  } finally {await context.close()}
}

async function sectionNavigation(browser, url) {
  const {page,context,errors}=await setup(browser,url,{viewport:{width:320,height:650}});
  const nav=page.locator('nav.bottom');
  const current=()=>nav.locator('[aria-current="page"]');
  try{
    await nav.locator('[data-tab="appearance"]').click();
    const morning=page.locator('#content [data-view="appearance-morning"]');
    await morning.click();
    assert.equal(await current().getAttribute('data-tab'),'appearance');
    assert(await page.getByRole('heading',{name:'Your morning',exact:true}).evaluate(title=>title===document.activeElement));
    await page.getByRole('button',{name:'Back to Looks',exact:true}).click();
    assert(await morning.evaluate(button=>button===document.activeElement));
    await nav.locator('[data-tab="food"]').click();
    assert.equal(await page.locator('#content [data-action="back"]').count(),0);
    await page.getByRole('button',{name:'Food tools',exact:true}).click();
    await page.getByRole('button',{name:'Everyday meals',exact:true}).click();
    const details=page.locator('.everyday-meal').last().getByRole('button',{name:'View recipe'});
    await details.scrollIntoViewIfNeeded();
    const y=await page.evaluate(()=>scrollY);
    await details.evaluate(button=>button.click());
    assert.equal(await page.evaluate(()=>scrollY),0);
    assert.equal(await current().getAttribute('data-tab'),'food');
    await page.getByRole('button',{name:'Back to Everyday meals',exact:true}).click();
    await page.waitForFunction(start=>Math.abs(scrollY-start)<3,y);
    assert(await details.evaluate(button=>button===document.activeElement));
    assert(Math.abs(await page.evaluate(()=>scrollY)-y)<3);
    await nav.locator('[data-page="library"]').click();
    assert.equal(await page.evaluate(()=>scrollY),0);
    await page.getByRole('button',{name:'Settings & backups',exact:true}).click();
    assert.equal(await current().getAttribute('data-page'),'library');
    await page.getByRole('button',{name:'Back to More',exact:true}).click();
    assert.equal(await page.locator('#content [data-action="back"]').count(),0);
    await nav.locator('[data-tab="train"]').click();
    assert.equal(await page.locator('#content [data-view="wx3-routine"]').count(),0);
    assert.equal(await page.locator('#content [data-action="workout-start"]').count(),1);
    await page.getByRole('button',{name:/^Train at home/}).click();
    assert.equal(await current().getAttribute('data-tab'),'train');
    await page.getByRole('button',{name:'Back to Train',exact:true}).click();
    assert.equal(await page.locator('#content [data-action="back"]').count(),0);
    assert.deepEqual(errors,[]);
    console.log('PASS narrow-screen tab context, named Back, focus and scroll restoration');
  }finally{await context.close()}
}

async function januaryTraining(browser, url) {
  const {page,context,errors}=await setup(browser,url,{timezoneId:'Australia/Sydney'},initial,undefined,'2027-01-02T12:00:00+11:00');
  const train=()=>page.locator('nav.bottom [data-view="training"]').click();
  try{
    await train();
    const gym=page.getByText('Gym workouts',{exact:true});
    const gymStart=page.locator('[data-action="workout-start"]');
    await gym.waitFor();
    assert(await gymStart.isHidden());
    await gym.click();
    assert(await gymStart.isVisible());
    await page.getByRole('button',{name:/^Strength & core/}).click();
    const set=page.locator('.training-set-form[data-exercise="Dead bug"]');
    assert.equal(await set.getByLabel('Reps completed').inputValue(),'4');
    assert(await set.locator('[data-home-done]').isVisible());
    await set.locator('[data-home-done]').click();
    await page.locator('.wx3-rest [data-r="skip"]').click();
    await page.locator('[data-home-next-move]').click();
    assert.match(await page.locator('.home-clean h1').innerText(),/Incline push-up/);
    const saved=(await record(page)).trainingLogs.at(-1);
    assert.equal(saved.homeRoutine,'a');
    assert.equal((await stats(page)).total,10);
    await page.clock.setSystemTime(new Date('2027-01-03T12:00:00+11:00'));
    await train();
    await page.getByRole('button',{name:/^Back & posture/}).click();
    await page.locator('.home-clean .wx2-tips > summary').click();
    assert(await page.getByText('Support one hand on a sturdy bench or fixed counter, with staggered feet and soft knees. Keep your back flat.',{exact:false}).isVisible());
    await page.locator('nav.bottom [data-view="beauty"]').click();
    await page.locator('[data-view="appearance-evening"]').click();
    assert.match(await page.locator('.flow-steps').innerText(),/Centella Hyalu-Cica/);
    await page.getByLabel('Gentle routine').uncheck();
    assert.doesNotMatch(await page.locator('.flow-steps').innerText(),/Oil cleanse/);
    assert.deepEqual(errors,[]);
    console.log('PASS January Home A/B rotation, existing XP, gym access and use-what-you-own care');
  }finally{await context.close()}
}

async function privatePlan(browser,url) {
  const makeRecipe=(id,title,ingredient)=>({id,title,servings:'1 person',ingredients:[ingredient,'100 g brown rice','100 g spinach'],
    steps:['Cook and serve.'],notes:'',createdAt:'2026-12-05T00:00:00Z'});
  const {page,context,errors}=await setup(browser,url,{}, {...initial,
    userRecipes:[makeRecipe('fixture-fish','Fish rice','100 g pollock'),makeRecipe('fixture-chicken','Chicken rice','100 g chicken')],
    weddingQuest:{...Q.fresh(),joined:true}});
  try {
    await page.getByText('Welcome, Boss.',{exact:true}).waitFor();
    await page.getByText('Day ahead',{exact:true}).click();
    assert.match(await page.locator('.wedding-day-plan').innerText(),/First opened 12:00/);
    assert.equal(await page.locator('.wedding-day-plan [data-view="local-plan"]').count(),0);
    await page.locator('nav.bottom [data-page="library"]').click();
    await page.getByRole('button',{name:'Settings & backups',exact:true}).click();
    assert.equal(await page.locator('[data-clear-local-plan],#weddingLocalPlan').count(),0);
    await page.evaluate(()=>localStorage.setItem('raikiba-local-plan-v1',JSON.stringify({
      version:1,start:'2026-12-06',avoid:['pollock'],middayDrink:true,lowImpact:true,career:true,gettingReady:true
    })));
    await page.reload();
    await page.locator('nav.bottom [data-page="library"]').click();
    await page.getByRole('button',{name:'Settings & backups',exact:true}).click();
    await page.getByText('Imported preferences',{exact:true}).click();
    await page.getByText(/Avoid pollock · Midday coffee or matcha/).waitFor();
    await today(page);
    await page.locator('.wedding-next [data-view="appearance-morning"]').click();
    assert.match(await page.locator('#content').innerText(),/small coffee or matcha around noon/);
    await page.getByRole('button',{name:'Finish routine'}).click();
    await today(page);
    await campToday(page);
    assert.match(await page.locator('.training-camp').innerText(),/Recovery day/);
    await page.clock.setSystemTime(new Date('2026-12-06T18:00:00Z'));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await seasonal(page);
    await page.getByText('Chicken rice',{exact:true}).waitFor();
    assert.equal(await page.locator('.wedding-next').getByText('Fish rice',{exact:true}).count(),0);
    await page.clock.setSystemTime(new Date('2027-01-05T15:00:00Z'));
    await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
    await page.locator('.wedding-next [data-view="wedding-focus"]').waitFor();
    const sync=await page.evaluate(()=>JSON.stringify(RaiKibaSync.snapshot()));
    assert(!sync.includes('raikiba-local-plan')&&!sync.includes('raikiba-day-entry'));
    assert.deepEqual(errors,[]);
    console.log('PASS first-entry time, existing private preferences, late routine, movement, dinner filtering and January career');
  } finally {await context.close()}
}

async function sync(browser, url) {
  let row = null, archived = null;
  let privateRequests = 0;
  async function cloud(route) {
    const request = route.request();
    const endpoint = new URL(request.url()).pathname;
    const reply = json => route.fulfill({ json, headers: { 'Access-Control-Allow-Origin': '*' } });
    if (request.method() === 'OPTIONS') return route.fulfill({
      status: 204, headers: { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' }
    });
    if (endpoint === '/auth/v1/token') return reply({ access_token: 'demo', refresh_token: 'demo', expires_in: 3600 });
    assert.equal(request.headers().authorization, 'Bearer demo');
    if (endpoint.includes('/storage/')) { privateRequests++; return reply(null); }
    if (endpoint.endsWith('/saves')) return reply(row ? [row] : []);
    if (endpoint.endsWith('/save_versions')) return reply(archived ? [archived] : []);
    assert.equal(endpoint, '/rest/v1/rpc/push_save');
    const update = request.postDataJSON();
    if ((row?.version ?? null) !== update.p_base_version) return reply({ ok: false });
    if (update.p_archive) archived = row;
    row = { envelope: update.p_envelope, version: (row?.version || 0) + 1, updated_by: 'Synthetic fixture' };
    return reply({ ok: true, version: row.version });
  }
  const a = await setup(browser, url, {}, initial, cloud);
  const b = await setup(browser, url, {}, initial, cloud);
  const signIn = page => page.evaluate(() => RaiKibaSync._signIn('test@example.invalid', 'fixture'));
  try {
    assert.equal(privateRequests, 0);
    await click(a.page, 'join');
    await home(a.page);
    await click(a.page, 'recovery');
    await signIn(a.page);
    assert.equal(JSON.parse(row.envelope.keys['bloom-zen-v1']).weddingQuest.days[Q.START].recovery, true);
    await signIn(b.page);
    await waitFor(b.page, () => RaiKibaSync._state().ui.status === 'conflict');
    await b.page.evaluate(() => RaiKibaSync._useCloud()).catch(error => {
      if (!error.message.includes('Execution context was destroyed')) throw error;
    });
    await waitFor(b.page, () => JSON.parse(localStorage.getItem('bloom-zen-v1')).weddingQuest?.days?.['2026-12-06']?.recovery);
    await click(a.page, 'recovery');
    await a.page.evaluate(() => RaiKibaSync.sync('manual'));
    await today(b.page);
    await b.page.locator('.wedding-chapters > summary').click();
    await click(b.page, 'leave');
    await b.page.evaluate(() => RaiKibaSync.sync('manual'));
    await waitFor(b.page, () => RaiKibaSync._state().ui.status === 'conflict');
    await b.page.evaluate(() => RaiKibaSync._keepThis());
    assert.equal(JSON.parse(row.envelope.keys['bloom-zen-v1']).weddingQuest.joined, false);
    assert.equal(JSON.parse(archived.envelope.keys['bloom-zen-v1']).weddingQuest.days[Q.START], undefined);
    await b.page.evaluate(() => RaiKibaSync._restore('synthetic')).catch(error => {
      if (!error.message.includes('Execution context was destroyed')) throw error;
    });
    await waitFor(b.page, () => JSON.parse(localStorage.getItem('bloom-zen-v1')).weddingQuest.joined);
    console.log('PASS mock sign-in, private request gate, cross-device conflict, archived cloud copy and restore');
  } finally { await a.context.close(); await b.context.close(); }
}

async function privateSignOut(browser, url) {
  let finishLate, finishLogout, receivedLate;
  const late = new Promise(resolve => { finishLate = resolve; });
  const logout = new Promise(resolve => { finishLogout = resolve; });
  const started = new Promise(resolve => { receivedLate = resolve; });
  async function cloud(route) {
    const request = route.request();
    const endpoint = new URL(request.url()).pathname;
    const reply = json => route.fulfill({ json });
    if (endpoint === '/auth/v1/token') return reply({ access_token: 'demo', refresh_token: 'demo', expires_in: 3600 });
    if (endpoint === '/auth/v1/logout') { await logout; return reply({}); }
    if (endpoint.endsWith('/content.json')) return reply({ vault: { syntheticPrivate: 'test-only' } });
    if (endpoint.endsWith('/late.json')) { receivedLate(); await late; return reply({ syntheticPrivate: true }); }
    if (endpoint.endsWith('/object/sign/private')) {
      return reply([{ path: 'synthetic.png', signedURL: '/object/sign/private/synthetic.png?token=fixture' }]);
    }
    if (endpoint.endsWith('/saves')) return reply([]);
    return reply({ ok: true, version: 1 });
  }
  const { page, context } = await setup(browser, url, {}, initial, cloud);
  try {
    await page.evaluate(() => RaiKibaSync._signIn('test@example.invalid', 'fixture'));
    await waitFor(page, () => window.RK_VAULT.syntheticPrivate === 'test-only');
    const urls = await page.evaluate(() => RaiKibaSync.privateUrls(['synthetic.png']));
    assert(urls['synthetic.png']);
    await page.evaluate(() => {
      const image = document.createElement('img');
      image.dataset.pfile = 'synthetic.png';
      image.id = 'synthetic-private-image';
      image.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      document.body.append(image);
      window.latePrivate = RaiKibaSync.privateJson('late.json').then(value => ({value}), error => ({error:error.message}));
    });
    await started;
    await page.locator('nav.bottom [data-page="library"]').click();
    await page.locator('#content [data-view="settings"]').click();
    const saved = await record(page);
    await page.locator('[data-sync="signout"]').click();
    assert.deepEqual(await page.evaluate(async () => ({
      signedIn: RaiKibaSync.signedIn(), privateData: !!window.RK_PRIVATE,
      vaultData: Object.hasOwn(RK_VAULT, 'syntheticPrivate'),
      image: document.querySelector('#synthetic-private-image').hasAttribute('src'),
      links: await RaiKibaSync.privateUrls(['synthetic.png'])
    })), { signedIn:false, privateData:false, vaultData:false, image:false, links:{} });
    assert.deepEqual(await record(page), saved);
    finishLate();
    assert.deepEqual(await page.evaluate(() => window.latePrivate), {error:'signed-out'});
    console.log('PASS sign-out clears synthetic private notes, image and cached links while offline logout is pending');
  } finally { finishLate(); finishLogout(); await context.close(); }
}

async function pwa(browser, url, oldCache, useLegacy) {
  useLegacy(true);
  const { page, context, errors } = await setup(browser, url, { serviceWorkers: 'allow' });
  try {
    await waitFor(page, () => !!navigator.serviceWorker.controller);
    assert((await page.evaluate(() => caches.keys())).includes(oldCache));
    await click(page, 'join');
    await home(page);
    await click(page, 'recovery');
    await today(page);
    useLegacy(false);
    await page.evaluate(async () => {
      navigator.serviceWorker.addEventListener('controllerchange', () => { window.workerChanged = true; }, { once: true });
      await (await navigator.serviceWorker.ready).update();
    });
    await waitFor(page, () => window.workerChanged === true);
    const nextCache = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8').match(/const CACHE='([^']+)'/)[1];
    await page.waitForFunction(async ({oldCache,nextCache}) => {
      const keys = await caches.keys();
      return keys.includes(nextCache) && !keys.includes(oldCache);
    }, {oldCache,nextCache}, { timeout: 10000 }).catch(async error => {
      throw Error(`Worker cache state: ${await page.evaluate(() => caches.keys())}`, { cause: error });
    });
    await context.setOffline(true);
    await page.reload();
    await page.locator('#app:not(.intro)').waitFor({ timeout: 10000 });
    assert(await page.locator('#startupFailure').isHidden());
    await page.locator('.training-camp').waitFor();
    assert.equal((await record(page)).weddingQuest.days[Q.START].recovery, true);
    await home(page);
    await click(page, 'recovery');
    assert.equal((await record(page)).weddingQuest.days[Q.START], undefined);
    assert.deepEqual(errors, []);
    console.log('PASS service worker upgrade, old cache cleanup, offline reload and offline saving');
  } finally { await context.close(); }
}

async function run() {
  const food = require('../levelup-food.js');
  const swapRecipe = {id:'swap-check',ingredients:['100 g broccoli','100 g cauliflower']};
  const substitute = {id:'veg',name:'cauliflower',unit:'g',amount:150,precision:'exact'};
  const selection = {name:'broccoli',substitute:'cauliflower',amount:100,stockId:'veg'};
  assert.equal(food.resolvePantrySwap(swapRecipe,[substitute],[],Core,selection),null);
  assert.equal(food.resolvePantrySwap(swapRecipe,[{...substitute,amount:250,precision:'approximate'}],[],Core,selection),null);
  assert.deepEqual(food.resolvePantrySwap(swapRecipe,[{...substitute,amount:250}],[],Core,selection).recipe.ingredients,
    ['100 g cauliflower','100 g cauliflower']);
  const unverified={recipe:{id:'uncertain'},missing:[],check:true,liked:true,pairing:[]};
  const ready={recipe:{id:'ready'},missing:[],check:false,liked:false,pairing:[]};
  const alternate={...ready,recipe:{id:'alternate'}};
  assert.equal(food.todayDinner([unverified,ready],null,new Set()),ready);
  assert.equal(food.todayDinner([unverified,ready],'uncertain',new Set()),unverified);
  assert.equal(food.todayDinner([ready,alternate],null,new Set(['ready'])),alternate);
  assert.equal(food.todayDinner([],null,new Set()),undefined);
  assert.equal(Q.daysLeft(Q.START), 27);
  assert.equal(Q.daysLeft(Q.END), 1);
  assert.equal(Q.daysLeft('2027-01-02'), 0);
  assert.equal(Q.seasonal('2026-12-05'), false);
  assert.deepEqual(Q.questOrder(60),['rest']);
  assert.deepEqual(Q.questOrder(720),['move','focus','prep']);
  assert.deepEqual(Q.questOrder(1020),['meals']);
  assert.deepEqual(Q.questOrder(1080,{gaming:1080}),['sleep']);
  assert.deepEqual(Q.questOrder(1140,{gaming:30}),['evening']);
  assert.deepEqual(Q.questOrder(720, null, {bed:300,gaming:240,wake:780}),['rest']);
  assert.deepEqual(Q.questOrder(120, null, {bed:960,gaming:900,wake:1380}),['morning','move','focus','prep']);
  const schedule={start:Q.START,bedtime:120,duration:480};
  assert.deepEqual(Q.sleepTarget(Q.START,schedule),{bed:120,gaming:60,wake:600});
  assert.equal(Q.sleepTarget('2026-12-08',schedule).bed,120);
  assert.equal(Q.sleepTarget('2026-12-09',schedule).bed,90);
  assert.deepEqual(Q.sleepTarget('2026-12-18',schedule),{bed:0,gaming:1380,wake:480});
  assert.equal(Q.sleepTarget(Q.END,{...schedule,bedtime:1410}).bed,1410);
  assert.equal(Q.sleepTarget(Q.START,{...schedule,duration:360}),null);
  assert.notDeepEqual(Q.assignments(Q.START),Q.assignments('2026-12-07'));
  assert.equal(Q.assignments('2027-01-02'),null);
  const quest = Q.fresh();
  for (const day of ['2026-12-06','2026-12-07','2026-12-08','2026-12-09','2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-27','2026-12-31','2027-01-01']) {
    for (const key of ['morning', 'meals', 'recovery', 'focus']) Q.editDay(quest, day, key, true);
  }
  assert.deepEqual(Q.chapters(quest, '2027-01-01', {}).map(c => c.count), [4, 4, 4, 3]);
  assert.deepEqual(Q.chapters(quest, '2026-12-12', {}).map(c => c.count), [4, 0, 0, 0]);
  assert.throws(() => Core.validate({ ...initial, weddingQuest: { ...quest, note: 'Synthetic text' } }), /Invalid Wedding Ready/);
  assert.equal(Core.validate(initial), initial);
  const withQuest = { ...initial, weddingQuest: quest };
  assert.equal(Core.validate(withQuest), withQuest);
  const withAwards = { ...withQuest, weddingChapterAwards: Q.chapters(quest, Q.END, {}).map(chapter => chapter.start) };
  assert.equal(Core.trainingXP(Core.validate(withAwards)).total,100);
  assert.throws(() => Core.validate({ ...withQuest, weddingChapterAwards: [Q.START, Q.START] }), /Invalid Wedding Ready chapter awards/);
  assert.throws(() => Core.validate({ ...withQuest, weddingChapterAwards: ['2026-12-08'] }), /Invalid Wedding Ready chapter awards/);
  const backup = require('../prizes/backup.js');
  const storage = { getItem: () => null };
  assert.deepEqual(backup.prepare(JSON.parse(JSON.stringify(backup.encode({ ...initial, weddingQuest: quest }, storage))), storage).record.weddingQuest, quest);
  assert.deepEqual(backup.prepare(JSON.parse(JSON.stringify(backup.encode(withAwards, storage))), storage).record.weddingChapterAwards, withAwards.weddingChapterAwards);
  process.env.TZ = 'Pacific/Honolulu';
  assert.equal(Core.date(new Date('2027-01-02T07:00:00Z')), Q.END);
  process.env.TZ = 'Pacific/Auckland';
  assert.equal(Core.date(new Date('2027-01-02T07:00:00Z')), '2027-01-02');
  console.log('PASS chapter boundaries, consistency, travel dates, old saves, validation and JSON backup round trip');
  let legacy = false;
  const legacySource = process.env.RAIKIBA_BASELINE_WORKER;
  const oldCache = legacySource
    ? fs.readFileSync(legacySource, 'utf8').match(/const CACHE='([^']+)'/)[1]
    : 'bloom-zen-v1-test-previous';
  const server = http.createServer((request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (legacy && pathname === '/service-worker.js') {
      response.setHeader('Content-Type', 'text/javascript');
      return response.end(legacySource ? fs.readFileSync(legacySource) : `self.addEventListener('install', e => e.waitUntil(caches.open('bloom-zen-v1-test-previous').then(() => self.skipWaiting())));
        self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));`);
    }
    const file = path.join(root, pathname === '/' ? 'index.html' : pathname);
    const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp' };
    response.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    const stream = fs.createReadStream(file);
    stream.on('error', () => { response.statusCode = 404; response.end(); });
    stream.pipe(response);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.RAIKIBA_CHROMIUM });
    const url = `http://localhost:${server.address().port}/`;
    await firstOpen(browser, url);
    await todayAndArchive(browser, url);
    await focusedCooking(browser, url);
    await questResult(browser, url);
    await dailySleep(browser, url);
    await everydayMeals(browser, url);
    await sectionNavigation(browser, url);
    await januaryTraining(browser, url);
    await privatePlan(browser, url);
    await sync(browser, url);
    await privateSignOut(browser, url);
    await pwa(browser, url, oldCache, enabled => { legacy = enabled; });
  } finally {
    await browser?.close();
    server.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
