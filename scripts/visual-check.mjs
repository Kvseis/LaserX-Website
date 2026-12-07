import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const baseUrl = process.env.LASERX_URL ?? 'http://127.0.0.1:3000';
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const artifactDir = path.resolve('artifacts');

await mkdir(artifactDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: edgePath,
  headless: true,
});

async function verifyViewport(name, viewport) {
  const mobile = name === 'mobile';
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile, reducedMotion: 'no-preference' });
  await page.goto(baseUrl, { waitUntil: 'networkidle' });

  const title = await page.title();
  if (!title.includes('LaserX')) throw new Error(`${name}: səhifə başlığı yanlışdır`);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  if (overflow > 1) throw new Error(`${name}: ${overflow}px üfüqi daşma var`);

  const headerStyle = await page.locator('.site-header').evaluate((header) => {
    const style = getComputedStyle(header);
    const linkStyle = getComputedStyle(header.querySelector('nav a'));
    return { position: style.position, top: header.getBoundingClientRect().top, linkColor: linkStyle.color, linkSize: parseFloat(linkStyle.fontSize) };
  });
  if (headerStyle.position !== 'fixed' || Math.abs(headerStyle.top) > 1) {
    throw new Error(`${name}: navbar viewport-un yuxarısında sabit deyil`);
  }
  if (headerStyle.linkColor !== 'rgb(255, 255, 255)' || headerStyle.linkSize < 13) {
    throw new Error(`${name}: navbar linklərinin rəng və ya ölçüsü yanlışdır`);
  }

  if ((await page.locator('a[href="tel:+994553900028"]').count()) < 1) {
    throw new Error(`${name}: telefon keçidi tapılmadı`);
  }
  if ((await page.locator('a[href^="https://wa.me/994553900028"]').count()) < 1) {
    throw new Error(`${name}: WhatsApp keçidi tapılmadı`);
  }
  if ((await page.locator('.comparison-row').count()) !== 7) {
    throw new Error(`${name}: müqayisə matrisinin sətirləri natamamdır`);
  }
  const criterion = page.locator('.comparison-head > .comparison-label-head');
  if ((await criterion.textContent()) !== 'Meyar' || (await criterion.isVisible()) !== !mobile) {
    throw new Error(`${name}: meyar sütununun başlığı yanlışdır`);
  }
  if ((await page.getByRole('cell', { name: 'Səthə zərər vermir', exact: true }).count()) !== 1
    || (await page.getByRole('cell', { name: 'Daha yüksək uzunmüddətli xərc', exact: true }).count()) !== 1) {
    throw new Error(`${name}: müqayisə mətni natamamdır`);
  }
  if ((await page.locator('.results-contact').count()) !== 0) {
    throw new Error(`${name}: Before/After əlaqə düyməsi silinməyib`);
  }
  const heroActions = page.locator('.hero-actions');
  const equipmentLink = heroActions.getByRole('link', { name: 'Lazer cihazları al', exact: true });
  if (await heroActions.getByRole('link').count() !== 2
    || await heroActions.locator('.hero-book').getAttribute('href') !== '#sifaris'
    || !(await equipmentLink.getAttribute('href'))?.startsWith('https://wa.me/994553900028?text=')) {
    throw new Error(`${name}: hero əlaqə düymələri natamamdır`);
  }
  const services = page.getByRole('region', { name: 'Lazer təmizləmə xidmətləri' });
  const serviceCards = services.locator('article');
  if ((await serviceCards.count()) !== 8
    || (await serviceCards.locator('svg').count()) !== 8
    || (await serviceCards.locator('p').count()) !== 8
    || (await serviceCards.locator('img').count()) !== 8) {
    throw new Error(`${name}: xidmətlərin şəkilləri, ikonları və ya izahları natamamdır`);
  }
  const serviceRail = serviceCards.first().locator('..');
  const scrollRange = await serviceRail.evaluate((rail) => rail.scrollWidth - rail.clientWidth);
  if (scrollRange < 100) {
    throw new Error(`${name}: xidmət kartları üfüqi sürüşmür`);
  }
  if ((await page.getByRole('heading', { level: 1, name: /Təmiz səth\s*buradan başlayır\./ }).count()) !== 1
    || (await page.locator('footer').getByRole('link', { name: 'Xidmət sifariş et' }).count()) !== 1) {
    throw new Error(`${name}: ilk ekran başlığı və ya WhatsApp düymələri natamamdır`);
  }
  if ((await page.locator('.technology-preview').count()) !== 1 || (await page.locator('.steps').count()) !== 0) {
    throw new Error(`${name}: köhnə texnologiya bölməsi düzgün əvəz edilməyib`);
  }
  if ((await page.getByRole('heading', { name: 'Səthinizə yeni başlanğıc verin.' }).count()) !== 1
    || (await page.locator('main > .contact').count()) !== 0
    || (await page.locator('footer').getByRole('link', { name: 'Xidmət sifariş et' }).getAttribute('href')) !== '/#sifaris') {
    throw new Error(`${name}: son əlaqə bölməsi natamamdır`);
  }
  if ((await page.locator('.nav-actions .nav-call').count()) !== 1 || (await page.locator('.nav-actions .nav-whatsapp').count()) !== 1) {
    throw new Error(`${name}: navbar əlaqə düymələri natamamdır`);
  }
  const resultGrid = page.locator('.result-grid');
  const resultColumns = await resultGrid.evaluate((grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
  const expectedResultColumns = mobile ? 1 : name === 'tablet' ? 2 : 4;
  if (resultColumns !== expectedResultColumns) {
    throw new Error(`${name}: Before/After grid ${resultColumns} sütundur, ${expectedResultColumns} olmalıdır`);
  }
  if ((await page.getByText('Sənaye lazer təmizləmə · Bakı', { exact: true }).count()) > 0
    || (await page.getByText('Bakı · lazer təmizləmə', { exact: true }).count()) > 0) {
    throw new Error(`${name}: silinməli mətn etiketləri hələ görünür`);
  }

  const heroSky = page.locator('img.hero-sky');
  await heroSky.waitFor({ state: 'visible' });
  if (await page.locator('video.hero-media').count() !== 0
    || !(await heroSky.getAttribute('src'))?.includes('hero-sky.webp')
    || !await heroSky.evaluate((image) => image.complete && image.naturalWidth > 0)) {
    throw new Error(`${name}: yeni hero fonu yüklənməyib`);
  }
  await page.locator('[data-home-loading]').waitFor({ state: 'hidden' });
  await page.locator('.hero').screenshot({ path: path.join(artifactDir, `laserx-${name}-hero.png`) });

  const faq = page.locator('#suallar');
  const questions = faq.locator('details');
  const answers = questions.locator('p');
  if (await questions.count() !== 6 || await faq.locator('details[open]').count() !== 0
    || await answers.first().isVisible()) {
    throw new Error(`${name}: altı sual əvvəlcə bağlı olmalıdır`);
  }
  const summary = questions.first().locator('summary');
  if (mobile) {
    await summary.tap();
  } else {
    await summary.focus();
    await summary.press('Enter');
  }
  await answers.first().waitFor({ state: 'visible' });
  const answerBelow = await questions.first().evaluate((item) => {
    const questionBox = item.querySelector('summary').getBoundingClientRect();
    const answerBox = item.querySelector('p').getBoundingClientRect();
    return answerBox.top >= questionBox.bottom - 1 && Math.abs(answerBox.left - questionBox.left) <= 1;
  });
  if (!answerBelow) {
    throw new Error(`${name}: cavab sualın altında açılmalıdır`);
  }
  await faq.screenshot({
    path: path.join(artifactDir, `laserx-${name}-faq.png`),
    style: '.site-header { visibility: hidden; }',
  });
  await (mobile ? summary.tap() : summary.press('Space'));
  if (await questions.first().getAttribute('open') !== null) throw new Error(`${name}: sual bağlanmır`);

  if ((await page.locator('img[src*="images.jpg"]').count()) < 2) {
    throw new Error(`${name}: images.jpg WhatsApp loqoları tam inteqrasiya edilməyib`);
  }

  if ((await resultGrid.locator('article').count()) !== 8) {
    throw new Error(`${name}: səkkiz müqayisə kartı görünməlidir`);
  }
  if (await page.locator('#neticeler .results-intro > p').count() !== 1) {
    throw new Error(`${name}: müqayisə başlığının altında yalnız sürüşdürmə təlimatı olmalıdır`);
  }

  const rustSlider = page.getByRole('slider', { name: 'Pas və oksid əvvəl və sonra müqayisəsi' });
  const rustForward = page.getByRole('button', { name: 'Pas və oksid: sonranı daha çox göstər' });
  const rustBack = page.getByRole('button', { name: 'Pas və oksid: əvvəli daha çox göstər' });
  await (mobile ? rustForward.tap() : rustForward.click());
  if ((await rustSlider.inputValue()) !== '35') throw new Error(`${name}: sol ox Sonra şəklini genişləndirmədi`);
  await (mobile ? rustBack.tap() : rustBack.click());
  if ((await rustSlider.inputValue()) !== '50') throw new Error(`${name}: sağ ox Əvvəl şəklini genişləndirmədi`);

  if (!mobile) {
    const woodSlider = page.getByRole('slider', { name: 'Ağac bərpası əvvəl və sonra müqayisəsi' });
    await woodSlider.fill('70');
    await woodSlider.press('ArrowLeft');
    if ((await woodSlider.inputValue()) !== '69') throw new Error(`${name}: klaviatura ilə müqayisə işləmədi`);
  } else {
    await rustSlider.scrollIntoViewIfNeeded();
    const box = await rustSlider.boundingBox();
    const x = Math.round(box.x + box.width * .22);
    const y = Math.round(box.y + box.height / 2);
    const touch = await page.context().newCDPSession(page);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (const offset of [16, 55, 105]) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + offset, y }] });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    if (Number(await rustSlider.inputValue()) <= 55) throw new Error('mobile: şəkil xətti sürüşmür');

    for (const [horizontal, moves] of [
      [false, [[-25, -3], [-36, -9], [-38, -27], [-40, -58], [-44, -100], [-46, -161]]],
      [true, [[-16, 1], [-35, 2], [-62, 4], [-105, 7], [-170, 9], [-245, 13]]],
    ]) {
      const start = await serviceRail.evaluate((rail) => {
        window.scrollTo({ top: window.scrollY + rail.getBoundingClientRect().top - 230, behavior: 'instant' });
        return { x: rail.clientWidth * .72, y: rail.getBoundingClientRect().top + 230, top: scrollY };
      });
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchStart', touchPoints: [{ x: start.x, y: start.y }],
      });
      for (const [dx, dy] of moves) {
        await touch.send('Input.dispatchTouchEvent', {
          type: 'touchMove', touchPoints: [{ x: start.x + dx, y: start.y + dy }],
        });
      }
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await page.waitForFunction(({ horizontal, top }) => {
        const rail = document.getElementById('services-rail');
        const pageDelta = Math.abs(scrollY - top);
        return horizontal ? rail.scrollLeft > 100 && pageDelta < 5 : pageDelta > 80 && rail.scrollLeft < 5;
      }, { horizontal, top: start.top });
    }
    await touch.detach();

    const menuButton = page.locator('button[aria-controls="main-navigation"]');
    await menuButton.click();
    if ((await menuButton.getAttribute('aria-expanded')) !== 'true') {
      throw new Error('mobile: menyu açılmadı');
    }
    await page.locator('#main-navigation').waitFor({ state: 'visible', timeout: 1000 });
    await page.getByRole('button', { name: 'Menyunu bağla' }).click();
  }

  const pageHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < pageHeight; y += viewport.height * 0.8) {
    await page.evaluate((scrollTop) => window.scrollTo({ top: scrollTop, behavior: 'instant' }), y);
    await page.waitForTimeout(100);
  }
  await page.locator('img').evaluateAll((images) => Promise.all(
    images.filter((image) => !image.closest('#xidmetler') || image.complete).map((image) => image.complete ? Promise.resolve() : new Promise((resolve) => {
      image.addEventListener('load', resolve, { once: true });
      image.addEventListener('error', resolve, { once: true });
    })),
  ));

  await page.locator('.results').screenshot({ path: path.join(artifactDir, `laserx-${name}-results.png`) });
  await page.locator('#xidmetler').screenshot({ path: path.join(artifactDir, `laserx-${name}-services.png`) });
  await page.locator('.technology-preview').screenshot({ path: path.join(artifactDir, `laserx-${name}-technology.png`) });
  await page.locator('#ustunlukler').screenshot({ path: path.join(artifactDir, `laserx-${name}-comparison.png`) });
  await page.locator('footer').screenshot({ path: path.join(artifactDir, `laserx-${name}-footer.png`) });

  if (name !== 'desktop') {
    const alignment = await page.locator('.methods-copy h2').evaluate((heading) => {
      const headingBox = heading.getBoundingClientRect();
      const sectionBox = heading.closest('.methods-layout').getBoundingClientRect();
      return Math.abs((headingBox.left + headingBox.width / 2) - (sectionBox.left + sectionBox.width / 2));
    });
    if (alignment > 1) throw new Error(`${name}: müqayisə başlığı mərkəzdə deyil (${alignment}px)`);
  }

  await page.screenshot({
    path: path.join(artifactDir, `laserx-${name}.png`),
    fullPage: true,
  });
  if (mobile) {
    await services.getByRole('link', { name: 'Bütün tətbiq sahələrinə bax' }).tap();
    await page.waitForURL('**/technology#tetbiqler');
    if ((await page.locator('#tetbiqler article').count()) !== 12) {
      throw new Error('mobile: tətbiq sahələrinə keçid işləmədi');
    }
  }
  await page.close();
  return { name, viewport, overflow };
}

