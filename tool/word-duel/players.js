// Up to 5 players: list in the lobby, live points, late joiners, a full duel, leaving, ranking. Usage: node players.js <screenshot dir>
const puppeteer = require('puppeteer-core');
const out = process.argv[2];
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
    args: ['--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
  let failed = 0;
  const check = (name, ok, info = '') => { if (!ok) failed++; console.log(ok ? 'ok  ' : 'FAIL', name, info); };
  const open = async (url, name, viewport = { width: 390, height: 844 }) => {
    const p = await (await browser.createBrowserContext()).newPage();
    p.on('pageerror', e => check(name + ' page error', false, e.message));
    await p.setViewport(viewport);
    if (name) await p.evaluateOnNewDocument(n => localStorage.setItem('word-duel-name', n), name);
    await p.goto(url);
    return p;
  };
  const all = (pages, f, ...args) => Promise.all(pages.map(p => p.waitForFunction(f, { timeout: 30000 }, ...args)));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const lobby = p => p.$$eval('#lobby .present li:not(.free)', e => e.map(x => x.textContent.replace(' (du)', '')).join());

  const a = await open('http://127.0.0.1:8899/word-duel/', 'Anna', { width: 1200, height: 800 });
  const link = await a.$eval('#link', e => e.value);
  const b = await open(link, 'Ben'), c = await open(link, ''), d = await open(link, 'Dora mit langem Namen');
  await all([a, b, c, d], () => document.querySelectorAll('#lobby .present li:not(.free)').length === 4 && !document.getElementById('go').hidden);
  const names = await Promise.all([a, b, c, d].map(lobby));
  check('all see the same list', new Set(names).size === 1, names[0]);
  await c.$eval('#name', e => { e.value = 'Cem'; e.dispatchEvent(new Event('change')); });
  await all([a, b, c, d], () => document.querySelector('#lobby .present').textContent.includes('Cem'));
  check('new name reaches everybody', true, await lobby(b));
  await d.click('#lobby .mode button[value="gold"]'); await wait(400);
  check('setting reaches everybody', (await Promise.all([a, b, c, d].map(p => p.evaluate('mode')))).every(m => m === 'gold'));
  await a.screenshot({ path: `${out}/players-lobby.png` });

  await c.click('#go'); await b.click('#go').catch(() => {});
  await all([a, b, c, d], 'playing');
  const key = p => p.evaluate(() => JSON.stringify([board.tiles, board.golds, round]));
  check('same board for all', new Set(await Promise.all([a, b, c, d].map(key))).size === 1);
  const e = await open(link, 'Emil');
  await e.waitForFunction(() => document.getElementById('status').textContent.includes('läuft noch eine Runde'), { timeout: 30000 });
  check('late joiner waits', await e.$eval('#go', x => x.hidden) && await a.evaluate(() => rivals().length) === 3, await lobby(e));
  const f = await open(link, 'Fritz');
  await f.waitForFunction(() => document.getElementById('status').textContent.includes('schon 5 Spieler'), { timeout: 30000 });
  check('sixth player is told', await f.$eval('#go', x => x.hidden) && await a.evaluate('guests.size') === 4);

  const play = (p, from, to) => p.evaluate((from, to) => [...board.solutions.keys()].filter(w => w.length > 3).slice(from, to).forEach(w => submit(w)), from, to);
  await play(a, 0, 3); await play(b, 2, 9); await play(c, 5, 6); await play(d, 0, 2); await wait(500);
  const table = p => p.evaluate(() => JSON.stringify(players.filter(x => x.inRound).map(x => [x.name, pointsOf(x)])));
  const tables = await Promise.all([a, b, c, d].map(table));
  check('live points equal for all', new Set(tables).size === 1, tables[0]);
  check('live points on screen', (await b.$$eval('#rivals .points', x => x.map(y => +y.textContent))).every(n => n > 0));
  await b.screenshot({ path: `${out}/players-game.png` }); await a.screenshot({ path: `${out}/players-game-wide.png` });

  await d.close();
  await all([a, b, c], () => document.querySelectorAll('#rivals .away').length === 1);
  check('who left is greyed out', true);
  await all([f], () => !document.getElementById('status').textContent.includes('schon 5'));
  check('free place is taken', (await lobby(f)).includes('Fritz'));
  await Promise.all([a, b, c].map(p => p.evaluate(() => { endsAt = Date.now() + 500; })));
  await all([a, b, c], () => !document.getElementById('result').hidden);
  await wait(500);
  const results = await Promise.all([a, b, c].map(p => p.$eval('#standing', x => x.textContent)));
  check('same ranking for all', new Set(results).size === 1, JSON.stringify(results[0]));
  check('verdicts', true, JSON.stringify(await Promise.all([a, b, c].map(p => p.$eval('#verdict', x => x.textContent)))));
  await b.screenshot({ path: `${out}/players-result.png`, fullPage: true });
  await all([e, f], () => !document.getElementById('go').hidden);
  await e.click('#go');
  await all([a, b, c, e, f], 'playing');
  check('next round with five', (await Promise.all([a, b, c, e, f].map(p => p.evaluate(() => rivals().length)))).every(n => n === 4));
  await play(e, 0, 5); await wait(400);
  await e.screenshot({ path: `${out}/players-five.png` });

  // host goes away: the others still get a result
  await a.close();
  await all([b, c, e, f], () => !connected());
  await Promise.all([b, c, e, f].map(p => p.evaluate(() => { endsAt = Date.now() + 300; })));
  await all([b, c, e, f], () => !document.getElementById('result').hidden);
  check('result without the host', true, await b.$eval('#resultStatus', x => x.textContent));
  await browser.close();
  console.log(failed ? failed + ' FAILED' : 'ALL OK');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
