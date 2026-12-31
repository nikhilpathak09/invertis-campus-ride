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
const mats=new Map();
function mat(c){
 if(!mats.has(c)){
  const glossy=[0x2465a5,0x202328,0xe5e8e4,0x52798a,0x9ba7ab,0x8c4b3c].includes(c);
  const glazing=[0x294350,0x436878].includes(c);
  mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:glazing?.22:glossy?.30:.84,metalness:glazing?.30:glossy?.22:0}));
 }
 return mats.get(c);
}
const boxGeo=new THREE.BoxGeometry(1,1,1), cylGeo=new THREE.CylinderGeometry(1,1,1,10), ballGeo=new THREE.IcosahedronGeometry(1,1), coneGeo=new THREE.ConeGeometry(1,1,4);
const batches=new Map(), dummy=new THREE.Object3D();
function stamp(geo,c,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,shadow=false){
 const key=geo.uuid+'|'+c+'|'+shadow;if(!batches.has(key))batches.set(key,{geo,c,shadow,matrices:[]});
 dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();batches.get(key).matrices.push(dummy.matrix.clone());
}
function box(c,x,y,z,a,b,d,ry=0,shadow=false){stamp(boxGeo,c,x,y,z,a,b,d,ry,0,0,shadow)}
function mesh(geo,c,parent=scene){let m=new THREE.Mesh(geo,mat(c));parent.add(m);return m;}
const grass=0x789b53, lawn=0x87a95d, road=0x66686a, curb=0xd3c5af, cream=0xe9d4b1, red=0xa84d3b, trim=0xf2dfc1, glass=0x436878, dark=0x34484e;
const steel=0x45565b,steelEdge=0x73868b,uniform=0x192329,skin=0xae7958;
box(grass,0,-.52,0,1800,1,1800);
box(lawn,0,-.025,-75,300,.08,530);
box(lawn,-35,-.025,231,150,.08,65);
// Approximate campus plan, north towards negative Z. Entrance is on the south edge.
const roads=[
 {x:0,z:195,w:900,d:16}, // public road outside campus
 {x:0,z:169,w:17,d:42}, // one common approach
 {x:2.5,z:154,w:57,d:10}, // turn left or right at the main entrance
 {x:-24,z:126,w:10,d:56}, // student approach beyond the left gate
 {x:30,z:126,w:10,d:56}, // bus approach beyond the right gate
 {x:3,z:119,w:53,d:9}, // connection to the entrance garden
 {x:-24,z:103,w:10,d:32},
 {x:-45,z:113,w:52,d:8}, // in front of Admin Office
 {x:-49,z:85,w:8,d:50}, // approach before Admin
 {x:-76,z:110,w:30,d:6}, // link to the curved road behind Admin
 {x:-65,z:36,w:18,d:8}, // AB-5 west-facing entrance
 {x:-2,z:96,w:8,d:38}, // side of E-Library
 {x:46,z:96,w:8,d:32}, // rear entrance of the E-Library / AB-4 building
 {x:65,z:6,w:22,d:8}, // Cafeteria approach
 {x:67,z:-50,w:26,d:8}, // AB-6 approach entrance
 {x:41,z:80,w:90,d:8}, // left of E-Library, towards AB-2
 {x:55,z:63,w:8,d:38}, // turn north from E-Library towards AB-2
 {x:61,z:49,w:16,d:8}, // AB-2 west-facing entrance
 {x:54,z:124,w:48,d:9}, // bus stand access
 {x:-43,z:127,w:6,d:32}, // Club 5500 exit towards the Admin road
 {x:-99,z:138,w:110,d:8}, // access along the covered parking
 {x:33,z:59,w:7,d:42}, // turn off the AB-2 road towards M Block
 {x:13,z:39,w:42,d:7}, // M Block entrance
 {x:3,z:132,w:47,d:22}, // paved area between the entrance lanes
 {x:0,z:218,w:13,d:46}, // crossing to the opposite parking
 {x:-25,z:224,w:50,d:9},
 {x:-75,z:8,w:11,d:100},
 {x:-45,z:57,w:65,d:10},
 {x:15,z:0,w:185,d:10},
 {x:-23,z:-201,w:10,d:40},
 {x:-23,z:-90,w:10,d:195},
 {x:55,z:-20,w:10,d:190},
 {x:15,z:-120,w:90,d:10},
 {x:20,z:-215,w:115,d:10},
 {x:68,z:-267,w:7,d:126},
 {x:-2,z:-285.5,w:115,d:5}, // behind University Block
 {x:-50,z:-291,w:7,d:78}, // west side of the football ground
 {x:9,z:-330,w:118,d:5}, // northern perimeter
 {x:-12,z:-251,w:80,d:7}, // University Block entrance
 {x:56,z:-238,w:42,d:6},
 {x:59,z:-212,w:34,d:6},
 {x:59,z:-188,w:34,d:6},
 {x:52.5,z:-145,w:17,d:6}, // Annapurna approach
 {x:-35,z:-48,w:27,d:7}, // Workshop & Incubation approach
 {x:-79.5,z:90,w:12,d:6}, // Admin rear entrance
 {x:-10,z:28,w:5,d:38}, // M Block ground walkway
 {x:-10,z:60,w:5,d:42}, // connect M Block to the campus loop
 {x:-24,z:84,w:28,d:7}, // loop back to Admin and AB-5
 {x:-24,z:88,w:7,d:9},
 {x:-2,z:-257,w:6,d:11} // University Block front door
];
// A gentle bend follows the back of the enlarged Admin building.
const rearCurve=new THREE.CatmullRomCurve3([
 new THREE.Vector3(-75,0,42),new THREE.Vector3(-79,0,55),
 new THREE.Vector3(-85,0,72),new THREE.Vector3(-86,0,91),
 new THREE.Vector3(-83,0,103),new THREE.Vector3(-76,0,110)
]);
const rearSamples=rearCurve.getPoints(90);
function inRoad(x,z,p=0){
 return roads.some(r=>Math.abs(x-r.x)<r.w/2+p&&Math.abs(z-r.z)<r.d/2+p)
  ||rearSamples.some(v=>Math.hypot(x-v.x,z-v.z)<3.8+p)
  ||northSamples.some(v=>Math.hypot(x-v.x,z-v.z)<3.8+p);
}
function rearRibbon(width,y,color){
 const vertices=[],indices=[];
 for(let i=0;i<=90;i++){
  const t=i/90,v=rearCurve.getPoint(t),d=rearCurve.getTangent(t);
  vertices.push(v.x-d.z*width/2,y,v.z+d.x*width/2,
                v.x+d.z*width/2,y,v.z-d.x*width/2);
  if(i<90){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
 }
 const g=new THREE.BufferGeometry();
 g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
 const m=new THREE.Mesh(g,mat(color));m.receiveShadow=true;scene.add(m);
}
const northCurve=new THREE.CatmullRomCurve3([
 new THREE.Vector3(55,0,-105),new THREE.Vector3(51,0,-139),
 new THREE.Vector3(43,0,-180),new THREE.Vector3(41,0,-215),
 new THREE.Vector3(34,0,-241),new THREE.Vector3(25,0,-251)
]);
const northSamples=northCurve.getPoints(90);
function northRibbon(width,y,color){
 const vertices=[],indices=[];
 for(let i=0;i<=90;i++){
  const t=i/90,v=northCurve.getPoint(t),d=northCurve.getTangent(t);
  vertices.push(v.x-d.z*width/2,y,v.z+d.x*width/2,
                v.x+d.z*width/2,y,v.z-d.x*width/2);
  if(i<90){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
 }
 const g=new THREE.BufferGeometry();
 g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
 const m=new THREE.Mesh(g,mat(color));m.receiveShadow=true;scene.add(m);
}
northRibbon(9,.045,curb);northRibbon(7,.115,road);
for(let i=4;i<87;i+=7){
 const v=northSamples[i],d=northCurve.getTangent(i/90);
 box(0xe8d79a,v.x,.13,v.z,.12,.014,2.4,Math.atan2(d.x,d.z));
}
rearRibbon(9,.045,curb);rearRibbon(7,.115,road);
for(let i=4;i<87;i+=7){
 const v=rearSamples[i],d=rearCurve.getTangent(i/90);
 box(0xe8d79a,v.x,.13,v.z,.12,.014,2.4,Math.atan2(d.x,d.z));
}
// Paved service areas between Club 5500, Admin and AB-5.
box(road,-86.5,.04,125.5,117,.05,33);
box(road,-56,.04,67.5,34,.05,35);
for(let r of roads)box(curb,r.x,.015,r.z,r.w+2.6,.06,r.d+2.6);
for(let r of roads){
 box(road,r.x,.06,r.z,r.w,.05,r.d);
 let vertical=r.d>r.w;
 for(let t=5;t<(vertical?r.d:r.w)-4;t+=9){
  let x=vertical?r.x:r.x-r.w/2+t,z=vertical?r.z-r.d/2+t:r.z;
  if(roads.some(o=>o!==r&&Math.abs(x-o.x)<o.w/2+2&&Math.abs(z-o.z)<o.d/2+2))continue;
  box(0xe8d79a,x,.095,z,vertical?.13:3.4,.012,vertical?3.4:.13);
 }
}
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
// Facade details based on the supplied campus photographs.
function glassEntrance(x,z,h){
 let front=z+.22;
 box(dark,x,h/2+.5,front,5.8,h,.18);
 box(glass,x,h/2+.5,front+.12,5.4,h-.3,.12);
 for(let xx of [-2.7,-1.35,0,1.35,2.7])box(0x263d43,x+xx,h/2+.5,front+.23,.075,h,.09);
 for(let yy=1;yy<h;yy+=2.5)box(0x263d43,x,yy,front+.24,5.5,.08,.09);
 let arch=new THREE.Mesh(new THREE.TorusGeometry(2.9,.35,8,24,Math.PI),mat(trim));
 arch.position.set(x,h+.25,front+.22);scene.add(arch);
 for(let side of [-1,1])box(trim,x+side*3.3,h/2+.5,front, .7,h+1,.8);
}
function entranceBlock(x,z,w,d,h,label,kind='glass'){
 block(x,z,w,d,h,label);
 glassEntrance(x,z+d/2,h-2);
 box(trim,x,4.4,z+d/2+1.7,9,.55,4,0,true);
 for(let dx of [-3.7,3.7])box(cream,x+dx,2.2,z+d/2+3,.38,4.4,.38);
 sign(label.toUpperCase(),x,4.45,z+d/2+3.74,7.8,1.1,0,'#f2dfc1','#8e3229');
 for(let dx=-w/2+3;dx<w/2-2;dx+=5){
  box(0x526c7d,x+dx,h+1.18,z-2,3.4,.16,4.3);
  box(0x8fa5ad,x+dx,h+1.28,z-2,.06,.03,4.3);
 }
 if(kind==='dome'){
  stamp(cylGeo,trim,x,h+1.6,z-1,4,1.5,4);
  let dome=new THREE.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2);
  stamp(dome,0xaebbb9,x,h+2.3,z-1,4,4,4,0,0,0,true);
  for(let i=0;i<12;i++){
   let a=i*Math.PI/6;
   stamp(ballGeo,0x758989,x+Math.cos(a)*3.8,h+2.7,z-1+Math.sin(a)*3.8,.15,1,.15);
  }
 }
 if(kind==='red')for(let dx of [-5,5])box(0xb43232,x+dx,h/2,z+d/2+.25,.65,h-1,.25);
}
function courtyard(x,z){
 // AB-2 has two projecting wings around a planted courtyard.
 block(x,z,36,11,16,'AB-2');
 block(x-14,z+14,8,19,16,'AB-2 West Wing');
 block(x+14,z+14,8,19,16,'AB-2 East Wing');
 box(lawn,x,.08,z+15,18,.1,19);
 box(curb,x,.15,z+15,3,.08,20);
 sign('AB-2',x,12,z+5.8,4,1.5,0,'#f2dfc1','#9a332b');
}
function angledBlock(x,z,r,h,label){
 let geo=new THREE.CylinderGeometry(1,1,1,3);
 stamp(geo,cream,x,h/2+.2,z,r,h,r,Math.PI/6,0,0,true);
 stamp(geo,trim,x,h+.3,z,r+.5,.5,r+.5,Math.PI/6);
 obstacles.push({x,z,w:r*1.7,d:r*1.9});
 landmarks.push({x,z,w:r*1.7,d:r*1.9,label});
 // Window panels along each face of the triangular blocks.
 for(let side=0;side<3;side++){
  let a=Math.PI/6+(side+.5)*Math.PI*2/3;
  let nx=Math.sin(a),nz=Math.cos(a),tx=Math.cos(a),tz=-Math.sin(a);
  for(let y=2;y<h-1;y+=4)for(let t=-r*.68;t<=r*.68;t+=3){
   box(glass,x+nx*(r/2+.06)+tx*t,y,z+nz*(r/2+.06)+tz*t,1.8,2,.12,a);
  }
 }
}
// Rotate a complete facade and its collision bounds around its center.
function rotateStructure(x,z,angle,create){
 const counts=new Map([...batches].map(([key,b])=>[key,b.matrices.length]));
 const childCount=scene.children.length, obstacleCount=obstacles.length, landmarkCount=landmarks.length;
 create();
 const transform=new THREE.Matrix4().makeTranslation(x,0,z)
  .multiply(new THREE.Matrix4().makeRotationY(angle))
  .multiply(new THREE.Matrix4().makeTranslation(-x,0,-z));
 for(const [key,b] of batches){
  for(let i=counts.get(key)||0;i<b.matrices.length;i++)b.matrices[i].premultiply(transform);
 }
 for(let i=childCount;i<scene.children.length;i++)scene.children[i].applyMatrix4(transform);
 for(const list of [obstacles,landmarks]){
  for(let i=list===obstacles?obstacleCount:landmarkCount;i<list.length;i++){
   const o=list[i],v=new THREE.Vector3(o.x,0,o.z).applyMatrix4(transform);
   o.x=v.x;o.z=v.z;
   if(Math.abs(Math.sin(angle))>.99)[o.w,o.d]=[o.d,o.w];
  }
 }
}
function faceBuilding(x,z,w,d,h,label,angle,kind='glass'){
 rotateStructure(x,z,angle,()=>entranceBlock(x,z,w,d,h,label,kind));
}
// Looking into campus from the road: Admin on the left, E-Library on the right.
faceBuilding(-65,92,32,22,12,'Admin Office',Math.PI/2,'red');
// A second connected wing and a gate opening onto the rear road.
faceBuilding(-65,68,10,22,12,'Admin Block',Math.PI/2,'red');
box(cream,-65,3,74.5,16,6,5,0,true);
box(trim,-65,6.1,74.5,16.5,.3,5.5);
obstacles.push({x:-65,z:74.5,w:16,d:5});
rotateStructure(-76,92,-Math.PI/2,()=>{
 glassEntrance(-76,92,8);
 box(trim,-76,4.4,93.5,9,.55,4,0,true);
 for(const dx of [-3.7,3.7])box(cream,-76+dx,2.2,95,.38,4.4,.38);
 sign('ADMIN BLOCK - REAR',-76,4.45,95.6,8.2,1.1,0,'#f2dfc1','#8e3229');
});
faceBuilding(15,96,24,14,12,'E-Library',-Math.PI/2,'glass');
// The rear wing shares its wall with E-Library at x=22.
faceBuilding(31,96,24,18,14,'AB-4',Math.PI/2,'red');
// The circular garden between the facing entrances.
const gardenX=-24,gardenZ=96;
const roundGeo=new THREE.CylinderGeometry(1,1,1,64);
stamp(roundGeo,road,gardenX,.12,gardenZ,18,.10,18);
stamp(roundGeo,red,gardenX,.23,gardenZ,7.7,.22,7.7);
stamp(roundGeo,0x80a64f,gardenX,.37,gardenZ,7.3,.15,7.3);
stamp(roundGeo,0x597f38,gardenX,.62,gardenZ,4.8,.5,4.8);
stamp(roundGeo,0x83a94e,gardenX,.91,gardenZ,4.2,.18,4.2);
for(let i=0;i<18;i++){
 let a=i*Math.PI*2/18;
 stamp(ballGeo,0x638d40,gardenX+Math.cos(a)*6.1,.65,gardenZ+Math.sin(a)*6.1,.85,.43,.85);
}
obstacles.push({x:gardenX,z:gardenZ,w:11,d:11});
// AB-2 is reached along the side of E-Library.
// Rotate the courtyard opening and entrance towards the E-Library approach.
rotateStructure(85,49,-Math.PI/2,()=>{
 courtyard(85,49);
 box(trim,85,4.35,73.5,8,.55,3,0,true);
 for(let dx of [-3.3,3.3])box(cream,85+dx,2.1,73.5,.42,4.2,.42);
 sign('AB-2',85,4.35,75.05,5.5,1.15,0,'#f2dfc1','#9a332b');
});
faceBuilding(-49,36,28,18,16,'Computer Centre AB-5',-Math.PI/2,'red');
block(8,25,30,20,16,'M Block');
// Open field immediately to the left of M Block.
function campusField(x,z,w,d,label='M Block Ground'){
 box(curb,x,.045,z,w+1.2,.08,d+1.2);
 box(0x6d9847,x,.10,z,w,.08,d);
 for(let i=0;i<10;i+=2)
  box(0x79a34d,x,.146,z-d/2+(i+.5)*d/10,w,.012,d/10);
 landmarks.push({x,z,w,d,label});
}
campusField(-26.5,28,25,38,'M Block Ground');
campusField(-48,-86,30,29,'Workshop & Incubation Ground');
// Cafeteria has a curved glazed facade and a pointed, overhanging roof.
function cafeteria(x,z){
 const body=new THREE.CylinderGeometry(1,1,1,40);
 stamp(body,curb,x,.12,z,11,.22,8);
 stamp(body,glass,x,4.1,z,9,7.8,6.7,0,0,0,true);
 for(const y of [.5,4.1,7.9])stamp(body,trim,x,y,z,9.25,.32,6.95);
 for(let i=0;i<28;i++){
  const a=i*Math.PI*2/28;
  box(0xb0b6ad,x+9.04*Math.cos(a),4.1,z+6.74*Math.sin(a),.14,7.7,.14);
 }
 const verts=[],indices=[];
 for(let i=0;i<=32;i++){
  const t=i/32, width=8.3*Math.pow(Math.sin(Math.PI*t),.8);
  for(let j=0;j<=16;j++){
   const u=j/8-1;
   verts.push(x+(t-.5)*24,8.2+2.5*Math.sin(Math.PI*t)*Math.sqrt(Math.max(0,1-u*u)),z+u*width);
   if(i<32&&j<16){const k=i*17+j;indices.push(k,k+17,k+1,k+1,k+17,k+18);}
  }
 }
 const roof=new THREE.BufferGeometry();
 roof.setIndex(indices);roof.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roof.computeVertexNormals();
 scene.add(new THREE.Mesh(roof,new THREE.MeshStandardMaterial({color:0xc7c4ac,roughness:.65,side:THREE.DoubleSide})));
 box(dark,x-9.02,1.9,z,.16,3.5,3.6);
 box(glass,x-9.13,1.9,z,.12,3.2,3.25);
 box(trim,x-10,.18,z,4,.22,5);
 sign('CAFETERIA',x-9.25,4.4,z,5.5,1.15,-Math.PI/2,'#a84d3b','#fff0cf');
 obstacles.push({x,z,w:18,d:13.4});
 landmarks.push({x,z,w:20,d:15,label:'Cafeteria'});
}
cafeteria(88,6);
faceBuilding(87,-50,28,22,16,'AB-6',-Math.PI/2,'red');
block(11,-94,36,23,12,'Auditorium');
angledBlock(-39,-147,12,14,'Faculty Block A');
angledBlock(-2,-163,12,14,'Faculty Block B');
angledBlock(32,-155,12,14,'Faculty Block C');
block(81,-163,30,22,18,'Faculty Apartments');
entranceBlock(-49,-61,25,17,14,'Workshop & Incubation','red');
faceBuilding(73,-143,16,24,12,'Annapurna',-Math.PI/2,'red');
// Additional buildings along the northern campus road.
faceBuilding(82,-188,16,20,12,'Campus Building C',-Math.PI/2);
faceBuilding(82,-212,16,20,14,'Campus Building B',-Math.PI/2);
faceBuilding(82,-238,17,20,12,'Campus Building A',-Math.PI/2);
block(-2,-273,82,20,16,'University Block');
function pitchLine(x,z,w,d,y=.19){box(0xe6e6cd,x,y,z,w,.018,d);}
function pitchOutline(x,z,w,d){
 for(const side of [-1,1]){
  pitchLine(x+side*w/2,z,.16,d);
  pitchLine(x,z+side*d/2,w,.16);
 }
}
function footballGround(x,z,w,d){
 campusField(x,z,w+4,d+4,'Football Ground');
 pitchOutline(x,z,w,d);
 pitchLine(x,z,.16,d);
 const ring=new THREE.RingGeometry(.96,1,48);
 stamp(ring,0xe6e6cd,x,.20,z,3.2,3.2,1,0,-Math.PI/2);
 for(const side of [-1,1]){
  const end=x+side*w/2;
  pitchLine(end-side*3,z,6,.16);
  for(const dz of [-6,6])pitchLine(end-side*3,z+dz,6,.16);
  for(const dz of [-2.5,2.5])box(trim,end,1.35,z+dz,.16,2.6,.16);
  box(trim,end,2.6,z,.16,.16,5.2);
 }
}
function volleyballGround(x,z){
 const w=13,d=17;
 box(curb,x,.045,z,w+1.2,.08,d+1.2);
 box(0xd2ae72,x,.11,z,w,.10,d);
 pitchOutline(x,z,w-2,d-2);
 for(const side of [-1,1])box(steelEdge,x+side*(w/2-.4),1.35,z,.14,2.7,.14);
 box(trim,x,2.45,z,w-.8,.10,.10);
 for(let u=-w/2+.5;u<w/2-.4;u+=.5)box(steelEdge,x+u,1.95,z,.035,.95,.035);
 for(let y=1.5;y<2.4;y+=.25)box(steelEdge,x,y,z,w-.8,.035,.035);
 landmarks.push({x,z,w,d,label:'Volleyball Ground'});
}
footballGround(-2,-308,74,34);
volleyballGround(53,-309);
// Main entrance: a central university sign with open lanes on either side.
box(trim,0,2.8,141,21,5.6,1.7,0,true);
box(0xd4d6cf,0,2.9,142,18.5,4.3,.2);
for(let x=-8.5;x<9;x+=1.2)for(let y=1.2;y<4.8;y+=.8){
 box(0xb6bcb8,x,y,142.14,1.1,.035,.04);
}
sign('INVERTIS UNIVERSITY',0,2.9,142.25,18,2.5,0,'#d4d6cf','#293f50');

obstacles.push({x:0,z:141,w:22,d:4});
// Open steel gate leaves run along the sides of each lane.

function steelGate(x,z,label){
 for(const side of [-1,1]){
  const px=x+side*5.15;
  box(curb,px,.18,z,1.4,.35,1.4);
  box(cream,px,1.75,z,.95,3.4,.95,0,true);
  box(trim,px,3.48,z,1.25,.28,1.25);
  box(steel,px,3.7,z,.95,.2,.95);
  obstacles.push({x:px,z,w:1.2,d:1.2});
  // Hinged open, parallel to the road so vehicles can pass.
  const gx=x+side*4.55, gz=z-2.25;
  for(const y of [.48,2.65])box(steel,gx,y,gz,.14,.15,4.5);
  for(let dz=0;dz<=4.5;dz+=.45){
   box(steelEdge,gx,1.58,z-dz,.085,2.2,.085);
  }
  box(steel,gx,1.3,gz,.10,.1,4.5);
  obstacles.push({x:gx,z:gz,w:.22,d:4.5});
 }
}
// Gate faces oppose each other across the common approach.
rotateStructure(-15,154,Math.PI/2,()=>steelGate(-15,154,'Student entry'));
rotateStructure(20,154,-Math.PI/2,()=>steelGate(20,154,'Bus entry'));
function standingGuard(x,z,angle=0){
 // Local forward is +Z.
 const c=Math.cos(angle),s=Math.sin(angle);
 function P(geo,color,lx,y,lz,a,b,d,rx=0,rz=0){
  stamp(geo,color,x+c*lx+s*lz,y,z-s*lx+c*lz,a,b,d,angle,rx,rz,true);
 }
 P(ballGeo,skin,0,1.61,0,.18,.22,.18);
 P(cylGeo,uniform,0,1.79,0,.20,.12,.20);
 P(boxGeo,uniform,0,1.25,0,.43,.54,.24);
 P(boxGeo,0x263138,0,.97,0,.42,.15,.24);
 P(boxGeo,0xc2ad71,.12,1.39,.13,.09,.07,.025);
 for(const side of [-1,1]){
  P(boxGeo,uniform,side*.29,1.23,0,.14,.49,.17);
  P(ballGeo,skin,side*.29,.96,0,.075,.10,.075);
  P(boxGeo,uniform,side*.12,.61,0,.17,.62,.19);
  P(boxGeo,0x171b1d,side*.12,.19,.065,.18,.18,.32);
 }
 obstacles.push({x,z,w:.65,d:.55});
}
// One guard in front of each pillar, leaving the middle of each lane clear.
for(const z of [148.85,159.15]){
 standingGuard(-13.4,z,Math.PI/2);
 standingGuard(18.4,z,-Math.PI/2);
}
function seatedGuard(x,z){
 // Seated facing the computer, towards the front window.
 box(0x354347,x,.53,z,.56,.16,.55);
 box(0x354347,x,.94,z-.25,.56,.75,.12);
 box(steel,x,.26,z,.14,.5,.14);
 box(steel,x,.12,z,.6,.1,.6);
 stamp(ballGeo,skin,x,1.46,z,.18,.22,.18);
 stamp(cylGeo,uniform,x,1.64,z,.20,.12,.20);
 box(uniform,x,1.10,z,.43,.50,.24);
 box(0xc2ad71,x+.12,1.22,z+.13,.09,.07,.025);
 for(const side of [-1,1]){
  box(uniform,x+side*.28,1.05,z+.18,.14,.18,.46);
  stamp(ballGeo,skin,x+side*.28,1.03,z+.43,.08,.08,.09);
  box(uniform,x+side*.12,.72,z+.24,.17,.18,.48);
  box(uniform,x+side*.12,.43,z+.43,.17,.5,.18);
  box(0x171b1d,x+side*.12,.18,z+.5,.18,.15,.30);
 }
}
// Clear glass lets the desk and seated guard remain visible through the windows.
const windowMaterial=new THREE.MeshStandardMaterial({
 color:0x9ac5cc,transparent:true,opacity:.26,roughness:.18,
 metalness:.05,side:THREE.DoubleSide,depthWrite:false
});
function clearWindow(x,y,z,w,h){
 const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),windowMaterial);
 pane.position.set(x,y,z);scene.add(pane);
}
function gateOffice(x,z,label,guardRoom=false){
 // The front faces the gate after the office is rotated.
 box(curb,x,.12,z,8.5,.22,7.5);
 box(cream,x+3.9,1.9,z,.2,3.8,7,0,true);
 box(cream,x-3.9,1.9,z,.2,3.8,7,0,true);
 if(guardRoom){
  // Road-facing wall is closed, with windows.
  box(cream,x,.48,z+3.4,8,.72,.2);
  for(const side of [-1,1]){
   clearWindow(x+side*1.9,2.05,z+3.4,3.5,2.15);
   box(steelEdge,x+side*1.9,2.05,z+3.49,.08,2.15,.08);
   box(steelEdge,x+side*1.9,2.1,z+3.49,3.5,.08,.08);
  }
  // Gate-facing wall has one central doorway.
  for(const side of [-1,1]){
   box(cream,x+side*2.4,.52,z-3.4,3.2,1.04,.2,0,true);
   box(cream,x+side*2.4,3.45,z-3.4,3.2,.7,.2,0,true);
   for(const dx of [-1.44,1.44])box(trim,x+side*2.4+dx,2.05,z-3.4,.32,2.1,.2);
   clearWindow(x+side*2.4,2.05,z-3.53,2.55,2.05);
   obstacles.push({x:x+side*2.4,z:z-3.4,w:3.2,d:.3});
  }
  for(const dx of [-.8,.8])box(trim,x+dx,1.6,z-3.4,.15,3.2,.2);
  const hingeX=x-.8,hingeZ=z-3.4,a=-85*Math.PI/180;
  for(const u of [0,1.55])
   box(steel,hingeX+Math.cos(a)*u,1.35,hingeZ-Math.sin(a)*u,.09,2.35,.09);
  for(const y of [.25,1.35,2.48])
   box(steel,hingeX+Math.cos(a)*.775,y,hingeZ-Math.sin(a)*.775,1.55,.10,.10,a);
  for(let u=.25;u<1.5;u+=.25)
   box(steelEdge,hingeX+Math.cos(a)*u,1.35,hingeZ-Math.sin(a)*u,.055,2.2,.055);
 }else{
  box(cream,x,1.9,z-3.4,8,3.8,.2,0,true);
  box(cream,x,.48,z+3.4,8,.72,.2);
  for(const dx of [-3.85,0,3.85])box(trim,x+dx,2.15,z+3.4,.15,3.1,.18);
 }
 box(trim,x,3.9,z,9,.45,8,0,true);
 box(0x264945,x,3.55,z+3.65,8,.65,.2);
 sign(label,x,3.55,z+3.77,7.7,.60,0,'#264945','#f1e7c4');
 box(0x244a60,x,4.38,z+3.65,8.8,.9,.24);
 sign('INVERTIS UNIVERSITY',x,4.38,z+3.79,8.5,.85,0,'#244a60','#ffffff');
 box(0x244a60,x,3.48,z-3.56,7.8,.62,.18);
 sign(label,x,3.48,z-3.67,7.5,.58,Math.PI,'#244a60','#ffffff');
 if(!guardRoom)obstacles.push({x,z:z-3.4,w:8,d:.3});
 obstacles.push({x:x+3.9,z,w:.3,d:7},{x:x-3.9,z,w:.3,d:7});
 if(guardRoom){
  const dx=x+1.8;
  box(0x855f43,dx,.91,z+.65,2.2,.17,1.1);
  for(const ox of [-.88,.88])box(steel,dx+ox,.48,z+.65,.13,.85,.85);
  box(dark,dx,1.04,z+.55,.52,.08,.38);
  box(steel,dx,1.23,z+.42,.12,.35,.12);
  box(0x252d32,dx,1.51,z+.42,.88,.56,.12);
  box(0x6096a0,dx,1.51,z+.35,.74,.42,.025);
  box(0x344249,dx,1.02,z+1.03,.82,.06,.26);
  seatedGuard(dx,z-.48);
  // Sofa on the other side of the room.
  const sx=x-2;
  box(0x526b60,sx,.48,z-.4,2.4,.45,1.05);
  box(0x40584f,sx,.89,z-.85,2.4,.73,.22);
  for(const side of [-1,1])box(0x40584f,sx+side*1.1,.73,z-.4,.23,.54,1.05);
  for(const side of [-1,1])box(0x647f71,sx+side*.48,.73,z-.35,.91,.18,.82);
 }
}
// Guard Room turns right; Transport Office faces the campus.
rotateStructure(-19.5,164,Math.PI/2,()=>gateOffice(-19.5,164,'GUARD ROOM',true));
rotateStructure(19,164,Math.PI,()=>gateOffice(19,164,'TRANSPORT OFFICE'));
box(cream,-15.7,1.5,160.8,1.8,3,2.4,0,true);
box(cream,20,1.5,160,1,3,1.8,0,true);
// Fill the spaces between the university board and the gate pillars.
function entranceLink(x1,z1,x2,z2){
 const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),angle=Math.atan2(dx,dz);
 const x=(x1+x2)/2,z=(z1+z2)/2;
 box(cream,x,.57,z,.48,1.1,len,angle,true);
 box(trim,x,1.14,z,.58,.16,len,angle);
 for(const y of [1.48,2.16])box(steel,x,y,z,.11,.11,len,angle);
 const n=Math.ceil(len/.55);
 for(let i=0;i<=n;i++){
  const px=x1+dx*i/n,pz=z1+dz*i/n;
  box(steelEdge,px,1.65,pz,.075,1.15,.075);
  obstacles.push({x:px,z:pz,w:.7,d:.7});
 }
}
entranceLink(-10.5,141,-15,148.85);
entranceLink(10.5,141,20,148.85);
// ATM kiosk outside the campus, beside the Transport Office.
function atmKiosk(x,z){
 box(curb,x,.12,z,5.6,.22,5.6);
 box(cream,x,1.65,z-2.1,4.6,3.2,.2,0,true);
 for(const side of [-1,1]){
  box(cream,x+side*2.2,1.65,z,.2,3.2,4.3,0,true);
  box(glass,x+side*2.08,1.8,z,.08,2.3,3.4);
  box(steel,x+side*1.12,1.55,z+2.1,.16,3,.16);
 }
 box(0x244a60,x,3.3,z,5.1,.34,4.9,0,true);
 box(0x244a60,x,3.06,z+2.3,4.7,.55,.18);
 sign('INVERTIS ATM',x,3.06,z+2.41,4.4,.52,0,'#244a60','#ffffff');
 box(0x657b80,x,1.25,z-1.48,1.45,2.3,.75);
 box(0x203b43,x,1.8,z-1.08,1,.66,.12);
 box(0x64a7a5,x,1.85,z-1.01,.74,.39,.03);
 box(steel,x,1.27,z-1.02,.88,.10,.25);
 // Steel-framed entrance gate is open inward.
 const a=80*Math.PI/180,hx=x-1.12,hz=z+2.1;
 for(const u of [0,2.15]){
  box(steel,hx+Math.cos(a)*u,1.5,hz-Math.sin(a)*u,.1,2.8,.1);
 }
 for(const y of [.25,1.5,2.85]){
  box(steel,hx+Math.cos(a)*1.075,y,hz-Math.sin(a)*1.075,2.15,.10,.10,a);
 }
 for(let u=.3;u<2;u+=.3){
  box(steelEdge,hx+Math.cos(a)*u,1.5,hz-Math.sin(a)*u,.055,2.55,.055);
 }
 obstacles.push({x,z:z-2.1,w:4.6,d:.3},{x:x-2.2,z,w:.3,d:4.3},{x:x+2.2,z,w:.3,d:4.3});
 landmarks.push({x,z,w:4.6,d:4.3,label:'ATM'});
}
// The ATM opens toward the main entrance and adjoins the Transport Office.
rotateStructure(12.7,166.6,-Math.PI/2,()=>atmKiosk(12.7,166.6));
box(cream,14.95,1.5,166.6,.35,3,4.3,0,true);
box(curb,15.5,.10,170.1,16,.18,2.5);
// Club 5500 covered parking, on the student side of the entrance.
// Rounded surfaces and reusable vehicle parts keep parked cars inexpensive to draw.
const roundedUnit=(()=>{
 const g=new THREE.BoxGeometry(1,1,1,6,6,6);
 const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),q=new THREE.Vector3(),d=new THREE.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  q.set(THREE.MathUtils.clamp(v.x,-.38,.38),THREE.MathUtils.clamp(v.y,-.38,.38),THREE.MathUtils.clamp(v.z,-.38,.38));
  d.copy(v).sub(q).normalize();v.copy(q).addScaledVector(d,.12);
  p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,d.x,d.y,d.z);
 }
 return g;
})();
const wheelCylinder=new THREE.CylinderGeometry(1,1,1,24);
const wheelArch=new THREE.TorusGeometry(1,.095,8,24,Math.PI);
const vehicleCache=new Map();
function carShell(sections){
 // Sections contain z, width, lower edge and upper edge.
 const vertices=[],indices=[],N=20;
 for(const [z,w,lo,hi] of sections){
  for(let j=0;j<N;j++){
   const a=j*2*Math.PI/N,c=Math.cos(a),v=Math.sin(a);
   vertices.push(Math.sign(c)*Math.pow(Math.abs(c),.42)*w/2,
    (lo+hi)/2+Math.sign(v)*Math.pow(Math.abs(v),.42)*(hi-lo)/2,z);
  }
 }
 for(let i=0;i<sections.length-1;i++)for(let j=0;j<N;j++){
  const a=i*N+j,b=i*N+(j+1)%N,c=a+N,d=b+N;
  indices.push(a,b,c,b,d,c);
 }
 for(let j=1;j<N-1;j++){
  indices.push(0,j+1,j);
  const k=(sections.length-1)*N;indices.push(k,k+j,k+j+1);
 }
 const g=new THREE.BufferGeometry();
 g.setIndex(indices);g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 g.computeVertexNormals();return g;
}
function vehicleParts(kind){
 if(vehicleCache.has(kind))return vehicleCache.get(kind);
 const parts=[],V=THREE.Vector3,Q=THREE.Quaternion,M=THREE.Matrix4;
 function add(g,c,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0,shadow=false){
  const m=new M().compose(new V(x,y,z),new Q().setFromEuler(new THREE.Euler(rx,ry,rz)),new V(sx,sy,sz));
  parts.push({g,c,m,shadow});
 }
 function rb(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,shadow=false){
  add(roundedUnit,c,x,y,z,w,h,d,rx,ry,rz,shadow);
 }
 function link(c,a,b,r){
  const p=new V(...a),q=new V(...b),delta=q.clone().sub(p),len=delta.length();
  const m=new M().compose(p.addScaledVector(delta,.5),
   new Q().setFromUnitVectors(new V(0,1,0),delta.normalize()),new V(r,len,r));
  parts.push({g:wheelCylinder,c,m,shadow:false});
 }
 const thar=kind==='Thar',range=kind==='Range Rover',bmw=kind==='BMW';
 const ev=kind.startsWith('EV'),sedan=kind==='Sedan'||bmw,compact=kind==='EV Compact';
 const paint=thar||range?0x202328:ev||kind==='XUV 700'?0xe5e8e4:bmw?0x2465a5:
  kind==='Sedan'?0x52798a:kind==='Silver'?0x9ba7ab:0x8c4b3c;
 const L=thar?4.15:compact?4.05:sedan?4.55:4.75;
 const W=thar?1.86:compact?1.78:2.0, H=thar?1.95:sedan?1.49:1.78;
 const r=thar?.43:sedan?.35:.39,half=L/2;
 const tire=0x222629,trimCar=0x30383b,chrome=0xaab4b7,window=0x294350;
 const body=carShell([
  [-half,W*.86,.48,.98],[-half+.12,W*.98,.42,1.05],
  [-half+.45,W,.40,1.09],[-.85,W,.40,1.10],[.55,W,.40,1.08],
  [half-.55,W*.98,.43,1.04],[half-.14,W*.94,.48,.98],[half,W*.84,.53,.92]
 ]);
 add(body,paint,0,0,0,1,1,1,0,0,0,true);
 const roof=H,front=thar?.88:sedan?.83:1.0,back=thar?-1.53:sedan?-1.35:-1.66;
 const roofFront=thar?.70:sedan?.30:.46,roofBack=thar?-1.42:sedan?-.84:-1.28;
 const cabin=carShell([
  [back,W*.81,1.03,1.12],[roofBack,W*.82,1.03,roof-.07],
  [roofFront,W*.80,1.03,roof-.07],[front,W*.78,1.03,1.13]
 ]);
 add(cabin,window,0,0,0);
 const cap=carShell([
  [roofBack-.04,W*.82,roof-.08,roof-.01],
  [roofBack+.07,W*.83,roof-.05,roof+.035],
  [roofFront-.05,W*.82,roof-.05,roof+.035],
  [roofFront+.04,W*.79,roof-.08,roof-.01]
 ]);
 add(cap,thar?trimCar:paint,0,0,0,1,1,1,0,0,0,true);
 for(const side of [-1,1]){
  const x=side*W*.405;
  link(paint,[side*W*.39,1.08,front],[x,roof-.04,roofFront],.045);
  link(paint,[side*W*.40,1.08,back],[x,roof-.04,roofBack],thar?.065:.075);
  link(trimCar,[side*W*.415,1.08,-.40],[x,roof-.04,-.40],.052);
  rb(chrome,side*(W/2+.008),1.065,-.1,.035,.055,L*.62);
  for(const z of [-.95,.25])rb(chrome,side*(W/2+.025),.99,z,.045,.065,.24);
  rb(trimCar,side*(W/2+.04),1.22,front-.12,.16,.09,.18);
  rb(paint,side*(W/2+.14),1.26,front-.10,.26,.15,.26);
  rb(window,side*(W/2+.15),1.26,front-.22,.19,.105,.035);
  if(!sedan)rb(trimCar,side*(W/2+.02),.43,-.08,.17,.11,L*.66);
  for(const z of [-L*.31,L*.31]){
   const wx=side*(W/2-.045),wy=r+.035;
   add(wheelCylinder,tire,wx,wy,z,r,.25,r,0,0,Math.PI/2,true);
   add(wheelCylinder,0x42494b,side*(W/2+.085),wy,z,r*.68,.025,r*.68,0,0,Math.PI/2);
   add(wheelCylinder,chrome,side*(W/2+.102),wy,z,r*.24,.035,r*.24,0,0,Math.PI/2);
   add(wheelArch,trimCar,side*(W/2+.015),wy,z,r*1.06,r*1.06,r*1.06,0,Math.PI/2);
   for(let j=0;j<5;j++){
    const a=j*Math.PI*2/5;
    rb(chrome,side*(W/2+.104),wy+Math.cos(a)*r*.40,z+Math.sin(a)*r*.40,
       .035,r*.50,.055,a,0,0);
   }
  }
  if(!sedan&&!compact){
   rb(trimCar,side*W*.31,roof+.09,(roofBack+roofFront)/2,.065,.10,roofFront-roofBack);
  }
  // Light housings, LED strips and tail lamps.
  rb(trimCar,side*W*.32,.91,half-.015,W*.28,.20,.10);
  rb(0xe9f2e7,side*W*.32,.94,half+.04,W*.24,.075,.045);
  rb(0xa92a28,side*W*.34,.94,-half-.015,W*.20,.19,.08);
  rb(0xf0a58a,side*W*.34,.98,-half-.06,W*.15,.04,.035);
 }
 rb(trimCar,0,.58,half,W*.89,.17,.16);
 rb(trimCar,0,.59,-half,W*.88,.17,.16);
 if(!ev){
  rb(trimCar,0,.80,half+.025,W*.48,.24,.08);
  if(bmw)for(const side of [-1,1])rb(chrome,side*.16,.82,half+.073,.24,.23,.05);
  else for(let i=0;i<3;i++)rb(chrome,0,.73+i*.075,half+.073,W*.42,.025,.03);
 }else rb(0xc5d4d0,0,.99,half+.045,W*.45,.04,.04);
 rb(0xe6dfc9,0,.62,half+.09,.51,.14,.04);
 rb(0xe6dfc9,0,.69,-half-.09,.51,.14,.04);
 if(thar){
  add(wheelCylinder,tire,0,1.18,-half-.19,.38,.24,.38,Math.PI/2);
  add(wheelCylinder,trimCar,0,1.18,-half-.32,.29,.06,.29,Math.PI/2);
 }
 vehicleCache.set(kind,parts);return parts;
}
function vehicleMatrix(x,y,z,yaw=0){
 return new THREE.Matrix4().makeTranslation(x,y,z)
  .multiply(new THREE.Matrix4().makeRotationY(yaw));
}
function parkedVehicle(x,z,kind,yaw=0,y=.19,number=''){
 const base=vehicleMatrix(x,y,z,yaw);
 for(const p of vehicleParts(kind)){
  const key=p.g.uuid+'|'+p.c+'|'+p.shadow;
  if(!batches.has(key))batches.set(key,{geo:p.g,c:p.c,shadow:p.shadow,matrices:[]});
  batches.get(key).matrices.push(p.m.clone().premultiply(base));
 }
 if(number){
  for(const side of [-1,1]){
   const v=new THREE.Vector3(0,side>0?.62:.69,side*(kind==='Thar'?2.19:kind==='BMW'?2.39:2.49)).applyMatrix4(base);
   sign(number,v.x,v.y,v.z,.52,.14,yaw+(side<0?Math.PI:0),'#e6dfc9','#20282c');
  }
 }
}
function clubCar(x,z,type){
 parkedVehicle(x,z,type,0,.19,'5500');
 obstacles.push({x,z,w:2.4,d:5.1});
}
function clubParking(x,z){
 box(curb,x,.08,z,26,.15,15);
 box(road,x,.17,z,25.5,.08,14.5);
 for(let i=0;i<6;i++)box(0xe1d3a6,x-12+i*4.8,.22,z,.10,.018,6.6);
 for(const dx of [-12,12])for(const dz of [-6.5,6.5]){
  box(steel, x+dx,1.8,z+dz,.22,3.5,.22,0,true);
  box(curb,x+dx,.23,z+dz,.7,.4,.7);
  obstacles.push({x:x+dx,z:z+dz,w:.4,d:.4});
 }
 // Two sloped corrugated tin sheets meet at the ridge.
 for(const side of [-1,1]){
  const tilt=side*.09;
  stamp(boxGeo,0x879ba1,x,3.83,z+side*3.65,26.5,.15,7.5,0,tilt,0,true);
  for(let dx=-13;dx<=13;dx+=.55)
   stamp(boxGeo,0x657c85,x+dx,3.93,z+side*3.65,.08,.07,7.5,0,tilt);
 }
 box(steel,x,4.22,z,26.6,.14,.24);
 box(steel,x,3.42,z+7.05,25,.2,.2);
 sign('CLUB 5500',x,3.12,z+7.22,9,.78,0,'#244a60','#ffffff');
 const types=['BMW','Range Rover','XUV 700','XUV 700','XUV 700'];
 types.forEach((type,i)=>clubCar(x-9.6+i*4.8,z,type));
 landmarks.push({x,z,w:26,d:15,label:'Club 5500 Covered Parking'});
}
// The covered bays sit beside the Guard Room, inside the front boundary.
// Their exit faces the road leading toward Admin.
rotateStructure(-42.5,150,Math.PI,()=>clubParking(-42.5,150));
sign('CLUB 5500',-29.1,3.15,150,7,.72,Math.PI/2,'#244a60','#ffffff');
// Continue the tin roof along the front boundary to its west end.
function extendClubRoof(x,z,w){
 box(curb,x,.08,z,w,.15,15);
 box(road,x,.17,z,w,.08,14.5);
 for(let dx=-w/2+.5;dx<=w/2;dx+=5.5){
  for(const dz of [-6.5,6.5]){
   box(steel,x+dx,1.8,z+dz,.22,3.5,.22,0,true);
   box(curb,x+dx,.23,z+dz,.7,.4,.7);
   obstacles.push({x:x+dx,z:z+dz,w:.4,d:.4});
  }
  box(0xe1d3a6,x+dx,.22,z,.10,.018,6.6);
 }
 for(const side of [-1,1]){
  const tilt=side*.09;
  stamp(boxGeo,0x879ba1,x,3.83,z+side*3.65,w,.15,7.5,0,tilt,0,true);
  for(let dx=-w/2;dx<w/2;dx+=.55)
   stamp(boxGeo,0x657c85,x+dx,3.93,z+side*3.65,.08,.07,7.5,0,tilt);
 }
 box(steel,x,4.22,z,w,.14,.24);
}
extendClubRoof(-100.25,150,89.5);
// Five additional vehicles under the extended Club 5500 roof.
['EV SUV','EV Compact','EV Coupe','Thar','Range Rover'].forEach((kind,i)=>{
 const x=-60.5-i*4.8,z=150;
 parkedVehicle(x,z,kind,Math.PI,.19,'5500');
 obstacles.push({x,z,w:2.5,d:5.1});
});
// Keep the map footprint continuous with the original Club 5500 bays.
const clubFootprint=landmarks.find(b=>b.label==='Club 5500 Covered Parking');
clubFootprint.x=-87.25;clubFootprint.w=115.5;
// Restore the planted island behind the university board.
stamp(roundGeo,curb,0,.15,131,8,.24,5);
stamp(roundGeo,red,0,.29,131,7.7,.22,4.8);
stamp(roundGeo,0x83a94e,0,.44,131,7.35,.14,4.5);
for(let i=0;i<20;i++){
 const a=i*Math.PI*2/20;
 stamp(ballGeo,0x60863c,Math.cos(a)*6.1,.72,131+Math.sin(a)*3.5,.8,.43,.65);
}
obstacles.push({x:0,z:131,w:14,d:8});
// Paved entrance area, with clear access between the two gates.
// Bus stand beside Transport Office, east of E-Library.
const busLot={x:84,z:130,w:70,d:40};
box(curb,busLot.x,.08,busLot.z,72,.12,42);
box(road,busLot.x,.16,busLot.z,busLot.w,.10,busLot.d);
for(let row=0;row<3;row++)for(let col=0;col<9;col++){
 let x=53+col*7.6,z=117+row*12;
 // Painted bay and a parked yellow university bus, facing south.
 box(0xd9cc9e,x-2.1,.225,z,.12,.015,10);
 box(0xe4b62e,x,1.65,z,2.45,2.25,9.1,0,true);
 box(0x334e58,x,2.23,z,2.49,.95,8.55);
 box(0xeac13d,x,2.85,z,2.5,.25,9.2);
 box(0x30454e,x,2.15,z+4.58,2.15,1.05,.1);
 for(let dz=-3.5;dz<=3.5;dz+=1.15){
  for(let side of [-1,1])box(0xe4b62e,x+side*1.26,2.23,z+dz,.08,1.05,.10);
 }
 for(let side of [-1,1])for(let dz of [-2.9,2.9])
  stamp(cylGeo,0x252a29,x+side*1.17,.62,z+dz,.49,.22,.49,0,0,Math.PI/2);
 obstacles.push({x,z,w:2.6,d:9.3});
}
sign('BUS STAND',84,4.5,109,10,1.8,Math.PI,'#264945','#f1e7c4');
// Student parking across the public road.
box(curb,-56,.07,237,78,.12,34);
box(road,-56,.14,237,76,.10,32);
for(let row=0;row<2;row++)for(let col=0;col<22;col++){
 let x=-91+col*3.25,z=228+row*17;
 box(0xe4d6ad,x-1.5,.20,z,.1,.015,5.5);
 if(col%3===0)continue;
 const kind=['Sedan','Silver','EV SUV','City'][((col+row*3)%4)];
 parkedVehicle(x,z,kind,row?Math.PI:0,.19);
 obstacles.push({x,z,w:2.4,d:5.1});
}
// University hoarding at the parking entrance, facing the campus.
for(let x of [-67,-45])box(dark,x,2.2,220,.22,4.4,.22);
box(0x264945,-56,4.1,220,26,4.2,.35);
sign('INVERTIS UNIVERSITY',-56,4.8,219.79,25,2.2,Math.PI,'#244a60','#ffffff');
sign('CAMPUS PARKING',-56,2.9,219.78,18,1.3,Math.PI,'#264945','#f1e7c4');
obstacles.push({x:-56,z:220,w:26,d:.5});
// Low masonry boundary with pillars and steel rails.
function boundary(x1,z1,x2,z2){
 const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);
 const x=(x1+x2)/2,z=(z1+z2)/2,alongX=Math.abs(dx)>Math.abs(dz);
 const w=alongX?len:.42,d=alongX?.42:len;
 box(cream,x,.53,z,w,1.05,d,0,true);
 box(trim,x,1.08,z,alongX?len:.56,.14,alongX?.56:len);
 for(const y of [1.42,1.85])box(steel,x,y,z,alongX?len:.10,.09,alongX?.10:len);
 const n=Math.ceil(len/6);
 for(let i=0;i<=n;i++){
  const px=x1+dx*i/n,pz=z1+dz*i/n;
  box(cream,px,1,pz,.72,2,.72,0,true);
  box(trim,px,2.04,pz,.88,.16,.88);
 }
 obstacles.push({x,z,w:alongX?len:.8,d:alongX?.8:len});
}
boundary(-146,-334,-146,160);
boundary(146,-334,146,160);
boundary(-146,-334,146,-334);
boundary(-146,160,-25,160);
boundary(29,160,146,160);
// Parking enclosure leaves an opening on the east side at the crossing.
boundary(-95,220,-95,254);
boundary(-95,254,-17,254);
boundary(-95,220,-17,220);
boundary(-17,230,-17,254);
function tree(x,z){
 let h=3+rand()*2.8, r=1.5+rand()*1.5;
 stamp(cylGeo,0x765d40,x,h/2,z,.22,h,.22,0,0,0,true);
 let green=[0x4e7842,0x5c8848,0x70964c,0x628b43][Math.floor(rand()*4)];
 stamp(ballGeo,green,x,h+1,z,r,r*1.2,r,rand()*6,0,0,true);
 stamp(ballGeo,green,x+r*.6,h+.4,z+r*.2,r*.7,r*.8,r*.7,rand()*6,0,0,true);
 obstacles.push({x,z,w:.65,d:.65});
}
for(let i=0;i<750;i++){
 let x=(rand()-.5)*282,z=-328+rand()*480;
 if(x>-146&&x< -28&&z>108&&z<143)continue;
 if(x> -90&&x< -39&&z>49&&z<109)continue;
 if(Math.abs(x)>141||z< -328||inRoad(x,z,5)||landmarks.some(b=>Math.abs(x-b.x)<b.w/2+5&&Math.abs(z-b.z)<b.d/2+6))continue;
 if(z>132&&x>-45&&x<50)continue;
 if(x>46&&x<123&&z>107&&z<154)continue;
 if(obstacles.some(o=>Math.abs(x-o.x)<o.w/2+3&&Math.abs(z-o.z)<o.d/2+3))continue;
 tree(x,z);
}
// Palms along the library approach and landscaped entrances.
function palm(x,z){
 let h=5.5+rand()*1.5;
 stamp(cylGeo,0x82664d,x,h/2,z,.18,h,.18,0,0,0,true);
 for(let y=.3;y<1.5;y+=.45)stamp(cylGeo,trim,x,y,z,.2,.19,.2);
 for(let i=0;i<8;i++){
  let a=i*Math.PI/4;
  stamp(ballGeo,0x668d42,x+Math.cos(a)*1.05,h,z+Math.sin(a)*1.05,1.3,.23,.42,-a);
 }
 obstacles.push({x,z,w:.5,d:.5});
}
for(let x=34;x<=64;x+=5)palm(x,126);

