// 휴대폰 폭(390, 360)에서 화면이 가로로 넘치지 않는지 검사. 사용: PAGE=<계산기 주소> OUT=<캡처 폴더> node tools/check-layout.js
const PAGE = process.env.PAGE || 'http://localhost:8765/freelancer-tax/';
const OUT = process.env.OUT || require('path').join(__dirname, '..', 'out');
require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR' });
  const page = await ctx.newPage();
  await page.goto(PAGE); await page.waitForTimeout(600);
  await page.screenshot({ path: OUT + '/preview_mobile.png' });
  await page.locator('#quick').scrollIntoViewIfNeeded();
  await page.locator('#quick').screenshot({ path: OUT + '/q.png' });
  const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, tw: document.querySelector('#quick').scrollWidth, cw: document.querySelector('.scroll').clientWidth, bigTop: Math.round(document.querySelector('#big').getBoundingClientRect().top + scrollY), chipsH: document.querySelector('.chips').offsetHeight }));
  console.log(JSON.stringify(m));
  // small phone check
  const c2 = await browser.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, locale: 'ko-KR' });
  const p2 = await c2.newPage(); await p2.goto(PAGE); await p2.waitForTimeout(400);
  const m2 = await p2.evaluate(() => ({ sw: document.documentElement.scrollWidth, tw: document.querySelector('#quick').scrollWidth, cw: document.querySelector('.scroll').clientWidth, bigTop: Math.round(document.querySelector('#big').getBoundingClientRect().top + scrollY) }));
  console.log('360', JSON.stringify(m2));
  await browser.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