async function verifyLanguages() {
  const variants = [
    { locale: 'ru', name: 'Русский', services: 'Услуги лазерной очистки', technology: 'Лазерная технология', title: 'Технология лазерной очистки | LaserX Баку' },
    { locale: 'en', name: 'English', services: 'Laser cleaning services', technology: 'Laser Technology', title: 'Laser Cleaning Technology | LaserX Baku' },
    { locale: 'tr', name: 'Türkçe', services: 'Lazer temizleme hizmetleri', technology: 'Lazer Teknolojisi', title: 'Lazer Temizleme Teknolojisi | LaserX Bakü' },
  ];
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const switcher = page.locator('.language-switch');
  for (const { locale, name, services, technology, title } of variants) {
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await switcher.locator('summary').tap();
    await switcher.getByRole('link', { name, exact: true }).tap();
    await page.waitForURL(`**/${locale}`, { waitUntil: 'networkidle' });
    if ((await page.locator('html').getAttribute('lang')) !== locale
      || (await page.getByRole('heading', { name: services, exact: true }).count()) !== 1) {
      throw new Error(`${locale}: ana səhifənin dil versiyası natamamdır`);
    }
    const serviceLink = page.locator('#xidmetler a').first();
    if ((await serviceLink.getAttribute('href')) !== `/${locale}/technology#tetbiqler`) {
      throw new Error(`${locale}: xidmətlərdən keçid seçilmiş dili saxlamır`);
    }
    await page.locator('.technology-preview-cta').tap();
    await page.waitForURL(`**/${locale}/technology`, { waitUntil: 'networkidle' });
    await page.waitForFunction(expectedTitle => document.title === expectedTitle, title);
    const heading = page.getByRole('heading', { level: 1, name: technology, exact: true });
    if ((await page.locator('html').getAttribute('lang')) !== locale
      || (await heading.count()) !== 1
      || (await heading.evaluate((element) => element.scrollWidth > element.clientWidth + 1))) {
      throw new Error(`${locale}: texnologiya səhifəsinin dil versiyası natamamdır`);
    }
    await switcher.locator('summary').tap();
    await switcher.getByRole('link', { name: 'Azərbaycan dili', exact: true }).tap();
    await page.waitForURL(new URL('/technology', baseUrl).href);
    if ((await page.locator('html').getAttribute('lang')) !== 'az') {
      throw new Error(`${locale}: Texnologiya səhifəsində Azərbaycan dilinə keçid işləmədi`);
    }
  }
  await page.close();
  return variants.map(({ locale }) => locale);
}

