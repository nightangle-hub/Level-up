/* Today screen checks. Run: node tests/today-v2.cjs (needs playwright; serves the repo itself). Synthetic data only. */
const fs = require('fs'), path = require('path'), http = require('http'), assert = require('assert');
const { chromium } = require('playwright'), root = path.join(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png' };
(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  });
  await new Promise(done => server.listen(0, '127.0.0.1', done));
  const base = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch();
  try {
    for (const [width, height] of [[320, 650], [390, 844], [1280, 800]]) {
      const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block', timezoneId: 'Australia/Sydney' });
      await context.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
      const page = await context.newPage(), errors = [];
      page.on('pageerror', e => errors.push(e.message));
      const home = async () => { await page.locator('.bottom [data-page="today"]').click(); await page.locator('.tv').waitFor(); };
      await page.goto(base); await page.locator('.tv').waitFor({ timeout: 15000 });
      const o = await page.evaluate(() => ({
        wide: document.documentElement.scrollWidth - innerWidth,
        small: [...document.querySelectorAll('.tv button')].filter(b => b.getBoundingClientRect().height < 44).length,
        nav: [...document.querySelectorAll('.bottom button')].map(b => b.innerText.trim()),
        chips: document.querySelectorAll('.tv [data-action="care-tap"]').length
      }));
      assert.deepStrictEqual(o, { wide: 0, small: 0, nav: ['Today', 'Food', 'Train', 'Looks'], chips: 8 });
      for (const [selector, expected] of [['.tv-go', /FOUNDATION|knee/i], ['.tv-xp', /Your journey/i], ['.tv-chip', /Wedding Ready|Daily guidance/i],
        ['.tv-link:has-text("At home")', /REPS|Rest/i], ['.tv-link:has-text("Easy day")', /./], ['.tv-link:has-text("Pause")', /Weekly progress/i], ['#moreMenu', /MORE/i]]) {
        await home(); await page.locator(selector).first().click();
        assert(expected.test(await page.locator('#content').innerText()), selector);
        assert.strictEqual(await page.locator('.tv').count(), 0, selector + ' did not leave Today');
      }
      await home(); await page.locator('.tv .care-chip').nth(1).click();
      await page.locator('.tv .care-chip.on').waitFor();
      assert.deepStrictEqual(errors, []);
      console.log('PASS today', width);
      await context.close();
    }
  } finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e); process.exit(1); });
