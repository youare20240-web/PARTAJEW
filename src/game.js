import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bc4c1);
scene.fog = new THREE.Fog(0x9bc4c1, 24, 115);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 250);
camera.position.set(0, 5.2, 10);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.prepend(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xffe9cf, 0x455b4d, 2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2b2, 3.2); sun.position.set(-18,28,12); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);
const fill = new THREE.PointLight(0xffc77d, 18, 30); fill.position.set(4,5,-8); scene.add(fill);
const mat=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness});
function makeSurface(kind,base,roughness=.9){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#'+base.toString(16).padStart(6,'0');ctx.fillRect(0,0,512,512);
 if(kind==='zellige'){
  const colors=['#17665f','#287f75','#d6b66f','#f0dfb8','#9b4536'];
  for(let y=-32;y<544;y+=64)for(let x=-32;x<544;x+=64){
   const col=colors[Math.floor(Math.random()*colors.length)];ctx.fillStyle=col;
   ctx.save();ctx.translate(x+32,y+32);ctx.rotate(Math.PI/4);ctx.fillRect(-21,-21,42,42);
   ctx.strokeStyle='#e5c987';ctx.lineWidth=3;ctx.strokeRect(-15,-15,30,30);ctx.restore();
  }
 }else if(kind==='wood'){
  for(let i=0;i<95;i++){ctx.strokeStyle=i%3?'rgba(40,20,10,.13)':'rgba(245,190,115,.16)';ctx.lineWidth=1+Math.random()*4;ctx.beginPath();let y=Math.random()*512;ctx.moveTo(0,y);ctx.bezierCurveTo(150,y-18,330,y+18,512,y+Math.random()*12-6);ctx.stroke()}
 }else if(kind==='stone'||kind==='plaster'||kind==='sand'){
  for(let i=0;i<8500;i++){const v=Math.random();ctx.fillStyle=v>.5?'rgba(255,239,205,.12)':'rgba(45,31,20,.10)';const s=kind==='stone'?2+Math.random()*13:1+Math.random()*4;ctx.fillRect(Math.random()*512,Math.random()*512,s,s)}
  if(kind==='stone'){ctx.strokeStyle='rgba(75,54,35,.28)';ctx.lineWidth=3;for(let y=0;y<512;y+=86){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(512,y);ctx.stroke();}}
 }
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(kind==='zellige'?2:3,kind==='wood'?2:3);map.anisotropy=renderer.capabilities.getMaxAnisotropy();
 // Derive a tangent-space normal map from the procedural surface height.
 const pixels=ctx.getImageData(0,0,512,512).data;
 const heights=new Float32Array(512*512);
 for(let i=0,p=0;i<pixels.length;i+=4,p++)heights[p]=(pixels[i]*.299+pixels[i+1]*.587+pixels[i+2]*.114)/255;
 const normalCanvas=document.createElement('canvas');normalCanvas.width=normalCanvas.height=512;
 const nctx=normalCanvas.getContext('2d');const normalImage=nctx.createImageData(512,512);
 const strength=kind==='zellige'?2.8:kind==='stone'?1.5:kind==='wood'?1.2:kind==='sand'?.65:1.0;
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const at=y*512+x,left=y*512+Math.max(0,x-1),right=y*512+Math.min(511,x+1),up=Math.max(0,y-1)*512+x,down=Math.min(511,y+1)*512+x;
  let nx=(heights[left]-heights[right])*strength,ny=(heights[up]-heights[down])*strength,nz=1;
  const len=Math.hypot(nx,ny,nz)||1;nx/=len;ny/=len;nz/=len;
  const q=at*4;normalImage.data[q]=(nx*.5+.5)*255;normalImage.data[q+1]=(ny*.5+.5)*255;normalImage.data[q+2]=(nz*.5+.5)*255;normalImage.data[q+3]=255;
 }
 nctx.putImageData(normalImage,0,0);
 const normalMap=new THREE.CanvasTexture(normalCanvas);normalMap.colorSpace=THREE.NoColorSpace;normalMap.wrapS=normalMap.wrapT=THREE.RepeatWrapping;normalMap.repeat.copy(map.repeat);normalMap.anisotropy=renderer.capabilities.getMaxAnisotropy();
 return new THREE.MeshStandardMaterial({color:0xffffff,map,normalMap,normalScale:new THREE.Vector2(kind==='zellige'?.85:kind==='stone'?.65:.4,kind==='wood'?.25:.55),roughness,metalness:kind==='zellige'?.08:0});
}
const sand=makeSurface('sand',0xc69b69), wall=makeSurface('plaster',0xd9b88c), pale=makeSurface('stone',0xe4cfaa), teal=mat(0x1d6860), dark=mat(0x253b35), wood=makeSurface('wood',0x69452d,.78), tile=makeSurface('zellige',0x246e68,.32), red=makeSurface('stone',0x9b4536), gold=mat(0xc79b4f,.42), glass=new THREE.MeshStandardMaterial({color:0x9dcac4,roughness:.12,metalness:.25,envMapIntensity:1.2});
function box(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
function cylinder(r1,r2,h,m,x,y,z,seg=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);return o}
function boxLocal(w,h,d,m,x,y,z,parent){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}

