'use strict';
// Run with a visible Windows desktop. Only temporary browser profiles are used.
// node qa/preview.cjs [project-root] [evidence-dir] [optional-private-ui-dir]
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { setTimeout: delay } = require('node:timers/promises');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const evidence = path.resolve(process.argv[3] || path.join(root, 'evidence'));
const privateDir = process.argv[4] && path.resolve(process.argv[4]);

async function until(test, message) {
  const limit = Date.now() + 20000;
  do {
    const value = await test();
    if (value) return value;
    await delay(180);
  } while (Date.now() < limit);
  throw new Error(message);
}

// Chromium exposes the native print window as its own DevTools page, not as
// part of the résumé's DOM. Connect only to that target in our own browser.
async function previewClient(cdp, targetId) {
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: false });
  let seq = 0;
  function send(method, params) {
    return new Promise((resolve, reject) => {
      const id = ++seq;
      const timeout = setTimeout(() => done(new Error('Preview command timeout')), 5000);
      function done(error, value) {
        clearTimeout(timeout);
        cdp.off('Target.receivedMessageFromTarget', receive);
        if (error) reject(error);
        else resolve(value);
      }
      function receive(event) {
        if (event.sessionId !== sessionId) return;
        const reply = JSON.parse(event.message);
        if (reply.id !== id) return;
        done(reply.error ? new Error(method + ' failed') : null, reply.result);
      }
      cdp.on('Target.receivedMessageFromTarget', receive);
      cdp.send('Target.sendMessageToTarget', {
        sessionId, message: JSON.stringify({ id, method, params })
      }).catch(done);
    });
  }
  return {
    async inspect(cancel = false) {
      const response = await send('Runtime.evaluate', {
        expression: '(' + inspectWindow.toString() + ')(' + cancel + ')',
        returnByValue: true
      });
      if (response.exceptionDetails) throw new Error('Unable to inspect native preview');
      return response.result.value;
    },
    async capture(filename, clip) {
      const { data } = await send('Page.captureScreenshot', { format: 'png', clip });
      fs.writeFileSync(filename, Buffer.from(data, 'base64'));
    }
  };
}

// Evaluated in the dedicated print UI. Never click a print or save action.
// Native component names are version-dependent. Fail closed if they change.
function inspectWindow(cancel) {
  const nodes = [];
  function visit(root) {
    for (const n of root.querySelectorAll('*')) {
      nodes.push(n);
      if (n.shadowRoot) visit(n.shadowRoot);
    }
  }
  visit(document);
  const find = selector => nodes.find(n => n.matches(selector));
  const button = find('cr-button.cancel-button, fluent-button.cancel');
  const iframe = find('iframe#pdf-viewer');
  if (!button?.clientWidth || !iframe?.clientWidth) return false;
  if (cancel) {
    setTimeout(() => button.click(), 0);
    return true;
  }
  const model = find('print-preview-model');
  if (model) {
    if (model.destination?.id !== 'Save as PDF' ||
        model.getSetting('mediaSize').value?.name !== 'ISO_A4' ||
        model.getSettingValue('headerFooter') ||
        find('cr-button.action-button')?.disabled) return false;
  } else {
    const options = nodes.filter(n => n.matches('fluent-option') && n.selected);
    if (!options.some(n => n.value === 'Save as PDF') ||
        !options.some(n => n.value.includes('ISO_A4')) ||
        find('fluent-button.print')?.disabled) return false;
  }
  const { x, y, width, height } = iframe.getBoundingClientRect();
  return { x, y, width, height, scale: 1 };
}

async function state(page) {
  return page.evaluate(() => ({
    offline: !navigator.onLine,
    lang: document.documentElement.lang,
    theme: document.documentElement.dataset.theme,
    data: !!document.querySelector('[data-skill="data"][aria-pressed="true"]'),
    expanded: !!document.querySelector('#toggle-R3[aria-expanded="true"]'),
    evidence: [...document.querySelectorAll('.evidence')].filter(el=>el.getClientRects().length).map(el=>el.id),
    totals: [...document.querySelectorAll('#total b')].map(el=>Number(el.textContent)),
    visible: [...document.querySelectorAll('.project')].filter(el=>el.getClientRects().length).map(el=>el.id),
    projects: document.querySelectorAll('.project:not([hidden])').length
  }));
}