for(let x=36;x<=61;x+=4){
 box(curb,x,.22,128,3,.35,1.2);
 stamp(ballGeo,0x688d42,x,.75,128,1.35,.55,.55);
}
for(let z=-200;z<140;z+=22)for(let x of [-28,-12]){
 if(inRoad(x,z,1))continue;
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
// A proportioned student with articulated limbs and a college uniform.
const humanSphere=new THREE.SphereGeometry(1,20,16);
const taperedLimb=new THREE.CylinderGeometry(.78,1,1,16);
const skinTone=0xb87852,skinLight=0xc58a64,hairColor=0x24201e;
const shirt=0xf0f0e9,shirtShade=0xd8dedb,khaki=0xb9a879,khakiShade=0xa49468;
const orange=0xef771b,orangeDark=0xb94d12,shoeBlack=0x202325;
function humanBall(p,c,x,y,z,sx,sy,sz){
 return part(p,humanSphere,c,x,y,z,sx,sy,sz);
}
function humanRound(p,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
 return part(p,roundedUnit,c,x,y,z,sx,sy,sz,rx,ry,rz);
}
function humanLink(p,c,a,b,r,depth=1){
 const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b);
 const d=end.clone().sub(start),len=d.length();
 const m=mesh(taperedLimb,c,p);
 m.position.copy(start).addScaledVector(d,.5);
 m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
 m.scale.set(r,len,r*depth);m.castShadow=true;return m;
}
function humanShoe(p,x,y,z){
 humanRound(p,shoeBlack,x,y,z-.055,.165,.105,.31);
 humanRound(p,0x363b3c,x,y-.053,z-.055,.17,.035,.32);
 for(let i=0;i<3;i++)
  humanRound(p,0x616467,x,y+.049,z-.02-i*.035,.105,.012,.013);
}
function humanHand(p,x,y,z,side){
 humanBall(p,skinTone,x,y,z,.052,.079,.040);
 humanBall(p,skinLight,x-side*.039,y-.008,z-.018,.019,.045,.022);
 for(let i=0;i<3;i++)
  humanBall(p,skinTone,x+(i-1)*.022,y-.052,z-.002,.014,.040,.019);
}
function rider(p,seated=false){
 const hip=.94;
 humanBall(p,khaki,0,hip,0,.166,.125,.112);
 const torso=new THREE.Group();torso.position.y=hip;p.add(torso);
 if(seated)torso.rotation.x=-.18;
 const profile=[
  [.135,.025],[.148,.06],[.153,.16],[.172,.30],[.196,.40],
  [.191,.45],[.145,.49],[.074,.515]
 ].map(([x,y])=>new THREE.Vector2(x,y));
 const body=mesh(new THREE.LatheGeometry(profile,24),shirt,torso);
 body.scale.z=.64;body.castShadow=true;
 humanRound(torso,khakiShade,0,.045,0,.29,.055,.205);
 humanRound(torso,0x806e49,0,.057,-.104,.060,.045,.02);
 humanLink(torso,skinTone,[0,.48,0],[0,.58,0],.061);
 humanBall(torso,skinTone,0,.685,-.005,.105,.137,.106);
 humanBall(torso,skinLight,0,.62,-.038,.079,.082,.072);
 for(const side of [-1,1]){
  humanBall(torso,skinTone,side*.104,.675,.0,.024,.043,.027);
  humanBall(torso,0xe9dfd1,side*.041,.699,-.096,.024,.012,.011);
  humanBall(torso,0x392b22,side*.040,.698,-.105,.009,.010,.007);
  humanRound(torso,hairColor,side*.042,.722,-.096,.050,.012,.014,0,0,side*-.08);
 }
 humanBall(torso,skinLight,0,.665,-.111,.024,.031,.035);
 humanRound(torso,0x885342,0,.624,-.103,.047,.009,.012);
 const hair=mesh(new THREE.SphereGeometry(1,24,14,0,Math.PI*2,0,Math.PI*.57),hairColor,torso);
 hair.position.set(0,.704,.005);hair.scale.set(.112,.126,.114);hair.castShadow=true;
 for(const side of [-1,1]){
  humanBall(torso,hairColor,side*.087,.678,.033,.028,.070,.055);
  humanRound(torso,shirt,side*.057,.493,-.086,.084,.105,.025,0,0,side*.34);
 }
 humanRound(torso,orange,0,.471,-.112,.057,.057,.035);
 const tie=mesh(new THREE.CylinderGeometry(.020,.049,.285,4),orange,torso);
 tie.position.set(0,.307,-.117);tie.scale.z=.32;tie.castShadow=true;
 humanRound(torso,orangeDark,0,.18,-.118,.065,.050,.022);
 for(let y=.12;y<.45;y+=.10)humanBall(torso,shirtShade,0,y,-.102,.009,.009,.009);
 // Backpack, front pocket, zipper and shoulder straps.
 humanRound(torso,orange,0,.245,.156,.31,.42,.18);
 humanRound(torso,orangeDark,0,.215,.249,.245,.23,.075);
 humanRound(torso,orange,0,.218,.280,.225,.19,.045);
 humanRound(torso,0xffab4d,0,.306,.297,.18,.012,.013);
 for(const side of [-1,1]){
  humanLink(torso,orangeDark,[side*.112,.08,-.094],[side*.144,.44,-.092],.023,.55);
  humanLink(torso,orange,[side*.144,.44,-.092],[side*.132,.47,.12],.024,.60);
  humanRound(torso,0xffa249,side*.128,.18,.17,.045,.13,.10);
 }
 for(const side of [-1,1]){
  if(seated){
   const hipP=[side*.095,hip,0],knee=[side*.14,.61,-.36],ankle=[side*.14,.17,-.20];
   humanLink(p,khaki,hipP,knee,.094,1.08);humanBall(p,khaki,...knee,.078,.083,.079);
   humanLink(p,khaki,knee,ankle,.078,1.06);humanShoe(p,...ankle);
   const shoulder=[side*.184,1.37,-.06],elbow=[side*.27,1.18,-.39],wrist=[side*.31,1.06,-.75];
   humanBall(p,shirt,...shoulder,.083,.082,.083);
   humanLink(p,shirt,shoulder,elbow,.077);humanBall(p,shirt,...elbow,.059,.060,.059);
   humanLink(p,shirt,elbow,wrist,.061);humanHand(p,side*.31,1.04,-.77,side);
  }else{
   const leg=new THREE.Group();leg.position.set(side*.091,hip,0);p.add(leg);
   leg.userData.limb=true;leg.userData.swing=-side;
   humanLink(leg,khaki,[0,0,0],[0,-.42,0],.089,1.08);
   humanBall(leg,khaki,0,-.42,0,.073,.083,.076);
   humanLink(leg,khaki,[0,-.42,0],[0,-.80,0],.074,1.08);
   humanRound(leg,khakiShade,0,-.79,0,.128,.045,.133);
   humanShoe(leg,0,-.855,0);
   const arm=new THREE.Group();arm.position.set(side*.19,1.37,0);p.add(arm);
   arm.userData.limb=true;arm.userData.swing=side;
   humanBall(arm,shirt,0,0,0,.079,.080,.083);
   humanLink(arm,shirt,[0,0,0],[side*.025,-.25,0],.073);
   humanBall(arm,shirt,side*.025,-.25,0,.057,.062,.057);
   humanLink(arm,shirt,[side*.025,-.25,0],[side*.030,-.46,0],.057);
   humanRound(arm,shirtShade,side*.030,-.455,0,.088,.054,.092);
   humanHand(arm,side*.030,-.52,0,side);
  }
 }
}
function vehicleObject(parent,kind,yaw=0){
 const group=new THREE.Group();group.rotation.y=yaw;parent.add(group);
 for(const p of vehicleParts(kind)){
  const m=mesh(p.g,p.c,group);p.m.decompose(m.position,m.quaternion,m.scale);m.castShadow=p.shadow;
 }
 return group;
}
const models={};
models.walk=new THREE.Group();rider(models.walk);
// Motorcycle frame, open spoked wheels and controls.
models.bike=new THREE.Group();
{
 const p=models.bike,metal=0xaab4b5,black=0x252b2d;
 const tireRing=new THREE.TorusGeometry(1,.17,10,36);
 const rimRing=new THREE.TorusGeometry(1,.055,8,36);
 function tube(a,b,r,c){
  const v=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(v),len=d.length();
  const m=mesh(wheelCylinder,c,p);
  m.position.copy(v).addScaledVector(d,.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  m.scale.set(r,len,r);m.castShadow=true;
 }
 function bikeWheel(z){
  part(p,tireRing,black,0,.42,z,.34,.34,.34,0,Math.PI/2);
  part(p,rimRing,metal,0,.42,z,.275,.275,.275,0,Math.PI/2);
  tube([-.10,.42,z],[.10,.42,z],.065,metal);
  for(let j=0;j<12;j++){
   const a=j*Math.PI*2/12;
   tube([0,.42,z],[0,.42+Math.cos(a)*.27,z+Math.sin(a)*.27],.009,metal);
  }
 }
 bikeWheel(-.85);bikeWheel(.82);
 for(const side of [-1,1]){
  const x=side*.09;
  tube([x,.42,-.85],[x,1.13,-.64],.035,metal);
  tube([x,.42,.82],[x,.67,.06],.042,metal);
  tube([x,.67,.06],[x,1.03,-.56],.043,red);
  tube([x,.67,.06],[x,1.04,.50],.04,red);
  tube([x,1.04,.50],[x,.42,.82],.035,red);
  tube([side*.17,.50,-.19],[side*.17,.52,.63],.044,metal);
  tube([0,1.15,-.64],[side*.38,1.19,-.64],.025,metal);
  humanRound(p,black,side*.36,1.19,-.64,.19,.075,.075);
  tube([side*.30,1.19,-.64],[side*.35,1.40,-.62],.016,metal);
  humanBall(p,black,side*.35,1.42,-.62,.075,.050,.038);
 }
 humanBall(p,0xb83f31,0,.96,-.19,.235,.205,.40);
 humanRound(p,black,0,1.055,.37,.36,.12,.63);
 humanRound(p,0x646e70,0,.71,-.02,.34,.36,.34);
 for(let y=.58;y<.87;y+=.055)humanRound(p,metal,0,y,-.03,.37,.018,.34);
 humanBall(p,0xe9d8a3,0,1.035,-.78,.145,.145,.095);
 humanRound(p,red,0,.82,.79,.20,.10,.20);
 const r=new THREE.Group();r.position.set(0,.15,.22);p.add(r);rider(r,true);
}
models.car=new THREE.Group();
vehicleObject(models.car,'Sedan',Math.PI);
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
let mode='walk',pos=new THREE.Vector3(0,0,185),heading=0,velocity=0,orbit=0,pitch=.33,first=false,started=false,drag=false,lastX=0,lastY=0;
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
function reset(){pos.set(0,0,185);heading=0;velocity=0;orbit=0;pitch=.33;first=false;}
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
 if(x<-143||x>143||z<-330||z>253)return true;
 return obstacles.some(o=>Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius);
}
const map=document.querySelector('#map'),ctx=map.getContext('2d');
let mapOpen=false;
// The expanded map is generated here so only src/main.js needs updating.
const mapStyle=document.createElement('style');
mapStyle.textContent=`
#expand-campus-map{pointer-events:auto;cursor:pointer;border:1px solid #bcd4b566;background:#203b38;color:#eaf4e8;border-radius:7px;padding:4px 8px;font:600 11px system-ui}
#campus-map-dialog{position:fixed;inset:0;z-index:30;background:#102321c9;padding:16px;overflow:auto;color:#edf5e9;font-family:system-ui}
#campus-map-dialog:not([hidden]){display:grid;place-items:center}
#campus-map-dialog .map-window{background:#18302f;border:1px solid #6e8e78;border-radius:18px;padding:18px;width:min(960px,96vw);max-height:94vh;overflow:auto;box-shadow:0 14px 50px #0005}
#campus-map-dialog .map-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}
#campus-map-dialog h2{margin:0;font-size:22px}
#campus-map-dialog button{cursor:pointer;background:#d6ed93;color:#193329;border:0;border-radius:8px;padding:8px 12px;font-weight:700}
#campus-map-dialog .map-content{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(150px,.7fr);gap:16px;align-items:start}
#large-campus-map{width:100%;max-height:72vh;object-fit:contain;background:#486746;border-radius:10px}
#campus-map-dialog ol{padding-left:24px;margin:8px 0;font-size:14px;line-height:1.7}
#campus-map-dialog .map-note{font-size:12px;color:#b7cbbd}
@media(max-width:600px){#campus-map-dialog .map-content{grid-template-columns:1fr}#large-campus-map{max-height:54vh}}
`;
document.head.append(mapStyle);
const expandMap=document.createElement('button');
expandMap.id='expand-campus-map';expandMap.textContent='⛶';expandMap.title='Expand campus map';expandMap.setAttribute('aria-label','Expand campus map');
document.querySelector('.maphead').append(expandMap);
const dialog=document.createElement('div');dialog.id='campus-map-dialog';dialog.hidden=true;
dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Campus map');
dialog.innerHTML='<div class="map-window"><div class="map-title"><h2>Campus map</h2><button id="close-campus-map">Close ×</button></div><div class="map-content"><canvas id="large-campus-map" width="600" height="800"></canvas><div><strong>Buildings & places</strong><ol id="campus-map-legend"></ol><div class="map-note">Layout is approximate. The arrow shows your position.</div></div></div></div>';
document.body.append(dialog);
const largeMap=dialog.querySelector('canvas'),largeCtx=largeMap.getContext('2d');
const mapPlaces=landmarks.filter(b=>!b.label.includes('Wing')).concat([
 {x:0,z:141,label:'Main Gate'},
 {x:-19.5,z:164,label:'Guard Room'},
 {x:19,z:164,label:'Transport Office'},
 {x:84,z:130,label:'Bus Stand'},
 {x:-56,z:237,label:'Campus Parking'},
 {x:gardenX,z:gardenZ,label:'Circular Garden'}
]);
const legend=dialog.querySelector('ol');
for(const place of mapPlaces){let li=document.createElement('li');li.textContent=place.label;legend.append(li);}
function setMapOpen(open){
 mapOpen=open;dialog.hidden=!open;keys.clear();velocity=0;
 if(open){drawLargeMap();dialog.querySelector('button').focus();}
 else {expandMap.focus();canvas.focus();}
}
expandMap.onclick=()=>setMapOpen(true);
dialog.querySelector('button').onclick=()=>setMapOpen(false);
dialog.addEventListener('click',e=>{if(e.target===dialog)setMapOpen(false);});
window.addEventListener('keydown',e=>{
 if(mapOpen&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();setMapOpen(false);}
},true);
function drawLargeMap(){
 const c=largeCtx,W=largeMap.width,H=largeMap.height,sc=1.27;
 const X=x=>W/2+x*sc,Y=z=>430+z*sc;
 c.fillStyle='#486746';c.fillRect(0,0,W,H);
 c.fillStyle='#969385';
 for(const r of roads)c.fillRect(X(r.x-r.w/2),Y(r.z-r.d/2),r.w*sc,r.d*sc);
 c.strokeStyle='#969385';c.lineWidth=7*sc;c.beginPath();
 rearSamples.forEach((v,i)=>i?c.lineTo(X(v.x),Y(v.z)):c.moveTo(X(v.x),Y(v.z)));c.stroke();
 c.beginPath();northSamples.forEach((v,i)=>i?c.lineTo(X(v.x),Y(v.z)):c.moveTo(X(v.x),Y(v.z)));c.stroke();
 c.fillStyle='#777e72';
 c.fillRect(X(49),Y(110),70*sc,40*sc);c.fillRect(X(-94),Y(220),76*sc,32*sc);
 c.fillStyle='#d7b68c';
 for(const b of landmarks){c.fillStyle=b.label.includes('Ground')?'#79a34d':'#d7b68c';c.fillRect(X(b.x-b.w/2),Y(b.z-b.d/2),b.w*sc,b.d*sc);}
 c.fillStyle='#83a94e';c.beginPath();c.arc(X(gardenX),Y(gardenZ),7.7*sc,0,Math.PI*2);c.fill();
 c.font='bold 13px system-ui';c.textAlign='center';c.textBaseline='middle';
 mapPlaces.forEach((b,i)=>{
  c.fillStyle='#263e39';c.beginPath();c.arc(X(b.x),Y(b.z),9,0,Math.PI*2);c.fill();
  c.fillStyle='#e6f4d2';c.fillText(String(i+1),X(b.x),Y(b.z));
 });
 c.save();c.translate(X(pos.x),Y(pos.z));c.rotate(heading);
 c.fillStyle='#e2ff92';c.strokeStyle='#18312a';c.lineWidth=2;
 c.beginPath();c.moveTo(0,-12);c.lineTo(8,8);c.lineTo(0,4);c.lineTo(-8,8);c.closePath();c.fill();c.stroke();c.restore();
 c.fillStyle='#e2ff92';c.font='bold 18px system-ui';c.fillText('N ↑',W-35,22);
}
function drawMap(){
 const W=map.width,H=map.height, sc=.51, X=x=>W/2+x*sc,Y=z=>H*.55+z*sc;
 ctx.clearRect(0,0,W,H);ctx.fillStyle='#486746';ctx.fillRect(0,0,W,H);
 ctx.fillStyle='#969385';for(let r of roads)ctx.fillRect(X(r.x-r.w/2),Y(r.z-r.d/2),r.w*sc,r.d*sc);
 ctx.strokeStyle='#969385';ctx.lineWidth=7*sc;ctx.beginPath();
 rearSamples.forEach((v,i)=>i?ctx.lineTo(X(v.x),Y(v.z)):ctx.moveTo(X(v.x),Y(v.z)));ctx.stroke();
 ctx.beginPath();northSamples.forEach((v,i)=>i?ctx.lineTo(X(v.x),Y(v.z)):ctx.moveTo(X(v.x),Y(v.z)));ctx.stroke();
 ctx.fillStyle='#777e72';ctx.fillRect(X(49),Y(110),70*sc,40*sc);ctx.fillRect(X(-94),Y(220),76*sc,32*sc);
 for(let b of landmarks){ctx.fillStyle=b.label.includes('Ground')?'#79a34d':'#d7b68c';ctx.fillRect(X(b.x-b.w/2),Y(b.z-b.d/2),b.w*sc,b.d*sc);}
 ctx.save();ctx.translate(X(pos.x),Y(pos.z));ctx.rotate(heading);
 ctx.fillStyle='#e2ff92';ctx.strokeStyle='#18312a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,7);ctx.lineTo(0,4);ctx.lineTo(-7,7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 if(mapOpen)drawLargeMap();
}
const clock=new THREE.Clock(), target=new THREE.Vector3(),desired=new THREE.Vector3(),dir=new THREE.Vector3();
function frame(){
 requestAnimationFrame(frame);let dt=Math.min(clock.getDelta(),.05);
 if(started&&!mapOpen){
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
   if(landmarks.some(b=>!b.label.includes('Ground')&&!b.label.startsWith('Club 5500')&&Math.abs(x-b.x)<b.w/2+.4&&Math.abs(z-b.z)<b.d/2+.4)){
    desired.lerpVectors(target,desired,Math.max(.08,t-.15));break;
   }
  }
  camera.position.lerp(desired,1-Math.exp(-dt*10));camera.lookAt(target.x+Math.sin(ang)*4,target.y+.25,target.z-Math.cos(ang)*4);
 }
 document.querySelector('#speed').textContent=Math.round(Math.abs(velocity)*3.6);
 let nearest=landmarks.reduce((a,b)=>Math.hypot(pos.x-b.x,pos.z-b.z)<Math.hypot(pos.x-a.x,pos.z-a.z)?b:a);
 document.querySelector('#location').textContent='● '+(pos.z>135?'Main Gate':Math.hypot(pos.x-nearest.x,pos.z-nearest.z)<36?nearest.label:'Campus Roads');
 drawMap();renderer.render(scene,camera);
}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
camera.position.set(0,5,193);frame();
