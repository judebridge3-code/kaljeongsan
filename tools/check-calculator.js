// 계산기 숫자와 버튼 동작 검사. 사용: PAGE=<계산기 주소> OUT=<캡처 폴더> node tools/check-calculator.js
const PAGE = process.env.PAGE || 'http://localhost:8765/freelancer-tax/';
const OUT = process.env.OUT || require('path').join(__dirname, '..', 'out');
require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(PAGE);
  await page.waitForTimeout(800);
  const t = await page.evaluate(() => {
    const c = window.__calc;
    return {
      a: c.calc(1000000, 2, 'ten'), b: c.calc(1000000, 3, 'ten'),
      c: c.calc(816000, 3, 'ten'), d: c.calc(3000000, 2, 'ten'),
      e: c.calc(123457, 2, 'one'), g: c.grossFor(1000000, 2),
      gnet: c.calc(c.grossFor(1000000, 2), 2).net, gprev: c.calc(c.grossFor(1000000, 2) - 1, 2).net,
      font: getComputedStyle(document.body).fontFamily.slice(0, 40),
      fontsLoaded: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).slice(0, 3)
    };
  });
  console.log(JSON.stringify(t));
  await page.screenshot({ path: OUT + '/m1_top.png' });
  // interactions
  await page.click('[data-mode="net"]');
  await page.fill('#amt', '');
  await page.type('#amt', '3000000');
  const s1 = await page.evaluate(() => [document.querySelector('#amt').value, document.querySelector('#bigLabel').textContent, document.querySelector('#big').textContent, document.querySelector('#diff').textContent, document.querySelector('#r0').textContent]);
  console.log('reverse', JSON.stringify(s1));
  await page.click('[data-timing="2026"]');
  const s2 = await page.evaluate(() => [document.querySelector('#big').textContent, document.querySelector('#diff').textContent, document.querySelector('#r3l').textContent, document.querySelector('#r3').textContent]);
  console.log('2026', JSON.stringify(s2));
  await page.click('[data-mode="gross"]');
  await page.click('[data-timing="2027"]');
  await page.check('#exc');
  const s3 = await page.evaluate(() => [document.querySelector('#big').textContent, document.querySelector('#diff').textContent, document.querySelector('#r1l').textContent]);
  console.log('exc', JSON.stringify(s3));
  await page.uncheck('#exc');
  await page.click('[data-add="0"]');
  const s4 = await page.evaluate(() => [document.querySelector('#big').textContent, document.querySelector('#diff').textContent]);
  console.log('empty', JSON.stringify(s4));
  await page.click('[data-add="1000000"]'); await page.click('[data-add="500000"]');
  await page.screenshot({ path: OUT + '/m2_full.png', fullPage: true });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  const ow = await page.evaluate(() => document.documentElement.scrollWidth);
  console.log('height', h, 'scrollWidth', ow, 'errors', JSON.stringify(errors));
  // desktop
  const d = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, locale: 'ko-KR' });
  const p2 = await d.newPage(); await p2.goto(PAGE); await p2.waitForTimeout(500);
  await p2.screenshot({ path: OUT + '/d1_top.png' });
  await browser.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
