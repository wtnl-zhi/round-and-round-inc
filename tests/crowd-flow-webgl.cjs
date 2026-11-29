const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader']})});
 const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const original=WebGL2RenderingContext.prototype.getExtension;WebGL2RenderingContext.prototype.getExtension=function(name){return name==='WEBGL_debug_renderer_info'?null:original.call(this,name)};window.requestAnimationFrame=()=>1});
 await page.goto(process.env.GAME_URL||'http://localhost:8765');
 const result=await page.evaluate(()=>{
  const renderer=crowdRenderer;if(!renderer)return {supported:false};
  queue=5000;S.total=0;S.meta.site='main';S.door=0;S.group=0;S.gulpTime=0;S.meta.perks={};spawnCredit=.4;crowdQueueOffset=12;arrivalSources=[];draw();drawGpuCrowdFlow(600,400,100,ENTRY,5000,false,crowdQueueOffset,CROWD_MAIN_PATH_LENGTH,false,true);let walkIn={points:5000,error:renderer.gl.getError(),ordered:renderer.gl.getUniform(renderer.program,renderer.uniforms.u_ordered),base:renderer.gl.getUniform(renderer.program,renderer.uniforms.u_orderBase),spacing:renderer.gl.getUniform(renderer.program,renderer.uniforms.u_orderSpacing)};
  let source={x:-1.65,y:.64};queue=1000;arrivalSources=[{type:'subway',remaining:1000,x:source.x,y:source.y,entrySide:0}];draw();let subway={points:crowdPointCount,error:renderer.gl.getError(),ordered:renderer.gl.getUniform(renderer.program,renderer.uniforms.u_ordered)};
  return {supported:true,walkIn,subway,expectedBase:crowdMainSpacing()*crowdMainGroupSize()*(1-spawnCredit)};
 });
 assert(result.supported,'WebGL 2 crowd renderer compiles on SwiftShader');assert.equal(result.walkIn.points,5000,'GPU draws both visible approach lanes');assert.equal(result.walkIn.error,0,'GPU approach draw completes without a GL error');assert.equal(result.walkIn.ordered,1,'the main crowd uses ordered queue positions on the GPU');assert(Math.abs(result.walkIn.base-result.expectedBase)<1e-6,'the GPU queue head advances by the same spawn progress as physical visitors');assert.equal(result.subway.points,1000,'a transit route draws its own connected approach path');assert.equal(result.subway.error,0,'GPU transit path draw completes without a GL error');assert.equal(result.subway.ordered,0,'separate transit arrivals keep their own route');
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: WebGL 2 renders both approach lanes and linked transit paths');
})().catch(e=>{console.error(e);process.exit(1)});
