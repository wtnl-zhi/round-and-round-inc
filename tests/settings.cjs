const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});await page.goto(process.env.GAME_URL||'http://localhost:8765');await page.evaluate(()=>localStorage.clear());await page.reload();
 const initialRadius=await page.evaluate(()=>geo().r);assert.equal(await page.evaluate(()=>audioContext),null,'music waits for a user gesture');await page.locator('#pause').click();await page.waitForFunction(()=>musicUnlocked&&audioContext?.state==='running');await page.locator('#settingsButton').click();assert(await page.locator('#settingsModal').isVisible());assert.equal(await page.locator('#crowdLimit').inputValue(),'200000','reference-like crowd density is selected by default');assert.equal(await page.locator('#musicVolume').inputValue(),'28','music starts at a quiet, adjustable level');
 await page.locator('#musicVolume').fill('0');assert.equal(await page.locator('#musicVolumeValue').innerText(),'0%');assert.equal(await page.evaluate(()=>musicTimer),0,'zero volume stops the music scheduler');await page.locator('#musicVolume').fill('42');assert(await page.evaluate(()=>musicTimer>0),'raising volume resumes the music');
 assert.equal(await page.locator('#rotationAssist').isChecked(),true,'rotation assist is enabled by default');await page.locator('#rotationAssist').uncheck();assert.equal(await page.locator('#followLastGuest').isChecked(),true,'the last-guest camera follows by default');await page.locator('#followLastGuest').uncheck();const light=await page.screenshot();await page.selectOption('#themeSelect','dark');const dark=await page.screenshot();assert.notDeepEqual(dark,light,'dark theme changes the rendered appearance');assert.match(await page.locator('body').evaluate(e=>getComputedStyle(e).filter),/invert\(1\)/);
 await page.locator('#brightness').fill('80');assert.equal(await page.locator('#brightnessValue').innerText(),'80%');
 await page.locator('#zoom').fill('130');assert.equal(await page.locator('#zoomValue').innerText(),'130%');assert(Math.abs(await page.evaluate(()=>geo().r)-initialRadius*1.3)<1e-7);
 await page.selectOption('#crowdLimit','60');let counts=await page.evaluate(()=>{queue=1000;people=[];specialQueue=[];arrivalSources=[];for(let i=0;i<250;i++)spawnVisitor();return people.length});assert.equal(counts,60,'limit caps new simulated visitors');
 await page.selectOption('#crowdLimit','180');counts=await page.evaluate(()=>{for(let i=0;i<250;i++)spawnVisitor();return people.length});assert.equal(counts,180,'raising limit allows more visitors');
 await page.selectOption('#crowdLimit','800');counts=await page.evaluate(()=>{people=[];queue=1000;for(let i=0;i<900;i++)spawnVisitor();return people.length});assert.equal(counts,800,'high-load setting matches the reference crowd size');
 await page.selectOption('#crowdLimit','60');counts=await page.evaluate(()=>{for(let i=0;i<10;i++)spawnVisitor();return people.length});assert.equal(counts,800,'lowering limit does not delete existing people');
 await page.selectOption('#crowdLimit','1500');counts=await page.evaluate(()=>{people=[];queue=10000;for(let i=0;i<1700;i++)spawnVisitor();return people.length});assert.equal(counts,1500,'a selected limit of 1500 caps the simulated visitors');
 await page.selectOption('#crowdLimit','2000');counts=await page.evaluate(()=>{people=[];queue=10000;for(let i=0;i<2200;i++)spawnVisitor();return people.length});assert.equal(counts,2000,'the optimized physics cap stays within the measured frame budget');
 await page.selectOption('#crowdLimit','5000');counts=await page.evaluate(()=>{people=[];queue=10000;for(let i=0;i<5100;i++)spawnVisitor();return people.length});assert.equal(counts,5000,'raising the crowd limit to 5000 also raises the real collision population');
 await page.selectOption('#crowdLimit','10000');counts=await page.evaluate(()=>{people=[];queue=20000;for(let i=0;i<10100;i++)spawnVisitor();return people.length});assert.equal(counts,10000,'the 10000 setting enables 10000 physical visitors');
 await page.selectOption('#crowdLimit','1000000');counts=await page.evaluate(()=>{people=[];queue=1000000;for(let i=0;i<10500;i++)spawnVisitor();return {people:people.length,setting:settings.crowdLimit}});assert.deepEqual(counts,{people:10000,setting:1000000},'the million-person visual setting keeps the expanded near-door collision population');
 await page.locator('#closeSettings').click();await page.locator('#resume').click();let g=await page.evaluate(()=>geo());await page.mouse.move(g.x,g.y);await page.mouse.wheel(0,-100);
 assert(Math.abs(await page.evaluate(()=>settings.zoom)-1.35)<1e-9,'wheel zooms game camera');await page.reload();
 const saved=await page.evaluate(()=>({theme:settings.theme,brightness:settings.brightness,zoom:settings.zoom,cap:settings.crowdLimit,rotationAssist:settings.rotationAssist,followLastGuest:settings.followLastGuest,musicVolume:settings.musicVolume,filter:getComputedStyle(document.body).filter}));
 assert.equal(saved.theme,'dark');assert.equal(saved.brightness,80);assert.equal(saved.zoom,1.35);assert.equal(saved.cap,1000000);assert.equal(saved.rotationAssist,false,'rotation assist persists across reloads');assert.equal(saved.followLastGuest,false,'last-guest camera preference persists across reloads');assert.equal(saved.musicVolume,42,'music volume persists across reloads');assert.match(saved.filter,/invert\(1\)/);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.deepEqual(errors,[]);
 await page.locator('#pause').click();await page.locator('#settingsButton').click();
 for(const width of [280,320,360]){
  await page.setViewportSize({width,height:568});
  const mobile=await page.evaluate(()=>({width:innerWidth,buttons:[...document.querySelectorAll('#toolbar .item button')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right}}),panel:document.querySelector('#settingsModal .panel').getBoundingClientRect().toJSON()}));
  assert(mobile.buttons.every((r,i)=>r.left>=0&&r.right<=mobile.width&&(!i||r.left>=mobile.buttons[i-1].right)),`compact toolbar buttons fit without overlap at ${width}px`);
  assert(mobile.panel.width<=mobile.width&&mobile.panel.height<=568,`settings remain inside the viewport at ${width}px`);
 }
 assert.deepEqual(errors,[]);
 await browser.close();console.log('PASS: dark theme, brightness, zoom, music volume, crowd limit, non-destructive lowering and persistence');
})().catch(e=>{console.error(e);process.exit(1)});
