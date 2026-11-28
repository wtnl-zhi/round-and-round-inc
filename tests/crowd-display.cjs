const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});await page.goto(process.env.GAME_URL||'http://localhost:8765');
 const layers=await page.evaluate(()=>{paused=true;people=[];settings.crowdLimit=1000000;queue=0;S.total=0;draw();let empty=canvas.toDataURL();queue=1e6;draw();let waiting=canvas.toDataURL();queue=0;S.total=1e6;draw();let admitted=canvas.toDataURL();queue=1e6;S.total=1e6;draw();let full=canvas.toDataURL();settings.crowdLimit=180;draw();let defaultDensity=canvas.toDataURL();return {dots:distantCrowd.length,waiting,admitted,both:full,defaultDensity,empty}});
 assert.equal(layers.dots,20000,'the distant crowd has a dense reusable point field');
 assert.notEqual(layers.waiting,layers.empty,'a large waiting crowd appears at the entrance');
 assert.notEqual(layers.admitted,layers.empty,'served people appear near the exit');
 assert.notEqual(layers.waiting,layers.admitted,'the two populations occupy opposite sides of the door');
 assert.notEqual(layers.both,layers.empty,'waiting and served crowds are rendered together');
 assert.notEqual(layers.defaultDensity,layers.both,'the 1,000,000 setting renders a denser aggregate crowd than the default');
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: dense waiting and admitted crowd fields render on separate sides');
})().catch(e=>{console.error(e);process.exit(1)});
