// The three looks: switching in the lobby and in a running round, remembered after a reload. Usage: node looks.js <screenshot dir>
const puppeteer = require('puppeteer-core');
const out = process.argv[2];
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  let failed = 0;
  const check = (name, ok, info = '') => { if (!ok) failed++; console.log(ok ? 'ok  ' : 'FAIL', name, info); };
  for (const [view, width, height] of [['small', 375, 667], ['phone', 390, 844], ['desk', 1366, 768]]) {
    const p = await (await browser.createBrowserContext()).newPage();
    p.on('pageerror', e => check('page error', false, e.message));
    p.on('requestfailed', q => check('request', false, q.url()));
    await p.setViewport({ width, height });
    await p.goto('http://127.0.0.1:8899/word-duel/');
    await p.waitForFunction(() => !document.getElementById('offline').hidden && words.length > 1000);
    const colour = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor + getComputedStyle(document.body).fontFamily);
    const seen = new Set();
    for (const look of ['a', 'b', 'c']) {
      await p.click(`#looks button[value="${look}"]`);
      seen.add(await colour());
      await p.evaluate(() => document.fonts.ready);
      await p.screenshot({ path: `${out}/look-${look}-${view}-lobby.png` });
    }
    check(view + ' three different looks', seen.size === 3);
    const last = await colour();
    await p.reload(); await p.waitForFunction(() => words.length > 1000);
    check(view + ' remembered', await colour() === last && await p.$eval('#looks button[value="c"]', b => b.ariaPressed) === 'true');
    await p.click('#offline'); await p.waitForFunction('playing'); await new Promise(r => setTimeout(r, 1300));
    const word = await p.evaluate(() => [...board.solutions.keys()].find(w => w.length === 5));
    await p.keyboard.type(word.slice(0, 3));
    for (const look of ['a', 'b', 'c']) {
      await p.click(`#looks button[value="${look}"]`);
      await p.evaluate(() => document.fonts.ready); await new Promise(r => setTimeout(r, 200));
      await p.screenshot({ path: `${out}/look-${look}-${view}-game.png` });
      const fits = await p.evaluate(() => document.getElementById('frame').getBoundingClientRect().bottom <= innerHeight && document.documentElement.scrollWidth <= innerWidth);
      check(`${view} ${look} board fits`, fits);
    }
    await p.keyboard.type(word.slice(3)); await p.keyboard.press('Enter');
    check(view + ' typed word survives switching', await p.evaluate(w => found.has(w) && playing, word), word);
  }
  await browser.close();
  console.log(failed ? failed + ' FAILED' : 'ALL OK');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
