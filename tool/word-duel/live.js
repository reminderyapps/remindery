const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const open = async url => { const p = await (await browser.createBrowserContext()).newPage(); p.on('pageerror', e => console.log('PAGEERROR', e.message)); await p.goto(url); return p; };
  const a = await open('https://remindery.de/word-duel/');
  const link = await a.$eval('#link', e => e.value);
  const b = await open(link);
  await Promise.all([a, b].map(p => p.waitForFunction(() => !document.getElementById('go').hidden, { timeout: 25000 })));
  await b.click('#go');
  await Promise.all([a, b].map(p => p.waitForFunction('playing', { timeout: 8000 })));
  const word = await a.evaluate(() => [...board.solutions.keys()][0]);
  await a.keyboard.type(word); await a.keyboard.press('Enter');
  await b.waitForFunction(() => +document.querySelector('#rivals .points')?.textContent > 0, { timeout: 5000 });
  console.log('OK', link, 'same board', await a.evaluate(() => JSON.stringify(board.tiles)) === await b.evaluate(() => JSON.stringify(board.tiles)));
  await browser.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
