'use strict';
const $ = s => document.querySelector(s);
const canvas = $('#scene'), ctx = canvas.getContext('2d');
const KEY = 'rounddoor-v2', HUMANITY = 8200000000;
const defaults = {money:0,total:0,promotion:0,gear:0,auto:0,door:0,blade:0,fee:0,group:0,rebirth:0,bus:0,train:0,plane:0,ended:false};
let S = {...defaults};
try { let old=JSON.parse(localStorage.getItem(KEY)); if(old && Number.isFinite(old.money)) S={...S,...old}; } catch (_) {}
let speed=0, angle=0, queue=12, credit=0, last=performance.now(), ui=0, drag=null, space=false, paused=false;
let fling=0, flingTimer=0, lastTotal=S.total, rate=0, particles=[], travelers=[], flung=[], vehicles=[], time=0, transportClock=0;
const upgrades=[
 {id:'promotion',name:'宣传',icon:'◖',base:10,scale:1.55,desc:'增加来客'},
 {id:'gear',name:'齿轮',icon:'⚙',base:20,scale:1.65,desc:'提高转动力'},
 {id:'auto',name:'自动驱动',icon:'◉',base:35,scale:1.7,desc:'自动转门'},
 {id:'door',name:'扩大门',icon:'⛶',base:65,scale:1.8,desc:'扩大容量'},
 {id:'rebirth',name:'重新开业',icon:'◉',desc:'获得旋转能量'},
 {id:'blade',name:'更换叶片',icon:'✣',base:100,scale:2,desc:'更换叶片形状'},
 {id:'fee',name:'入场费',icon:'▣',base:25,scale:1.65,desc:'提高收入'},
 {id:'group',name:'团体入场',icon:'★',base:150,scale:1.9,desc:'增加接待人数'}
];
const fmt=n=>n>=1e9?(n/1e9).toFixed(2)+'B':n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?(n/1000).toFixed(1)+'K':Math.floor(n).toLocaleString('zh-CN');
const price=u=>Math.floor(u.base*Math.pow(u.scale,S[u.id]));
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}}
function say(t){let n=$('#notice');n.textContent=t;n.style.display='block';clearTimeout(say.timer);say.timer=setTimeout(()=>n.style.display='none',1800)}
function renderUI(){
 $('#money').textContent=fmt(S.money); $('#total').textContent=fmt(S.total); $('#rate').textContent=fmt(rate);
 $('#percent').textContent=(S.total/HUMANITY*100).toFixed(6);
 $('#toolbar').innerHTML=upgrades.map((u,i)=>{
  let reb=u.id==='rebirth', routeMenu=u.id==='promotion'&&S.promotion>=3, c=reb?Math.floor(Math.sqrt(S.total/1000)):price(u), can=reb?c>=1:(routeMenu||S.money>=c);
  return `<div class="item ${reb?'rebirth':''}"><button data-id="${u.id}" title="${u.desc} · 等级 ${S[u.id]}" ${can?'':'disabled'} aria-label="${u.name}">${u.icon}</button><span class="num">${i+1}</span><span class="name">${u.name}</span><span class="cost">${reb?'◉ +'+c:(routeMenu?'路线':'◉ '+fmt(c))}</span></div>`;
 }).join('');
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>buy(b.dataset.id));
 $('#combo').style.display=flingTimer>0?'block':'none'; $('#combo').textContent='甩飞 × '+fmt(fling);
}
function buy(id){
 let u=upgrades.find(a=>a.id===id); if(!u)return;
 if(id==='promotion' && S.promotion>=3){openRoutes();return}
 if(id==='rebirth'){
  let reward=Math.floor(Math.sqrt(S.total/1000)); if(reward<1)return;
  if(!confirm(`重新开业并获得 ${reward} 点旋转能量？本轮升级和收入将重置。`))return;
  S={...defaults,rebirth:S.rebirth+reward}; queue=12; speed=0; credit=0; travelers=[]; flung=[];
  say('重新开业！永久收入加成 '+(S.rebirth*10)+'%');
 }else{
  let c=price(u); if(S.money<c)return; S.money-=c; S[id]++;
  say(u.name+' 升至 '+S[id]+' 级');
 }
 save(); renderUI();
}
function resize(){let d=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',resize); resize();
function geo(){
 let w=innerWidth,h=innerHeight, r=Math.min(w*.18,h*.22,180)*(1+Math.min(S.door,12)*.04);
 if(w<700)r=Math.min(w*.26,h*.17)*(1+Math.min(S.door,10)*.025);
 return {w,h,x:w*.5,y:h*.47,r};
}
function pos(e){let g=geo();return {a:Math.atan2((e.clientY-g.y)/.58,e.clientX-g.x),d:Math.hypot(e.clientX-g.x,(e.clientY-g.y)/.58)}}
canvas.onpointerdown=e=>{let p=pos(e);if(p.d<geo().r*1.3){drag=p.a;canvas.setPointerCapture(e.pointerId)}};
canvas.onpointermove=e=>{
 if(drag===null||paused)return;
 let p=pos(e),d=p.a-drag;if(d>Math.PI)d-=Math.PI*2;if(d< -Math.PI)d+=Math.PI*2;
 // Forward strokes drive the flywheel, backward strokes brake it.
 if(d>0)speed=Math.min(16,speed+d*(1.8+S.gear*.2)); else speed=Math.max(0,speed+d*(1.8+S.gear*.2));
 angle+=d*.35;drag=p.a;
};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();space=true}if(/^[1-8]$/.test(e.key))buy(upgrades[+e.key-1].id)});
addEventListener('keyup',e=>{if(e.code==='Space')space=false});
addEventListener('blur',()=>{space=false;drag=null});
const routes=[{id:'promotion',name:'步行访客',base:10,scale:1.55},{id:'bus',name:'公交车',base:150,scale:1.8},{id:'train',name:'列车',base:1500,scale:2},{id:'plane',name:'飞机',base:15000,scale:2.2}];
function openRoutes(){paused=true;$('#routesModal').classList.add('open');renderRoutes()}
function renderRoutes(){
 $('#routes').innerHTML=routes.map(r=>{let c=price(r);return `<button data-route="${r.id}" ${S.money<c?'disabled':''}>${r.name} · Lv.${S[r.id]}　◉ ${fmt(c)}</button>`}).join('');
 document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{let r=routes.find(v=>v.id===b.dataset.route),c=price(r);if(S.money>=c){S.money-=c;S[r.id]++;save();renderRoutes();renderUI();say(r.name+' 升级成功')}});
}
$('#endless').onclick=()=>{paused=false;last=performance.now();$('#endingModal').classList.remove('open')};
$('#closeRoutes').onclick=()=>{paused=false;last=performance.now();$('#routesModal').classList.remove('open')};
$('#pause').onclick=()=>{paused=true;$('#modal').classList.add('open')};
$('#resume').onclick=()=>{paused=false;last=performance.now();$('#modal').classList.remove('open')};
$('#reset').onclick=()=>{if(confirm('确定清除所有进度并重新开始？')){localStorage.removeItem(KEY);location.reload()}};
function ellipse(x,y,rx,ry,fill,stroke,w=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function line(x1,y1,x2,y2,width=1,color='#111'){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
function person(x,y,z=1,tilt=0,walk=0){
 ctx.save();ctx.translate(x,y);ctx.scale(z,z);ellipse(3,4,5,2.5,'#ddd');ctx.rotate(tilt);
 ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.lineCap='round';
 let step=Math.sin(walk)*2;line(-1,-3,-3-step,2,2);line(1,-3,3+step,2,2);line(-4,-9,-5+step,-4,1.8);line(4,-9,5-step,-4,1.8);
 ctx.fillStyle='#111';ctx.beginPath();ctx.roundRect(-4,-12,8,10,3);ctx.fill();ellipse(0,-15,4,4,'#111');ctx.restore();
}
const crowd=Array.from({length:1100},(_,i)=>({x:((i*73)%1103)/1103,y:((i*317)%1097)/1097,phase:i*.73}));
function wallSegment(x1,y1,x2,y2,height){
 ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineTo(x2,y2+height);ctx.lineTo(x1,y1+height);ctx.closePath();ctx.fillStyle='#e9e9e9';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#111';ctx.stroke();
 line(x1,y1-3,x2,y2-3,1.2);line(x1,y1-3,x1,y1,1);line(x2,y2-3,x2,y2,1);
}
function arcWall(x,y,r,start,end,height){
 ctx.beginPath();for(let i=0;i<=30;i++){let a=start+(end-start)*i/30,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.58;if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py)}
 for(let i=30;i>=0;i--){let a=start+(end-start)*i/30;ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.58+height)}
 ctx.closePath();ctx.fillStyle='#e7e7e7';ctx.fill();ctx.strokeStyle='#222';ctx.lineWidth=1.3;ctx.stroke();
 ctx.beginPath();ctx.ellipse(x,y,r,r*.58,0,start,end);ctx.strokeStyle='#111';ctx.lineWidth=2;ctx.stroke();
}
function draw(){
 let {w,h,x,y,r}=geo(), slope=.76;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
 // A single diagonal building wall meets the two sides of the door.
 wallSegment(0,y-x*slope,x-r*.71,y-r*.41,7);
 wallSegment(x+r*.71,y+r*.41,w,y+(w-x)*slope,7);
 let density=Math.min(crowd.length,Math.floor(15+queue*.8));
 // Walk-ins converge from the lower left; dense groups remain animated near the door.
 for(let i=0;i<density;i++){
  let p=crowd[i], spread=Math.min(3.4,1.2+Math.sqrt(density)/12);
  let along=.8+((p.x*spread-time*.05+spread*1000)%spread), across=(p.y-.5)*Math.min(2, .5+Math.sqrt(density)/20);
  let px=x-r*along+across*r*.45,py=y+r*along*.76+across*r*.45;
  let walk=time*5+p.phase;px+=Math.sin(walk)*1.4;py+=Math.cos(walk)*.7;
  person(px,py,Math.max(.38,Math.min(.8,r/175)),0,walk);
 }
 ellipse(x+5,y+13,r*1.02,r*.59,'#eee');ellipse(x,y,r,r*.58,'#fff');
 arcWall(x,y,r,Math.PI*.83,Math.PI*1.5,Math.max(12,r*.16));
 // Door leaves rise above the ground plane and rotate with the axle.
 let bladeCount=4+Math.min(4,Math.floor(S.blade/2)),height=Math.max(15,r*.19);
 for(let i=0;i<bladeCount;i++){
  let a=angle+i*Math.PI*2/bladeCount, ex=x+Math.cos(a)*r*.9,ey=y+Math.sin(a)*r*.52;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex,ey);ctx.lineTo(ex,ey-height); 
  if(S.blade>=3){let bend=(S.blade>=6?.32:.18)*r;ctx.quadraticCurveTo(x+(ex-x)*.45-Math.sin(a)*bend,y+(ey-y)*.45-Math.cos(a)*bend*.4-height,x,y-height)}
  else ctx.lineTo(x,y-height);
  ctx.closePath();ctx.fillStyle='#171717';ctx.fill();
 }
 for(let p of travelers){let tx=x+p.x*r,ty=y+p.y*r;person(tx,ty,Math.max(.42,r/190),0,time*7+p.phase)}
 ellipse(x,y-height*.25,7,4,'#fff','#111',1.5);ctx.fillStyle='#eee';ctx.fillRect(x-5,y-height*.75,10,height*.5);line(x-5,y-height*.75,x-5,y-height*.25,1);line(x+5,y-height*.75,x+5,y-height*.25,1);ellipse(x,y-height*.75,5,3,'#fff','#111',1.2);
 arcWall(x,y,r,Math.PI*1.83,Math.PI*2.5,Math.max(12,r*.16));
 for(let v of vehicles){
  let vx=w*(1-v.t/8),vy=h*.12+vx*.12;
  ctx.save();ctx.translate(vx,vy);ctx.rotate(.14);ctx.fillStyle='#fff';ctx.strokeStyle='#111';ctx.lineWidth=2;
  if(v.type==='plane'){
   ctx.beginPath();ctx.moveTo(-45,0);ctx.lineTo(-12,-5);ctx.lineTo(0,-21);ctx.lineTo(8,-21);ctx.lineTo(5,-5);ctx.lineTo(32,-4);ctx.quadraticCurveTo(48,0,32,4);ctx.lineTo(5,5);ctx.lineTo(8,21);ctx.lineTo(0,21);ctx.lineTo(-12,5);ctx.closePath();ctx.fill();ctx.stroke();
  }else{
   let length=v.type==='train'?110:70;
   ctx.beginPath();ctx.roundRect(-length/2,-14,length,25,5);ctx.fill();ctx.stroke();
   for(let j=-length/2+8;j<length/2-8;j+=15)ctx.strokeRect(j,-10,11,8);
   ellipse(-length/2+12,12,4,4,'#111');ellipse(length/2-12,12,4,4,'#111');
  }ctx.restore();
 }
 for(let p of flung)person(x+p.x*r,y+p.y*r,Math.max(.42,r/190),p.rot,0);
 for(let p of particles){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle='#fff';ctx.strokeStyle='#111';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(p.x-13,p.y-13,36,20,5);ctx.fill();ctx.stroke();ctx.fillStyle='#111';ctx.font='bold 11px system-ui';ctx.fillText(p.text,p.x-8,p.y+1)}ctx.globalAlpha=1;
}
function admit(n){
 n=Math.min(Math.floor(queue),n);if(!S.ended)n=Math.min(n,Math.max(0,HUMANITY-S.total));if(n<=0)return;queue-=n;S.total+=n;
 let income=n*(1+S.fee)*(1+S.rebirth*.1);S.money+=income;
 let g=geo();if(Math.random()<.45)particles.push({x:g.x+(Math.random()-.5)*g.r,y:g.y-g.r*.45,text:'+'+fmt(income),life:1});
 if(travelers.length<100)travelers.push({x:-.55,y:.42,phase:Math.random()*6});
 if(S.total>=HUMANITY&&!S.ended){S.ended=true;paused=true;save();$('#endingModal').classList.add('open')}
}
function tick(now){
 let dt=Math.min(.05,(now-last)/1000);last=now;
 if(!paused){
  time+=dt;if(space)speed=Math.min(16,speed+dt*(3+S.gear*.3));
  let target=Math.min(10,S.auto*.32);speed+=(target-speed)*Math.min(1,dt*.25);angle+=speed*dt;
  queue=Math.min(1e10,queue+dt*(.8*Math.pow(1.5,Math.min(S.promotion,45))));
  transportClock+=dt;if(transportClock>=12){transportClock-=12;
   for(let route of [{id:'bus',amount:25},{id:'train',amount:200},{id:'plane',amount:1500}])if(S[route.id]>0){let n=route.amount*Math.pow(1.5,Math.min(S[route.id]-1,45));queue=Math.min(1e10,queue+n);vehicles.push({type:route.id,t:0});say((route.id==='bus'?'公交车':route.id==='train'?'列车':'飞机')+'带来了 '+fmt(n)+' 位访客')}
  }
  vehicles=vehicles.filter(v=>v.t<8);for(let v of vehicles)v.t+=dt;
  credit+=speed*dt/(Math.PI*2)*(2+S.door)*Math.pow(2,Math.min(S.group,20));
  if(queue<1)credit=Math.min(credit,1);
  if(credit>=1&&queue>=1){let n=Math.min(Math.floor(credit),Math.floor(queue));credit-=n;admit(n)}
  // A fast door throws a portion of the waiting crowd out and they return to the queue.
  if(speed>9&&queue>=1&&Math.random()<dt*(speed-8)*.9){
   let n=Math.min(Math.floor(queue),Math.max(1,Math.floor((speed-8)*(1+S.door)*.2)));queue-=n;fling+=n;flingTimer=2;
   if(flung.length<60)flung.push({x:-.5,y:.3,vx:-.8-Math.random(),vy:-.8-Math.random(),rot:0,t:0,n});else queue+=n;
  }
  travelers=travelers.filter(p=>p.x<3);for(let p of travelers){p.x+=dt*.9;p.y-=dt*.52}
  flung=flung.filter(p=>{if(p.t>2){queue+=p.n;return false}return true});for(let p of flung){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*1.7;p.rot+=dt*8}
  particles=particles.filter(p=>p.life>0);for(let p of particles){p.y-=dt*25;p.life-=dt}
  if(flingTimer>0){flingTimer-=dt;if(flingTimer<=0)fling=0}
  ui+=dt;if(ui>.3){rate=(S.total-lastTotal)/ui*60;lastTotal=S.total;ui=0;renderUI()}draw();
 }
 requestAnimationFrame(tick);
}
setInterval(save,5000);renderUI();requestAnimationFrame(tick);
