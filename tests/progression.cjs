const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1366,height:900}}), errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 await page.goto(process.env.GAME_URL||'http://localhost:8765');
 // A pre-workshop save is migrated once, preserving its existing bonus and progress.
 await page.evaluate(()=>localStorage.setItem('rounddoor-v2',JSON.stringify({money:500,total:100000,rebirth:7})));await page.reload();
 assert.equal(await page.evaluate(()=>S.meta.energy),7);assert.equal(await page.evaluate(()=>S.rebirth),7);assert.equal(await page.evaluate(()=>S.total),100000);
 await page.locator('[data-id=rebirth]').click();assert(await page.locator('#workshopModal').isVisible());
 await page.locator('#reopen').click();assert.equal(await page.evaluate(()=>S.meta.energy),17);assert.equal(await page.evaluate(()=>S.total),0);
 await page.locator('[data-perk=opening]').click();assert.equal(await page.evaluate(()=>S.meta.energy),15);assert.equal(await page.evaluate(()=>S.meta.perks.opening),1);
 await page.locator('#closeWorkshop').click();await page.reload();assert.equal(await page.evaluate(()=>S.meta.energy),15);assert.equal(await page.evaluate(()=>S.meta.perks.opening),1);
 // Opening funds are paid only when a new run starts, not again on reload.
 await page.evaluate(()=>{S.total=1000;save();renderUI()});await page.locator('[data-id=rebirth]').click();await page.locator('#reopen').click();assert.equal(await page.evaluate(()=>S.money),50);await page.locator('#closeWorkshop').click();await page.reload();assert.equal(await page.evaluate(()=>S.money),50);
 // Finishing a branch grants one point, records the run and offers a selectable contract and site.
 await page.evaluate(()=>{S.total=HUMANITY-1;S.runSeconds=121;S.upgradesBought=12;S.flungTotal=42;queue=10;admit(5)});
 assert.equal(await page.evaluate(()=>S.meta.points),3);assert.match(await page.locator('#endingRecord').innerText(),/2 分 1 秒/);assert.match(await page.locator('#endingRecord').innerText(),/获得 3 加盟点/);
 assert.deepEqual(await page.evaluate(()=>[trustPoints(48*60),trustPoints(48*60+1),trustPoints(80*60),trustPoints(80*60+1)]),[3,2,2,1],'franchise trust points follow the 48- and 80-minute thresholds');
 await page.locator('#chooseBranch').click();await page.locator('#legacyContractsDetails summary').click();await page.locator('[data-contract=opening]').click();assert.equal(await page.evaluate(()=>S.meta.points),2);
 await page.locator('[data-site=luxury]').click();await page.locator('#startBranch').click();
 assert.equal(await page.evaluate(()=>S.meta.site),'luxury');assert.equal(await page.evaluate(()=>S.meta.branch),2);assert.equal(await page.evaluate(()=>S.money),150);assert.equal(await page.evaluate(()=>S.total),0);
 await page.reload();assert.equal(await page.evaluate(()=>S.meta.site),'luxury');assert.equal(await page.evaluate(()=>S.meta.contracts.opening.enabled),true);
 // The different site and permanent fee perk affect actual receipts, not just labels.
 const receipt=await page.evaluate(()=>{S.meta.perks.fees=1;S.money=0;queue=10;admit(1);return {money:S.money,site:S.meta.site,fee:S.fee,rebirth:S.rebirth,festivalTime,total:S.total,ended:S.ended}});assert(Math.abs(receipt.money-1.8*1.2*1.7)<1e-8,JSON.stringify(receipt));
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: migration, reopening, energy spending, persistence, records, contracts and branch selection');
})().catch(e=>{console.error(e);process.exit(1)});
