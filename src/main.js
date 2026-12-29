import * as THREE from 'three';
const canvas=document.querySelector('#world'), scene=new THREE.Scene();
scene.background=new THREE.Color(0xb9ddec);scene.fog=new THREE.FogExp2(0xb9ddec,0.0034);
let renderer;
try {renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});} catch(e){document.querySelector('.intro').innerHTML='<h2>Graphics unavailable</h2><p>Enable WebGL in your browser and reload this file.</p>';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.15,1100);
scene.add(new THREE.HemisphereLight(0xfff4d9,0xb1d1bd,2.05));
const sun=new THREE.DirectionalLight(0xffe5bb,2.6);sun.position.set(100,190,85);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-200,right:200,top:200,bottom:-200,near:1,far:550});sun.shadow.bias=-0.0004;scene.add(sun);scene.add(sun.target);
let seed=107;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.84}));return mats.get(c);}
const boxGeo=new THREE.BoxGeometry(1,1,1), cylGeo=new THREE.CylinderGeometry(1,1,1,10), ballGeo=new THREE.IcosahedronGeometry(1,1), coneGeo=new THREE.ConeGeometry(1,1,4);
const batches=new Map(), dummy=new THREE.Object3D();
function stamp(geo,c,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,shadow=false){
 const key=geo.uuid+'|'+c+'|'+shadow;if(!batches.has(key))batches.set(key,{geo,c,shadow,matrices:[]});
 dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();batches.get(key).matrices.push(dummy.matrix.clone());
}
function box(c,x,y,z,a,b,d,ry=0,shadow=false){stamp(boxGeo,c,x,y,z,a,b,d,ry,0,0,shadow)}
function mesh(geo,c,parent=scene){let m=new THREE.Mesh(geo,mat(c));parent.add(m);return m;}
const grass=0x789b53, lawn=0x87a95d, road=0x555b60, curb=0xc7c3aa, cream=0xe4d1a6, red=0xa84d3b, trim=0xf3e2bb, glass=0x436878, dark=0x34484e;
box(grass,0,-.52,0,1500,1,1500);
box(lawn,0,-.025,0,240,.08,350);
const roads=[{x:0,z:5,w:13,d:310},{x:-76,z:0,w:12,d:205},{x:76,z:0,w:12,d:205},{x:0,z:102,w:164,d:12},{x:0,z:-97,w:164,d:12},{x:0,z:0,w:164,d:10}];
function inRoad(x,z,p=0){return roads.some(r=>Math.abs(x-r.x)<r.w/2+p&&Math.abs(z-r.z)<r.d/2+p)}
for(let r of roads)box(curb,r.x,.015,r.z,r.w+3,.06,r.d+3);
for(let r of roads)box(road,r.x,.06,r.z,r.w,.05,r.d);
for(let z=-145;z<155;z+=9)if(![-97,0,102].some(t=>Math.abs(t-z)<10))box(0xe8d79a,0,.094,z,.16,.012,3.6);
for(let x of [-76,76])for(let z=-90;z<98;z+=9)if(Math.abs(z)>10)box(0xe8d79a,x,.094,z,.14,.012,3.5);
for(let z of [-97,0,102])for(let x=-69;x<70;x+=9)if(Math.abs(x)>10)box(0xe8d79a,x,.095,z,3.5,.012,.14);
const obstacles=[], landmarks=[];
function sign(text,x,y,z,w,h,angle=0,bg='#264945',fg='#f1e7c4'){
 let c=document.createElement('canvas');c.width=1024;c.height=256;let ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,1024,256);ctx.strokeStyle=fg;ctx.lineWidth=7;ctx.strokeRect(12,12,1000,232);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 66px system-ui';ctx.fillText(text,512,132,950);
 let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;let s=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}));s.position.set(x,y,z);s.rotation.y=angle;scene.add(s);
}
function block(x,z,w,d,h,label,main=false){
 obstacles.push({x,z,w:w+1,d:d+1});landmarks.push({x,z,w,d,label});
 box(curb,x,.10,z,w+5,.17,d+5);box(cream,x,h/2+.2,z,w,h,d,0,true);
 box(red,x,.75,z,w+.5,1.2,d+.5);
 const floors=Math.round(h/4), step=h/floors;
 for(let f=0;f<floors;f++){
  let yy=1.8+f*step;
  box(trim,x,(f+1)*step+.12,z,w+.5,.22,d+.5);
  for(let xx=-w/2+2;xx<w/2-1;xx+=3.5){
   for(let side of [-1,1]){
    box(red,x+xx,yy,z+side*(d/2+.045),2.45,2.45,.12);
    box(glass,x+xx,yy+.05,z+side*(d/2+.12),2.05,2.05,.12);
    box(trim,x+xx,yy-.98,z+side*(d/2+.23),2.5,.16,.42);
   }
  }
  for(let zz=-d/2+2;zz<d/2-1;zz+=3.5)for(let side of [-1,1]){
   box(red,x+side*(w/2+.04),yy,z+zz,.12,2.45,2.45);
   box(glass,x+side*(w/2+.12),yy+.05,z+zz,.12,2.05,2.05);
  }
 }
 box(red,x,h+.35,z,w+1,.65,d+1,0,true);box(trim,x,h+.78,z,w+.6,.22,d+.6);
 box(dark,x,h+.92,z,w-1,.08,d-1);
 if(main){
  for(let side of [-1,1]){
   box(red,x+side*9,h/2+1,z+d/2+.5,3,h+2,2,0,true);
   box(trim,x+side*9,h+2,z+d/2+.5,3.7,.7,2.6);
  }
  box(red,x,4,z+d/2+1.3,17,1.1,4,0,true);
  box(glass,x,2.1,z+d/2+.19,8,4,.17);
  box(cream,x,h+2,z,15,3,15,0,true);
  stamp(coneGeo,red,x,h+6.3,z,12,6,12,Math.PI/4,0,0,true);
  sign('INVERTIS UNIVERSITY',x,h-1,z+d/2+.28,17,2.2,0,'#a84d3b','#fff0cf');
  for(let xx=-w/2+5;xx<w/2-4;xx+=5)if(Math.abs(xx)>12)box(0x425b69,x+xx,h+1.2,z-3,3.8,.18,5);
 }else{
  box(red,x,3.8,z+d/2+.8,7,.65,2.7,0,true);box(glass,x,1.9,z+d/2+.2,4,3.3,.15);
  sign(label.toUpperCase(),x,h-1,z+d/2+.25,Math.min(w-2,16),1.8);
 }
}
block(0,-137,72,24,20,'Academic Block',true);
block(-44,-50,38,24,15,'Library');block(44,-50,38,24,15,'Academic Block II');
block(-44,43,36,24,12,'Canteen');block(44,43,36,24,16,'Academic Block I');
function pillar(x,z){
 box(red,x,2.8,z,2.3,5.6,2.3,0,true);box(trim,x,5.6,z,2.9,.45,2.9);
 stamp(coneGeo,red,x,6.3,z,2,1.2,2,Math.PI/4);
 obstacles.push({x,z,w:2.5,d:2.5});
}
pillar(-10,145);pillar(10,145);
box(red,0,6.2,145,22,1.3,2.1,0,true);box(trim,0,7,145,23,.3,2.4);
sign('INVERTIS UNIVERSITY',0,6.15,146.08,17,1.15,0,'#a84d3b','#fff0cf');
for(let side of [-1,1]){
 for(let z=-163;z<=146;z+=8){
  box(red,side*132,1,z,.55,2,.55);box(trim,side*132,2.04,z,.75,.2,.75);
  box(0x607568,side*132,.7,z+4,.15,.15,8);box(0x607568,side*132,1.5,z+4,.15,.15,8);
 }
 for(let x=13;x<132;x+=7){
  box(red,side*x,1,145,.55,2,.55);box(0x607568,side*(x+3.5),.7,145,7,.15,.15);box(0x607568,side*(x+3.5),1.5,145,7,.15,.15);
 }
}
function tree(x,z){
 let h=3+rand()*2.8, r=1.5+rand()*1.5;
 stamp(cylGeo,0x765d40,x,h/2,z,.22,h,.22,0,0,0,true);
 let green=[0x4e7842,0x5c8848,0x70964c,0x628b43][Math.floor(rand()*4)];
 stamp(ballGeo,green,x,h+1,z,r,r*1.2,r,rand()*6,0,0,true);
 stamp(ballGeo,green,x+r*.6,h+.4,z+r*.2,r*.7,r*.8,r*.7,rand()*6,0,0,true);
 obstacles.push({x,z,w:.65,d:.65});
}
for(let i=0;i<450;i++){
 let x=(rand()-.5)*255,z=-160+rand()*300;
 if(inRoad(x,z,5)||landmarks.some(b=>Math.abs(x-b.x)<b.w/2+6&&Math.abs(z-b.z)<b.d/2+7))continue;
 if(Math.abs(x+109)<15&&Math.abs(z+35)<32)continue;
 tree(x,z);
}
// Sports ground and its markings
box(0x8baf62,-108,.07,-36,27,.12,53);
for(let x of [-120,-96])box(0xe3dfb9,x,.15,-36,.18,.02,49);
for(let z of [-60,-36,-12])box(0xe3dfb9,-108,.15,z,24,.02,.18);
let circle=new THREE.Mesh(new THREE.RingGeometry(3.8,4,48),mat(0xe3dfb9));circle.rotation.x=-Math.PI/2;circle.position.set(-108,.17,-36);scene.add(circle);
for(let z of [-59,-13]){
 for(let x of [-110.5,-105.5])box(trim,x,1.1,z,.14,2.2,.14);
 box(trim,-108,2.2,z,5.15,.14,.14);
}
for(let z=-83;z<133;z+=24)for(let x of [-9,9]){
 stamp(cylGeo,dark,x,2.7,z,.095,5.4,.095,0,0,0,true);
 box(dark,x,5.4,z,1,.23,.6);box(0xffdf98,x,5.27,z,.8,.07,.5);
}
// Planters and benches near academic entrance
for(let x of [-29,-20,20,29]){
 box(red,x,.4,-119,3.7,.7,1.5);stamp(ballGeo,0x648a47,x,.95,-119,1.6,.6,.65);
}
for(let z of [-80,-58,-34,20,65,85])for(let x of [-11,11]){
 box(0x886441,x,.65,z,1.6,.16,.65);
 for(let dx of [-.55,.55])box(dark,x+dx,.32,z,.12,.6,.5);
}
// Soft cloud clusters beyond the campus
for(let i=0;i<22;i++){
 let a=rand()*Math.PI*2, x=Math.cos(a)*260,z=Math.sin(a)*260,y=42+rand()*35;
 for(let j=0;j<4;j++)stamp(ballGeo,0xeaf1ed,x+j*5,y+rand()*2,z+rand()*4,7+rand()*5,2+rand()*2,5+rand()*3);
}
for(let b of batches.values()){
 let m=new THREE.InstancedMesh(b.geo,mat(b.c),b.matrices.length);
 b.matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.castShadow=b.shadow;m.receiveShadow=true;scene.add(m);
}
function part(parent,geo,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
 let m=mesh(geo,c,parent);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);m.castShadow=true;return m;
}
function B(p,c,x,y,z,a,b,d){return part(p,boxGeo,c,x,y,z,a,b,d)}
function wheel(p,x,y,z,r,w){
 part(p,cylGeo,0x24292b,x,y,z,r,w,r,0,0,Math.PI/2);
 part(p,cylGeo,0x9ba8a6,x,y,z,r*.53,w+.015,r*.53,0,0,Math.PI/2);
}
function rider(p,seated=false){
 let y=seated?.23:0;
 part(p,ballGeo,0xb97d55,0,1.61+y,0,.19,.23,.19);
 part(p,ballGeo,0x29352e,0,1.76+y,.025,.20,.13,.20);
 B(p,0x3c6874,0,1.19+y,0,.44,.53,.25);
 for(let s of [-1,1]){
  let arm=B(p,0xb97d55,s*.29,1.14+y,seated?-.17:0,.13,.51,.13);
  if(seated)arm.rotation.x=.8;else {arm.userData.swing=s;arm.userData.limb=true;}
  let leg=B(p,0x313e50,s*.13,.56+y,0,.17,.65,.2);
  if(seated)leg.rotation.x=-.85;else {leg.userData.swing=-s;leg.userData.limb=true;}
  B(p,0x303632,s*.13,seated?.38:.15,seated?-.25:-.06,.18,.13,.32);
 }
}
const models={};
models.walk=new THREE.Group();rider(models.walk);
models.bike=new THREE.Group();
{
 let p=models.bike;
 wheel(p,0,.42,-.85,.4,.16);wheel(p,0,.42,.82,.4,.2);
 B(p,red,0,.65,.05,.22,.25,1.4);
 let tank=part(p,ballGeo,0xb83f31,0,.94,-.18,.28,.24,.43);
 B(p,0x252b2a,0,1,.35,.43,.13,.64);
 let fork=B(p,0xa9b0a9,0,.78,-.72,.09,.8,.1);fork.rotation.x=-.23;
 B(p,dark,0,1.19,-.64,.78,.07,.08);
 part(p,ballGeo,0xffe4a2,0,1.03,-.79,.17,.16,.13);
 let r=new THREE.Group();r.position.set(0,.15,.22);p.add(r);rider(r,true);
}
models.car=new THREE.Group();
{
 let p=models.car;
 B(p,0x326d89,0,.68,0,1.8,.65,3.7);
 B(p,0x326d89,0,1.13,.12,1.63,.57,1.95);
 B(p,glass,0,1.42,.1,1.52,.54,1.66);
 B(p,0x326d89,0,1.72,.12,1.62,.14,1.75);
 for(let s of [-1,1]){
  for(let z of [-1.16,1.16])wheel(p,s*.88,.39,z,.36,.23);
  B(p,0xffe9a5,s*.59,.76,-1.87,.46,.22,.08);
  B(p,red,s*.64,.76,1.87,.32,.2,.08);
 }
}
models.auto=new THREE.Group();
{
 let p=models.auto;
 B(p,0x39835c,0,.6,.1,1.35,.64,2.5);
 wheel(p,0,.33,-1.02,.32,.2);for(let s of [-1,1])wheel(p,s*.66,.33,.91,.32,.2);
 B(p,0xe4b840,0,1.05,-.78,1.22,.48,.55);
 B(p,glass,0,1.48,-.84,1.08,.5,.08);
 B(p,0xe4b840,0,1.93,.04,1.42,.18,2.27);
 for(let s of [-1,1])for(let z of [-.85,.98])B(p,dark,s*.63,1.48,z,.08,.85,.08);
 B(p,0x324b42,0,.98,.58,1.15,.18,.68);
 part(p,ballGeo,0xffe8ac,0,.92,-1.13,.16,.16,.1);
}
Object.values(models).forEach(m=>scene.add(m));
let mode='walk',pos=new THREE.Vector3(0,0,128),heading=0,velocity=0,orbit=0,pitch=.33,first=false,started=false,drag=false,lastX=0,lastY=0;
let keys=new Set(), cameraHelp=true;
function selectMode(m){
 if(!models[m])return;
 mode=m;velocity=0;
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));
 Object.entries(models).forEach(([k,v])=>v.visible=k===m);
}
selectMode('walk');
document.querySelector('#modes').addEventListener('click',e=>{let b=e.target.closest('[data-mode]');if(b)selectMode(b.dataset.mode)});
document.querySelector('#start').onclick=()=>{started=true;document.querySelector('#intro').hidden=true;canvas.focus()};
function reset(){pos.set(0,0,128);heading=0;velocity=0;orbit=0;pitch=.33;first=false;}
window.addEventListener('keydown',e=>{
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(!started){if(e.code==='Enter')document.querySelector('#start').click();return;}
 keys.add(e.code);if(e.repeat)return;
 if(['Digit1','Digit2','Digit3','Digit4'].includes(e.code))selectMode(['walk','bike','car','auto'][Number(e.code.slice(-1))-1]);
 if(e.code==='KeyR')reset();
 if(e.code==='KeyC'){first=!first;orbit=0;}
 if(e.code==='KeyH'){cameraHelp=!cameraHelp;document.querySelector('.help').style.display=cameraHelp?'':'none';}
 if(e.code==='Escape'){keys.clear();started=false;document.querySelector('#intro').hidden=false;}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();drag=false;});
