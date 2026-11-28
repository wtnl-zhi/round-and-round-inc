const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});await page.goto(process.env.GAME_URL||'http://localhost:8765');
 const capture=async(queue,total,limit=1000000)=>{await page.evaluate(v=>{paused=true;people=[];settings.crowdLimit=v.limit;queue=v.queue;S.total=v.total;draw()}, {queue,total,limit});return page.screenshot({animations:'disabled'})};
 const empty=await capture(0,0),waiting=await capture(1000000,0),admitted=await capture(0,1000000),both=await capture(1000000,1000000),maxSubmitted=await page.evaluate(()=>crowdPointCount),defaultDensity=await capture(1000000,1000000,200000),renderer=await page.evaluate(()=>({fallbackSprites:distantCrowd.length,gpu:!!crowdRenderer,max:settings.crowdLimit})),defaultSubmitted=await page.evaluate(()=>crowdPointCount),lowDensity=await capture(1000000,1000000,800);
 assert.equal(renderer.fallbackSprites,20000,'the non-WebGL fallback keeps its bounded point field');
 assert.equal(renderer.max,200000,'the crowd limit controls the rendered population');
 assert.equal(maxSubmitted,renderer.gpu?2000000:40000,'the 1,000,000 setting submits one million visitors on each side when GPU rendering is available');
 assert.equal(defaultSubmitted,renderer.gpu?400000:40000,'the 200,000 default is drawn on each side when GPU rendering is available');
 assert.notDeepEqual(waiting,empty,'a large waiting crowd appears at the entrance');
 assert.notDeepEqual(admitted,empty,'served people appear near the exit');
 assert.notDeepEqual(waiting,admitted,'the two populations occupy opposite sides of the door');
 assert.notDeepEqual(both,empty,'waiting and served crowds are rendered together');
 assert.notDeepEqual(defaultDensity,lowDensity,'the default renders a denser crowd than the low-load setting');
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: dense waiting and admitted crowd fields render on separate sides');
})().catch(e=>{console.error(e);process.exit(1)});
