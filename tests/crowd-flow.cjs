const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});await page.goto(process.env.GAME_URL||'http://localhost:8765');
 const result=await page.evaluate(()=>{
  const farLeft=crowdPathPoint(ENTRY,.6,-1,.2,.3),farRight=crowdPathPoint(ENTRY,.6,1,.7,.7),nearLeft=crowdPathPoint(ENTRY,.01,-1,.2,.3),nearRight=crowdPathPoint(ENTRY,.01,1,.7,.7);
  const shaderPathErrors=[.17,.49,.81].flatMap(flow=>[-1,1].map(lane=>{let phase=.37,spread=.68,edge=.5+.28*Math.sin(flow*12.56+1.2)+.12*Math.sin(flow*31.4+2.4),bend=.5+.38*Math.sin(flow*8.8+3.2)+.12*Math.cos(flow*22+1.8),along=flow*3.55,split=Math.min(1,flow*10,(1-flow)*3),side=(lane*flow*(1.2+edge*.35)+(spread-.5)*flow*.8+(bend-.5)*flow*.35+Math.sin(flow*8.4+phase)*.06*flow)*split,expected={x:ENTRY.x*along+ENTRY.y*side,y:ENTRY.y*along-ENTRY.x*side},actual=crowdPathPoint(ENTRY,flow,lane,phase,spread);return Math.hypot(actual.x-expected.x,actual.y-expected.y)}));
  queue=1000;people=[];spawnCredit=0;specialQueue=[];arrivalSources=[];crowdSpawnSerial=0;S.meta.branch=0;S.meta.site='main';
  spawnVisitor();const first=people[0],firstExpected=crowdVisitorPoint(guestEntry(first),first.pathDirection,first.pathProgress,first.flowLane,first.phase,first.flowSpread,first.pathLength),firstStart={x:first.x,y:first.y,progress:first.pathProgress,lane:first.flowLane};
  spawnVisitor();const second=people[1],secondStart={x:second.x,y:second.y,lane:second.flowLane};
  const source={type:'subway',remaining:1,x:-1.65,y:.64,entrySide:0};queue=100;people=[];arrivalSources=[source];spawnVisitor();let subway=people[0],subwayExpected=crowdVisitorPoint(guestEntry(subway),subway.pathDirection,subway.pathProgress,subway.flowLane,subway.phase,subway.flowSpread,subway.pathLength),sourceStartError=Math.hypot(subway.x-subwayExpected.x,subway.y-subwayExpected.y);
  queue=0;spawnCredit=0;people=[first];let a=INITIAL_DOOR_ANGLE,previous=first.pathProgress,monotonic=true;
  for(let i=0;i<160&&first.state==='approach';i++){simulateCrowd(.016,a,.8);a+=.8*.016;if(first.state==='approach'){if(first.pathProgress>previous+1e-9)monotonic=false;previous=first.pathProgress}}
  for(let i=0;i<480&&first.state==='inside'&&!Number.isInteger(first.doorBlade);i++){simulateCrowd(.016,a,.8);a+=.8*.016}
  return {farGap:Math.hypot(farLeft.x-farRight.x,farLeft.y-farRight.y),nearGap:Math.hypot(nearLeft.x-nearRight.x,nearLeft.y-nearRight.y),shaderPathError:Math.max(...shaderPathErrors),firstStartError:Math.hypot(firstStart.x-firstExpected.x,firstStart.y-firstExpected.y),sourceStartError,firstStart,secondStart,monotonic,finalProgress:first.pathProgress,state:first.state,collisions:first.collisions,attached:Number.isInteger(first.doorBlade)};
 });
 assert(result.farGap>.8,'the rear and foreground crowd lanes remain distinct midstream');assert(result.nearGap<result.farGap*.05,'both lanes converge at the same revolving-door entrance');
 assert(result.shaderPathError<1e-10,'the aggregate WebGL curve matches the path used by physical visitors');
 assert.equal(result.firstStartError,0,'a live visitor inherits the exact path used by the aggregate crowd');assert.equal(result.sourceStartError,0,'subway arrivals also begin on the visible approach path');assert.notEqual(result.firstStart.lane,result.secondStart.lane,'successive arrivals alternate between the two lanes');
 assert(result.monotonic&&result.finalProgress<1e-9,'the live visitor walks continuously down the shared path to the door');assert.equal(result.state,'inside','the visitor reaches the rotor from the shared crowd path');assert(result.collisions>0&&result.attached,`the entrance path hands the visitor into physical blade collision and carry: ${JSON.stringify(result)}`);
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: two crowd lanes converge into the door and hand off to physical visitor collision');
})().catch(e=>{console.error(e);process.exit(1)});
