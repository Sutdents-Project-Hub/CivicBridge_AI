async (page) => {
  const checks=[];
  const must=(condition,label)=>{if(!condition)throw new Error(label);checks.push(label)};
  const errors=[];const onError=e=>errors.push(e.message);page.on('pageerror',onError);
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('http://localhost:3014/');
  must(await page.locator('html').getAttribute('lang')==='en','English is the default document language');
  await page.getByRole('button',{name:'High-school volunteer Python & English · after school'}).click();
  must((await page.getByLabel('Skills',{exact:true}).inputValue()).includes('Python'),'English fictional profile loads');
  await page.getByRole('button',{name:'Confirm & check matches',exact:true}).click();
  await page.getByRole('button',{name:'Edit profile',exact:true}).waitFor();
  must((await page.locator('.match-card h3').allTextContents())[0]==='Saturday coding workshop','Student coding opportunity ranks first');
  must(await page.locator('.confirmed-profile-summary').isVisible(),'Confirmed profile shows a readable summary');
  must((await page.locator('.confirmed-profile-summary').innerText()).includes('Does not hold'),'Summary retains explicitly absent credential');
  must(!(/[\u4e00-\u9fff]/.test(await page.locator('main').innerText())),'Confirmed English advisor has no untranslated Chinese');
  let posts=0;const onRequest=r=>{if(r.url().endsWith('/api/matches'))posts++};page.on('request',onRequest);
  await page.getByRole('button',{name:'Edit profile',exact:true}).click();await page.waitForTimeout(100);page.off('request',onRequest);
  must(posts===0,'Edit does not accidentally submit a match request');
  await page.getByLabel('From',{exact:true}).fill('15:00');
  await page.getByRole('button',{name:'Confirm & check matches',exact:true}).click();
  await page.getByRole('button',{name:'Edit profile',exact:true}).waitFor();
  must(await page.locator('.match-card').count()===12,'All-blocked result automatically displays the populated Not eligible tab');
  must(await page.locator('.match-score').count()===0,'Blocked activities have no preference index');
  must((await page.locator('.match-card').filter({hasText:'SYN-B'}).innerText()).includes('Partial overlap fails'),'Partial time coverage fails visibly');
  await page.getByRole('button',{name:'Edit profile',exact:true}).click();
  await page.getByLabel('From',{exact:true}).fill('13:00');
  await page.getByLabel('Guardian consent',{exact:true}).selectOption('declined');
  await page.getByRole('button',{name:'Confirm & check matches',exact:true}).click();await page.getByRole('button',{name:'Edit profile',exact:true}).waitFor();
  must((await page.locator('.confirmed-profile-summary').innerText()).includes('No'),'Declined guardian consent is not shown as unknown');
  await page.getByRole('button',{name:'Edit profile',exact:true}).click();
  await page.getByLabel('Guardian consent',{exact:true}).selectOption('unknown');
  await page.getByRole('button',{name:'Confirm & check matches',exact:true}).click();await page.getByRole('button',{name:'Edit profile',exact:true}).waitFor();
  must((await page.locator('.match-card h3').allTextContents()).includes('Saturday coding workshop'),'Unknown consent defaults to needs-information results');
  // Deliberate local mocks verify error recovery; these are never model evidence.
  let attempts=0;let retryBody=null;
  await page.route('**/api/chat',async route=>{
    attempts++;const body=route.request().postDataJSON();retryBody=body;
    if(attempts===1)return route.fulfill({status:502,json:{error:{code:'model_unavailable',message:'Synthetic UI recovery test'}}});
    await new Promise(resolve=>setTimeout(resolve,700));
    await route.fulfill({json:{assistantMessage:'UI mock response only; not a live model result.',profile:body.profile,questions:[],evidence:[],meta:{model:'ui-mock'}}});
  });
  const retryText='Explain SYN-B for a retry test.';
  await page.getByLabel('Describe your availability and skills').fill(retryText);await page.getByRole('button',{name:'Send',exact:true}).click();
  await page.getByText('Synthetic UI recovery test',{exact:true}).waitFor();
  must(await page.getByLabel('Describe your availability and skills').inputValue()===retryText,'Failed request restores the user input');
  must(await page.locator('.message.user').filter({hasText:retryText}).count()===0,'Failed turn is removed from pending history');
  await page.getByRole('button',{name:'Send',exact:true}).click();
  must(await page.getByRole('button',{name:'Edit profile',exact:true}).isDisabled(),'Profile editing is disabled during a pending response');
  await page.getByText('UI mock response only; not a live model result.',{exact:true}).waitFor();
  must(retryBody.messages.filter(m=>m.role==='user'&&m.content===retryText).length===1,'Retry sends exactly one copy of the user turn');
  must(await page.locator('.message.user').filter({hasText:retryText}).count()===1,'Retry renders one user turn');
  await page.unroute('**/api/chat');
  await page.getByRole('button',{name:'Opportunities',exact:true}).click();
  must(await page.locator('.catalog-card').count()===12,'Catalogue shows 12 synthetic opportunities');
  await page.getByRole('button',{name:'View requirements',exact:true}).first().click();await page.getByRole('dialog').waitFor();
  must((await page.getByRole('dialog').innerText()).includes('Synthetic'),'Requirements identify the synthetic source');
  await page.keyboard.press('Escape');must(await page.getByRole('dialog').count()===0,'Escape closes the native requirements dialog');
  const widths=[320,375,768,1440];
  for(const width of widths){await page.setViewportSize({width,height:900});must(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),`English catalogue fits ${width}px`)}
  await page.getByRole('button',{name:'Find a match',exact:true}).click();
  for(const width of widths){await page.setViewportSize({width,height:900});must(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),`English advisor fits ${width}px`)}
  await page.getByRole('button',{name:'切換繁體中文'}).click();
  must(await page.locator('html').getAttribute('lang')==='zh-Hant','Chinese toggle updates document language');
  for(const width of widths){await page.setViewportSize({width,height:900});must(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)),`Chinese advisor fits ${width}px`)}
  await page.getByRole('button',{name:'Switch to English'}).click();await page.setViewportSize({width:375,height:900});
  await page.addScriptTag({path:'web/node_modules/.pnpm/axe-core@4.14.1/node_modules/axe-core/axe.min.js'});
  const accessibility=await page.evaluate(async()=>{const r=await axe.run(document.querySelector('main'));return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})),passed:r.passes.length,incomplete:r.incomplete.map(v=>v.id)}});
  must(accessibility.violations.length===0,'Automated axe scan has no violations in this mobile advisor state');
  page.off('pageerror',onError);must(errors.length===0,'No uncaught browser errors');
  return {executedAt:new Date().toISOString(),runtime:'Local production build, Chromium viewport simulation',synthetic:true,passed:checks.length,checks,liveModelCalls:0,modelReplyTest:'Two local mocked responses (failure and delayed success), not live OpenAI evidence',accessibility};
}
