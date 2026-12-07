/* Actual app screenshots from a synthetic returning player's save. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { chromium, devices } = require('playwright');

async function run() {
  const server = spawn(process.execPath, ['tests/journey-preview.cjs'], {stdio:['ignore','pipe','inherit']});
  let browser;
  try {
    const [line] = await once(server.stdout, 'data');
    const base = new URL(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]);
    fs.mkdirSync('walkthrough', {recursive:true});
    browser = await chromium.launch();
    const failures = [];
    for (const scene of ['morning','focus','returning','ready','shopping','evening','archived']) {
      const context = await browser.newContext({...devices['iPhone 13'], defaultBrowserType:undefined,
        timezoneId:'Australia/Sydney', serviceWorkers:'block'});
      try {
        await context.route('**/*', route => route.request().url().startsWith(base.href) ? route.continue() : route.abort());
        const page = await context.newPage();
        page.setDefaultTimeout(8000);
        const issues = [];
        page.on('pageerror', error => issues.push(error.message));
        await page.addInitScript(() => {
          window.previewPlayedIntro = false;
          new MutationObserver(records => {
            if (records.some(record => record.target.id === 'app' && record.target.classList.contains('intro'))) {
              window.previewPlayedIntro = true;
            }
          }).observe(document, {subtree:true, attributes:true, attributeFilter:['class']});
        });
        await page.goto(new URL('?scene=' + scene, base).href);
        const quest = page.locator('.wedding-next');
        await quest.waitFor();
        await page.locator('#bloomWelcome[aria-hidden="true"]').waitFor({state:'attached'});
        assert.equal(await page.evaluate(() => window.previewPlayedIntro),false,'a saved player should see Today immediately');
        const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('bloom-zen-v1')));
        const capture = async name => {
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          await page.screenshot({path:'walkthrough/'+name+'.png', animations:'disabled'});
          if (process.env.RAIKIBA_REVIEW_FRAMES && ['01-return-after-missed-days','02-a-lighter-day','04-today-dinner-ready','07-today-shopping-needed','12-routine-progress-and-next-action'].includes(name)) {
            const sample = await page.screenshot({type:'jpeg',quality:36,scale:'css',animations:'disabled'});
            console.log('SCREENSHOT ' + name + ' ' + sample.toString('base64'));
          }
        };
        const clickQuest = name => quest.getByRole('button',{name,exact:true}).click();
        const label = await quest.innerText();
        console.log(scene + ': ' + label.replace(/\n+/g, ' | '));
        if (scene === 'morning') {
          await capture('10-morning-next-action');
          await clickQuest('Start routine');
          await page.locator('.flow-steps').waitFor();
          await capture('11-quick-morning-care');
          await page.getByRole('button',{name:'Finish routine',exact:true}).click();
          await page.locator('.wedding-result').waitFor();
          await capture('12-routine-progress-and-next-action');
          await quest.locator('[data-view="wedding-home"]').click();
          await page.locator('.home-exercise').first().waitFor();
          await capture('13-home-movement-guide');
        } else if (scene === 'focus') {
          await clickQuest('Open focus plan');
          await page.getByRole('button',{name:'Start 30 minutes',exact:true}).waitFor();
          await capture('14-career-focus-plan');
        } else if (scene === 'evening') {
          await quest.locator('[data-view="appearance-evening"]').click();
          await page.locator('.flow-steps').waitFor();
          await capture('15-quick-evening-care');
          await page.getByRole('button',{name:'Finish routine',exact:true}).click();
          await quest.locator('[data-view="wedding-wind-down"]').click();
          await page.getByText(/Stop gaming at|Start winding down at/).first().waitFor();
          await capture('16-bedtime-plan');
        } else if (scene === 'returning') {
          await page.getByText('Welcome back, Boss. Start here.',{exact:true}).waitFor();
          await capture('01-return-after-missed-days');
          await page.locator('[data-wedding-lighter]').click();
          await quest.getByText('Take a recovery day',{exact:true}).waitFor();
          await capture('02-a-lighter-day');
          await clickQuest('Choose recovery');
          assert.equal((await save()).weddingQuest.days['2026-12-10'].recovery,true);
          await capture('03-recovery-recorded');
        } else if (scene === 'ready') {
          assert.match(label,/Recorded stock covers this meal/);
          await capture('04-today-dinner-ready');
          await clickQuest('Start cooking');
          await page.getByRole('heading',{name:'Ingredients',exact:true}).waitFor();
          await capture('05-illustrated-recipe');
          await page.getByRole('button',{name:'Log meal as cooked',exact:true}).click();
          assert.equal((await save()).cookedMeals.filter(meal => meal.recipeId==='preview-tofu').length,1);
          await capture('06-cooked-meal-recorded');
        } else if (scene === 'shopping') {
          assert.match(label,/Still needed:/);
          assert.doesNotMatch(label,/Start ·/);
          await capture('07-today-shopping-needed');
          await clickQuest('Review recipe');
          await page.getByText(/^Still needed ·/).click();
          await page.getByRole('button',{name:'Review shopping',exact:true}).click();
          await page.getByRole('button',{name:'Update shopping list',exact:true}).waitFor();
          await capture('08-review-shortages');
        } else {
          await page.locator('.wedding-quest h2').getByText('Daily habits',{exact:true}).waitFor();
          await page.waitForFunction(() => JSON.parse(localStorage.getItem('bloom-zen-v1')).weddingQuest.archive);
          assert.deepEqual((await save()).weddingQuest.archive,[1,0,0,0]);
          await capture('09-everyday-habits-after-wedding');
        }
        assert.deepEqual(issues, []);
      } catch(error) {
        failures.push(new Error(scene + ': ' + error.message, {cause:error}));
        console.error(scene, error);
      } finally { await context.close(); }
    }
    if (failures.length) throw new AggregateError(failures, 'Some mobile journeys did not finish');
  } finally {
    await browser?.close();
    server.kill();
  }
}

run().catch(error => {console.error(error); process.exitCode=1});
