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
 {x:-57.5,z:0,w:40,d:10}, // west campus road
 {x:70,z:0,w:76,d:10}, // east campus road
 {x:8,z:-12,w:94,d:7}, // road between M Block ground and Auditorium
 {x:-37,z:0,w:5,d:29}, // connect the west road around the ground
 {x:-37,z:33,w:5,d:42}, // road beyond the M Block side ground
 {x:11,z:-18,w:6,d:6}, // Auditorium entrance directly off the road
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
const obstacles=[], landmarks=[], floorRegions=[], stairRoutes=[], classTiers=[], npcSpawns=[];
function sign(text,x,y,z,w,h,angle=0,bg='#264945',fg='#f1e7c4'){
 let c=document.createElement('canvas');c.width=1024;c.height=256;let ctx=c.getContext('2d');ctx.fillStyle=bg;ctx.fillRect(0,0,1024,256);ctx.strokeStyle=fg;ctx.lineWidth=7;ctx.strokeRect(12,12,1000,232);ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 66px system-ui';ctx.fillText(text,512,132,950);
 let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;let s=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}));s.position.set(x,y,z);s.rotation.y=angle;scene.add(s);
}
// Walls have openings and floor-specific collision so the player can enter.
function wallPiece(x,z,w,d,y,h,c=cream){
 if(w<=.01||d<=.01||h<=.01)return;
 box(c,x,y+h/2,z,w,h,d,0,true);
 obstacles.push({x,z,w,d,minY:y,maxY:y+h});
}
function wallWithDoors(x,z,length,alongX,y,h,doors=[],color=cream){
 const thick=.30,sorted=doors.map(v=>[v[0]-v[1]/2,v[0]+v[1]/2]).sort((a,b)=>a[0]-b[0]);
 let cursor=-length/2;
 function piece(a,b,base,height){
  if(b<=a)return;
  wallPiece(x+(alongX?(a+b)/2:0),z+(alongX?0:(a+b)/2),alongX?b-a:thick,alongX?thick:b-a,base,height,color);
 }
 for(const [lo,hi] of sorted){
  const l=Math.max(-length/2,lo),r=Math.min(length/2,hi);
  if(l>cursor)piece(cursor,l,y,h);
  if(r>l)piece(l,r,y+Math.min(2.8,h),Math.max(0,h-2.8));
  cursor=Math.max(cursor,r);
 }
 if(cursor<length/2)piece(cursor,length/2,y,h);
}
function floorSlab(x,z,w,d,y,hole){
 function slab(x0,x1,z0,z1){
  if(x1>x0&&z1>z0)box(trim,(x0+x1)/2,y,(z0+z1)/2,x1-x0,.18,z1-z0);
 }
 const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
 if(!hole){slab(x0,x1,z0,z1);return;}
 const {x:hx,z:hz,w:hw,d:hd}=hole;
 slab(x0,hx-hw/2,z0,z1);slab(hx+hw/2,x1,z0,z1);
 slab(hx-hw/2,hx+hw/2,z0,hz-hd/2);slab(hx-hw/2,hx+hw/2,hz+hd/2,z1);
}
function block(x,z,w,d,h,label,main=false){
 landmarks.push({x,z,w,d,label});
 box(curb,x,.04,z,w+3,.08,d+3);
 const floors=Math.max(1,Math.round(h/4)),step=h/floors;
 const hasStairs=w>=11&&d>=8&&floors>1;
 const L=Math.min(6,d-2),stairX=label==='AB-2'?x:x-w/2+1.65;
 const hole=hasStairs?{x:stairX,z,w:2.65,d:L-1}:null;
 floorRegions.push({x,z,w,d,step,floors});
 for(let f=0;f<floors;f++){
  const y=f*step+.10;
  floorSlab(x,z,w,d,y,f?hole:null);
  let front=[[0,Math.min(3.2,w-1)]],back=[];
  if(label==='Admin Office'||label==='Workshop & Incubation')back=[[0,3.2]];
  if(label==='AB-2'){front=[[-18,11.6],[0,23.6],[18,11.6]];}
  if(label.includes('AB-2')&&label.includes('Wing'))back=[[0,2.8]];
  const wallColor=label==='M Block'?0xe8e2d6:cream;
  wallWithDoors(x,z+d/2,w,true,y,step,front,wallColor);
  wallWithDoors(x,z-d/2,w,true,y,step,back,wallColor);
  wallWithDoors(x-w/2,z,d,false,y,step,[],wallColor);
  wallWithDoors(x+w/2,z,d,false,y,step,[],wallColor);
  const yy=y+1.8;
  for(let xx=-w/2+2;xx<w/2-1;xx+=3.5){
   for(const side of [-1,1]){
    const openings=side===1?front:back;
    if(openings.some(([cx,ww])=>Math.abs(xx-cx)<ww/2+1.25))continue;
    box(label==='M Block'?trim:red,x+xx,yy,z+side*(d/2+.17),2.45,2.45,.12);
    box(glass,x+xx,yy+.05,z+side*(d/2+.24),2.05,2.05,.12);
    box(trim,x+xx,yy-.98,z+side*(d/2+.34),2.5,.16,.42);
   }
  }
  for(let zz=-d/2+2;zz<d/2-1;zz+=3.5)for(const side of [-1,1]){
   box(label==='M Block'?trim:red,x+side*(w/2+.17),yy,z+zz,.12,2.45,2.45);
   box(glass,x+side*(w/2+.24),yy+.05,z+zz,.12,2.05,2.05);
  }
  if(hasStairs&&f<floors-1){
   const sx=stairX+(f%2? .65:-.65),dir=f%2?1:-1;
   const fromZ=z-dir*L/2,toZ=z+dir*L/2;
   stairRoutes.push({x:sx,z,w:1.22,d:L,fromZ,toZ,fromX:sx,toX:sx,base:y-.10,top:y+step-.10});
   for(let k=0;k<16;k++){
    let t=(k+.5)/16,sy=y+(k+1)*step/16;
    box(trim,sx,sy-.08,fromZ+(toZ-fromZ)*t,1.22,.16,L/16+.025);
   }
  }
 }
 box(red,x,h+.35,z,w+1,.65,d+1,0,true);box(trim,x,h+.78,z,w+.6,.22,d+.6);
 box(dark,x,h+.92,z,w-1,.08,d-1);
 if(main){
  box(red,x,4,z+d/2+1.3,17,1.1,4,0,true);
  box(cream,x,h+2,z,15,3,15,0,true);
  stamp(coneGeo,red,x,h+6.3,z,12,6,12,Math.PI/4,0,0,true);
  sign('INVERTIS UNIVERSITY',x,h-1,z+d/2+.28,17,2.2,0,'#a84d3b','#fff0cf');
 }else{
  box(red,x,3.8,z+d/2+.8,7,.65,2.7,0,true);
  sign(label.toUpperCase(),x,h-1,z+d/2+.28,Math.min(w-2,16),1.8);
 }
}
// Facade details based on the supplied campus photographs.
function glassEntrance(x,z,h){
 // Open entrance with a frame and canopy.
 const front=z+.22;
 let arch=new THREE.Mesh(new THREE.TorusGeometry(2.9,.35,8,24,Math.PI),mat(trim));
 arch.position.set(x,Math.min(h,3.3)+.25,front+.22);scene.add(arch);
 for(let side of [-1,1])box(trim,x+side*3.3,1.9,front,.7,3.8,.8);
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
// Desks and attached benches, with a wider middle section and two side sections.
function classroomFurniture(x,z,y,w,d){
 const wood=0x584238,edge=0x392b25,frame=0x9a9d97;
 const centerW=3.35,sideW=1.38,aisle=.58;
 for(let row=0;row<7;row++){
  const rz=z-d/2+1.30+row*(d-2.05)/6;
  const depth=(d-2.05)/6,height=(row+1)*.10;
  box(0xd5cbb8,x,y+height/2,rz,w-.30,height,depth+.02);
  classTiers.push({x,z:rz,w:w-.30,d:depth+.02,base:y-.20,height});
  const deskY=y+height;
  for(const [dx,width] of [[0,centerW],[-(centerW/2+aisle+sideW/2),sideW],[(centerW/2+aisle+sideW/2),sideW]]){
   const bx=x+dx;
   box(wood,bx,deskY+.78,rz-.12,width,.095,.49);
   box(edge,bx,deskY+.65,rz-.34,width,.20,.07);
   box(wood,bx,deskY+.43,rz+.39,width,.085,.30);
   for(const leg of [-1,1]){
    const lx=bx+leg*(width/2-.14);
    box(frame,lx,deskY+.37,rz-.12,.055,.74,.065);
    box(frame,lx,deskY+.21,rz+.39,.055,.42,.065);
    box(frame,lx,deskY+.05,rz+.13,.085,.065,.92);
   }
   obstacles.push({x:bx,z:rz+.02,w:width,d:.92,minY:deskY,maxY:deskY+.83});
  }
 }
 box(0x344c43,x,y+1.9,z-d/2+.18,Math.min(5,w-1),1.45,.08);
 box(0x8c7659,x,y+1.14,z-d/2+.24,Math.min(5,w-1),.08,.18);
}
function classroomRail(x,z,d,y,ground=false){
 // Leave access gaps at both ends of the ground-floor gallery.
 const spans=ground?[[-d/2+2.6,d/2-2.6]]:[[-d/2,d/2]];
 for(const [a,b] of spans){
  const mid=z+(a+b)/2,len=b-a;
  box(trim,x,y+.10,mid,.23,.20,len);
  for(const h of [.48,1.08])box(steel,x,y+h,mid,.07,.065,len);
  for(let t=a+.12;t<b;t+=.48)box(steelEdge,x,y+.64,z+t,.045,.91,.045);
  obstacles.push({x,z:mid,w:.18,d:len,minY:y,maxY:y+1.12});
 }
}
function courtyard(x,z){
 // The rear section connects both wings and contains the stairs.
 block(x,z,48,14,16,'AB-2');
 for(let f=0;f<4;f++){
  const y=f*4+.20;
  for(const dx of [-23.8,-12, -8,-4,0,4,8,12,23.8])
   box(trim,x+dx,y+1.9,z+7,.22,3.8,.24);
  const spans=f>0?[[-11.8,11.8]]:[[-11.8,-2.3],[2.3,11.8]];
  for(const [a,b] of spans){
   for(const h of [.48,1.08])box(steel,x+(a+b)/2,y+h,z+7,b-a,.065,.07);
   for(let dx=a+.12;dx<b;dx+=.48)box(steelEdge,x+dx,y+.64,z+7,.045,.91,.045);
   obstacles.push({x:x+(a+b)/2,z:z+7,w:b-a,d:.18,minY:y,maxY:y+1.12});
  }
 }
 const wingZ=z+22;
 for(const side of [-1,1]){
  const wx=x+side*18,outer=x+side*24,inner=x+side*12,doorX=wx-side*3.7;
  landmarks.push({x:wx,z:wingZ,w:12,d:30,label:'AB-2 '+(side<0?'West':'East')+' Wing'});
  floorRegions.push({x:wx,z:wingZ,w:12,d:30,step:4,floors:4});
  for(let f=0;f<4;f++){
   const y=f*4+.20;
   floorSlab(wx,wingZ,12,30,f*4+.10,null);
   wallWithDoors(outer,wingZ,30,false,y,3.8);
   wallWithDoors(wx,z+37,12,true,y,3.8,[[0,2.8]]);
   for(let j=0;j<4;j++){
    const rz=z+7+(j+.5)*7.5;
    wallWithDoors(doorX,rz,7.5,false,y,3.8,[[0,1.35]]);
    if(j>0)wallPiece((outer+doorX)/2,z+7+j*7.5,Math.abs(outer-doorX),.24,y,3.8);
    const n=f*10+(side<0?10-j:1+j);
    roomSign(String(n),doorX-side*.18,y+2.95,rz,side<0?Math.PI/2:-Math.PI/2);
    classroomFurniture((outer+doorX)/2,rz,y,Math.abs(outer-doorX),7.25);
   }
   // Open gallery faces the courtyard.
   classroomRail(inner,wingZ,30,y,f===0);
   for(let dz=-14;dz<=14;dz+=3.75){
    box(trim,inner,y+1.9,wingZ+dz,.23,3.8,.23);
    box(glass,outer+side*.18,y+1.8,wingZ+dz,.12,2.15,2.35);
   }
  }
  box(red,wx,16.35,wingZ,12.6,.60,30.6,0,true);
  box(trim,wx,16.75,wingZ,12.8,.20,30.8);
 }
 box(lawn,x,.08,z+22,24,.10,30);
 box(curb,x,.15,z+22,3,.08,30);
 for(let f=0;f<4;f++){
  const y=f*4+.20;
  for(const side of [-1,1]){
   const rx=x+side*8.4;
   wallWithDoors(rx,z+3,11.5,true,y,3.8,[[0,1.4]]);
   wallPiece(x+side*2.65,z-2, .24,9.8,y,3.8);
   wallPiece(x+side*14.15,z-2,.24,9.8,y,3.8);
   roomSign(String(f*10+(side<0?6:5)),rx,y+2.95,z+3.18,0);
   classroomFurniture(rx,z-2.0,y,11.2,9.3);
  }
 }
 sign('AB-2',x,12,z+7.3,4,1.5,0,'#f2dfc1','#9a332b');
}
const roomTextures=new Map();
function roomSign(text,x,y,z,angle){
 let tex=roomTextures.get(text);
 if(!tex){
  const c=document.createElement('canvas');c.width=128;c.height=64;
  const g=c.getContext('2d');g.fillStyle='#29464b';g.fillRect(0,0,128,64);
  g.fillStyle='#ffffff';g.font='bold 36px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,64,33);
  tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;roomTextures.set(text,tex);
 }
 const m=new THREE.Mesh(new THREE.PlaneGeometry(.70,.35),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));
 m.position.set(x,y,z);m.rotation.y=angle;scene.add(m);
}
function angledBlock(x,z,r,h,label){
 const slab=new THREE.CylinderGeometry(1,1,1,3),angle=Math.PI/6;
 const points=Array.from({length:3},(_,i)=>{
  const a=angle+i*Math.PI*2/3;return {x:x+Math.sin(a)*r,z:z+Math.cos(a)*r};
 });
 stamp(slab,trim,x,.10,z,r,.18,r,angle);
 for(let y=4;y<h;y+=4)stamp(slab,trim,x,y+.1,z,r,.18,r,angle);
 stamp(slab,red,x,h+.3,z,r+.5,.5,r+.5,angle,0,0,true);
 const faces=points.map((a,i)=>{
  const b=points[(i+1)%3];return {a,b,mz:(a.z+b.z)/2};
 });
 const entrance=faces.reduce((a,b)=>a.mz>b.mz?a:b);
 for(const face of faces){
  const {a,b}=face,dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
  const nx=(a.x+b.x)/2-x,nz=(a.z+b.z)/2-z,nl=Math.hypot(nx,nz);
  function wallSegment(lo,hi,base,high){
   if(hi<=lo)return;
   const t=(lo+hi)/2/len,px=a.x+dx*t,pz=a.z+dz*t;
   box(cream,px,base+high/2,pz,.30,high,hi-lo,yaw,true);
   const n=Math.ceil((hi-lo)/.7);
   for(let j=0;j<n;j++){
    const u=(lo+(j+.5)*(hi-lo)/n)/len;
    obstacles.push({x:a.x+dx*u,z:a.z+dz*u,w:.68+Math.abs(dx/len)*(hi-lo)/n,d:.68+Math.abs(dz/len)*(hi-lo)/n,minY:base,maxY:base+high});
   }
  }
  if(face===entrance){
   wallSegment(0,len/2-1.65,.2,h);
   wallSegment(len/2+1.65,len,.2,h);
   wallSegment(len/2-1.65,len/2+1.65,3.15,h-2.95);
  }else wallSegment(0,len,.2,h);
  for(let y=2;y<h-1;y+=4)for(let d=2;d<len-1;d+=3){
   if(face===entrance&&y<4&&Math.abs(d-len/2)<3)continue;
   const px=a.x+dx*d/len+nx/nl*.19,pz=a.z+dz*d/len+nz/nl*.19;
   box(glass,px,y,pz,.10,2,1.8,yaw);
  }
 }
 landmarks.push({x,z,w:r*1.8,d:r*1.8,label});
}
// Rotate a complete facade and its collision bounds around its center.
function rotateStructure(x,z,angle,create){
 const counts=new Map([...batches].map(([key,b])=>[key,b.matrices.length]));
 const childCount=scene.children.length, obstacleCount=obstacles.length, landmarkCount=landmarks.length, floorCount=floorRegions.length, stairCount=stairRoutes.length, tierCount=classTiers.length, npcCount=npcSpawns.length;
 create();
 const transform=new THREE.Matrix4().makeTranslation(x,0,z)
  .multiply(new THREE.Matrix4().makeRotationY(angle))
  .multiply(new THREE.Matrix4().makeTranslation(-x,0,-z));
 for(const [key,b] of batches){
  for(let i=counts.get(key)||0;i<b.matrices.length;i++)b.matrices[i].premultiply(transform);
 }
 for(let i=childCount;i<scene.children.length;i++)scene.children[i].applyMatrix4(transform);
 for(let i=npcCount;i<npcSpawns.length;i++){
  const n=npcSpawns[i],v=new THREE.Vector3(n.x,n.y,n.z).applyMatrix4(transform);
  n.x=v.x;n.z=v.z;n.yaw+=angle;
 }
 for(const [list,start] of [[obstacles,obstacleCount],[landmarks,landmarkCount],[floorRegions,floorCount],[stairRoutes,stairCount],[classTiers,tierCount]]){
  for(let i=start;i<list.length;i++){
   const o=list[i],v=new THREE.Vector3(o.x,0,o.z).applyMatrix4(transform);
   o.x=v.x;o.z=v.z;
   if(o.fromZ!==undefined){
    const a=new THREE.Vector3(o.fromX,0,o.fromZ).applyMatrix4(transform);
    const b=new THREE.Vector3(o.toX,0,o.toZ).applyMatrix4(transform);
    o.fromX=a.x;o.fromZ=a.z;o.toX=b.x;o.toZ=b.z;
   }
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
box(trim,-65,.10,74.5,16,.18,5);
box(trim,-65,6.1,74.5,16.5,.3,5.5);
for(const x of [-73,-57])wallWithDoors(x,74.5,5,false,.2,5.8);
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
// Black stone hand holding Shiva's damru, on the garden pedestal.
function gardenDamru(x,z){
 const stone=0x24282a,lightStone=0x373d3e,band=0xd2d1c6;
 const sphere=new THREE.SphereGeometry(1,20,14);
 function oval(c,px,py,pz,a,b,d,rx=0,ry=0,rz=0){
  stamp(sphere,c,x+px,py,z+pz,a,b,d,ry,rx,rz,true);
 }
 function rod(c,a,b,r){
  const start=new THREE.Vector3(x+a[0],a[1],z+a[2]);
  const end=new THREE.Vector3(x+b[0],b[1],z+b[2]),v=end.clone().sub(start);
  const len=v.length(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
  const e=new THREE.Euler().setFromQuaternion(q),mid=start.add(end).multiplyScalar(.5);
  stamp(cylGeo,c,mid.x,mid.y,mid.z,r,len,r,e.y,e.x,e.z,true);
 }
 box(red,x,1.15,z,2.5,.42,2.5,0,true);
 box(lightStone,x,1.40,z,1.95,.16,1.95);
 stamp(new THREE.CylinderGeometry(.50,.74,1.75,24),stone,x,2.30,z,1,1,1,0,0,0,true);
 for(const y of [1.82,2.00,2.18]){
  stamp(roundGeo,lightStone,x,y,z,.70,.045,.70);
  box(band,x,y,z+.685,.62,.045,.045);
 }
 oval(stone,0,3.16,0,.60,.70,.43);
 oval(lightStone,-.30,3.28,.26,.28,.48,.23,0,0,-.4);
 // Fingers rise behind the drum and curl around its centre.
 for(const [px,top] of [[-.44,4.25],[-.15,4.64],[.16,4.57],[.43,4.14]]){
  rod(stone,[px,3.35,-.16],[px-.03,top-.18,-.18],.13);
  oval(stone,px-.03,top-.13,-.15,.14,.20,.14);
  rod(lightStone,[px,top-.25,-.13],[px,top-.46,.04],.12);
 }
 const drum=new THREE.CylinderGeometry(.42,.16,.55,24);
 stamp(drum,lightStone,x-.28,3.73,z+.34,1,1,1,0,0,Math.PI/2,true);
 stamp(drum,lightStone,x+.28,3.73,z+.34,1,1,1,0,0,-Math.PI/2,true);
 for(const side of [-1,1]){
  rod(stone,[side*.54,3.73,.34],[side*.57,3.73,.34],.06);
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,b=(j+.5)*Math.PI/4;
   rod(band,[side*.55,3.73+Math.cos(a)*.39,.34+Math.sin(a)*.39],
    [0,3.73+Math.cos(b)*.17,.34+Math.sin(b)*.17],.025);
  }
 }
 rod(stone,[-.48,3.13,.28],[-.19,3.63,.52],.19);
 oval(stone,-.14,3.65,.54,.20,.23,.16);
}
gardenDamru(gardenX,gardenZ);
// AB-2 is reached along the side of E-Library.
// Rotate the courtyard opening and entrance towards the E-Library approach.
rotateStructure(85,49,-Math.PI/2,()=>{
 courtyard(85,49);
 box(trim,85,4.35,86,8,.55,3,0,true);
 for(let dx of [-3.3,3.3])box(cream,85+dx,2.1,86,.42,4.2,.42);
 sign('AB-2',85,4.35,87.55,5.5,1.15,0,'#f2dfc1','#9a332b');
});
faceBuilding(-49,36,28,18,16,'Computer Centre AB-5',-Math.PI/2,'red');
block(8,25,30,20,16,'M Block');
// M Block side elevation, with open balconies, red stair towers and a curved bay.
function mBlockDetails(x,z){
 const white=0xf0dfc7,rail=0x77483e,panel=0xa63032;
 const front=z+10;
 box(white,x-7,8.6,front+.65,3.4,17.2,1.3,0,true);
 box(panel,x-7,8.8,front+1.34,2.25,16.1,.12);
 for(let f=1;f<4;f++)box(white,x-7,f*4+.18,front+1.43,2.35,.20,.15);
 box(white,x-7,17.35,front+.68,4.0,.38,1.8);
 sign('AB-1',x-7,16.95,front+1.63,2.4,.72,0,'#f0dfc7','#a63032');
 // Balconies on the field-facing side.
 const sideX=x-15;
 for(let f=1;f<4;f++){
  const y=f*4+.1;
  box(white,sideX-.85,y,z,1.9,.22,19.5,0,true);
  box(rail,sideX-1.72,y+.86,z,.07,.08,19.3);
  box(rail,sideX-1.72,y+.45,z,.06,.06,19.3);
  for(let dz=-9.4;dz<9.5;dz+=.65)
   box(rail,sideX-1.72,y+.52,z+dz,.05,.88,.05);
 }
 for(let dz=-9.4;dz<=9.5;dz+=4.7)
  box(white,sideX-1.70,8,z+dz,.24,16,.24,0,true);
 // Faceted curve around the windowed end of the facade.
 const pts=[];
 for(let i=0;i<=8;i++){
  const t=i/8;pts.push([x+4+t*10.6,front+.18+1.8*Math.sin(t*Math.PI)]);
 }
 const bayShape=new THREE.Shape();
 bayShape.moveTo(4,-10);
 for(const [px,pz] of pts)bayShape.lineTo(px-x,-(pz-z));
 bayShape.lineTo(14.6,-10);bayShape.closePath();
 const bayFloor=new THREE.ExtrudeGeometry(bayShape,{depth:.20,bevelEnabled:false});
 for(let f=0;f<=4;f++)stamp(bayFloor,white,x,f*4+.10,z,1,1,1,0,-Math.PI/2,0,true);
 for(let i=0;i<8;i++){
  const [ax,az]=pts[i],[bx,bz]=pts[i+1],dx=bx-ax,dz=bz-az;
  const cx=(ax+bx)/2,cz=(az+bz)/2,len=Math.hypot(dx,dz),a=-Math.atan2(dz,dx);
  for(let f=0;f<4;f++){
   box(white,cx,f*4+.22,cz,len+.06,.28,.52,a);
   box(glass,cx,f*4+2.0,cz+.02,len-.12,2.3,.16,a);
   box(white,ax,f*4+2.0,az,.17,3.7,.24);
  }
  box(white,cx,16.35,cz,len+.10,.48,.65,a);
 }
}
mBlockDetails(8,25);
// Open field immediately to the left of M Block.
function campusField(x,z,w,d,label='M Block Ground'){
 box(curb,x,.045,z,w+1.2,.08,d+1.2);
 box(0x6d9847,x,.10,z,w,.08,d);
 for(let i=0;i<10;i+=2)
  box(0x79a34d,x,.146,z-d/2+(i+.5)*d/10,w,.012,d/10);
 landmarks.push({x,z,w,d,label});
}
campusField(-21.5,25,26,26,'M Block Side Ground');
campusField(8,4.8,29,20,'M Block Rear Ground');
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
// Open garden gazebos on either side of the cafeteria.
const gazeboBase=new THREE.CylinderGeometry(1,1,1,8);
const gazeboRoof=new THREE.CylinderGeometry(.23,1,1,8);
function cafeteriaGazebo(x,z,label){
 const white=0xf0e5d2,roof=0xd8c9ac,wood=0x866447;
 stamp(roundGeo,curb,x,.06,z,3.95,.10,3.95);
 stamp(roundGeo,lawn,x,.12,z,3.82,.06,3.82);
 stamp(gazeboBase,curb,x,.22,z,3.15,.22,3.15,Math.PI/8);
 stamp(gazeboBase,white,x,.35,z,3.03,.10,3.03,Math.PI/8);
 const points=[];
 for(let i=0;i<8;i++){
  const a=Math.PI/8+i*Math.PI/4;
  points.push([x+2.64*Math.sin(a),z+2.64*Math.cos(a)]);
 }
 for(let i=0;i<8;i++){
  const [ax,az]=points[i],[bx,bz]=points[(i+1)%8];
  box(white,ax,1.85,az,.19,2.95,.19,0,true);
  box(white,ax,.55,az,.29,.27,.29);
  if(i===5)continue; // open entrance facing the cafeteria approach
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz),yaw=-Math.atan2(dz,dx);
  const mx=(ax+bx)/2,mz=(az+bz)/2;
  for(const y of [.57,1.35])box(white,mx,y,mz,len,.10,.10,yaw);
  for(let j=1;j<7;j++){
   const t=j/7;
   box(white,ax+dx*t,.95,az+dz*t,.065,.76,.065);
  }
  // Short collision segments follow the railing without closing the doorway.
  const count=5;
  for(let j=0;j<count;j++){
   const t=(j+.5)/count;
   obstacles.push({x:ax+dx*t,z:az+dz*t,w:Math.abs(dx)/count+.09,d:Math.abs(dz)/count+.09,minY:.4,maxY:1.4});
  }
 }
 stamp(gazeboBase,white,x,3.28,z,3.25,.22,3.25,Math.PI/8,0,0,true);
 stamp(gazeboRoof,roof,x,3.72,z,3.35,.78,3.35,Math.PI/8,0,0,true);
 stamp(gazeboBase,white,x,4.13,z,.85,.14,.85,Math.PI/8);
 stamp(ballGeo,roof,x,4.28,z,.17,.22,.17);
 // A wooden bench with a backrest inside the gazebo.
 const bx=x+.65,bz=z;
 box(wood,bx,.85,bz,.53,.12,2.05);
 box(wood,bx+.24,1.17,bz,.10,.48,2.05);
 for(const dz of [-.75,.75]){
  box(steel,bx,.62,bz+dz,.40,.43,.10);
  box(steel,bx+.23,1.05,bz+dz,.07,.58,.07);
 }
 obstacles.push({x:bx,z:bz,w:.58,d:2.1,minY:.4,maxY:1.42});
 landmarks.push({x,z,w:7.8,d:7.8,label});
}
cafeteriaGazebo(87,-10,'Cafeteria North Hut');
cafeteriaGazebo(87,19.5,'Cafeteria South Hut');
faceBuilding(87,-50,28,22,16,'AB-6',-Math.PI/2,'red');
block(11,-31.5,36,23,12,'Auditorium');
box(curb,11,.09,-18,6.5,.12,5);
box(road,11,.16,-18,5.8,.07,5);
angledBlock(-39,-147,12,14,'Faculty Block A');
angledBlock(-2,-163,12,14,'Faculty Block B');
angledBlock(32,-155,12,14,'Faculty Block C');
block(81,-163,30,22,18,'Faculty Apartments');
entranceBlock(-49,-61,25,17,14,'Workshop & Incubation','red');
// CSED is the rear elevation of the workshop, facing its ground.
function workshopRear(x,z){
 const back=z-8.5,blue=0x244b78,lightBlue=0x416e94;
 for(const dx of [-8.3,8.3]){
  box(blue,x+dx,7.25,back-.23,3.0,13.8,.35);
  for(let j=0;j<4;j++){
   box(lightBlue,x+dx,1.9+j*3.4,back-.43,2.7,3.1,.08);
   box(trim,x+dx,3.55+j*3.4,back-.49,3.0,.12,.13);
  }
  box(trim,x+dx-1.5,7.25,back-.43,.18,14,.26);
  box(trim,x+dx+1.5,7.25,back-.43,.18,14,.26);
 }
 box(trim,x,3.15,back-.8,5.5,.28,2.0);
 sign('CSED',x,11.75,back-.26,5.4,1.6,Math.PI,'#244b78','#ffffff');
}
workshopRear(-49,-61);
sign('INVERTIS INNOVATION & INCUBATION',-49,11.7,-52.18,15,1.25,0,'#f2dfc1','#a33229');
sign('WORK SHOP',-49,4.5,-50.56,6.5,.95,0,'#f2dfc1','#a33229');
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
 npcSpawns.push({x,y:.11,z,yaw:angle+Math.PI,kind:'guard',variant:npcSpawns.length%6});
 obstacles.push({x,z,w:.65,d:.55});
}
for(const z of [148.85,159.15]){
 standingGuard(-13.4,z,Math.PI/2);
 standingGuard(18.4,z,-Math.PI/2);
}
function seatedGuard(x,z){
 box(0x354347,x,.53,z,.56,.16,.55);
 box(0x354347,x,.94,z-.25,.56,.75,.12);
 box(steel,x,.26,z,.14,.5,.14);
 box(steel,x,.12,z,.6,.1,.6);
 npcSpawns.push({x,y:0,z,yaw:Math.PI,kind:'seatedGuard',variant:4});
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
 box(0x263d43,x,1.24,z-.88,.65,.045,.035);
 box(0x9ba7ab,x+.38,1.48,z-1.01,.38,.10,.23);
 for(let r=0;r<3;r++)for(let c=0;c<3;c++)
  box(0x44575a,x+.26+c*.10,1.54,z-.94-r*.06,.065,.025,.042);
 box(0x203b43,x-.36,1.48,z-1.075,.22,.055,.06);
 // Wall-mounted air conditioner above the machine.
 box(0xe5e7e2,x,2.75,z-1.86,1.5,.38,.38);
 for(let j=0;j<4;j++)box(0x829095,x,2.61+j*.045,z-1.65,1.22,.018,.045);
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
// Additional covered bays along the extended roof.
['EV SUV','Thar','Range Rover','EV Compact'].forEach((kind,i)=>{
 const x=-84.5-i*4.8,z=150;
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
// Bus stand beside the Transport Office.
const busLot={x:84,z:130,w:70,d:40},busSpecs=[];
box(curb,busLot.x,.08,busLot.z,72,.12,42);
box(road,busLot.x,.16,busLot.z,busLot.w,.10,busLot.d);
for(let row=0;row<3;row++)for(let col=0;col<9;col++){
 const x=53+col*7.6,z=117+row*12;
 box(0xd9cc9e,x-2.1,.225,z,.12,.015,10);
 busSpecs.push({x,z,number:busSpecs.length+1});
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
let bagInk;
function bagLabelMaterial(){
 if(!bagInk){
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const g=c.getContext('2d');g.clearRect(0,0,512,128);
  g.fillStyle='#fff4dc';g.font='bold 40px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText('INVERTIS UNIVERSITY',256,64,500);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
  bagInk=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide});
 }
 return bagInk;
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
 adultHead(torso,0,.685);
 // Swept hair and a clean-shaven face.
 humanRound(torso,hairColor,-.027,.773,-.075,.145,.055,.073,0,0,-.22);
 for(const side of [-1,1]){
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
 const label=new THREE.Mesh(new THREE.PlaneGeometry(.185,.043),bagLabelMaterial());
 label.position.set(0,.257,.305);torso.add(label);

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
// Different faces and proportions for guards and seated bus drivers.
function adultHead(p,variant,y){
 const tones=[0xa66e4f,0xc18a65,0x966448,0xd09a74,0xb78059,0x89583f];
 const tone=tones[variant%tones.length],hair=[0x24201e,0x302624,0x211e1c][variant%3];
 humanBall(p,tone,0,y,0,.105,.135,.105);
 humanBall(p,tone,0,y-.063,-.027,.077,.075,.075);
 for(const side of [-1,1]){
  humanBall(p,tone,side*.105,y-.006,.0,.022,.041,.025);
  humanBall(p,0xe6d9c8,side*.041,y+.020,-.095,.023,.011,.012);
  humanBall(p,0x392b22,side*.041,y+.019,-.104,.009,.010,.007);
  humanRound(p,hair,side*.042,y+.046,-.096,.050,.013,.016,0,0,side*-.08);
 }
 humanBall(p,tone,0,y-.009,-.111,.024,.032,.035);
 humanRound(p,0x82503d,0,y-.061,-.099,.047,.010,.015);
 const cap=mesh(new THREE.SphereGeometry(1,20,12,0,Math.PI*2,0,Math.PI*.55),hair,p);
 cap.position.set(0,y+.027,.006);cap.scale.set(.110,.119,.111);
 for(const side of [-1,1])humanBall(p,hair,side*.086,y-.005,.034,.027,.065,.050);
 if(variant%3===1||variant%3===2){
  humanRound(p,hair,0,y-.043,-.099,.058,.016,.020);
  if(variant%3===2)humanBall(p,hair,0,y-.080,-.051,.068,.055,.059);
 }
}
function adultModel(kind,variant){
 const p=new THREE.Group(),seated=kind!=='guard',driver=kind==='driver';
 const hip=seated?.64:.94,top=hip+.46,cloth=driver?0xd3c7a1:uniform;
 const pants=driver?0x343b45:0x263138;
 humanBall(p,pants,0,hip,0,.17,.125,.115);
 humanRound(p,cloth,0,hip+.25,0,.37,.47,.22);
 humanBall(p,cloth,0,top-.02,0,.195,.09,.112);
 humanLink(p,skinTone,[0,top,0],[0,top+.10,0],.061);
 adultHead(p,variant,top+.20);
 if(!driver){
  humanRound(p,0xc1ad71,.11,hip+.34,-.116,.075,.055,.02);
  humanRound(p,0x39464b,0,top+.135,-.001,.225,.075,.21);
  humanRound(p,0x263138,0,top+.14,-.105,.19,.025,.13);
 }
 humanRound(p,0x343333,0,hip+.045,0,.33,.045,.21);
 for(const side of [-1,1]){
  const h=[side*.092,hip,0];
  const knee=seated?[side*.12,hip-.08,-.36]:[side*.10,.51,0];
  const ankle=seated?[side*.12,.17,-.28]:[side*.10,.15,0];
  humanLink(p,pants,h,knee,.09,1.05);
  humanBall(p,pants,...knee,.075,.08,.077);
  humanLink(p,pants,knee,ankle,.075,1.05);humanShoe(p,...ankle);
  const shoulder=[side*.184,top-.04,0];
  const elbow=seated?[side*.24,hip+.18,-.25]:[side*.24,hip+.19,.015];
  const wrist=seated?[side*.19,hip+.18,-.52]:[side*.23,hip-.03,-.025];
  humanBall(p,cloth,...shoulder,.078,.08,.08);
  humanLink(p,cloth,shoulder,elbow,.073);
  humanBall(p,cloth,...elbow,.058,.06,.058);
  humanLink(p,cloth,elbow,wrist,.058);
  humanHand(p,...wrist,side);
 }
 return p;
}
const adultTemplates=new Map();
function placeAdult(n){
 const key=n.kind+':'+n.variant;
 if(!adultTemplates.has(key))adultTemplates.set(key,adultModel(n.kind,n.variant));
 const template=adultTemplates.get(key);
 template.updateMatrixWorld(true);
 const transform=vehicleMatrix(n.x,n.y,n.z,n.yaw);
 template.traverse(o=>{
  if(!o.isMesh)return;
  const c=o.material.color.getHex(),geo=o.geometry,shadow=true,key=geo.uuid+'|'+c+'|'+shadow;
  if(!batches.has(key))batches.set(key,{geo,c,shadow,matrices:[]});
  batches.get(key).matrices.push(o.matrixWorld.clone().premultiply(transform));
 });
}
function universityBus(x,z,number){
 const yellow=0xe6b62e,edge=0xc99a22,black=0x293438,seat=0x536f72;
 function q(c,dx,y,dz,w,h,d,angle=0,shadow=false){box(c,x+dx,y,z+dz,w,h,d,angle,shadow);}
 stamp(roundedUnit,black,x,.46,z,2.10,.26,8.7,0,0,0,true);
 q(0x777b75,0,.72,0,2.42,.18,8.85);
 stamp(roundedUnit,yellow,x,3.12,z,2.55,.31,9.10,0,0,0,true);
 q(yellow,0,3.29,0,1.95,.08,8.55);
 // Right side is continuous. Left side has an open entrance near the front.
 q(yellow,1.19,1.12,0,.14,.82,8.9);
 q(yellow,-1.19,1.12,-1.02,.14,.82,6.83);
 q(yellow,-1.19,1.12,4.30,.14,.82,.30);
 for(const side of [-1,1]){
  q(black,side*1.23,1.43,side<0?-1.04:0,.045,.09,side<0?6.8:8.8);
  q(yellow,side*1.19,2.96,0,.15,.20,8.9);
  for(let dz=-4.30;dz<=4.35;dz+=1.08){
   if(side<0&&dz>2.15&&dz<4.15)continue;
   q(yellow,side*1.19,2.22,dz,.15,1.42,.105);
   if(dz+1.08<=4.4&&!(side<0&&dz>1.2))
    q(0x385563,side*1.19,2.22,dz+.54,.06,1.29,.94);
  }
  for(const dz of [-2.95,2.95]){
   stamp(wheelCylinder,0x24292b,x+side*1.19,.54,z+dz,.50,.26,.50,0,0,Math.PI/2,true);
   stamp(wheelCylinder,0x9ba7ab,x+side*1.34,.54,z+dz,.27,.035,.27,0,0,Math.PI/2);
  }
  q(black,side*1.41,2.35,4.18,.28,.13,.12);
  q(black,side*1.56,2.23,4.12,.14,.38,.25);
 }
 q(yellow,0,1.15,4.43,2.43,.85,.18);
 q(yellow,0,1.85,-4.44,2.43,2.25,.16);
 q(0x385563,0,2.30,-4.54,1.96,1.02,.06);
 clearWindow(x,2.30,z+4.51,2.14,1.24);
 q(black,0,1.52,4.54,2.28,.12,.12);
 q(black,0,.74,4.54,2.45,.18,.20);
 for(const side of [-1,1]){
  q(0xf3e6a0,side*.87,1.12,4.54,.40,.23,.08);
  q(0xcb5235,side*.95,1.1,-4.55,.23,.30,.06);
 }
 // Passenger seats leave a central aisle and the front door clear.
 for(let dz=-3.55;dz<=1.65;dz+=1.05)for(const side of [-1,1]){
  q(seat,side*.78,1.14,dz,.65,.16,.64);
  q(seat,side*.78,1.48,dz-.29,.65,.65,.13);
  q(black,side*.78,.91,dz,.11,.39,.11);
  obstacles.push({x:x+side*.78,z:z+dz,w:.65,d:.66,minY:.8,maxY:1.85});
 }
 q(seat,.62,1.11,3.30,.61,.16,.64);
 q(seat,.62,1.47,3.02,.61,.68,.13);
 q(black,.62,1.29,4.06,.87,.29,.42);
 stamp(roundGeo,black,x+.62,1.63,z+3.87,.24,.055,.24,0,.45);
 // Open door leaf and two steps at the left side.
 q(steelEdge,-1.45,.36,3.19,.65,.18,1.65);
 q(steelEdge,-1.29,.58,3.19,.35,.16,1.65);
 q(black,-1.23,2.20,2.30,.12,1.5,.10);
 q(black,-1.23,2.20,4.10,.12,1.5,.10);
 q(yellow,-1.48,2.10,2.29,.61,1.55,.09);
 q(0x385563,-1.48,2.27,2.23,.49,1.09,.055);
 obstacles.push({x:x+1.19,z,w:.18,d:8.9,minY:.7,maxY:3.2},
  {x:x-1.19,z:z-1.03,w:.18,d:6.8,minY:.7,maxY:3.2},
  {x,z:z+4.43,w:2.4,d:.2,minY:.7,maxY:3.2},
  {x,z:z-4.44,w:2.4,d:.2,minY:.7,maxY:3.2},
  {x:x+.62,z:z+3.3,w:.62,d:.7,minY:.8,maxY:1.85});
 roomSign(String(number),x,2.90,z+4.60,0);
 roomSign(String(number),x-1.29,1.17,z-.3,-Math.PI/2);
 npcSpawns.push({x:x+.62,y:.58,z:z+3.35,yaw:Math.PI,kind:'driver',variant:number%6});
}
for(const b of busSpecs)universityBus(b.x,b.z,b.number);
for(const n of npcSpawns)placeAdult(n);
for(let b of batches.values()){
 let m=new THREE.InstancedMesh(b.geo,mat(b.c),b.matrices.length);
 b.matrices.forEach((v,i)=>m.setMatrixAt(i,v));m.castShadow=b.shadow;m.receiveShadow=true;scene.add(m);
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
 if(m!=='walk'&&pos.y>.35)return;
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
// Walking follows stairs and bus steps. Floor heights are measured from ground level.
function walkHeight(x,z,y){
 for(const t of classTiers){
  if(Math.abs(x-t.x)<t.w/2&&Math.abs(z-t.z)<t.d/2&&
   y>=t.base-.15&&y<=t.base+.95)return t.base+t.height;
 }
 for(const r of stairRoutes){
  if(Math.abs(x-r.x)>r.w/2+.15||Math.abs(z-r.z)>r.d/2+.1)continue;
  const dx=r.toX-r.fromX,dz=r.toZ-r.fromZ;
  const t=THREE.MathUtils.clamp(((x-r.fromX)*dx+(z-r.fromZ)*dz)/(dx*dx+dz*dz),0,1);
  const level=r.base+(r.top-r.base)*t;
  if(Math.abs(y-level)<.65)return level;
 }
 for(const b of busSpecs){
  const dx=x-b.x,dz=z-b.z;
  if(dx>=-1.16&&dx<=1.12&&dz>=-4.3&&dz<=4.3&&y<1.15)return .70;
  if(dx>=-1.95&&dx< -1.16&&dz>=2.38&&dz<=4.02&&y<1.15)return .34;
 }
 for(const f of floorRegions){
  if(Math.abs(x-f.x)>f.w/2||Math.abs(z-f.z)>f.d/2)continue;
  const level=THREE.MathUtils.clamp(Math.round(y/f.step),0,f.floors-1)*f.step;
  if(Math.abs(y-level)<.85)return level;
 }
 return 0;
}
function blocked(x,z){
 const radius=mode==='walk'?.30:mode==='bike'?.7:1.05;
 if(x< -143||x>143||z< -330||z>253)return true;
 if(mode!=='walk'&&busSpecs.some(b=>Math.abs(x-b.x)<1.3+radius&&Math.abs(z-b.z)<4.6+radius))return true;
 const foot=mode==='walk'?Math.max(pos.y,walkHeight(x,z,pos.y)):0;
 return obstacles.some(o=>{
  if(o.minY!==undefined){
   if(mode!=='walk')return true && Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius;
   if(foot+1.65<o.minY||foot+.22>o.maxY)return false;
  }
  return Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius;
 });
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
  pos.y=mode==='walk'?walkHeight(pos.x,pos.z,pos.y):0;
  if(!drag&&!first)orbit*=Math.exp(-dt*1.7);
 }
 Object.values(models).forEach(m=>{m.position.copy(pos);m.rotation.y=-heading;});
 let m=models[mode];m.position.y=pos.y+.11+(mode==='walk'&&Math.abs(velocity)>.2?Math.abs(Math.sin(performance.now()*.009))*.035:0);
 if(mode==='walk')models.walk.traverse(o=>{
  if(o.userData.limb)o.rotation.x=o.userData.swing*Math.sin(performance.now()*.012)*Math.min(1,Math.abs(velocity)/2)*.42;
 });
 let ang=heading+orbit;
 if(first){
  camera.position.set(pos.x+Math.sin(heading)*.3,pos.y+(mode==='walk'?1.75:mode==='bike'?1.65:1.55),pos.z-Math.cos(heading)*.3);
  dir.set(Math.sin(ang)*Math.cos(pitch-.33),-Math.sin(pitch-.33),-Math.cos(ang)*Math.cos(pitch-.33));camera.lookAt(camera.position.clone().add(dir));m.visible=false;
 }else{
  m.visible=true;
  let distance=mode==='walk'?5.2:mode==='bike'?6.5:8.5;
  target.set(pos.x,pos.y+(mode==='walk'?1.25:1.05),pos.z);
  desired.set(pos.x-Math.sin(ang)*distance*Math.cos(pitch),target.y+distance*Math.sin(pitch)+1,pos.z+Math.cos(ang)*distance*Math.cos(pitch));
  // Keep the camera in front of building walls
  for(let t=.1;t<=1;t+=.1){
   let x=target.x+(desired.x-target.x)*t,z=target.z+(desired.z-target.z)*t;
   if(landmarks.some(b=>!(Math.abs(pos.x-b.x)<b.w/2&&Math.abs(pos.z-b.z)<b.d/2)&&!b.label.includes('Ground')&&!b.label.startsWith('Club 5500')&&Math.abs(x-b.x)<b.w/2+.4&&Math.abs(z-b.z)<b.d/2+.4)){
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
