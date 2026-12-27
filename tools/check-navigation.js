// 첫 화면 -> 계산기 -> 로고로 돌아오기 이동 검사. 사용: BASE=<사이트 첫 주소> OUT=<캡처 폴더> node tools/check-navigation.js
const BASE = process.env.BASE || 'http://localhost:8765/';
const OUT = process.env.OUT || require('path').join(__dirname, '..', 'out');
require('fs').mkdirSync(OUT, { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ko-KR' });
  const page = await ctx.newPage();
  const errs=[]; page.on('pageerror', e => errs.push(e.message));
  await page.goto(BASE); await page.waitForTimeout(500);
  await page.screenshot({ path: OUT + '/home_mobile.png', fullPage: true });
  const sw = await page.evaluate(() => document.documentElement.scrollWidth);
  await page.click('a.tool'); await page.waitForTimeout(500);
  const t = await page.evaluate(() => ({ url: location.pathname, title: document.title, big: document.querySelector('#big').textContent, exc: document.querySelector('.check span').textContent, canon: document.querySelector('link[rel=canonical]').href }));
  await page.click('a.logo'); await page.waitForTimeout(300);
  const back = await page.evaluate(() => location.pathname);
  console.log(JSON.stringify({ sw, t, back, errs }));
  await browser.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
