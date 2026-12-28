'use strict';
// Exercises the unpacked files only. No server or local browser profile is used.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');
const root = path.resolve(__dirname, '..');
const url = pathToFileURL(path.join(root,'web','index.html')).href;
const dir = path.resolve(process.argv[2] || path.join(root,'evidence'));
const record = require('../input/resume.json');
fs.mkdirSync(dir,{recursive:true});

async function run(channel, tag) {
  const browser = await chromium.launch({channel,headless:true});
  const errors = [], remote = [];
  try {
    console.log(tag, browser.version(), 'offline / file: / fresh contexts');
    for (const width of [1440,390,320,375,600,601,768,900,901,1024,1280]) {
      const height = width <= 600 ? 844 : 960;
      const context = await browser.newContext({offline:true,viewport:{width,height},hasTouch:width<=600});
      const page = await context.newPage();
      page.setDefaultTimeout(6000);
      page.on('pageerror', e=>errors.push(e.name));
      page.on('console', m=>{ if(m.type()==='error') errors.push(m.type()); });
      page.on('request', r=>{ if(!r.url().startsWith('file:')) remote.push(r.resourceType()); });
      await page.goto(url);
      assert.ok(await page.evaluate(()=>!navigator.onLine && document.images.length===6 &&
        [...document.images].every(i=>i.complete && i.naturalWidth>0)));
      const primary = [1440,390].includes(width);
      const click = sel => width<=600 ? page.locator(sel).tap() : page.locator(sel).click();
      const skill = id => click('[data-skill="'+id+'"]');
      const shot = async name => {
        await page.mouse.move(0,0);
        await page.screenshot({path:path.join(dir,tag+'-'+width+'-'+name+'.png'),fullPage:true,animations:'disabled'});
      };
      const pdf = name => page.pdf({path:path.join(dir,tag+'-'+name+'.pdf'),
        preferCSSPageSize:true,displayHeaderFooter:false,printBackground:false,tagged:true});
      async function expect(ids, months, active, open, lang='zh', dark=false) {
        const actual = await page.evaluate(() => {
          const shown = [...document.querySelectorAll('.project')].filter(el=>el.getClientRects().length);
          const rects = ['.profile','.work'].map(s=>document.querySelector(s).getBoundingClientRect());
          return {
            ids:shown.map(e=>e.id),
            count:[...document.querySelectorAll('#total b')].map(e=>+e.textContent),
            filter:[...document.querySelectorAll('#filters [aria-pressed=true]')].map(e=>e.dataset.skill),
            open:shown.filter(e=>e.querySelector('.evidence').getClientRects().length).map(e=>e.id),
            aria:shown.filter(e=>e.querySelector('.toggle').getAttribute('aria-expanded')==='true').map(e=>e.id),
            lang:document.documentElement.lang,theme:document.documentElement.dataset.theme,
            width:document.documentElement.scrollWidth, columns:rects[0].right<=rects[1].left ? 2 :
              rects[0].bottom<=rects[1].top ? 1 : 0,
            clipped:[...document.querySelectorAll('article,h1,h2,h3,p,table,th,td,button,footer,.background,.bio,.content,.summary,.tools,.row')].filter(
              el=>el.clientWidth && el.scrollWidth>el.clientWidth+1).map(el=>el.id||el.className||el.tagName),
            hiddenText:document.body.innerText,
          };
        });
        const text = actual.hiddenText;
        delete actual.hiddenText;
        assert.deepEqual(actual,{ids,count:[ids.length,months],filter:[active],open,aria:open,
          lang:lang==='zh'?'zh-CN':'en',theme:dark?'dark':'light',width,columns:width<=900?1:2,clipped:[]});
        const compact = s=>s.replace(/\s/g,'');
        for (const p of record.projects) {
          for (const code of ['en','zh']) {
            const contains = value=>compact(text).includes(compact(value));
            assert.equal(contains(p.name[code]),code===lang && ids.includes(p.id),p.id+' title');
            assert.equal(contains(p.proof[code]),code===lang && open.includes(p.id),p.id+' evidence');
          }
        }
        if (lang==='en') assert.doesNotMatch(text.replace('中文',''),/[\u4e00-\u9fff]/);
      }
      const all = ['R3','R2','R1'], data = ['R3','R1'];
      await expect(all,15,'all',[]);
      if(primary) await shot('zh');
      await click('#explain');
      assert.equal(await page.locator('.months .overlap').count(),2);
      assert.equal(await page.locator('.months .used').count(),13);
      assert.equal(await page.locator('.months span').count(),16);
      assert.equal(await page.locator('.months span').nth(12).getAttribute('title'),'2025.03  —');
      if(width===1440) await shot('months');
      await click('#explain');
      await skill('data');
      await expect(data,10,'data',[]);
      await click('#toggle-R3');
      await expect(data,10,'data',['R3']);
      await click('#lang');
      await expect(data,10,'data',['R3'],'en');
      await click('#theme');
      await expect(data,10,'data',['R3'],'en',true);
      if(primary) {
        await shot('data');
        await pdf(width===1440?'data':'narrow');
        await expect(data,10,'data',['R3'],'en',true);
      }
      await skill('research');
      await expect(['R2','R1'],12,'research',[],'en',true);
      await click('#toggle-R2');
      await skill('interaction');
      await expect(['R3','R2'],10,'interaction',['R3','R2'],'en',true);
      await skill('all');
      await click('#toggle-R1');
      await expect(all,15,'all',all,'en',true);
      if (width===1440) await pdf('all-en');
      await click('#theme');
      await click('#lang');
      await expect(all,15,'all',all);
      if (width===1440) await pdf('all-zh');
      await page.locator('[data-skill=research]').focus();
      await page.keyboard.press('Tab');
      assert.ok(await page.evaluate(()=>document.activeElement.id==='toggle-R3'));
      await page.keyboard.press('Space');
      await expect(all,15,'all',['R2','R1']);
      await page.locator('[data-skill=all]').focus();
      await page.keyboard.press('Tab');
      assert.ok(await page.evaluate(()=>document.activeElement.dataset.skill==='data'));
      await page.keyboard.press('Enter');
      await expect(data,10,'data',['R1']);
      await page.reload();
      await expect(all,15,'all',[]);
      console.log('PASS',tag,width+'x'+height, width<=600?'touch':'mouse','+ keyboard / 3:15 > data 2:10 > research 2:12 > interaction 2:10 > all / state, labels, layout, reload');
      await context.close();
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(remote,[]);
    console.log('PASS',tag,'page/console errors =',errors.length,'non-file page requests =',remote.length);
  } finally {await browser.close();}
}
(async()=>{
  console.log('Node',process.version,'Playwright Core',require('playwright-core/package.json').version,
    process.platform,require('node:os').release(),process.arch);
  await run('chrome','chrome');
  await run('msedge','edge');
})().catch(e=>{console.error(e);process.exitCode=1;});
