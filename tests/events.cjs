const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});await page.goto(process.env.GAME_URL||'http://localhost:8765');
 const negativeFrame=await page.evaluate(()=>{paused=false;rushTime=0;festivalTime=0;let oldLast=last;tick(last-10);return {rushTime,festivalTime,oldLast,last}});
 assert.equal(negativeFrame.rushTime,0);assert.equal(negativeFrame.festivalTime,0);assert.equal(negativeFrame.last,negativeFrame.oldLast,'out-of-order frame cannot rewind clock');
 const result=await page.evaluate(()=>{
  paused=true;S.money=0;S.total=20;S.fee=0;S.rebirth=0;S.meta.perks={};S.meta.site='main';queue=0;people=[];specialQueue=[];
  startEvent('courier');let queued=queue,spawned=spawnVisitor(),courier=people[0];
  let before=S.money;awardAdmission(1,courier);let timely=S.money-before;
  courier.remaining=0;before=S.money;awardAdmission(1,courier);let late=S.money-before;
  courier.state='flying';courier.flight=1.49;courier.vx=0;courier.vy=0;courier.rot=0;queue=0;simulateCrowd(.02,0,0);let returned=courier.state,returnedSpecial=courier.special;
  startEvent('festival');before=S.money;awardAdmission(1);let festival=S.money-before;
  rushTime=0;eventClock=0;eventIndex=0;updateEvents(45);let scheduled=rushTime;
  startEvent('guide');let groupQueued=specialQueue.some(p=>p.type==='guide');
  balloons=[{x:.25,y:.30,t:0}];let moneyBefore=S.money,queueBefore=queue;
  return {queued,spawned,special:courier.special,timely,late,returned,returnedSpecial,festival,scheduled,groupQueued,moneyBefore,queueBefore};
 });
 assert.equal(result.queued,1);assert(result.spawned);assert.equal(result.special,'courier');assert(result.timely>result.late,'only a timely courier pays a tip');
 assert.equal(result.returned,'approach');assert.equal(result.returnedSpecial,'courier','fling does not lose the special visitor');
 assert.equal(result.festival,1.5,'festival changes actual admission income');assert(result.scheduled>0,'rush hour schedules after the threshold');assert(result.groupQueued);
 await page.evaluate(()=>{paused=false});await page.mouse.click(300,240);const pop=await page.evaluate(()=>({n:balloons.length,money:S.money,queue,rushTime}));
 assert.equal(pop.n,0,'balloon responds to pointer');assert(pop.money>result.moneyBefore);assert(pop.queue>result.queueBefore);assert(pop.rushTime>0);
 const hit=await page.evaluate(()=>{let g=geo();balloons=[{x:.75,y:.2,t:0}];people=[{state:'flying',x:(g.w*.75-g.x)/g.r,y:(g.h*.2-g.y)/(g.r*.58),weight:1,phase:0,flight:0,vx:0,vy:0,rot:0}];let before=S.money;updateEvents(.01);return {n:balloons.length,reward:S.money-before}});
 assert.equal(hit.n,0,'flung person pops a balloon on contact');assert(hit.reward>0);
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: timed courier, fling return, festival, scheduled rush, guide and balloon rewards');
})().catch(e=>{console.error(e);process.exit(1)});