// Medina plaza and stone lanes
const solidAreas=[];
function addSolid(x,z,w,d){solidAreas.push({x,z,hw:w/2,hd:d/2})}
function blockedAt(x,z,r=.48){return solidAreas.some(o=>Math.abs(x-o.x)<o.hw+r&&Math.abs(z-o.z)<o.hd+r)}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(180,180),sand);ground.rotation.x=-Math.PI/2;ground.position.y=-.12;ground.receiveShadow=true;scene.add(ground);
const paving=makeSurface('stone',0xb99a73);for(let i=-5;i<=5;i++)box(2.5,.025,180,paving,i*2.7,.01,0);
for(let i=0;i<34;i++){let x=(Math.random()-.5)*95,z=-28-Math.random()*65,w=4+Math.random()*7,h=5+Math.random()*13,d=4+Math.random()*7;addSolid(x,z,w+.5,d+.5);box(w,h,d,[wall,pale,sand][i%3],x,h/2,z);box(w+.15,.3,d+.15,red,x,h+.12,z)}
// Riad family home
box(12,7,10,wall,0,3.5,-11);box(12.5,.45,10.5,teal,0,7.15,-11);
box(4.2,3.4,.25,wood,0,1.7,-5.85);box(3.2,2.4,.18,gold,0,1.55,-5.68);
for(const x of [-4.3,4.3]){box(1.2,2.6,.18,teal,x,1.3,-5.82);cylinder(.6,.6,.18,gold,x,2.65,-5.72,16)}
for(const x of [-4,-2,2,4]){box(.85,1.3,.16,teal,x,4.2,-5.78);box(.95,.12,.22,gold,x,4.9,-5.7);box(.12,1.4,.22,gold,x,4.2,-5.68)}
for(const z of [-8,-11,-14])for(const x of [-6.08,6.08])box(.13,.5,.13,gold,x,2,z);
// Market stalls
for(let i=0;i<7;i++){let x=-18+i*5.5;addSolid(x,-1,3.9,3.3);box(3.8,2.7,3.2,wall,x,1.35,-1);box(4.1,.25,3.5,i%2?red:teal,x,2.85,-1);box(3.6,.7,.5,wood,x,1.1,1)}
function palm(x,z){cylinder(.22,.38,5,wood,x,2.5,z);const crown=new THREE.Group();for(let i=0;i<8;i++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.35,4,5),mat(0x39734b));leaf.rotation.z=Math.PI/2;leaf.rotation.y=i*Math.PI/4;leaf.position.set(Math.cos(i*Math.PI/4)*1.5,0,Math.sin(i*Math.PI/4)*1.5);crown.add(leaf)}crown.position.set(x,5,z);scene.add(crown)}
for(const p of [[-13,-8],[-15,8],[13,-16],[16,5],[8,15],[-9,19]])palm(...p);
for(const x of [-10,10])for(const z of [-2,12]){cylinder(.08,.12,3,dark,x,1.5,z);box(.65,.16,.65,gold,x,3,z);const l=new THREE.PointLight(0xffc47a,2.5,12);l.position.set(x,3.5,z);scene.add(l)}
cylinder(3.2,3.2,.55,tile,-12,.2,-15,32);cylinder(2.5,2.5,.16,glass,-12,.55,-15,32);cylinder(.3,.45,1.6,gold,-12,1.25,-15);
const water=new THREE.Mesh(new THREE.CircleGeometry(2.45,32),new THREE.MeshStandardMaterial({color:0x3c9b9b,roughness:.18,metalness:.25}));water.rotation.x=-Math.PI/2;water.position.set(-12,.66,-15);scene.add(water);

