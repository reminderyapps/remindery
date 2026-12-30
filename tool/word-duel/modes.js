// Gold and Around the Word: rules, both browsers in step, dragging and typing. Usage: node modes.js <screenshot dir>
const puppeteer = require('puppeteer-core');
const out = process.argv[2];
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true,
    args: ['--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
  let failed = 0;
  const check = (name, ok, info = '') => { if (!ok) failed++; console.log(ok ? 'ok  ' : 'FAIL', name, info); };
  const open = async (url, name, viewport) => {
    const p = await (await browser.createBrowserContext()).newPage();
    p.on('pageerror', e => check(name + ' page error', false, e.message));
    await p.setViewport(viewport);
    await p.evaluateOnNewDocument(n => localStorage.setItem('word-duel-name', n), name);
    await p.goto(url);
    return p;
  };
  const a = await open('http://127.0.0.1:8899/word-duel/', 'Anna', { width: 1200, height: 800 });
  const b = await open(await a.$eval('#link', e => e.value), 'Ben', { width: 390, height: 844, isMobile: true, hasTouch: true });
  const both = (f, timeout = 25000) => Promise.all([a, b].map(p => p.waitForFunction(f, { timeout })));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  await both(() => !document.getElementById('go').hidden);
  check('default is classic', await a.evaluate('mode') === 'classic' && await b.evaluate('mode') === 'classic');

  const rules = await a.evaluate(() => {
    const result = { slowest: 0, goldBad: 0, fewGoldWords: 1e9, rideBad: 0, rideWords: [] };
    const before = mode;
    for (let i = 0; i < 60; i++) {
      mode = 'gold'; board = makeBoard('g' + i);
      for (const [n, gold] of board.golds.entries()) {
        if (gold.from < n * 30 + 5 || gold.from + 10 > n * 30 + 30 || board.tiles[gold.tile].kind) result.goldBad++;
        result.fewGoldWords = Math.min(result.fewGoldWords, [...board.reach.values()].filter(bits => bits & (1 << gold.tile)).length);
      }
      if (new Set(board.golds.map(g => g.tile)).size !== board.golds.length) result.goldBad++;
      mode = 'around';
      const t = performance.now(); board = makeBoard('r' + i); result.slowest = Math.max(result.slowest, performance.now() - t);
      board.rides.forEach((ride, stop) => {
        riderStop = stop;
        const extra = [...ride].filter(([w, points]) => points > (board.plain.get(w) ?? 0));
        result.rideWords.push(extra.length);
        if (i < 10) for (const [word] of extra) if (!findPath(word)?.includes(16)) result.rideBad++;
      });
    }
    mode = before; board = null;
    result.rideWords.sort((x, y) => x - y);
    return { ...result, rideWords: { min: result.rideWords[0], median: result.rideWords[result.rideWords.length >> 1] } };
  });
  check('rules', !rules.goldBad && !rules.rideBad, JSON.stringify(rules));

  const drag = async (p, word, hold) => {
    const points = await p.evaluate(w => findPath(w).map(i => { const t = document.querySelectorAll('.tile')[i], r = document.getElementById('board').getBoundingClientRect(); return [r.x + t.offsetLeft + t.offsetWidth / 2, r.y + t.offsetTop + t.offsetHeight / 2]; }), word);
    await p.mouse.move(...points[0]); await p.mouse.down();
    for (const q of points.slice(1)) await p.mouse.move(...q, { steps: 8 });
    await hold?.();
    await p.mouse.up();
  };
  const standing = async name => {
    await both(() => !document.getElementById('result').hidden);
    const [x, y] = await Promise.all([a, b].map(p => p.evaluate(() => [score(found), score(rivals()[0].words)])));
    check(name + ' both see the same score', x[0] === y[1] && x[1] === y[0] && x[0] > 0 && y[0] > 0, JSON.stringify(x));
    check(name + ' marked in result', await b.$$eval(`#columns li.${name}`, e => e.length) > 0, await b.$eval('#standing', e => e.textContent));
    await a.screenshot({ path: `${out}/${name}-result.png` });
  };
  const jump = time => Promise.all([a, b].map(p => p.evaluate(t => { endsAt = Date.now() + (seconds - t) * 1000; }, time)));

  // Gold: guest picks the mode
  await b.click('#lobby .mode button[value="gold"]'); await wait(300);
  check('mode reaches the host', await a.evaluate('mode') === 'gold');
  await b.screenshot({ path: `${out}/lobby.png`, fullPage: true });
  await b.click('#go'); await both('playing', 8000);
  const goldWord = p => p.evaluate(() => [...board.solutions].filter(([w]) => w.length >= 4 && !found.has(w) && wordOf(findPath(w)) === w && board.reach.get(w) & (1 << goldTile)).sort((x, y) => y[1] - x[1])[0]);
  check('same gold plan', await a.evaluate(() => JSON.stringify(board.golds)) === await b.evaluate(() => JSON.stringify(board.golds)));
  const first = await a.evaluate('board.golds[0].from');
  await jump(first - 1); check('no gold yet', await a.evaluate('goldTile') === -1);
  await both('goldTile >= 0', 4000);
  check('same gold tile', await a.evaluate('goldTile') === await b.evaluate('goldTile'));
  const [word, plain] = await goldWord(b);
  await drag(b, word, () => b.screenshot({ path: `${out}/gold-drag.png` }));
  check('dragged gold word doubles', await b.evaluate(w => found.get(w).points, word) === 2 * plain, word);
  const [typed, base] = await goldWord(a);
  await a.keyboard.type(typed); await a.keyboard.press('Enter');
  check('typed gold word doubles', await a.evaluate(w => found.get(w).points, typed) === 2 * base, typed);
  await wait(500); await a.screenshot({ path: `${out}/gold.png` });
  // a word begun in gold counts after the gold is over
  const [late, lateBase] = await goldWord(b);
  await jump(first + 8.5);
  await drag(b, late, () => wait(2500));
  check('held gold word doubles', await b.evaluate(w => found.get(w).points, late) === 2 * lateBase, late);
  await wait(400); check('gold is over', await b.evaluate('goldTile') === -1 && !await b.$('.tile.gold'));
  const [normal, normalBase] = await b.evaluate(() => [...board.solutions].find(([w]) => !found.has(w)));
  await b.evaluate(w => submit(w), normal);
  check('normal word stays normal', await b.evaluate(w => found.get(w).points, normal) === normalBase, normal);
  await jump(await a.evaluate('seconds') - 1); await standing('gold');

  // Around the Word: host picks the mode on the result page
  await a.click('#result .mode button[value="around"]'); await wait(300);
  await b.click('#again'); await wait(500); await b.screenshot({ path: `${out}/around-hint.png` });
  await both('playing', 8000);
  const state = p => p.evaluate(() => JSON.stringify([board.tiles, board.firstStop, riderStop]));
  check('same letter and stop', await state(a) === await state(b));
  const rideWord = p => p.evaluate(() => [...board.rides[riderStop]].filter(([w, n]) => w.length >= 4 && !found.has(w) && !board.plain.has(w) && n).sort((x, y) => y[1] - x[1])[0]);
  const typedWord = async p => { const w = await rideWord(p); await p.keyboard.type(w[0]); await p.keyboard.press('Enter'); return w; };
  let tries = 0;
  while ((!await rideWord(a) || !await rideWord(b)) && tries++ < 15) { await jump(tries * 5 + 0.3); await wait(700); }
  const [ride, rideN] = await rideWord(b);
  await drag(b, ride, async () => { await b.screenshot({ path: `${out}/around-drag.png` }); });
  check('dragged ride word', await b.evaluate(w => found.get(w)?.points, ride) === rideN, ride);
  const [rideTyped, rideTypedN] = await typedWord(a);
  check('typed ride word', await a.evaluate(w => found.get(w)?.points, rideTyped) === rideTypedN, rideTyped);
  await a.screenshot({ path: `${out}/around.png` });
  const at = await a.evaluate('riderStop');
  const gone = await a.evaluate(() => [...board.rides[riderStop].keys()].find(w => !found.has(w) && !board.rides[(riderStop + 2) % 16].has(w)));
  await jump(await a.evaluate(() => ((riderStop - board.firstStop + 16) % 16 + 2) * 5 + 2));
  await wait(700);
  check('letter moves on in both', await a.evaluate('riderStop') === (at + 2) % 16 && await b.evaluate('riderStop') === (at + 2) % 16);
  if (gone) { await a.evaluate(w => submit(w), gone); check('word is gone with the letter', !await a.evaluate(w => found.has(w), gone), gone); }
  for (let stop = 0; stop < 16; stop++) {   // every stop lies in the board and next to its tiles
    const ok = await b.evaluate(stop => {
      riderStop = stop; placeRider();
      const box = e => e.getBoundingClientRect(), tiles = document.querySelectorAll('.tile'), rider = box(tiles[16]), frame = box(document.getElementById('board'));
      const middle = r => [r.x + r.width / 2, r.y + r.height / 2], [x, y] = middle(rider);
      const near = [...Array(16).keys()].filter(i => { const [u, v] = middle(box(tiles[i])); return Math.max(Math.abs(u - x), Math.abs(v - y)) < box(tiles[0]).width * 1.4; });
      const hits = [...Array(16).keys()].some(i => { const t = box(tiles[i]); return rider.right > t.left && rider.left < t.right && rider.bottom > t.top && rider.top < t.bottom; });
      return !hits && rider.left >= frame.left - 1 && rider.right <= frame.right + 1 && rider.top >= frame.top - 1 && rider.bottom <= frame.bottom + 1 && String(near) === String(neighboursOf(16));
    }, stop);
    if (!ok) check('stop ' + stop, false);
  }
  await jump(await a.evaluate('seconds') - 1); await standing('around');

  // Back to classic: plain board
  await a.click('#result .mode button[value="classic"]'); await wait(300);
  await a.click('#again'); await both('playing', 8000);
  check('classic has 16 tiles, no extras', await b.evaluate(() => mode === 'classic' && board.tiles.length === 16 && !board.golds && !board.rides && document.querySelectorAll('.tile').length === 16));
  await browser.close();
  console.log(failed ? failed + ' FAILED' : 'ALL OK');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
