const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>1});
 await page.goto(process.env.GAME_URL||'http://localhost:8765');
 const order=await page.evaluate(()=>{
  paused=true;queue=0;people=[];
  const events=[],originalGuest=drawGuest,originalArcWall=arcWall,originalBladeOutline=bladeOutline;
  drawGuest=function(p,...args){if(p?.probe)events.push(`guest:${p.probe}`);return originalGuest.call(this,p,...args)};
  arcWall=function(...args){events.push('wall');return originalArcWall.apply(this,args)};
  bladeOutline=function(...args){if(!events.includes('blades'))events.push('blades');return originalBladeOutline.apply(this,args)};
  people=[
   {state:'inside',probe:'near',x:.42,y:.2,weight:1,phase:0,turn:0,collisions:1,special:'',species:''},
   {state:'inside',probe:'far',x:.58,y:-.2,weight:1,phase:0,turn:0,collisions:1,special:'',species:''}
  ];
  draw();
  return events.filter(event=>event==='wall'||event==='blades'||event.startsWith('guest:'));
 });
 assert.deepEqual(order,['wall','guest:far','blades','wall','guest:near'],'far-side passenger is behind the rotor and near-side passenger is in front');
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: far and near passenger depth layers around the revolving door');
})().catch(e=>{console.error(e);process.exit(1)});