// Temporary player avatar; later replaced with a detailed character rig
const player=new THREE.Group();scene.add(player);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.42,1.05,5,10),teal);body.position.y=1.05;body.castShadow=true;player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.31,18,14),mat(0xb77e59));head.position.y=1.92;head.castShadow=true;player.add(head);
const cap=new THREE.Mesh(new THREE.SphereGeometry(.34,16,8,0,Math.PI*2,0,Math.PI/2),pale);cap.position.y=2.1;player.add(cap);
const armL=boxLocal(.18,.75,.2,wood,-.52,1.1,0,player),armR=boxLocal(.18,.75,.2,wood,.52,1.1,0,player);
const legL=boxLocal(.22,.65,.25,dark,-.2,.35,0,player),legR=boxLocal(.22,.65,.25,dark,.2,.35,0,player);
player.position.set(0,0,5);

// Parked Moroccan-style taxi
const taxi=new THREE.Group();scene.add(taxi);taxi.position.set(7,0,5);
const carbody=new THREE.Mesh(new THREE.BoxGeometry(2.4,.8,4),mat(0xd9d8c8,.45));carbody.position.y=.8;carbody.castShadow=true;taxi.add(carbody);
const roof=new THREE.Mesh(new THREE.BoxGeometry(1.8,.7,1.9),mat(0xeee9d9,.35));roof.position.set(0,1.48,-.1);taxi.add(roof);
const stripe=new THREE.Mesh(new THREE.BoxGeometry(2.42,.15,4.02),red);stripe.position.y=1.0;taxi.add(stripe);
const taxiWheels=[];
for(const x of [-1.22,1.22])for(const z of [-1.25,1.25]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.22,20),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.45,z);taxi.add(wheel);taxiWheels.push(wheel)}
const taxiGlass=new THREE.MeshStandardMaterial({color:0x426b70,roughness:.18,metalness:.25});
const windshield=new THREE.Mesh(new THREE.BoxGeometry(1.72,.58,.08),taxiGlass);windshield.position.set(0,1.48,-1.02);taxi.add(windshield);
const rearGlass=windshield.clone();rearGlass.position.z=.88;taxi.add(rearGlass);
for(const x of [-.88,.88]){const sideWindow=new THREE.Mesh(new THREE.BoxGeometry(.06,.52,1.55),taxiGlass);sideWindow.position.set(x,1.48,-.08);taxi.add(sideWindow)}
const bumperMat=mat(0xaaa99e,.4);
for(const z of [-2.02,2.02]){const bumper=new THREE.Mesh(new THREE.BoxGeometry(2.48,.2,.16),bumperMat);bumper.position.set(0,.52,z);taxi.add(bumper)}
for(const x of [-.82,.82]){const lamp=new THREE.Mesh(new THREE.BoxGeometry(.48,.2,.08),new THREE.MeshStandardMaterial({color:0xffe6a1,emissive:0xffc65a,emissiveIntensity:.8}));lamp.position.set(x,.92,-2.04);taxi.add(lamp)}
const taxiSeat=new THREE.Mesh(new THREE.BoxGeometry(1.35,.35,.55),dark);taxiSeat.position.set(0,1.05,.15);taxi.add(taxiSeat);

