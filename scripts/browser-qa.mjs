import { projects, categories } from '../src/data/projects.ts';
import { experience } from '../src/data/experience.ts';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.TEST_BASE_URL || 'http://127.0.0.1:4321';
const out='tmp/qa'; await mkdir(out,{recursive:true});
const browser=await chromium.launch();
const problems=[];const results=[];
const fixture={meta:{total:projects.filter(p=>p.github).length},crates:projects.filter(p=>p.github).map((p,index)=>({id:p.crate||p.name,downloads:p.name==='fs4'?78950878:1000+index,recent_downloads:100+index}))};
fixture.crates.push({ id: 'account-only-crate', downloads: 999999 });
fixture.meta.total++;
const statsEndpoint=/^https:\/\/crates\.io\/api\/v1\/crates\?/;
const starsEndpoint = /^https:\/\/api\.github\.com\/users\/al8n\/repos\?/;
const starsFixture = projects.filter(p => p.github).map((p, index) => ({
 full_name: new URL(p.github).pathname.slice(1), private: false,
 stargazers_count: p.name === 'tokora' ? 9876 : index,
}));
starsFixture.push({ full_name: 'al8n/account-only-repo', private: false, stargazers_count: 11111 });
const mockStars = context => context.route(starsEndpoint, route => route.fulfill({ json: starsFixture }));
const mockStats = async context => {
 await mockStars(context);
 await context.route(statsEndpoint, route => route.fulfill({json:fixture,headers:{'access-control-allow-origin':'*'}}));
};
try {
 for(const width of [1440,1024,768,390]) {
  for(const theme of ['light','dark']) {
   const context=await browser.newContext({viewport:{width,height:1000},colorScheme:theme,reducedMotion:'reduce'});
   await mockStats(context);
   await context.addInitScript(theme=>localStorage.setItem('al-theme',theme),theme);
   const page=await context.newPage();
   page.on('pageerror',e=>problems.push(String(e)));
   page.on('console',m=>{if(m.type()==='error')problems.push(m.text());});
   for(const route of ['/','/projects/','/cv/']) {
    const response=await page.goto(base+route);
    assert.equal(response.status(),200,route);
    await page.locator('h1').waitFor();
    if(route==='/projects/') await page.locator('[data-downloads-state=ready]').first().waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Horizontal overflow at ${width} ${route}`);
    assert.equal(await page.locator('h1').count(),1);
    await page.screenshot({path:`${out}/${route==='/'?'home':route.split('/')[1]}-${width}-${theme}.png`,fullPage:true});
    results.push({route,width,theme,status:'pass'});
   }
   await context.close();
  }
 }
 for (const style of ['studio','terminal','editorial']) {
  const review = await browser.newContext({ viewport: {width:1440,height:1050}, reducedMotion:'reduce' });
  await mockStats(review);
  const preview = await review.newPage();
  preview.on('pageerror', error => problems.push(String(error)));
  for (const width of [1440,390]) {
   await preview.setViewportSize({width,height:1050});
   for (const route of ['', 'projects/', 'cv/']) {
    await preview.goto(base+'/designs/'+style+'/'+route);
    assert.equal(await preview.locator('h1').count(),1);
    assert.ok(await preview.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),style+' '+route+' '+width);
    assert.equal(await preview.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
    if(route==='') assert.equal(await preview.locator('[data-project]').count(),0);
    if(route==='projects/') {
     await preview.getByRole('button',{name:'Networking',exact:true}).click();
     assert.equal(await preview.locator('.collection-card:visible').count(),6);
    }
    await preview.screenshot({path:out+'/design-'+style+'-'+(route.replace('/','')||'home')+'-'+width+'.png',fullPage:true});
   }
  }
  await review.close();
 }
 const context=await browser.newContext({viewport:{width:390,height:844},colorScheme:'light',reducedMotion:'no-preference'});
 await mockStars(context);
 let statsRequests=0;
 await context.route(statsEndpoint,route=>{statsRequests++;return route.fulfill({json:fixture});});
 const page=await context.newPage();
 await page.goto(base+'/');
 assert.equal(await page.locator('[data-project]').count(),0);
 await page.waitForFunction(()=>document.querySelector('[data-account-downloads]').textContent.includes(','));
 assert.equal(statsRequests,1);
 const toggle=page.locator('#theme-toggle');
 await toggle.click(); assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 await toggle.click(); assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.reload(); assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await toggle.click(); assert.equal(await page.locator('html').getAttribute('data-theme'),'system');
 await page.emulateMedia({colorScheme:'dark'});
 assert.equal(await page.locator('html').evaluate(e=>getComputedStyle(e).colorScheme),'dark');
 const navigationOrigin=await page.evaluate(()=>performance.timeOrigin);
 await page.getByRole('link',{name:'Projects',exact:true}).click();
 await page.waitForURL('**/projects/');
 assert.equal(await page.evaluate(()=>performance.timeOrigin),navigationOrigin,'Page navigation must not reload the document');
 assert.ok(page.url().endsWith('/projects/'));
 await page.locator('[data-downloads-state=ready]').first().waitFor();
 assert.equal(await page.locator('[data-crate=fs4] [data-download-total]').innerText(),'78,950,878');
 assert.equal(await page.locator('[data-project=pql] [data-crate]').count(),0);
 assert.equal(statsRequests,1,'Fresh statistics should be reused across navigation');
 const expectedStars = starsFixture.reduce((sum, repo) => sum + repo.stargazers_count, 0).toLocaleString('en-US');
 const expectedDownloads = fixture.crates.reduce((sum, crate) => sum + crate.downloads, 0).toLocaleString('en-US');
 await page.waitForFunction(value => document.querySelector('[data-account-stars]').textContent === value, expectedStars);
 assert.equal(await page.locator('[data-account-downloads]').innerText(), expectedDownloads);

 const names = () => page.locator('.collection-card:visible').evaluateAll(cards => cards.map(card => card.dataset.project));
 assert.deepEqual((await names()).slice(0,5), ['tokora','smear','memberlist','serf','fs4']);
 await page.getByRole('button',{name:'List',exact:true}).click();
 await page.getByLabel('Sort',{exact:true}).selectOption('downloads');
 assert.equal((await names())[0], 'fs4');
 await page.getByLabel('Sort',{exact:true}).selectOption('stars');
 await page.waitForFunction(()=>document.querySelector('[data-project="tokora"] [data-star-total]').textContent==='9,876');
 assert.equal((await names())[0], 'tokora');
 assert.equal((await names()).at(-1), 'pql');
 await page.reload();
 assert.equal(await page.locator('[data-view=list]').getAttribute('aria-pressed'), 'true');
 assert.equal(await page.getByLabel('Sort',{exact:true}).inputValue(), 'stars');
 await page.getByRole('button',{name:'Categories',exact:true}).click();
 assert.equal(await page.locator('.project-category:visible').count(), categories.length);
 assert.equal(await page.locator('[data-star-total]').count(), 30);
 await page.getByLabel('Sort',{exact:true}).selectOption('name');
 await page.getByRole('button',{name:'Grid',exact:true}).click();
 assert.equal((await names())[0], 'agnostic');
 await page.getByLabel('Sort',{exact:true}).selectOption('recommended');
 await page.getByRole('button',{name:'Networking',exact:true}).click();
 assert.ok(await page.locator('.project-collection').evaluate(e=>e.getAnimations().length>0),'Category transition should animate');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.getByRole('button',{name:'Async',exact:true}).click();
 assert.equal(await page.locator('.project-collection').evaluate(e=>e.getAnimations().length),0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 for(const [name,expected] of [...categories.map(c=>[c.short,projects.filter(p=>p.category===c.id).length]),['All projects',projects.length]]) {
  const filterButton=page.getByRole('button',{name:new RegExp('^'+name)});
  const filterId=await filterButton.getAttribute('data-filter');
  await filterButton.click();
  await page.waitForURL(url=>url.hash===(filterId==='all'?'':'#'+filterId));
  assert.equal(await page.locator('.collection-card:visible').count(),expected);
 }
 await page.getByRole('button',{name:'Storage',exact:true}).click();
 await page.waitForURL('**/projects/#storage');
 await page.reload(); assert.equal(await page.locator('.collection-card:visible').count(),1);
 await page.goBack(); await page.waitForFunction(expected=>document.querySelectorAll('.collection-card:not([hidden])').length===expected,projects.length);
 assert.equal(await page.locator('.collection-card:visible').count(),projects.length);
 assert.equal(await page.locator('[data-project="pql"] a').count(),0);
 await page.goto(base+'/projects/#parsing');
 assert.equal(await page.locator('.collection-card:visible').count(),5);
 await page.goto(base+'/');
 assert.equal(await page.locator('[data-project]').count(),0);
 await page.getByRole('link',{name:'Projects',exact:true}).click();await page.waitForURL('**/projects/');
 await page.getByRole('button',{name:'Lexer & parser',exact:true}).click();await page.waitForURL('**/projects/#parsing');
 const routedOrigin=await page.evaluate(()=>performance.timeOrigin);
 await page.getByRole('link',{name:'CV',exact:true}).click();await page.waitForURL('**/cv/');
 await page.locator('.experience-overview').first().waitFor();
 assert.equal(await page.locator('.experience-overview').count(),experience.length);
 assert.equal(await page.locator('[data-project]').count(),0);
 assert.equal(await page.evaluate(()=>performance.timeOrigin),routedOrigin);
 await page.goBack();await page.waitForURL('**/projects/#parsing');
 await page.waitForFunction(()=>document.querySelectorAll('.collection-card:not([hidden])').length===5);
 await page.goForward();await page.waitForURL('**/cv/');
 await page.locator('#print-cv').waitFor();
 await page.locator('#theme-toggle').click();
 assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 assert.equal(statsRequests,1,'Returning to Projects reuses its fresh registry cache');
 const pdf=await context.request.get(base+'/resume.pdf'); assert.equal(pdf.status(),200);assert.ok((await pdf.body()).subarray(0,5).toString()==='%PDF-');
 await page.getByRole('link',{name:'Al Liu, home',exact:true}).evaluate(e=>e.focus());
 // Keyboard focus must have a visible outline when the user tabs.
 await page.keyboard.press('Tab');
 const outline=await page.locator(':focus').evaluate(e=>getComputedStyle(e).outlineStyle);
 assert.notEqual(outline,'none');
 await page.emulateMedia({media:'print'});
 assert.equal(await page.locator('.site-header').isVisible(),false);
 assert.equal(await page.locator('.cv-nav').isVisible(),false);
 assert.equal(await page.locator('#theme-toggle').isVisible(),false);
 await page.emulateMedia({media:'screen'});
 const missing=await page.goto(base+'/this-route-does-not-exist/');assert.equal(missing.status(),404);
 await context.close();
 const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 const noJSPage=await noJS.newPage();await noJSPage.goto(base+'/projects/');
 assert.equal(await noJSPage.locator('.collection-card:visible').count(),projects.length);
 assert.equal(await noJSPage.locator('.category-nav').isVisible(),true);
 assert.equal(await noJSPage.locator('.project-filters').isVisible(),false);
 await noJSPage.getByRole('link',{name:'Codec',exact:true}).click();
 assert.equal(await noJSPage.locator('.collection-card:visible').count(),2);
 await noJS.close();
 const offline=await browser.newContext();
 await offline.route(starsEndpoint,route=>route.abort());
 await offline.route(statsEndpoint,route=>route.abort());
 const offlinePage=await offline.newPage();await offlinePage.goto(base+'/projects/');
 await offlinePage.locator('[data-downloads-state=snapshot]').first().waitFor();
 assert.match(await offlinePage.locator('[data-project=fs4] [data-download-total]').innerText(), /^[0-9,]+$/);
 assert.match(await offlinePage.locator('[data-project=tokora] [data-star-total]').innerText(), /^[0-9,]+$/);
 await offline.close();
 const stale=await browser.newContext();
 await stale.addInitScript(()=>localStorage.setItem('al-crate-downloads-v1',JSON.stringify({checkedAt:Date.now()-3600000,stats:{tokora:{total:321,recent:12},smear:{total:0,recent:0},memberlist:{total:100,recent:50},serf:{total:200,recent:80}}})));
 await mockStars(stale);
 await stale.route(statsEndpoint,route=>route.abort());
 const stalePage=await stale.newPage();await stalePage.goto(base+'/projects/');
 await stalePage.locator('[data-crate=tokora] [data-download-updated]').filter({hasText:'refresh unavailable'}).waitFor();
 assert.equal(await stalePage.locator('[data-crate=tokora] [data-download-total]').innerText(),'321');
 assert.equal(await stalePage.locator('[data-crate=smear] [data-download-total]').innerText(),'0');
 await stale.close();
 const fallback=await browser.newContext({reducedMotion:'no-preference'});
 await fallback.addInitScript(()=>Object.defineProperty(document,'startViewTransition',{value:undefined,configurable:true}));
 await mockStats(fallback);
 const fallbackPage=await fallback.newPage();await fallbackPage.goto(base+'/');
 const fallbackOrigin=await fallbackPage.evaluate(()=>performance.timeOrigin);
 await fallbackPage.getByRole('link',{name:'Projects',exact:true}).click();await fallbackPage.waitForURL('**/projects/');
 await fallbackPage.locator('[data-downloads-state=ready]').first().waitFor();
 assert.equal(await fallbackPage.evaluate(()=>performance.timeOrigin),fallbackOrigin,'Fallback transitions should also avoid reloads');
 await fallback.close();
 assert.deepEqual(problems,[],'Browser console or script errors');
 await writeFile(`${out}/browser-results.json`,JSON.stringify({results,theme:'pass',filters:'pass',navigation:'pass',pdf:'pass',print:'pass',keyboard:'pass',noJavaScript:'pass',downloads:'pass',transitions:'pass'},null,2));
 console.log('PASS: 24 page/viewport/theme combinations, theme persistence, filters, direct routes, PDF, print, keyboard, no-JS fallback, total-download cache/failure states, and motion preferences.');
}finally{await browser.close();}
