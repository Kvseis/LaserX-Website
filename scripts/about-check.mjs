import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';

const baseUrl = process.env.LASERX_URL ?? 'http://127.0.0.1:3000';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
await mkdir('artifacts', { recursive: true });
const getHeroFrame = (hero) => hero.evaluate((element) => {
  const { top, left, width, height } = element.getBoundingClientRect();
  return { top, left, width, height, radius: getComputedStyle(element).borderRadius };
});

const results = [];
try {
  for (const width of [390, 768, 820, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${baseUrl}/technology`, { waitUntil: 'load', timeout: 60000 });
    const technologyFrame = await getHeroFrame(page.locator('main .hero'));
    for (const locale of ([768, 1024].includes(width) ? ['az'] : ['az', 'en', 'ru', 'tr'])) {
      const prefix = locale === 'az' ? '' : `/${locale}`;
      const response = await page.goto(`${baseUrl}${prefix}/about`, { waitUntil: 'networkidle', timeout: 60000 });
      if (response.status() !== 200) throw Error(`${locale}: about route failed`);
      await page.evaluate(() => document.fonts.ready);
      if (await page.locator('h1').count() !== 1 || await page.locator('html').getAttribute('lang') !== locale) {
        throw Error(`${locale}: heading or language missing`);
      }
      const hero = page.locator('section[aria-labelledby="about-title"]');
      const heroImage = hero.locator('img');
      if (await hero.locator('p').count() !== 1 || await hero.locator('a[href="#sifaris"]').count() !== 1) {
        throw Error('The About introduction or booking link is missing');
      }
      const heroSource = await heroImage.evaluate((image) => image.currentSrc);
      const expectedHero = width <= 640 ? 'about-concrete-flanges-mobile.webp' : 'about-concrete-flanges.webp';
      if (!heroSource.includes(expectedHero)) throw Error(`${locale}/${width}: incorrect hero artwork`);
      if (await page.locator('#sifaris form').count() !== 1
        || await page.locator('#sifaris a[href="tel:+994553900028"]').count() !== 1) {
        throw Error('Shared booking section missing');
      }
      const footerGap = await page.evaluate(() => {
        const booking = document.querySelector('#sifaris').getBoundingClientRect();
        const footer = document.querySelector('footer').getBoundingClientRect();
        return footer.top - booking.bottom;
      });
      if (Math.abs(footerGap) > 1) throw Error('Booking section must touch the footer');
      const headingLines = await page.locator('h1').evaluate((heading) => heading.clientHeight / parseFloat(getComputedStyle(heading).lineHeight));
      if (headingLines > 3.1) throw Error(`${locale}/${width}: hero heading exceeds three lines`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow > 1) throw Error(`${locale}/${width}: overflow ${overflow}`);
      const clippedContent = await page.locator('main h1, main h2, main h3, main p').evaluateAll((elements) => elements.filter((element) => {
        if (element.closest('#steps-rail, #services-rail')) return false;
        const rect = element.getBoundingClientRect();
        return rect.left < -1 || rect.right > innerWidth + 1;
      }).map((element) => element.textContent));
      if (clippedContent.length) throw Error(`${locale}/${width}: clipped content ${clippedContent.join(', ')}`);
      const story = page.locator('section[aria-labelledby="story-title"]');
      if (await story.locator('[class*="storyBody"] > p').count() !== 2) {
        throw Error(`${locale}/${width}: About story description is incomplete`);
      }
      const storyImage = story.locator('img[src*="about-machined-steel.webp"]');
      const frame = await storyImage.boundingBox();
      if (!frame || Math.abs(frame.height - frame.width * 0.75) > 1 || frame.width > 680
        || await story.locator('figcaption').count() || !await storyImage.getAttribute('alt')) {
        throw Error(`${locale}/${width}: wrong story artwork dimensions, alternate text or caption`);
      }
      const principles = page.locator('#principles[aria-labelledby="principles-title"]');
      if (await principles.locator('article h3').count() !== 3 || await principles.locator('article p').count() !== 3) {
        throw Error(`${locale}/${width}: About principles are incomplete`);
      }
      const applications = page.locator('section[aria-labelledby="applications-title"]');
      const servicesRail = applications.locator('#services-rail');
      if (await servicesRail.locator('article h3').count() !== 8 || await servicesRail.locator('article p').count() !== 8
        || await servicesRail.locator('article img').count() !== 8
        || await applications.locator('button[aria-controls="services-rail"]').count() !== 2
        || await applications.getAttribute('data-scroll') !== 'native'
        || await applications.locator(`a[href="${prefix || '/'}#neticeler"]`).count() !== 1
        || await applications.locator(`a[href="${prefix}/technology"]`).count() !== 1
        || await page.locator('section[aria-labelledby="equipment-title"] a[href^="https://wa.me/994553900028?text="]').count() !== 1) {
        throw Error(`${locale}/${width}: About services or links are incomplete`);
      }
      const mobileSteps = page.locator('section[aria-labelledby="steps-mobile-title"]');
      const desktopSteps = page.locator('section[aria-labelledby="steps-desktop-title"]');
      if (!await applications.evaluate((element) => {
        const process = document.querySelector('[aria-labelledby="steps-desktop-title"]');
        return Boolean(process && (process.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING));
      })) {
        throw Error(`${locale}/${width}: the About process must precede What we clean`);
      }
      if (await mobileSteps.isVisible() !== (width < 768) || await desktopSteps.isVisible() !== (width >= 768)) {
        throw Error(`${locale}/${width}: wrong process layout`);
      }
      if (width < 768 && !await mobileSteps.locator('#steps-rail').evaluate((rail) =>
        rail.children.length === 4 && rail.scrollWidth > rail.clientWidth && getComputedStyle(rail).scrollSnapType === 'x mandatory')) {
        throw Error(`${locale}/${width}: mobile steps must snap horizontally`);
      }
      if (await page.locator('[class*="stepDetail"]:visible').count() !== (width < 768 ? 4 : 1)) {
        throw Error(`${locale}/${width}: process descriptions are incomplete`);
      }
      const aboutFrame = await getHeroFrame(hero);
      if (aboutFrame.radius !== technologyFrame.radius || ['top', 'left', 'width', 'height'].some((key) =>
        Math.abs(aboutFrame[key] - technologyFrame[key]) > 1)) {
        throw Error(`${locale}/${width}: About hero frame differs from Technology`);
      }
      if (await page.locator('main nav a').getAttribute('href') !== (prefix || '/')) throw Error('Breadcrumb home link loses locale');
      const nav = await page.locator('#main-navigation a:not(.nav-book)').evaluateAll((links) => links.map((link) => ({ text: link.textContent, href: link.getAttribute('href') })));
      if (nav.length !== 5 || nav[0].href !== `${prefix}/about`) throw Error('About navigation missing');
      const flagLinks = await page.locator('.language-switch li a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      if (flagLinks.join(',') !== '/about,/ru/about,/en/about,/tr/about') throw Error('Language switch loses the About page');
      if (width < 1101) {
        await page.locator('.menu-button').click();
        await page.locator(`#main-navigation a[href="${prefix}/about"]`).click();
        await page.waitForURL(`**${prefix}/about`);
      }
      await page.locator('main img:visible').evaluateAll(async (images) => {
        images.forEach((img) => { img.loading = 'eager'; });
        await Promise.all(images.map((img) => img.decode()));
      });
      if (width < 768) await mobileSteps.locator('#steps-rail').evaluate((rail) => rail.scrollTo({ left: 0, behavior: 'instant' }));
      if (locale === 'az' && [390, 1440].includes(width)) {
        const style = '.site-header, nextjs-portal { visibility: hidden; }';
        await principles.screenshot({ path: `artifacts/about-principles-az-${width}.png`, style });
        await story.screenshot({ path: `artifacts/about-story-az-${width}.png`, style });
        await applications.screenshot({ path: `artifacts/about-applications-az-${width}.png`, style });
      }
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await page.screenshot({ path: `artifacts/about-${locale}-${width}.png`, fullPage: true });
      if (errors.length) throw Error(errors.join('\n'));
      results.push({ locale, width, overflow });
    }
    await page.close();
  }
  const interactionPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  const interactionErrors = [];
  interactionPage.on('pageerror', (error) => interactionErrors.push(error.message));
  interactionPage.on('console', (message) => {
    if (['warning', 'error'].includes(message.type())) interactionErrors.push(message.text());
  });
  await interactionPage.goto(`${baseUrl}/en/about`, { waitUntil: 'networkidle' });
  await interactionPage.locator('[data-about-text]').evaluate((heading) => heading.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await interactionPage.waitForFunction(() => [...document.querySelectorAll('[data-about-word]')].every((word) => Number(getComputedStyle(word).opacity) > 0.95));

  const comparisonLink = interactionPage.getByRole('link', { name: 'See illustrative comparisons' });
  await comparisonLink.focus();
  await interactionPage.keyboard.press('Tab');
  const focused = interactionPage.getByRole('link', { name: 'How laser cleaning works' });
  if (!await focused.evaluate((element) => document.activeElement === element && getComputedStyle(element).outlineStyle === 'solid')) {
    throw Error('Application links need a visible keyboard focus');
  }
  const applications = interactionPage.locator('section[aria-labelledby="applications-title"][data-scroll="page"]');
  const nextService = applications.getByRole('button', { name: 'Next services' });
  await nextService.focus();
  if (!await nextService.evaluate((element) => document.activeElement === element && getComputedStyle(element).outlineStyle === 'solid')) {
    throw Error('The next service button needs a visible keyboard focus');
  }
  const initialServiceScroll = await applications.locator('#services-rail').evaluate((rail) => rail.scrollLeft);
  await interactionPage.keyboard.press('Enter');
  await interactionPage.waitForFunction((initial) => document.querySelector('#services-rail').scrollLeft > initial + 100, initialServiceScroll);

  const steps = interactionPage.locator('section[aria-labelledby="steps-desktop-title"]');
  const sticky = steps.locator('[class*="stepsSticky"]');
  const titles = ['Send a photo', 'Test a small area', 'Laser cleaning', 'Final check'];
  const images = ['reference-photo', 'test-patch', 'laser-cleaning', 'final-inspection'];
  const fractions = [0.05, 0.35, 0.6, 1];
  for (const [index, title] of titles.entries()) {
    await steps.evaluate((section, fraction) => {
      const top = section.getBoundingClientRect().top + scrollY;
      window.scrollTo({ top: top + (section.offsetHeight - innerHeight) * fraction, behavior: 'instant' });
    }, fractions[index]);
    await steps.locator('h3', { hasText: title }).waitFor({ state: 'visible' });
    await interactionPage.waitForFunction((expected) => {
      const track = document.querySelector('[class*="stepProgress"] > div');
      return Math.abs(new DOMMatrix(getComputedStyle(track).transform).a - expected) < 0.015;
    }, fractions[index]);
    if (Math.abs((await sticky.boundingBox()).y) > 2) throw Error(`Step ${index + 1} did not stay pinned`);
    const image = steps.locator(`img[src*="process%2F${images[index]}.webp"]`);
    await image.evaluate((element) => element.decode());
    if (index === 0 || index === 3) {
      await interactionPage.waitForFunction(() => [...document.querySelectorAll('[class*="stepsSticky"] [class*="featureReveal"], [class*="stepSlide"], [class*="stepTitles"] > div')]
        .every((element) => Number(getComputedStyle(element).opacity) > 0.99));
      await interactionPage.screenshot({ path: `artifacts/about-redesign-desktop-step-${index + 1}.png` });
    }
  }

  await interactionPage.emulateMedia({ reducedMotion: 'reduce' });
  await interactionPage.locator('section[aria-labelledby="applications-title"][data-scroll="native"]').waitFor();
  await interactionPage.waitForFunction(() => [...document.querySelectorAll('[data-about-word]')].every((word) => Number(getComputedStyle(word).opacity) === 1));
  if (interactionErrors.length) throw Error(interactionErrors.join('\n'));
  await interactionPage.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  await mobile.goto(`${baseUrl}/en/about`, { waitUntil: 'networkidle' });
  const touch = await mobile.context().newCDPSession(mobile);
  async function swipe(locator, from, to) {
    await locator.scrollIntoViewIfNeeded();
    const box = await locator.boundingBox();
    const y = Math.round(box.y + box.height / 2);
    const points = (fraction) => [{ x: Math.round(box.x + box.width * fraction), y }];
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points(from) });
    for (let step = 1; step <= 8; step++) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: points(from + (to - from) * step / 8) });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  const mobileServices = mobile.locator('#services-rail');
  await swipe(mobileServices, 0.9, 0.12);
  await mobile.waitForFunction(() => document.querySelector('#services-rail').scrollLeft > 100);
  const rail = mobile.locator('#steps-rail');
  await mobile.getByRole('button', { name: '04 · Final check' }).tap();
  await mobile.locator('[aria-controls="steps-rail"][aria-current="step"][aria-label^="04"]').waitFor();
  await rail.locator('img').last().evaluate((image) => image.decode());
  await rail.scrollIntoViewIfNeeded();
  await mobile.screenshot({ path: 'artifacts/about-redesign-mobile-step.png' });
  await swipe(rail, 0.07, 0.9);
  await mobile.locator('[aria-controls="steps-rail"][aria-current="step"]:not([aria-label^="04"])').waitFor();
  await touch.detach();
  await mobile.close();
  console.log(JSON.stringify({ ok: true, results }, null, 2));
} finally {
  await browser.close();
}
