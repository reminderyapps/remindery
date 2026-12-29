const puppeteer = require('puppeteer-core');
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  const p = await browser.newPage();
  p.on('pageerror', e => console.log('PAGEERROR', e.message));
  await p.setViewport({ width: 390, height: 844 });
  await p.goto('http://127.0.0.1:8899/word-duel/?room=abcdefgh23');
  await p.waitForFunction(() => words.length > 1000);
  console.log(JSON.stringify(await p.evaluate(() => {
    const stats = {}; let noPath = 0, badScore = 0, checked = 0, slowest = 0;
    for (let i = 0; i < 300; i++) {
      const t = performance.now(); board = makeBoard('x' + i); slowest = Math.max(slowest, performance.now() - t);
      const s = stats[board.kind ?? 'plain'] ??= { boards: 0, minWords: 1e9, minSpecial: 1e9 };
      s.boards++; s.minWords = Math.min(s.minWords, board.solutions.size); s.minSpecial = Math.min(s.minSpecial, board.special);
      if (i < 60) for (const [w, pts] of board.solutions) {
        checked++;
        const path = findPath(w);
        if (!path) { noPath++; continue; }
        const own = Math.round(path.reduce((n, k) => n + board.tiles[k].value, 0) * lengthBonus(w.length));
        if (own > pts || !words.includes(w)) badScore++;
      }
    }
    return { stats, checked, noPath, badScore, slowestMs: Math.round(slowest) };
  }), null, 1));
  // play one round per special kind and drag a word through the special tile
  for (const kind of ['pair', 'either', 'start', 'end']) {
    const info = await p.evaluate(kind => {
      const original = makeBoard;
      let n = 0; do board = original('k' + n++); while (board.kind !== kind);
      const chosen = board; makeBoard = () => chosen;
      startRound(0, false); makeBoard = original;
      return { hint: document.getElementById('hint').textContent };
    }, kind);
    await p.screenshot({ path: process.argv[2] + '/hint.png' });
    await p.waitForFunction('playing', { timeout: 5000 });
    const { word, pts } = await p.evaluate(() => {
      for (const word of board.solutions.keys()) {
        const path = findPath(word);
        if (path.some(i => board.tiles[i].kind)) return { word, pts: path.map(i => { const r = document.querySelectorAll('.tile')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }) };
      }
    });
    await p.mouse.move(...pts[0]); await p.mouse.down();
    for (const q of pts.slice(1)) await p.mouse.move(...q, { steps: 6 });
    await p.screenshot({ path: `${process.argv[2]}/kind-${kind}.png` });
    await p.mouse.up();
    console.log(kind, '|', info.hint, '|', word, '->', await p.$eval('#current', e => e.className + ' ' + e.textContent), await p.$eval('#found', e => e.textContent));
  }
  await browser.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
