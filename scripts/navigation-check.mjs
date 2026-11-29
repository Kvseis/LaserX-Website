import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const baseUrl = process.env.LASERX_URL ?? 'http://127.0.0.1:3000';
const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true });
await mkdir('artifacts', { recursive: true });

const cases = [
  { name: 'az-home-keyboard', start: '/', home: '/', keyboard: true },
  { name: 'en-technology', start: '/en/technology', home: '/en' },
  { name: 'ru-about', start: '/ru/about', home: '/ru' },
  { name: 'tr-technology', start: '/tr/technology', home: '/tr' },
  { name: 'en-mobile', start: '/en', home: '/en', mobile: true },
  { name: 'az-mobile-reduced', start: '/technology', home: '/', mobile: true, reduced: true },
  { name: 'en-direct', start: '/en#ustunlukler', home: '/en', direct: true },
];

const bookingCases = [
  { path: '/en', label: 'Book a Service', width: 1440, height: 900, screenshot: 'desktop' },
  { path: '/ru/about', label: 'Заказать услугу', width: 1101, height: 900 },
  { path: '/', label: 'Xidmət sifariş et', width: 390, height: 844, mobile: true, screenshot: 'mobile' },
  { path: '/tr/technology', label: 'Hizmet talep et', width: 844, height: 390, mobile: true, reduced: true },
];

async function verifyBooking(scenario) {
  const { path, label, width, height, mobile, reduced, screenshot } = scenario;
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  await page.goto(`${baseUrl}${path}`, { waitUntil: 'networkidle' });
  const header = page.locator('.site-header');
  const menu = header.locator('.menu-button');
  const booking = header.getByRole('link', { name: label, exact: true });
  await page.locator('[data-home-loading]').waitFor({ state: 'hidden' });
  if (screenshot === 'desktop') await page.screenshot({ path: 'artifacts/navbar-booking-desktop.png', style: 'nextjs-portal { display: none; }' });
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }));
  if (Math.abs((await header.boundingBox()).y) > 1) throw new Error(`${path}: navbar scrolled out of view`);

  if (mobile) {
    if (await booking.count()) throw new Error(`${path}: booking link is visible with the menu closed`);
    await menu.focus();
    await menu.press('Enter');
    await page.waitForFunction(() => document.activeElement === document.querySelector('#main-navigation a'));
    for (let index = 0; index < 5; index++) await page.keyboard.press('Tab');
  } else {
    const nav = await header.locator('nav').boundingBox();
    const actions = await header.locator('.nav-actions').boundingBox();
    if (nav.x + nav.width + 8 > actions.x || actions.x + actions.width > width) {
      throw new Error(`${path}: navbar items have insufficient space`);
    }
    if (screenshot) {
      const readStyle = (anchor) => {
        const style = getComputedStyle(anchor);
        return [style.color, style.backgroundColor, style.borderRadius].join('|');
      };
      if (await booking.evaluate(readStyle) !== await page.locator('.hero-book').evaluate(readStyle)) {
        throw new Error(`${path}: booking link does not match the hero design`);
      }
      const arrow = booking.locator('svg');
      const before = await arrow.boundingBox();
      await booking.hover();
      await page.waitForFunction(() => new DOMMatrix(getComputedStyle(document.querySelector('.nav-actions .nav-book svg')).transform).e >= 2.9);
      if ((await arrow.boundingBox()).x <= before.x + 2) throw new Error(`${path}: booking arrow did not move right`);
      await page.mouse.move(0, 0);
    }
    await booking.focus();
  }

  if (await booking.getAttribute('href') !== '#sifaris'
    || !await booking.evaluate((anchor) => anchor.matches(':focus-visible'))) {
    throw new Error(`${path}: booking link destination or keyboard focus is missing`);
  }
  if (screenshot === 'mobile') await page.screenshot({ path: 'artifacts/navbar-booking-mobile.png', style: 'nextjs-portal { display: none; }' });
  await page.evaluate(() => {
    window.bookingScrollPositions = new Set();
    window.addEventListener('scroll', () => window.bookingScrollPositions.add(window.scrollY));
  });
  if (reduced) await booking.click();
  else await page.keyboard.press('Enter');
  await page.waitForURL(`${baseUrl}${path}#sifaris`);
  await page.waitForFunction(() => {
    const target = document.getElementById('sifaris');
    const root = document.documentElement;
    const offset = parseFloat(getComputedStyle(root).scrollPaddingTop);
    const destination = Math.min(scrollY + target.getBoundingClientRect().top - offset, root.scrollHeight - innerHeight);
    return document.activeElement === target && Math.abs(scrollY - destination) < 3;
  });
  const scrollSteps = await page.evaluate(() => window.bookingScrollPositions.size);
  if (reduced ? scrollSteps > 1 : scrollSteps < 2) throw new Error(`${path}: booking scroll disregards the motion preference`);
  if (mobile && await menu.getAttribute('aria-expanded') !== 'false') throw new Error(`${path}: booking left the menu open`);
  await page.close();
}

try {
  for (const scenario of cases) {
    const page = await browser.newPage({ viewport: scenario.mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 }, reducedMotion: scenario.reduced ? 'reduce' : 'no-preference' });
    await page.goto(`${baseUrl}${scenario.start}`, { waitUntil: 'networkidle' });
    if (!scenario.direct) {
      if (scenario.mobile) await page.locator('.menu-button').click();
      const benefits = page.locator('.site-header nav a[href$="#ustunlukler"]');
      if (scenario.keyboard) {
        await benefits.focus();
        await benefits.press('Enter');
      } else await benefits.click();
      await page.waitForURL(`${baseUrl}${scenario.home}#ustunlukler`, { waitUntil: 'networkidle' });
    }
    await page.waitForFunction(() => {
      const target = document.getElementById('ustunlukler');
      const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      return target && Math.abs(target.getBoundingClientRect().top - offset) < 3;
    });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const visible = await page.locator('#ustunlukler h2').evaluate((heading) => {
      const box = heading.getBoundingClientRect();
      return box.top >= document.querySelector('.site-header').getBoundingClientRect().bottom && box.bottom <= innerHeight;
    });
    if (!visible) throw new Error(`${scenario.name}: comparison heading is not visible`);
    if (scenario.mobile && await page.locator('.menu-button').getAttribute('aria-expanded') !== 'false') throw new Error(`${scenario.name}: menu stayed open`);
    if (scenario.name === 'en-technology' || scenario.name === 'en-mobile') await page.screenshot({ path: `artifacts/benefits-${scenario.name}.png` });
    const brand = page.locator('.site-header .nav-brand');
    for (let click = 0; click < 2; click++) {
      if (click) {
        await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
        if (await page.evaluate(() => window.scrollY) < 300) throw new Error(`${scenario.name}: could not scroll down before repeated logo click`);
      }
      await brand.click();
      await page.waitForFunction(() => window.scrollY < 3);
      if (page.url() !== `${baseUrl}${scenario.home}`) throw new Error(`${scenario.name}: logo did not return to the homepage hero`);
    }
    await page.close();
  }
  for (const scenario of bookingCases) await verifyBooking(scenario);
  console.log(JSON.stringify({ ok: true, cases: cases.map(({ name }) => name), booking: bookingCases.map(({ path }) => path) }));
} finally {
  await browser.close();
}
