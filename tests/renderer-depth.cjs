const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1200,height:800},deviceScaleFactor:1}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
  await page.goto(process.env.GAME_URL||'http://localhost:8765');
  const result=await page.evaluate(()=>{
   const base={x:.2,y:.3,weight:1,phase:0},inside={...base,state:'inside'};
   const scale=guestScale(inside,100);
   const exits=[0,.01,.2,.55,1].map(exitProgress=>departingGuestScale({...inside,state:'exit',exitProgress},100));
   const flying=departingGuestScale({...inside,state:'flying',flewFromBlade:true},100);
   const riding=guestScale({...inside,doorBlade:0},100);
   const originalGuest=drawGuest,originalApproach=drawApproachGuest,originalDraw=drawDoorVisitors;
   const order=[],tilts=[];
   // Probe the actual transparent actor canvas rather than the order of calls
   // alone: a wall should cut off part of a rear visitor, not the front one.
   drawGuest=(p,x,y,scale,tilt)=>{order.push(p.tag);tilts.push(tilt);ctx.fillStyle='#000';ctx.fillRect(x-4,y-23,9,24)};
   drawApproachGuest=(...args)=>drawGuest(...args);
   const alpha=(x,y)=>actorCtx.getImageData(x,y,1,1).data[3];
   const depth=doorOcclusion(1200,800);
   depth.add([{x:70,y:100},{x:160,y:100}],28);
   const rear={p:{...inside,tag:'rear'},px:100,py:118,footY:118,scale:1,walk:0};
   const front={p:{...inside,state:'exit',tag:'front'},px:125,py:135,footY:135,scale:1,walk:0};
   actorCtx.clearRect(0,0,1200,800);
   drawDoorVisitors([front,rear],depth,0,0);
   const wall={rearHead:alpha(100,97),rearBody:alpha(100,106),frontBody:alpha(125,120)};
   const wallOrder=[...order]; order.length=0;
   const blade=doorOcclusion(1200,800);
   blade.add([{x:69,y:98},{x:164,y:101},{x:164,y:104},{x:69,y:101}],28);
   actorCtx.clearRect(0,0,1200,800);
   drawDoorVisitors([front,rear],blade,0,0);
   const panel={rearHead:alpha(100,97),rearBody:alpha(100,106),frontBody:alpha(125,120)};
   drawGuest=originalGuest; drawApproachGuest=originalApproach;
   // Integration: verify draw() submits all activity states AND the foreground
   // previews to the same renderer, with actual arc/leaf geometry.
   paused=true;queue=12;spawnCredit=0;crowdQueueOffset=0;
   people=[{...inside,state:'inside',tag:'inside'},
    {...base,state:'approach',tag:'approach',pathProgress:.35},
    {...base,state:'exit',tag:'exit',exitProgress:0},
    {...base,state:'flying',tag:'flying',rot:.9,jump:.15}];
   let full;
   drawDoorVisitors=function(visitors,geometry,...rest){
    full={states:visitors.map(v=>v.p.tag||'preview'),bins:geometry.bins.size,
     flyerUsesFeet:visitors.some(v=>v.p.state==='flying'&&v.footY>v.py)};
    return originalDraw(visitors,geometry,...rest);
   };
   draw();
   return {wall,panel,wallOrder,full,scale,riding,flying,exits};
  });
  assert.deepEqual(result.wall,{rearHead:255,rearBody:0,frontBody:255});
  assert.deepEqual(result.panel,{rearHead:255,rearBody:0,frontBody:255});
  assert.deepEqual(result.wallOrder,['rear','front'],'all near visitors sort by feet, not by status');
  for(const state of ['approach','inside','exit','flying','preview'])assert(result.full.states.includes(state),`main draw includes ${state}`);
  assert(result.full.bins>1&&result.full.flyerUsesFeet);
  assert.equal(result.exits[0],result.scale,'no size jump on the first exit frame');
  assert(result.exits[1]>.99*result.scale&&result.exits[2]<result.exits[1],'the guest shrinks gradually as they walk out');
  assert(Math.abs(result.exits[4]/result.scale-.42)<1e-9,'the far-away visitor reaches the intended size');
  assert.equal(result.flying,result.riding,'being flung retains the carried scale');
  assert.deepEqual(errors,[]);
  console.log('PASS: wall and blade pixel occlusion, correct visitor ordering and continuous exit/flying scales');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