// Keyboard, pointer and touch controls
const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
let yaw=0,drag=false,lastX=0,drivingTaxi=false,taxiSpeed=0,taxiSteer=0;renderer.domElement.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX});addEventListener('pointerup',()=>drag=false);addEventListener('pointermove',e=>{if(drag){yaw-=(e.clientX-lastX)*.004;lastX=e.clientX}});
const touch={forward:false,back:false,left:false,right:false};
document.querySelectorAll('[data-move]').forEach(b=>{const k=b.dataset.move;b.addEventListener('pointerdown',e=>{e.preventDefault();touch[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>touch[k]=false))});
let clockHours=8,clockAccum=0;
function applyTime(){const night=clockHours>=18||clockHours<6;scene.background.setHex(night?0x101c35:0x9bc4c1);scene.fog.color.setHex(night?0x17253b:0x9bc4c1);sun.intensity=night?.22:3.2;hemi.intensity=night?.42:2;fill.intensity=night?35:18;document.getElementById('clock').textContent=String(clockHours).padStart(2,'0')+':00'}
function setNight(){clockHours=clockHours<18?21:8;applyTime()}
document.getElementById('timeBtn').onclick=setNight;
document.getElementById('helpBtn').onclick=()=>document.getElementById('help').classList.remove('hidden');
document.getElementById('closeHelp').onclick=()=>document.getElementById('help').classList.add('hidden');
setTimeout(()=>{const w=document.getElementById('welcome');if(w)w.style.opacity='0'},9500);

// PARTAJEW · Primera misión: entrar en casa y hablar con la familia
const homeInterior = new THREE.Group();
scene.add(homeInterior);
const roomX=120;
const roomFloor=new THREE.Mesh(new THREE.BoxGeometry(15,.25,13),mat(0xb78b5c));
roomFloor.position.set(roomX,-.12,0);roomFloor.receiveShadow=true;homeInterior.add(roomFloor);
const roomWall=mat(0xe4cfaa), roomTrim=mat(0x246e68), carpet=mat(0x9b4536), cushion=mat(0xc89b54);
function roomBox(w,h,d,m,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(roomX+x,y,z);o.castShadow=true;o.receiveShadow=true;homeInterior.add(o);return o}
roomBox(15,6,.35,roomWall,0,3,-6.5);roomBox(.35,6,13,roomWall,-7.5,3,0);roomBox(.35,6,13,roomWall,7.5,3,0);roomBox(15,6,.35,roomWall,0,3,6.5);
roomBox(15,.22,.35,roomTrim,0,.08,-6.25);roomBox(15,.22,.35,roomTrim,0,.08,6.25);
roomBox(5,.08,4,carpet,0,.06,0);
roomBox(3,.55,1.1,wood,-4,.42,-3.6);roomBox(3.2,.18,1.2,cushion,-4,.78,-3.6);
for(let i=0;i<3;i++)roomBox(.7,.22,.7,i%2?teal:red,-5+i,-.0,-3.4);
roomBox(2,.65,.9,wood,4,.35,-3.5);roomBox(2.2,.12,1,cushion,4,.72,-3.5);
roomBox(1.3,1.1,1.3,wood,4,.55,3.8);roomBox(1.4,.12,1.4,gold,4,1.13,3.8);
for(let x of [-5,5]){roomBox(.12,2,.12,gold,x,2.4,-6.15);roomBox(1.3,.12,.12,gold,x,3.35,-6.15);roomBox(1.3,.12,.12,gold,x,1.45,-6.15)}
// Familiar NPC (temporary stylized model)
const familyNpc=new THREE.Group();homeInterior.add(familyNpc);
const npcBody=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.85,5,10),red);npcBody.position.y=.95;familyNpc.add(npcBody);
const npcHead=new THREE.Mesh(new THREE.SphereGeometry(.29,16,12),mat(0xb77e59));npcHead.position.y=1.75;familyNpc.add(npcHead);
familyNpc.position.set(roomX-1,0,-1.7);
let insideHome=false, familyMissionDone=false;
const prompt=document.getElementById('interaction');
function showPrompt(message){prompt.textContent=message;prompt.classList.remove('hidden')}
function enterHome(){insideHome=true;player.position.set(roomX,0,4.7);yaw=0;showPrompt('Pulsa E para hablar con tu familiar.')}
function leaveHome(){insideHome=false;player.position.set(0,0,-4.2);yaw=Math.PI;showPrompt('Has salido de casa. Explora Marrakech y descubre nuevas oportunidades.')}
addEventListener('keydown',e=>{
 if(e.key.toLowerCase()!=='e')return;
 if(drivingTaxi){
  drivingTaxi=false;taxiSpeed=0;
  player.position.set(taxi.position.x+2.2,0,taxi.position.z);
  yaw=taxi.rotation.y;
  showPrompt('Has bajado del taxi. Puedes seguir explorando.');
  return;
 }
 if(Math.hypot(player.position.x-taxi.position.x,player.position.z-taxi.position.z)<3.3){
  drivingTaxi=true;taxiSpeed=0;
  player.position.copy(taxi.position);yaw=taxi.rotation.y;
  showPrompt('Taxi listo. Conduce con WASD o las flechas. Pulsa E para bajar.');
  return;
 }
 if(!insideHome && Math.hypot(player.position.x,player.position.z+5.8)<3.1){enterHome();return}
 if(insideHome && Math.hypot(player.position.x-roomX,player.position.z-4.7)<2.5){leaveHome();return}
 if(insideHome && !familyMissionDone && Math.hypot(player.position.x-familyNpc.position.x,player.position.z-familyNpc.position.z)<3.2){
  familyMissionDone=true;showPrompt('Misión completada: has hablado con tu familia. ¡Tu nueva vida en Marruecos comienza!');document.getElementById('welcome').innerHTML='<strong>PRIMERA MISIÓN COMPLETADA</strong><span>Tu familia cuenta contigo. Sal a explorar y encuentra tu primera oportunidad.</span>';document.getElementById('welcome').style.opacity='1';
 }
});


