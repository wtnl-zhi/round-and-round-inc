const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});await page.goto(process.env.GAME_URL||'http://localhost:8765');await page.evaluate(()=>localStorage.clear());await page.reload();
 const routes=await page.evaluate(()=>{
  S.meta.site='seaside';queue=12;people=[];arrivalSources=[];specialQueue=[];Math.random=()=>.25;spawnVisitor();let seaRight=people.pop();Math.random=()=>.75;spawnVisitor();let seaLeft=people.pop();
  S.meta.site='airport';queue=12;people=[];Math.random=()=>.2;spawnVisitor();let walker=people.pop();queue=12;Math.random=()=>.8;spawnVisitor();let heli=people.pop();Math.random=()=>.5;
  return {seaRight:seaRight.entrySide,seaLeft:seaLeft.entrySide,walker:{source:walker.source,side:walker.entrySide,deadline:walker.deadline,suitcase:walker.suitcase},heli:{source:heli.source,side:heli.entrySide,deadline:heli.deadline,suitcase:heli.suitcase}};
 });
 assert.equal(routes.seaRight,1);assert.equal(routes.seaLeft,-1,'seaside walk-ins enter from both directions');assert.equal(routes.walker.source,'walk');assert.equal(routes.walker.deadline,45);assert(routes.walker.suitcase);assert.equal(routes.heli.source,'helicopter','half of airport guests take the helicopter arrival path');assert.equal(routes.heli.deadline,45);assert(routes.heli.suitcase);
 const fare=await page.evaluate(()=>{S.meta.site='airport';S.meta.perks={};S.total=0;S.money=0;S.fee=0;S.rebirth=0;manualCranking=false;festivalTime=0;flingTimer=0;awardAdmission(1,{deadline:1});let onTime=S.money;S.total=0;awardAdmission(1,{deadline:0});return {onTime,late:S.money-onTime}});
 assert.equal(fare.onTime,1.5,'airport passenger meeting the boarding deadline pays 1.5x');assert.equal(fare.late,1,'expired boarding deadline removes the fare bonus');
 const luggage=await page.evaluate(()=>{flyingSuitcases=[];let p={x:-.5,y:.4,weight:1,suitcase:true,entrySide:1};startFlying(p,10);return {attached:p.suitcase,count:flyingSuitcases.length,entry:guestEntry(p)===ENTRY_RIGHT}});
 assert.equal(luggage.attached,false,'suitcase detaches when its owner is flung');assert.equal(luggage.count,1);assert(luggage.entry,'a flung passenger returns to the correct side');
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: seaside dual entrances, airport helicopter arrivals, boarding-fare deadline and flung luggage');
})().catch(e=>{console.error(e);process.exit(1)});
