import { chromium, webkit } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const useWebKit = process.env.LASERX_WEBKIT === '1';
const browser = useWebKit ? await webkit.launch() : await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
});
const artifactDir = path.resolve('artifacts');
const baseUrl = process.env.LASERX_URL ?? 'http://127.0.0.1:3000';
const woodSelector = '#proses [class*="woodMedia"] video';
const metalSelector = '#proses > div > video';
const woodFrames = '#proses [class*="woodScene"] canvas';
const metalFrames = '#proses > div > canvas:not([class*="dustCloud"])';
const dustFrames = '#proses canvas[class*="dustCloud"]';
const metalEnd = .396;
const dustStart = .32;
const woodStart = .55;
const metalExtra = .48;
const metalSheetPrefix = 'metal-hd-v2-24-';
const firstMetalSheet = `${metalSheetPrefix}0.webp`;
await mkdir(artifactDir, { recursive: true });

try {
  for (const entry of ['home', 'film link', 'data saver']) {
    const cold = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    const saveData = entry === 'data saver';
    if (saveData) await cold.addInitScript(() => {
      Object.defineProperty(navigator, 'connection', { value: Object.assign(new EventTarget(), { saveData: true }) });
    });
    let releaseScripts;
    const scriptsReady = new Promise((resolve) => { releaseScripts = resolve; });
    await cold.route('**/_next/static/**/*.js', async (route) => {
      await scriptsReady;
      await route.continue();
    });
    try {
      const url = new URL(baseUrl);
      if (entry === 'film link') url.hash = 'proses';
      await cold.goto(url.href, { waitUntil: 'commit' });
      const film = cold.locator('#proses');
      await cold.waitForFunction(() => {
        const header = document.querySelector('.site-header');
        return header && getComputedStyle(header).position === 'fixed';
      });
      const openingBounds = () => film.evaluate((section) => {
        const { top, height } = section.getBoundingClientRect();
        return { top: top + scrollY, height };
      });
      const before = await openingBounds();
      if (await film.getAttribute('data-static') !== null) throw new Error('Expected to capture the opening before hydration');
      releaseScripts();
      await cold.locator(`#proses[data-static="${saveData}"]`).waitFor();
      const after = await openingBounds();
      if (Math.abs(before.top - after.top) > 1 || Math.abs(before.height - after.height) > 1) {
        throw new Error(`${entry}: the film moved during hydration: ${JSON.stringify({ before, after })}`);
      }
      if (entry === 'home' && await film.locator('img').first().isVisible()) {
        throw new Error('The film poster should stay hidden while the hero fills the screen');
      }
      console.log(`Cold desktop load (${entry}): the film keeps its initial bounds through hydration`);
    } finally {
      releaseScripts();
      await cold.close();
    }
  }

  for (const [name, viewport] of [
    ['desktop', { width: 1440, height: 900 }],
    ['mobile', { width: 412, height: 790 }],
  ]) {
    const mobile = name === 'mobile';
    const stageTopExpected = mobile ? 68 : 0;
    const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, reducedMotion: 'no-preference' });
    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    const film = page.locator('#proses[data-static="false"]');
    await film.waitFor();
    const introTravel = await film.evaluate((section) => parseFloat(getComputedStyle(section).getPropertyValue('--hero-scroll')));
    if (!(introTravel > viewport.height * .9 && introTravel < viewport.height)) {
      throw new Error(`${name}: the opening transition should span nearly one viewport`);
    }
    const { scrollScreens, scrollLength } = await film.evaluate((section, intro) => {
      const height = section.firstElementChild.offsetHeight;
      return {
        scrollScreens: (section.offsetHeight - height - intro) / height,
        scrollLength: parseFloat(getComputedStyle(section).getPropertyValue('--film-scroll-length')),
      };
    }, introTravel);
    const metalScrollDistance = metalEnd + metalExtra;
    const metalScreens = scrollScreens * metalScrollDistance / scrollLength;
    if (scrollScreens < (mobile ? 4.1 : 4.8) || metalScreens < (mobile ? 2.9 : 3.4)) {
      throw new Error(`${name}: metal səhnəsi üçün sürüşdürmə məsafəsi qısadır`);
    }
    const woodScrollDistance = scrollLength - woodStart - metalExtra;
    if (Math.abs(woodScrollDistance - metalScrollDistance) > .001) {
      throw new Error(`${name}: the metal and wood scenes should take the same scroll distance`);
    }
    const woodScrollScale = woodScrollDistance / (1 - woodStart);
    const scrollFraction = (progress) => {
      if (progress <= dustStart) return progress * (dustStart + metalExtra) / dustStart / scrollLength;
      if (progress <= woodStart) return (progress + metalExtra) / scrollLength;
      return (woodStart + metalExtra + (progress - woodStart) * woodScrollScale) / scrollLength;
    };
    const seekTo = async (progress) => {
      await page.evaluate((fraction) => {
        const section = document.getElementById('proses');
        const intro = parseFloat(getComputedStyle(section).getPropertyValue('--hero-scroll'));
        const travel = section.offsetHeight - section.firstElementChild.offsetHeight - intro;
        const stickyTop = parseFloat(getComputedStyle(section.firstElementChild).top);
        window.scrollTo({ top: section.offsetTop - stickyTop + intro + travel * fraction, behavior: 'instant' });
      }, scrollFraction(progress));
    };

    const seekIntro = async (fraction) => film.evaluate(async (section, progress) => {
      const intro = parseFloat(getComputedStyle(section).getPropertyValue('--hero-scroll'));
      const stickyTop = parseFloat(getComputedStyle(section.firstElementChild).top);
      window.scrollTo({ top: Math.ceil(section.offsetTop - stickyTop + intro * progress), behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const copy = document.querySelector('.hero-copy');
      return {
        copyOpacity: Number(getComputedStyle(copy).opacity),
        masked: getComputedStyle(copy.closest('.hero').parentElement).maskImage !== 'none',
      };
    }, fraction);
    const readIntro = () => page.locator('.hero').evaluate((hero, top) => {
      const sky = hero.querySelector('.hero-sky');
      const backdrop = sky.closest('picture').parentElement;
      const frame = backdrop.getBoundingClientRect();
      const stage = getComputedStyle(hero.parentElement);
      return {
        fillsViewport: Math.abs(frame.top - top) <= 1 && Math.abs(frame.left) <= 1 &&
          Math.abs(frame.right - document.documentElement.clientWidth) <= 1 && Math.abs(frame.bottom - innerHeight) <= 1,
        radius: getComputedStyle(backdrop).borderBottomLeftRadius,
        scale: new DOMMatrix(getComputedStyle(sky).transform).a,
        copyOpacity: Number(getComputedStyle(hero.querySelector('.hero-copy')).opacity),
        skyOpacity: Number(stage.opacity),
        masked: stage.maskImage !== 'none',
        revealPosition: parseFloat(stage.getPropertyValue('--hero-reveal')),
        filmProgress: Number(getComputedStyle(document.getElementById('proses')).getPropertyValue('--film-progress')),
      };
    }, stageTopExpected);

    const firstHeroStep = await seekIntro(.4);
    if (firstHeroStep.copyOpacity < .8 || firstHeroStep.masked) {
      throw new Error(`${name}: a large scroll step should ease into the sky transition: ${JSON.stringify(firstHeroStep)}`);
    }
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('.hero-copy')).opacity) < .5);
    const expanded = await readIntro();
    if (!expanded.fillsViewport || expanded.radius !== '0px' || expanded.scale <= 1 || expanded.copyOpacity <= 0 || expanded.copyOpacity >= 1 || expanded.skyOpacity !== 1) {
      throw new Error(`${name}: the hero frame should reach the viewport edges as its copy fades: ${JSON.stringify(expanded)}`);
    }
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-hero-expanded.png`) });

    await seekIntro(.54);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.hero-copy')).opacity === '0');
    const clouds = await readIntro();
    if (clouds.masked || clouds.skyOpacity < .9 || clouds.scale <= expanded.scale) {
      throw new Error(`${name}: the clouds should cover the stage before the metal reveal: ${JSON.stringify(clouds)}`);
    }
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-hero-clouds.png`) });

    await seekIntro(.75);
    await page.waitForFunction(() => {
      const stage = document.querySelector('.hero').parentElement;
      return parseFloat(getComputedStyle(stage).getPropertyValue('--hero-reveal')) >= 50;
    });
    const blended = await readIntro();
    const blendVisible = mobile ? !blended.masked && blended.skyOpacity > 0 && blended.skyOpacity < .8 :
      blended.masked && blended.revealPosition < 65;
    if (!blendVisible || blended.scale <= clouds.scale || blended.copyOpacity !== 0 || blended.filmProgress !== 0) {
      throw new Error(`${name}: the clouds should blend into the first film frame: ${JSON.stringify(blended)}`);
    }
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-hero-transition.png`) });

    await seekIntro(1);
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.hero').parentElement).opacity === '0');
    const revealed = await readIntro();
    if (revealed.skyOpacity !== 0 || await page.locator('.hero-book').isVisible()) {
      throw new Error(`${name}: the hero should clear the film and remove its controls from view`);
    }
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-hero-handoff.png`) });

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForFunction(() => {
      const sky = document.querySelector('.hero-sky');
      return new DOMMatrix(getComputedStyle(sky).transform).a === 1;
    });
    const restored = await readIntro();
    const restoredFrame = mobile ? restored.fillsViewport && restored.radius === '0px' :
      !restored.fillsViewport && restored.radius !== '0px';
    if (!restoredFrame || restored.scale !== 1 || restored.skyOpacity !== 1) {
      throw new Error(`${name}: scrolling back should restore the framed hero: ${JSON.stringify(restored)}`);
    }
    if (!useWebKit) {
      await page.locator('.hero-equipment').focus();
      await page.keyboard.press('Shift+Tab');
    }
    const focusedHeroButton = await page.locator('.hero-book').evaluate((button) => {
      const { left, top, width, height } = button.getBoundingClientRect();
      const hit = document.elementFromPoint(left + width / 2, top + height / 2);
      return {
        focusVisible: button.matches(':focus-visible'),
        clickable: button.contains(hit),
      };
    });
    // The default WebKit keyboard settings skip links when tabbing.
    if ((!useWebKit && !focusedHeroButton.focusVisible) || !focusedHeroButton.clickable) {
      throw new Error(`${name}: keyboard focus did not return to the visible hero booking button: ${JSON.stringify(focusedHeroButton)}`);
    }
    await page.locator('.hero-book').blur();

    await seekTo(.18);
    const waitForFrame = (selector, min, max) => page.waitForFunction(({ selector, min, max }) => {
      const frame = Number(document.querySelector(selector)?.dataset.frame);
      return frame >= min && frame <= max;
    }, { selector, min, max });
    const waitForScene = (selector, progress, tolerance = .018) => page.waitForFunction(({ selector, progress, tolerance }) => {
      const canvas = document.querySelector(selector);
      const frame = Number(canvas?.dataset.frame);
      const lastFrame = Number(canvas?.dataset.frameCount) - 1;
      return lastFrame > 0 && Math.abs(frame / lastFrame - progress) <= tolerance;
    }, { selector, progress, tolerance });
    const waitForTime = (selector, min, max) => page.waitForFunction(({ selector, min, max }) => {
      const video = document.querySelector(selector);
      return video?.readyState >= 2 && video.currentTime >= min && video.currentTime <= max;
    }, { selector, min, max });
    if (mobile) {
      const readFraming = () => page.locator(metalFrames).evaluate((canvas) => {
        const frame = canvas.getBoundingClientRect();
        const stage = canvas.parentElement.getBoundingClientRect();
        const style = getComputedStyle(canvas);
        const poster = getComputedStyle(canvas.parentElement.querySelector('img'));
        return {
          fillsStage: Math.abs(frame.width - stage.width) <= 1 && Math.abs(frame.height - stage.height) <= 1
            && Math.abs(frame.top - stage.top) <= 1 && Math.abs(frame.left - stage.left) <= 1
            && style.objectFit === 'cover' && poster.objectFit === 'cover',
          pixelSize: [canvas.width, canvas.height],
          offset: parseFloat(style.objectPosition),
          posterOffset: parseFloat(poster.objectPosition),
        };
      });
      await seekTo(0);
      await waitForFrame(metalFrames, 0, 0);
      const openingFrame = await readFraming();
      await seekTo(.18);
      await waitForScene(metalFrames, .18 / .396);
      if (await page.locator('#proses video[src]').count()) throw new Error('Mobile transition downloaded video');
      const cleaningFrame = await readFraming();
      if (cleaningFrame.pixelSize[0] !== 960 || cleaningFrame.pixelSize[1] !== 540) {
        throw new Error('The mobile film must retain 960×540 source frames.');
      }
      if (!openingFrame.fillsStage || !cleaningFrame.fillsStage
        || !(Math.abs(openingFrame.offset - openingFrame.posterOffset) <= 1)
        || !(cleaningFrame.offset > openingFrame.offset + viewport.width / 4)) {
        throw new Error(`Mobile framing should fill the stage and follow the laser: ${JSON.stringify({ openingFrame, cleaningFrame })}`);
      }
    } else {
      await waitForTime(metalSelector, 3.3, 3.9);
    }
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-scroll-film.png`) });

    await page.waitForFunction(() => {
      const progress = parseFloat(document.getElementById('proses').style.getPropertyValue('--film-progress'));
      return Math.abs(progress - .18 / .396) < .0025;
    });
    const { before, firstStep } = await film.evaluate(async (section, fraction) => {
      const readProgress = () => parseFloat(section.style.getPropertyValue('--film-progress'));
      const before = readProgress();
      const intro = parseFloat(getComputedStyle(section).getPropertyValue('--hero-scroll'));
      const travel = section.offsetHeight - section.firstElementChild.offsetHeight - intro;
      const stickyTop = parseFloat(getComputedStyle(section.firstElementChild).top);
      window.scrollTo({ top: section.offsetTop - stickyTop + intro + travel * fraction, behavior: 'instant' });
      let firstStep = before;
      for (let i = 0; i < 12 && firstStep <= before; i++) {
        await new Promise(requestAnimationFrame);
        firstStep = readProgress();
      }
      return { before, firstStep };
    }, scrollFraction(.3));
    if (!(firstStep > before && firstStep < .70)) throw new Error(`${name}: sürətli sürüşdürmədə səhnə birdən atlanır`);

    if (mobile) {
      // These metal frames previously showed lines at the top of the image.
      await seekTo(.26);
      await waitForScene(metalFrames, .26 / .396);
      await page.screenshot({ path: path.join(artifactDir, 'laserx-mobile-metal-edge.png') });
    }

    const dustStats = () => page.locator(dustFrames).evaluate((canvas) => {
      const { width, height } = canvas;
      const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
      let dense = 0;
      let dustPixels = 0;
      let ySum = 0;
      for (let index = 3; index < pixels.length; index += 4) {
        if (pixels[index] > 202) dense++;
        if (pixels[index] > 20) {
          dustPixels++;
          ySum += Math.floor(index / (4 * width));
        }
      }
      return { coverage: dense / (width * height), area: dustPixels / (width * height), centerY: ySum / (dustPixels * height) };
    });
    await seekTo(.371);
    await waitForFrame(dustFrames, 6, 8);
    if (mobile) await waitForScene(metalFrames, .371 / .396);
    else await waitForTime(metalSelector, 7.3, 7.8);
    const initialDust = await dustStats();
    if (initialDust.area <= 0 || initialDust.area > .2 || initialDust.centerY < .5) {
      throw new Error(`${name}: toz əvvəl səthə yaxın yaranmalıdır`);
    }
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-dust-rise.png`) });

    // The expanding cloud must never expose the rectangular canvas boundary.
    for (const progress of [.40, .42, .44]) {
      await seekTo(progress);
      const frame = Math.round((progress - .32) / (.60 - .32) * 39);
      await waitForFrame(dustFrames, frame, frame);
      const coversStage = await page.locator(dustFrames).evaluate((canvas) => {
        const cloud = canvas.getBoundingClientRect();
        const stage = canvas.parentElement.getBoundingClientRect();
        return cloud.left <= stage.left && cloud.top <= stage.top
          && cloud.right >= stage.right && cloud.bottom >= stage.bottom;
      });
      if (!coversStage) throw new Error(`${name}: expanding dust exposes its canvas edge at ${progress}`);
      await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-dust-expand-${Math.round(progress * 100)}.png`) });
    }

    await seekTo(.473);
    await page.waitForFunction(() => {
      const opacity = Number(document.getElementById('proses').style.getPropertyValue('--wood-opacity'));
      return opacity > .35 && opacity < .65;
    });
    if (mobile) {
      await waitForScene(metalFrames, 1, 0);
      await waitForFrame(woodFrames, 0, 0);
    } else {
      await waitForTime(metalSelector, 7.95, 8);
    }
    const stageTop = await page.locator('#proses > div').evaluate((stage) => stage.getBoundingClientRect().top);
    if (Math.abs(stageTop - stageTopExpected) > 2) throw new Error(`${name}: video paneli sürüşdürmədə sabit qalmır (${stageTop}px)`);
    await waitForFrame(dustFrames, 20, 22);
    const coversStage = await page.locator(dustFrames).evaluate((canvas) => {
      const dust = canvas.getBoundingClientRect();
      const stage = canvas.parentElement.getBoundingClientRect();
      return Math.abs(dust.left - stage.left) <= 1 && Math.abs(dust.top - stage.top) <= 1
        && Math.abs(dust.right - stage.right) <= 1 && Math.abs(dust.bottom - stage.bottom) <= 1;
    });
    if (!coversStage || (await dustStats()).coverage < .94) {
      throw new Error(`${name}: səhnə dəyişərkən toz ekranı örtmür`);
    }
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-film-transition.png`) });

    await seekTo(.575);
    await waitForFrame(dustFrames, 34, 36);
    if (mobile) await waitForScene(woodFrames, (.575 - .55) / .45);
    else await waitForTime(woodSelector, .15, .4);
    const clearingDust = await dustStats();
    if (clearingDust.area > .32 || clearingDust.centerY >= initialDust.centerY) {
      throw new Error(`${name}: taxta səhnəsi başlayanda toz yuxarı çəkilmir`);
    }
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-dust-clear.png`) });

    await seekTo(.756);
    if (mobile) await waitForScene(woodFrames, (.756 - .55) / .45);
    else await waitForTime(woodSelector, 2.05, 2.4);
    await page.screenshot({ path: path.join(artifactDir, `laserx-${name}-wood-film.png`) });

    await seekTo(.98);
    if (mobile) await waitForScene(woodFrames, (.98 - .55) / .45);
    else await waitForTime(woodSelector, 4.45, 4.85);

    if (mobile) {
      for (const height of [690, viewport.height]) {
        await page.setViewportSize({ ...viewport, height });
        await seekTo(.98);
        await page.waitForFunction(() => {
          const section = document.getElementById('proses');
          const stage = section.firstElementChild.getBoundingClientRect();
          const results = document.getElementById('neticeler').getBoundingClientRect();
          return Math.abs(stage.top - 68) <= 1
            && Math.abs(stage.bottom - (visualViewport?.height ?? innerHeight)) <= 1
            && Math.abs(section.getBoundingClientRect().bottom - results.top) <= 1;
        });
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        await page.waitForFunction(() => {
          const hero = document.querySelector('.hero');
          return hero.getBoundingClientRect().bottom >= (visualViewport?.height ?? innerHeight) - 1
            && getComputedStyle(hero.parentElement).opacity === '1';
        });
      }
    }

    await seekTo(1.12);
    await page.waitForFunction(() => {
      const stage = document.getElementById('proses').firstElementChild.getBoundingClientRect();
      const results = document.getElementById('neticeler').getBoundingClientRect();
      return results.top >= 0 && results.top < innerHeight && Math.abs(stage.bottom - results.top) <= 1;
    });

    await seekTo(.59);
    if (mobile) await waitForScene(woodFrames, (.59 - .55) / .45);
    else await waitForTime(woodSelector, .3, .8);
    await seekTo(.05);
    if (mobile) await waitForScene(metalFrames, .05 / .396);
    else await waitForTime(metalSelector, .75, 1.25);

    if (mobile && !useWebKit) {
      await seekTo(.59);
      await waitForScene(woodFrames, (.59 - .55) / .45);
      const touch = await page.context().newCDPSession(page);
      const x = viewport.width / 2;
      const y = viewport.height * .72;
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      for (let distance = 20; distance <= 180; distance += 20) {
        await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - distance }] });
      }
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await waitForFrame(woodFrames, 15, 116);
      await touch.detach();
    }
    console.log(`${name}: ${scrollScreens.toFixed(2)} screens of scroll, with ${metalScreens.toFixed(2)} each for metal and wood; dust covers and clears in both directions`);
    await page.close();
  }

  const slow = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const initialSheets = [];
  let releaseHero;
  let releaseMetal;
  const holdHero = new Promise((resolve) => { releaseHero = resolve; });
  const holdMetal = new Promise((resolve) => { releaseMetal = resolve; });
  await slow.route('**/images/hero-sky-narrow.webp', async (route) => {
    await holdHero;
    await route.continue();
  });
  await slow.route('**/images/scroll-film/*.webp', async (route) => {
    const file = new URL(route.request().url()).pathname.split('/').at(-1);
    initialSheets.push(file);
    if (file.startsWith(metalSheetPrefix)) await holdMetal;
    await route.continue();
  });
  try {
    await slow.goto(baseUrl, { waitUntil: 'domcontentloaded' });
    await slow.locator('#proses[data-media="frames"]').waitFor();
    await slow.locator('[data-home-loading]').waitFor();
    if (initialSheets.length) throw new Error('Film frames started loading before the mobile hero');
    const firstSheetRequest = slow.waitForRequest((request) => new URL(request.url()).pathname.endsWith(firstMetalSheet));
    releaseHero();
    await firstSheetRequest;
    await slow.locator('.hero-book').click({ trial: true });
    if (await slow.evaluate(() => window.scrollY) !== 0 ||
        initialSheets.some((file) => !file.startsWith(metalSheetPrefix))) {
      throw new Error('Only the opening metal frames should warm up as soon as the hero is ready');
    }

    await slow.locator('#proses').evaluate((section) => {
      const intro = parseFloat(getComputedStyle(section).getPropertyValue('--hero-scroll'));
      window.scrollTo({ top: intro + 620, behavior: 'instant' });
    });
    await slow.waitForFunction(() => document.querySelector('#proses img').naturalWidth > 0);
    await slow.locator(metalSelector + '[data-fallback][data-ready]').waitFor();
    await slow.waitForFunction((selector) => document.querySelector(selector).currentTime > 1, metalSelector);
    releaseMetal();
    await slow.locator(metalFrames + '[data-frame]').waitFor({ state: 'visible' });
    if (initialSheets.filter((file) => file === firstMetalSheet).length !== 1) {
      throw new Error('The first metal sheet should be requested once.');
    }
    console.log('Delayed mobile media: poster and video cover the jump until the scroll frames are ready');
  } finally {
    releaseHero();
    releaseMetal();
    await slow.close();
  }

  const reduced = await browser.newPage({ reducedMotion: 'reduce' });
  await reduced.goto(baseUrl, { waitUntil: 'networkidle' });
  const fallback = await reduced.locator('#proses').evaluate((section) => ({
    position: getComputedStyle(section.firstElementChild).position,
    videoLoaded: [...section.querySelectorAll('video')].some((video) => video.hasAttribute('src')),
    dustVisible: getComputedStyle(section.querySelector('[class*="dustCloud"]')).display !== 'none',
    heroTransition: section.parentElement.hasAttribute('data-hero-transition'),
  }));
  if (fallback.position !== 'relative' || fallback.videoLoaded || fallback.dustVisible || fallback.heroTransition) {
    throw new Error(`Reduced-motion fallback failed: ${JSON.stringify(fallback)}`);
  }
  console.log('Reduced-motion fallback: poster visible, video hidden, no sticky scroll');
  await reduced.close();
} finally {
  await browser.close();
}