canvas.addEventListener('pointerdown',e=>{if(!started)return;drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag)return;orbit-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.004,.09,1.08);lastX=e.clientX;lastY=e.clientY;});
canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
document.querySelectorAll('[data-key]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};
 b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key);
});
function blocked(x,z){
 let radius=mode==='walk'?.36:mode==='bike'?.7:1.05;
 if(x<-129||x>129||z<-163||z>151)return true;
 return obstacles.some(o=>Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius);
}
const map=document.querySelector('#map'),ctx=map.getContext('2d');
function drawMap(){
 const W=map.width,H=map.height, sc=.87, X=x=>W/2+x*sc,Y=z=>H/2+z*sc;
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#486746';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#969385';for(let r of roads)ctx.fillRect(X(r.x-r.w/2),Y(r.z-r.d/2),r.w*sc,r.d*sc);
 ctx.fillStyle='#d7b68c';for(let b of landmarks)ctx.fillRect(X(b.x-b.w/2),Y(b.z-b.d/2),b.w*sc,b.d*sc);
 ctx.fillStyle='#85a95c';ctx.fillRect(X(-121),Y(-62),26*sc,52*sc);
 ctx.save();ctx.translate(X(pos.x),Y(pos.z));ctx.rotate(-heading);
 ctx.fillStyle='#e2ff92';ctx.strokeStyle='#18312a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,7);ctx.lineTo(0,4);ctx.lineTo(-7,7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
const clock=new THREE.Clock(), target=new THREE.Vector3(),desired=new THREE.Vector3(),dir=new THREE.Vector3();
function frame(){
 requestAnimationFrame(frame);let dt=Math.min(clock.getDelta(),.05);
 if(started){
  let has=(...ks)=>ks.some(k=>keys.has(k));
  let forward=(has('KeyW','ArrowUp')?1:0)-(has('KeyS','ArrowDown')?1:0);
  let turn=(has('KeyD','ArrowRight')?1:0)-(has('KeyA','ArrowLeft')?1:0);
  let boost=has('ShiftLeft','ShiftRight');
  let max={walk:boost?7:3.8,bike:boost?23:15,car:boost?25:16,auto:boost?12:9}[mode];
  let goal=forward*(forward<0?max*.42:max);
  let accel=mode==='walk'?25:mode==='bike'?8:6;
  velocity+=THREE.MathUtils.clamp(goal-velocity,-accel*dt,accel*dt);
  if(mode==='walk')heading+=turn*2.2*dt;
  else heading+=turn*Math.min(1,Math.abs(velocity)/3)*(mode==='bike'?1.5:1.25)*Math.sign(velocity)*dt;
  let nx=pos.x+Math.sin(heading)*velocity*dt,nz=pos.z-Math.cos(heading)*velocity*dt;
  if(!blocked(nx,pos.z))pos.x=nx;else velocity*=.55;
  if(!blocked(pos.x,nz))pos.z=nz;else velocity*=.55;
  if(!drag&&!first)orbit*=Math.exp(-dt*1.7);
 }
 Object.values(models).forEach(m=>{m.position.copy(pos);m.rotation.y=-heading;});
 let m=models[mode];m.position.y=.11+(mode==='walk'&&Math.abs(velocity)>.2?Math.abs(Math.sin(performance.now()*.009))*.035:0);
 if(mode==='walk')models.walk.traverse(o=>{
  if(o.userData.limb)o.rotation.x=o.userData.swing*Math.sin(performance.now()*.012)*Math.min(1,Math.abs(velocity)/2)*.42;
 });
 let ang=heading+orbit;
 if(first){
  camera.position.set(pos.x+Math.sin(heading)*.3,mode==='walk'?1.75:mode==='bike'?1.65:1.55,pos.z-Math.cos(heading)*.3);
  dir.set(Math.sin(ang)*Math.cos(pitch-.33),-Math.sin(pitch-.33),-Math.cos(ang)*Math.cos(pitch-.33));camera.lookAt(camera.position.clone().add(dir));m.visible=false;
 }else{
  m.visible=true;
  let distance=mode==='walk'?5.2:mode==='bike'?6.5:8.5;
  target.set(pos.x,mode==='walk'?1.25:1.05,pos.z);
  desired.set(pos.x-Math.sin(ang)*distance*Math.cos(pitch),target.y+distance*Math.sin(pitch)+1,pos.z+Math.cos(ang)*distance*Math.cos(pitch));
  // Keep the camera in front of building walls
  for(let t=.1;t<=1;t+=.1){
   let x=target.x+(desired.x-target.x)*t,z=target.z+(desired.z-target.z)*t;
   if(landmarks.some(b=>Math.abs(x-b.x)<b.w/2+.4&&Math.abs(z-b.z)<b.d/2+.4)){
    desired.lerpVectors(target,desired,Math.max(.08,t-.15));break;
   }
  }
  camera.position.lerp(desired,1-Math.exp(-dt*10));camera.lookAt(target.x+Math.sin(ang)*4,target.y+.25,target.z-Math.cos(ang)*4);
 }
 document.querySelector('#speed').textContent=Math.round(Math.abs(velocity)*3.6);
 let nearest=landmarks.reduce((a,b)=>Math.hypot(pos.x-b.x,pos.z-b.z)<Math.hypot(pos.x-a.x,pos.z-a.z)?b:a);
 document.querySelector('#location').textContent='● '+(pos.z>115?'Main Gate':Math.hypot(pos.x-nearest.x,pos.z-nearest.z)<36?nearest.label:'Campus Roads');
 drawMap();renderer.render(scene,camera);
}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
camera.position.set(0,5,138);frame();
