const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1366,height:900}});let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(process.env.GAME_URL||'http://localhost:8765');await page.evaluate(()=>localStorage.clear());await page.reload();
 await page.evaluate(()=>{S.money=10000;S.promotion=3;renderUI()});
 await page.locator('[data-id=promotion]').click();assert(await page.locator('#routesModal').isVisible());
 await page.locator('[data-route=bus]').click();assert.equal(await page.evaluate(()=>S.bus),1);
 await page.locator('#closeRoutes').click();await page.reload();assert.equal(await page.evaluate(()=>S.bus),1,'route persists');
 await page.evaluate(()=>{queue=0;transportClock=11.95});await page.waitForTimeout(500);assert(await page.evaluate(()=>queue)>10,'bus delivers visitors');
 await page.evaluate(()=>{speed=14;queue=100});await page.waitForTimeout(2500);assert(await page.evaluate(()=>flung.length)>0,'fast door flings visitors');
 let before=await page.evaluate(()=>speed);const g=await page.evaluate(()=>geo());let x=g.x,y=g.y,r=g.r*.7;
 await page.mouse.move(x+r,y);await page.mouse.down();for(let i=1;i<=12;i++){let a=-i*Math.PI/24;await page.mouse.move(x+Math.cos(a)*r,y+Math.sin(a)*r*.58)}await page.mouse.up();
 assert(await page.evaluate(()=>speed)<before,'turning backwards brakes the door');
 await page.evaluate(()=>{S.total=HUMANITY-1;S.ended=false;queue=10;admit(5)});assert.equal(await page.evaluate(()=>S.total),8200000000,'ending caps the first run');assert(await page.locator('#endingModal').isVisible());await page.locator('#endless').click();
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert(await page.locator('[data-id=promotion]').isVisible());
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: routes, transport arrivals, fling, reverse braking and mobile layout');
})().catch(e=>{console.error(e);process.exit(1)});