// Expansión del barrio: comerciantes, peatones y una misión de reparto
const npcClothes=[mat(0x356b62),mat(0x8c4937),mat(0x34527c),mat(0xb18a43),mat(0x694d78)];
const walkers=[];
function makeWalker(x,z,index){
 const g=new THREE.Group();
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.29,.72,4,8),npcClothes[index%npcClothes.length]);torso.position.y=.9;g.add(torso);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),mat(0xb77e59));face.position.y=1.57;g.add(face);
 const legMat=mat(0x303b37),legs=[];
 for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.16,.55,.18),legMat);leg.position.set(side*.13,.28,0);g.add(leg);legs.push(leg)}
 g.position.set(x,0,z);scene.add(g);walkers.push({g,legs,origin:new THREE.Vector3(x,0,z),phase:index*1.7,speed:.35+index%3*.12});
}
for(let i=0;i<9;i++)makeWalker(-20+(i%5)*8,-12+Math.floor(i/5)*17,i);
for(let i=0;i<5;i++){
 const x=24+i*8,z=-12-(i%2)*9;
 addSolid(x,z,6.4,5.4);
 box(6,5,5,i%2?wall:pale,x,2.5,z);box(6.2,.25,5.2,teal,x,5.05,z);
 box(2.4,2.1,.18,wood,x,1.35,z+2.58);box(2.1,.15,.22,gold,x,2.45,z+2.45);
 for(let j=0;j<3;j++)box(.65,.65,.3,[red,gold,teal][j],x-1+j,.9,z+2.7);
}
const merchant=new THREE.Group();
const merchantBody=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.82,5,10),mat(0x2d6756));merchantBody.position.y=.95;merchant.add(merchantBody);
const merchantHead=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),mat(0xb77e59));merchantHead.position.y=1.78;merchant.add(merchantHead);
merchant.position.set(-16,0,2.4);scene.add(merchant);
const parcel=new THREE.Mesh(new THREE.BoxGeometry(.8,.7,.8),mat(0xc58b45));parcel.position.set(-15,.5,3.2);scene.add(parcel);
const destination=new THREE.Group();destination.position.set(18,0,20);scene.add(destination);
const markerRing=new THREE.Mesh(new THREE.TorusGeometry(1.7,.12,8,32),new THREE.MeshBasicMaterial({color:0x65e3b2}));
markerRing.rotation.x=Math.PI/2;markerRing.position.y=.12;destination.add(markerRing);
const markerBeam=new THREE.Mesh(new THREE.CylinderGeometry(.08,.5,4,12,1,true),new THREE.MeshBasicMaterial({color:0x65e3b2,transparent:true,opacity:.18,side:THREE.DoubleSide}));
markerBeam.position.y=2;destination.add(markerBeam);
let money=2500,hasParcel=false,deliveryDone=false;
function setMoney(){document.getElementById('money').textContent=money.toLocaleString('es-ES')}
function setQuest(title,description){document.getElementById('questTitle').textContent=title;document.getElementById('questText').textContent=description}
addEventListener('keydown',e=>{
 if(e.key.toLowerCase()!=='e')return;
 if(drivingTaxi)return;
 if(!hasParcel&&!deliveryDone&&Math.hypot(player.position.x-merchant.position.x,player.position.z-merchant.position.z)<3.2){
  hasParcel=true;parcel.visible=false;document.getElementById('inventory').textContent='PAQUETE';
  setQuest('Entrega el paquete','Lleva el encargo al punto verde al otro lado de la plaza.');
  showPrompt('Encargo aceptado: entrega el paquete en el marcador verde.');return;
 }
 if(hasParcel&&!deliveryDone&&Math.hypot(player.position.x-destination.position.x,player.position.z-destination.position.z)<3.2){
  deliveryDone=true;hasParcel=false;money+=350;setMoney();document.getElementById('inventory').textContent='VACÍA';
  destination.visible=false;setQuest('Encargo completado','Has ganado 350 MAD. Explora la medina para encontrar más oportunidades.');
  showPrompt('¡Entrega realizada! Has ganado 350 MAD.');return;
 }
 if(deliveryDone&&Math.hypot(player.position.x-merchant.position.x,player.position.z-merchant.position.z)<3.2)showPrompt('Gracias por tu ayuda. Vuelve pronto para nuevos encargos.');
});

