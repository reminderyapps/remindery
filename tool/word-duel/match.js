const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const open = async (url, name, edit = x => x) => {
    const p = await (await browser.createBrowserContext()).newPage();
    p.on('pageerror', e => console.log(name, 'PAGEERROR', e.message));
    await p.setViewport({ width: 1200, height: 800 });
    await p.evaluateOnNewDocument(n => localStorage.setItem('word-duel-name', n), name);
    await p.setRequestInterception(true);
    p.on('request', async r => r.resourceType() !== 'document' ? r.continue() : r.respond({ status: 200, contentType: 'text/html; charset=utf-8',
      body: edit((await (await fetch(r.url())).text()).replace('DEFAULT_SECONDS = 90', 'DEFAULT_SECONDS = 60').replace('seconds * 1000', '9000')) }));
    await p.goto(url);
    return p;
  };
  const a = await open('http://127.0.0.1:8899/word-duel/', 'Anna');
  const link = await a.$eval('#link', e => e.value);
  const old = await open(link, 'Alt', x => x.replace('VERSION = 3', 'VERSION = 2'));
  await a.waitForFunction(() => document.getElementById('status').textContent.includes('alte Fassung'), { timeout: 20000 });
  console.log('old version:', await old.$eval('#status', e => e.textContent), '| go hidden', await a.$eval('#go', e => e.hidden));
  await old.close();
  const b = await open(link, 'Ben');
  const both = f => Promise.all([a, b].map(p => p.waitForFunction(f, { timeout: 25000 })));
  await both(() => !document.getElementById('go').hidden);
  await b.click('#go'); await both('playing');
  const key = p => p.evaluate(() => JSON.stringify([board.tiles, [...board.solutions]]));
  console.log('same board and points', await key(a) === await key(b));
  const top = await a.evaluate(() => [...board.solutions].sort((x, y) => y[1] - x[1]).slice(0, 12).map(x => x[0]));
  for (const w of top) { await a.keyboard.type(w); await a.keyboard.press('Enter'); }
  for (const w of top.slice(3, 8)) { await b.keyboard.type(w); await b.keyboard.press('Enter'); }
  await a.keyboard.type(top[0]);
  await a.screenshot({ path: process.argv[2] + '/match.png' });
  await both(() => !document.getElementById('result').hidden);
  for (const p of [a, b]) console.log(await p.$eval('#verdict', e => e.textContent), '|', await p.$eval('#standing', e => e.textContent));
  await browser.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