async function check(channel, name) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-preview-'));
  const options = {
    recentDestinations: [{ id: 'Save as PDF', origin: 'local', account: '' }],
    selectedDestinationId: 'Save as PDF', isHeaderFooterEnabled: false,
    mediaSize: { name: 'ISO_A4', width_microns: 210000, height_microns: 297000, custom_display_name: 'A4' },
    version: 2
  };
  fs.mkdirSync(path.join(profile, 'Default'));
  fs.writeFileSync(path.join(profile, 'Default', 'Preferences'), JSON.stringify({
    printing: { print_preview_sticky_settings: { appState: JSON.stringify(options) } }
  }));
  let context;
  try {
    context = await chromium.launchPersistentContext(profile, {
      channel, headless: false, offline: true, viewport: null,
      args: ['--window-position=60,24', '--window-size=' + (name === 'edge' ? 805 : 1250) + ',810']
    });
    const browser = context.browser();
    const cdp = await browser.newBrowserCDPSession();
    const targets = async () => (await cdp.send('Target.getTargets')).targetInfos;
    const page = context.pages()[0] || await context.newPage();
    await page.goto(pathToFileURL(path.join(root, 'web', 'index.html')).href);
    for (const selector of ['[data-skill="data"]', '#toggle-R3', '#lang', '#theme']) {
      await page.locator(selector).click({ timeout: 5000 });
    }
    const before = await state(page);
    assert.deepEqual(before, {
      offline: true, lang: 'en', theme: 'dark', data: true, expanded: true, projects: 2,
      evidence: ['evidence-R3'], totals: [2,10], visible: ['R3','R1']
    });
    console.log(name, browser.version(), 'BEFORE', JSON.stringify(before));
    await page.evaluate(() => {
      window.printEvents = [];
      for (const type of ['beforeprint', 'afterprint']) {
        window.addEventListener(type, () => window.printEvents.push(type));
      }
    });
    // window.print() can block the initiating click until the preview closes.
    const click = page.locator('#print').click({ timeout: 60000 }).then(() => true, () => false);
    const target = await until(async () => (await targets()).find(t =>
      t.type === 'page' && /^(chrome|edge):\/\/print\/$/.test(t.url)
    ), 'Print window not found');
    const ui = await previewClient(cdp, target.targetId);
    const clip = await until(() => ui.inspect(), 'Native A4 / Save as PDF controls not ready');
    await delay(1600);
    assert.ok(await ui.inspect());
    if (privateDir) await ui.capture(path.join(privateDir, name + '-window.png'));
    await ui.capture(path.join(evidence, name + '-native.png'), clip);
    assert.ok(await ui.inspect(true));
    await until(async () => !(await targets()).some(t => t.targetId === target.targetId),
      'Cancel did not close the print window');
    assert.ok(await click);
    await page.waitForFunction(() => window.printEvents.includes('afterprint'), null, { timeout: 5000 });
    const events = await page.evaluate(() => window.printEvents);
    assert.equal(events[0], 'beforeprint');
    const after = await state(page);
    assert.deepEqual(after, before);
    await page.screenshot({ path: path.join(evidence, name + '-cancel.png'), fullPage: true });
    console.log(name, 'PASS', target.url, 'A4 / Save as PDF / Cancel', events.join(' -> '),
      'AFTER', JSON.stringify(after));
  } finally {
    if (context) await context.close();
    // Only the unique temporary profile created by this check.
    fs.rmSync(profile, { force: true, recursive: true, maxRetries: 6 });
  }
}
(async () => {
  fs.mkdirSync(evidence, { recursive: true });
  if (privateDir) fs.mkdirSync(privateDir, { recursive: true });
  await check('chrome', 'chrome');
  await check('msedge', 'edge');
})().catch(error => {
  console.error('FAIL', error.name, error.message.split('\n')[0]);
  process.exitCode = 1;
});