async function verifyMotion() {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.locator('html.lenis').waitFor({ state: 'attached' });

  const headline = page.locator('.hero-copy h1 .motion-word');
  const intro = page.locator('.results-intro');
  const resultCard = page.locator('.result-card').first();
  const headlineMotion = await headline.evaluateAll((words) => words.map((word) => {
    const { animationName, animationDelay } = getComputedStyle(word);
    return [animationName, Number.parseFloat(animationDelay)];
  }));
  if (headlineMotion.length < 2 || headlineMotion.some(([name, delay], index) => (
    name !== 'motion-word-in' || (index > 0 && delay <= headlineMotion[index - 1][1])
  ))) {
    throw new Error('motion: hero başlığının animasiyası yoxdur');
  }
  await intro.scrollIntoViewIfNeeded();
  await intro.and(page.locator('[data-motion-visible]')).waitFor({ state: 'attached' });
  if (await intro.locator('h2').evaluate((element) => getComputedStyle(element).animationName) !== 'motion-heading-in') {
    throw new Error('motion: nəticələr bölməsi animasiya ilə görünmədi');
  }

  const slider = resultCard.getByRole('slider');
  await slider.focus();
  if (!await slider.evaluate((element) => element.matches(':focus-visible'))
    || await resultCard.evaluate((element) => getComputedStyle(element).opacity) !== '1') {
    throw new Error('motion: animasiya klaviatura fokusunu gizlədir');
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.results-intro[data-motion-visible]').waitFor({ state: 'detached' });
  await page.locator('#xidmetler[data-scroll="native"]').waitFor({ state: 'attached' });
  if (!await headline.evaluateAll((words) => words.every((word) => getComputedStyle(word).animationName === 'none'))) {
    throw new Error('motion: azaldılmış hərəkət ayarı tətbiq olunmadı');
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#xidmetler[data-scroll="page"]').waitFor({ state: 'attached' });
  await intro.scrollIntoViewIfNeeded();
  if (await intro.getAttribute('data-motion-visible') !== null) {
    throw new Error('motion: görünmüş bölmənin animasiyası təkrar başladı');
  }

  await page.goto(`${baseUrl}/technology`, { waitUntil: 'networkidle' });
  const processTitle = page.locator('#proses h2');
  await processTitle.scrollIntoViewIfNeeded();
  await processTitle.and(page.locator('[data-motion-visible]')).waitFor({ state: 'attached' });
  const steps = page.locator('#proses article');
  await steps.first().scrollIntoViewIfNeeded();
  await steps.last().and(page.locator('[data-motion-visible]')).waitFor({ state: 'attached' });
  const stepMotion = await steps.evaluateAll((cards) => cards.map((card) => {
    const { animationName, animationDelay } = getComputedStyle(card, '::before');
    return [animationName, Number.parseFloat(animationDelay)];
  }));
  if (stepMotion.length !== 4 || stepMotion.some(([name, delay], index) => (
    !name.includes('process-step-highlight') || (index > 0 && delay <= stepMotion[index - 1][1])
  ))) {
    throw new Error('motion: the four laser process cards must highlight in order');
  }
  await page.close();
}

try {
  const results = [];
  results.push(await verifyViewport('desktop', { width: 1440, height: 900 }));
  results.push(await verifyViewport('tablet', { width: 820, height: 1180 }));
  results.push(await verifyViewport('mobile', { width: 390, height: 844 }));
  const languages = await verifyLanguages();
  await verifyMotion();
  console.log(JSON.stringify({ ok: true, results, languages, motion: true }, null, 2));
} finally {
  await browser.close();
}
