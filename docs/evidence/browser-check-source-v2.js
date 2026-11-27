async (page) => {
 const checks=[];
 const must=(condition,label)=>{if(!condition)throw new Error(label);checks.push(label)};
 const pageErrors=[]; const captureError=e=>pageErrors.push(e.message); page.on("pageerror",captureError);
 await page.goto("http://localhost:3014/");
 must(await page.locator('html').getAttribute('lang')==='en' && await page.getByRole('heading',{name:/What you know/}).count()===1,'English is the default interface and document language');
 await page.getByRole('button',{name:'High-school volunteer Python & English · after school'}).click();
 must((await page.getByLabel('Skills',{exact:true}).inputValue()).includes('English') && !(await page.locator('.transcript').innerText()).match(/[\u4e00-\u9fff]/),'Default persona prompt and profile are English');
 await page.getByRole('button',{name:'Confirm & check matches',exact:true}).click();
 await page.getByRole('button',{name:'Edit profile',exact:true}).waitFor();
 must((await page.getByRole('region',{name:'Your paths to volunteering'}).getByRole('heading',{level:3}).allTextContents())[0]==='Saturday coding workshop','English persona ranks the expected workshop first');
 must(!(/[\u4e00-\u9fff]/.test(await page.locator('main').innerText())),'English advisor and matching results contain no untranslated Chinese');
 await page.getByLabel('Describe your availability and skills').fill('Why does this opportunity fit?');
 await page.getByRole('button',{name:'Send',exact:true}).click();
 await page.getByText('OpenAI is not configured. You can still try fictional profiles and rule-based matching.',{exact:true}).waitFor();
 must(await page.getByLabel('Describe your availability and skills').inputValue()==='Why does this opportunity fit?','Default API error and recovery remain English');
 await page.getByRole('button',{name:'切換繁體中文'}).click();

 await page.getByRole('button',{name:'高中生志工 程式與英文 · 課餘時段'}).click();
 await page.getByRole('button',{name:'確認資料並媒合',exact:true}).click();
 await page.getByRole('button',{name:'修改資料',exact:true}).waitFor();
 let headings=await page.getByRole('region',{name:'為你找到的服務方向'}).getByRole('heading',{level:3}).allTextContents();
 must(headings[0]==='週六程式工作坊','Student: coding workshop ranks first');
 await page.getByRole('button',{name:/暫不符合/}).click();
 headings=await page.getByRole('region',{name:'為你找到的服務方向'}).getByRole('heading',{level:3}).allTextContents();
 must(headings.includes('課後英文陪讀')&&headings.includes('持證專業照護'),'Student: Friday and licensed care blocked');
 must(await page.locator('.match-score').count()===0,'Blocked activities have no preference score');
 let accidentalPosts=0; const watchPosts=r=>{if(r.url().endsWith('/api/matches'))accidentalPosts++}; page.on('request',watchPosts);
 await page.getByRole('button',{name:'修改資料',exact:true}).click();
 await page.waitForTimeout(100); page.off('request',watchPosts);
 must(accidentalPosts===0,'Unlocking profile does not submit a matching request');
 await page.getByLabel('監護人同意',{exact:true}).selectOption('unknown');
 await page.getByLabel('技能',{exact:true}).fill('Python, 英文, 閱讀');
 await page.getByRole('button',{name:'確認資料並媒合',exact:true}).click();
 await page.getByRole('button',{name:'修改資料',exact:true}).waitFor();
 await page.getByRole('button',{name:/待補資訊/}).click();
 headings=await page.getByRole('region',{name:'為你找到的服務方向'}).getByRole('heading',{level:3}).allTextContents();
 must(headings.includes('週六程式工作坊'),'Unknown guardian consent cannot pass');
 must(await page.getByLabel('技能',{exact:true}).inputValue()==='Python, 英文, 閱讀','Comma-separated edit survives confirmation');
 await page.route('**/api/chat',async route=>{
  const body=route.request().postDataJSON();
  await new Promise(resolve=>setTimeout(resolve,700));
  await route.fulfill({json:{assistantMessage:'UI mock response only; not live OpenAI evidence.',profile:body.profile,questions:[],evidence:[],meta:{model:'ui-mock',promptVersion:'ui-test',schemaVersion:'profile-v1'}}});
 });
 await page.getByLabel('描述你的服務條件').fill('請解釋這個活動的條件');
 await page.getByRole('button',{name:'傳送',exact:true}).click();
 must(await page.getByRole('button',{name:'修改資料',exact:true}).isDisabled(),'Profile unlock disabled while AI pending');
 await page.getByRole('button',{name:'修改資料',exact:true}).waitFor({state:'visible'});
 await page.getByText('UI mock response only; not live OpenAI evidence.',{exact:true}).waitFor();
 must(await page.getByLabel('年齡',{exact:true}).inputValue()==='16','Delayed response preserves confirmed profile');
 await page.unroute('**/api/chat');
 await page.getByLabel('描述你的服務條件').fill('這是無金鑰測試');
 await page.getByRole('button',{name:'傳送',exact:true}).click();
 await page.getByText('尚未設定 OpenAI API 金鑰；可先使用合成角色與規則媒合。',{exact:true}).waitFor();
 must(await page.getByLabel('描述你的服務條件').inputValue()==='這是無金鑰測試','Missing API key error keeps user input');
 await page.getByRole('button',{name:'活動目錄',exact:true}).click();
 must(await page.locator('.catalog-card').count()===12,'Catalogue lists 12 synthetic activities');
 await page.getByRole('button',{name:'查看條件',exact:true}).first().click();
 await page.getByRole('dialog').waitFor();
 await page.keyboard.press('Escape');
 must(await page.getByRole('dialog').count()===0,'Escape closes native dialog');
 await page.getByRole('button',{name:'Switch to English'}).click();
 must(await page.getByRole('heading',{name:'After-school English reading',exact:true}).count()===1,'English activity text is translated');
 const sizes=[320,375,768,1440];
 for(const width of sizes){await page.setViewportSize({width,height:900});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);must(!overflow,`English catalogue fits ${width}px`);}
 await page.getByRole('button',{name:'Find a match',exact:true}).click();
 for(const width of sizes){await page.setViewportSize({width,height:900});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);must(!overflow,`English advisor fits ${width}px`);}
 await page.getByRole('button',{name:'切換繁體中文'}).click();
 for(const width of sizes){await page.setViewportSize({width,height:900});const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);must(!overflow,`Chinese advisor fits ${width}px`);}
 await page.setViewportSize({width:375,height:900});
 await page.evaluate(()=>window.scrollTo(0,0));
 page.off('pageerror',captureError); must(pageErrors.length===0,'No uncaught browser errors');
 return {passed:checks.length,checks,liveModelCalls:0,modelReplyTest:'mocked browser response, not OpenAI evidence'};
}
