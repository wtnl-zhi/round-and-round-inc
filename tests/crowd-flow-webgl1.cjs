const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader']})});
 const page=await browser.newPage({viewport:{width:1200,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,...args){if(type==='webgl2')return null;return original.call(this,type,...args)};const extension=WebGLRenderingContext.prototype.getExtension;WebGLRenderingContext.prototype.getExtension=function(name){if(name==='WEBGL_debug_renderer_info')return null;return extension.call(this,name)};window.requestAnimationFrame=()=>1});
 await page.goto(process.env.GAME_URL||'http://localhost:8765');
 const result=await page.evaluate(()=>{
  const renderer=crowdRenderer;if(!renderer)return {supported:false};const {gl,program,uniforms:u}=renderer;
  paused=true;S.meta.site='main';S.total=0;queue=5000;settings.crowdLimit=50000;gl.viewport(0,0,crowdCanvas.width,crowdCanvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
  crowdPointCount=0;drawGpuCrowdFlow(600,400,100,ENTRY,5000,false,0,CROWD_MAIN_PATH_LENGTH,false,true);
  const walkIn={points:crowdPointCount,ordered:gl.getUniform(program,u.u_ordered),rear:gl.getUniform(program,u.u_backgroundRoute),queue:gl.getUniform(program,u.u_queueRoute),frontProgress:gl.getUniform(program,u.u_queueFrontEnd),rearProgress:gl.getUniform(program,u.u_queueRearStart),handoffProgress:gl.getUniform(program,u.u_queueHandoff),arcMap:Array.from({length:25},(_,index)=>gl.getUniform(program,gl.getUniformLocation(program,`u_queueArcMap[${index}]`))),error:gl.getError()},walkInIdentitySalt=gl.getUniform(program,u.u_identitySalt),routeMetrics=crowdMainQueueMetrics();
  gl.finish();const pixels=new Uint8Array(crowdCanvas.width*crowdCanvas.height*4);gl.readPixels(0,0,crowdCanvas.width,crowdCanvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);let lit=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>0)lit++;
  settings.crowdLimit=1000000;crowdPointCount=0;drawGpuCrowdFlow(600,400,100,ENTRY,1000000,false,0,CROWD_MAIN_PATH_LENGTH,false,true);gl.finish();
  return {supported:true,version:renderer.version,bufferBytes:gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE),walkIn,walkInIdentitySalt,routeMetrics,visiblePixels:lit,millionPoints:crowdPointCount,millionError:gl.getError(),millionQueueRoute:gl.getUniform(program,u.u_queueRoute)};
 });
 assert(result.supported,'WebGL 1 crowd renderer compiles when WebGL 2 is unavailable');
 assert.equal(result.version,1,'the browser uses the WebGL 1 renderer');
 assert.equal(result.bufferBytes,4000000,'the renderer has one stable ID for every supported crowd member');
 assert.equal(result.walkIn.points,5000,'WebGL 1 draws the visible foreground queue');assert.equal(result.walkIn.ordered,1,'the foreground queue keeps stable order');assert.equal(result.walkIn.rear,0,'the foreground route does not reset at the rear layer');assert.equal(result.walkIn.queue,1,'the foreground crowd uses the shared route');assert.equal(result.walkIn.error,0,'the connected route renders without WebGL errors');assert(Math.abs(result.walkIn.frontProgress-result.routeMetrics.frontProgress)<1e-6&&Math.abs(result.walkIn.rearProgress-result.routeMetrics.rearProgress)<1e-6&&Math.abs(result.walkIn.handoffProgress-result.routeMetrics.handoffProgress)<1e-6,'WebGL 1 receives the same route landmarks as the CPU simulation');assert(result.walkIn.arcMap.length>=25&&Math.abs(result.walkIn.arcMap[0])<1e-7&&Math.abs(result.walkIn.arcMap.at(-1)-1)<1e-6&&result.walkIn.arcMap.every((point,index,array)=>index===0||point>=array[index-1]),'WebGL 1 interpolates connector positions by arc length');
 assert.equal(result.walkInIdentitySalt,0,'all depth segments keep the same stable guest identity');
 assert(result.visiblePixels>0,'the connected queue writes visible silhouettes into the crowd layer');
 assert.equal(result.millionPoints,1000000,'WebGL 1 submits the selected one-million-person crowd');
 assert.equal(result.millionQueueRoute,1,'the one-million-person queue keeps the rear-to-front path');
 assert.equal(result.millionError,0,'the one-million-person draw completes without a WebGL error');
 assert.deepEqual(errors,[]);await browser.close();console.log('PASS: WebGL 1 draws one connected queue up to one million people');
})().catch(e=>{console.error(e);process.exit(1)});