function animate(t){requestAnimationFrame(animate);const dt=Math.min(.04,(t-(animate.last||t))/1000);animate.last=t;
  const f=(keys.w||keys.arrowup||touch.forward?1:0)-(keys.s||keys.arrowdown||touch.back?1:0);
  const s=(keys.d||keys.arrowright||touch.right?1:0)-(keys.a||keys.arrowleft||touch.left?1:0);
  if(drivingTaxi){
    const throttle=(keys.w||keys.arrowup||touch.forward?1:0)-(keys.s||keys.arrowdown||touch.back?1:0);
    const steer=(keys.d||keys.arrowright||touch.right?1:0)-(keys.a||keys.arrowleft||touch.left?1:0);
    taxiSpeed=THREE.MathUtils.clamp(taxiSpeed+throttle*dt*8,-5.5,13);
    taxiSpeed*=Math.pow(.985,dt*60);
    taxiSteer=THREE.MathUtils.damp(taxiSteer,steer,.12,dt);
    taxi.rotation.y+=taxiSteer*dt*(taxiSpeed/7);
    const taxiNextX=THREE.MathUtils.clamp(taxi.position.x+Math.sin(taxi.rotation.y)*taxiSpeed*dt,-78,78);
    const taxiNextZ=THREE.MathUtils.clamp(taxi.position.z-Math.cos(taxi.rotation.y)*taxiSpeed*dt,-78,78);
    if(!blockedAt(taxiNextX,taxiNextZ,1.25)){taxi.position.x=taxiNextX;taxi.position.z=taxiNextZ}else{taxiSpeed=0}
    taxiWheels.forEach(w=>{w.rotation.x+=taxiSpeed*dt*1.8});
    player.position.copy(taxi.position);yaw=taxi.rotation.y;
  } else if(f||s){const speed=dt*5.2;const nextX=player.position.x+Math.sin(yaw)*f*speed+Math.cos(yaw)*s*speed;const nextZ=player.position.z-Math.cos(yaw)*f*speed+Math.sin(yaw)*s*speed;const safeX=THREE.MathUtils.clamp(nextX,-84,84),safeZ=THREE.MathUtils.clamp(nextZ,-84,84);if(!blockedAt(safeX,player.position.z))player.position.x=safeX;if(!blockedAt(player.position.x,safeZ))player.position.z=safeZ;player.rotation.y=yaw+Math.atan2(s,f)*.45;armL.rotation.x=Math.sin(t*.012)*.35;armR.rotation.x=-Math.sin(t*.012)*.35;legL.rotation.x=Math.sin(t*.012)*.55;legR.rotation.x=-Math.sin(t*.012)*.55}
  else if(!drivingTaxi){armL.rotation.x=THREE.MathUtils.damp(armL.rotation.x,0,8,dt);armR.rotation.x=THREE.MathUtils.damp(armR.rotation.x,0,8,dt);legL.rotation.x=THREE.MathUtils.damp(legL.rotation.x,0,8,dt);legR.rotation.x=THREE.MathUtils.damp(legR.rotation.x,0,8,dt)}
  const followDistance=drivingTaxi?10:7;
  const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*followDistance,drivingTaxi?6:4.5,player.position.z+Math.cos(yaw)*followDistance);camera.position.lerp(target,.09);camera.lookAt(player.position.x,drivingTaxi?1.1:1.2,player.position.z);
  clockAccum+=dt;if(clockAccum>35){clockAccum=0;clockHours=(clockHours+1)%24;applyTime()}
  if(!insideHome&&!drivingTaxi){const nearTaxi=Math.hypot(player.position.x-taxi.position.x,player.position.z-taxi.position.z)<3.3;if(nearTaxi)showPrompt('Pulsa E para conducir el taxi marroquí.');const nearDoor=Math.hypot(player.position.x,player.position.z+5.8)<3.1;if(nearDoor)showPrompt('Pulsa E para entrar en tu casa familiar.');else if(!familyMissionDone)prompt.classList.add('hidden')}
  else {const nearNpc=Math.hypot(player.position.x-familyNpc.position.x,player.position.z-familyNpc.position.z)<3.2;const nearExit=Math.hypot(player.position.x-roomX,player.position.z-4.7)<2.5;if(nearNpc&&!familyMissionDone)showPrompt('Pulsa E para hablar con tu familiar.');else if(nearExit)showPrompt('Pulsa E para salir de casa.');else if(!familyMissionDone)prompt.classList.add('hidden')}
  walkers.forEach(w=>{w.phase+=dt*w.speed;w.g.position.x=w.origin.x+Math.sin(w.phase*.7)*2.1;w.g.position.z=w.origin.z+Math.cos(w.phase*.55)*1.5;w.g.rotation.y=Math.sin(w.phase*.7)*.7;w.legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(w.phase*2.4+i*Math.PI)*.38})});
  if(drivingTaxi)showPrompt('CONDUCIENDO TAXI · WASD / FLECHAS · E PARA BAJAR');
  markerRing.rotation.z+=dt*.7;markerRing.position.y=.12+Math.sin(t*.002)*.12;
  if(!hasParcel&&!deliveryDone&&Math.hypot(player.position.x-merchant.position.x,player.position.z-merchant.position.z)<3.2)showPrompt('Pulsa E para aceptar un encargo del comerciante.');
  if(hasParcel&&Math.hypot(player.position.x-destination.position.x,player.position.z-destination.position.z)<3.2)showPrompt('Pulsa E para entregar el paquete.');
  renderer.render(scene,camera)
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
applyTime();
setMoney();
