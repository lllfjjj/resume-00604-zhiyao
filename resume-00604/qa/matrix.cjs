'use strict';
// Print every possible combination of visible evidence panels in each language.
// Only the PDF audits and the eight representative PDFs need to be archived.
const {chromium} = require('playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const url = pathToFileURL(path.resolve(__dirname,'../web/index.html')).href;
if (!process.argv[2]) throw Error('Specify a scratch directory for 80 PDFs');
const out = path.resolve(process.argv[2]);
fs.mkdirSync(out,{recursive:true});
const sets = {all:'321',data:'31',research:'21',interaction:'32'};
(async()=>{
  for (const channel of ['chrome','msedge']) {
    const browser = await chromium.launch({channel});
    try {
      const page = await browser.newPage({offline:true,viewport:{width:1280,height:920}});
      await page.goto(url);
      assert.equal(await page.evaluate(()=>navigator.onLine),false);
      for (const lang of ['zh','en']) {
        if (lang==='en') await page.click('#lang');
        for (const [skill,visible] of Object.entries(sets)) {
          await page.click('[data-skill="'+skill+'"]');
          for (let mask=0; mask<(1<<visible.length); mask++) {
            const open = [...visible].filter((id,k)=>mask & (1<<k)).join('');
            for (const id of visible) {
              const toggle = page.locator('#toggle-R'+id);
              if ((await toggle.getAttribute('aria-expanded')==='true')!==open.includes(id)) await toggle.click();
            }
            await page.click('#theme');
            const file = [channel,lang,skill,open||'none'].join('_')+'.pdf';
            await page.pdf({path:path.join(out,file),preferCSSPageSize:true,displayHeaderFooter:false});
          }
        }
      }
      console.log('PASS',channel,browser.version(),'generated 40 print states');
    } finally {await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
