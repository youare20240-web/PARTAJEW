import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0xa9b8a2);
scene.fog=new THREE.Fog(0xa9b8a2,90,430);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,900);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe5eddf,0x6a654a,2.1));
const sun=new THREE.DirectionalLight(0xffedce,2.8);sun.position.set(-65,95,40);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-120;sun.shadow.camera.right=120;sun.shadow.camera.top=120;sun.shadow.camera.bottom=-120;sun.shadow.bias=-.00025;scene.add(sun);
const mat=(color,roughness=1)=>new THREE.MeshStandardMaterial({color,roughness});
const groundMat=mat(0x788b57),roadMat=mat(0xbab39a),edgeMat=mat(0x8e896f),wallMat=mat(0xd8c8a6),roofMat=mat(0xa65f48),darkMat=mat(0x393d35),leafMat=mat(0x456b3d),leafLight=mat(0x668b4c),trunkMat=mat(0x725039);
function box(w,h,d,material,x,y,z,group=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m}
function ground(w,d,x,z,material){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),material);m.rotation.x=-Math.PI/2;m.position.set(x,-.08,z);m.receiveShadow=true;scene.add(m);return m}
ground(1000,1000,0,0,groundMat);
// Broad, readable local roads with shoulders and intersections.
function road(x,z,w,d,rotation=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;const shoulder=new THREE.Mesh(new THREE.PlaneGeometry(w+2,d+2),edgeMat);shoulder.rotation.x=-Math.PI/2;shoulder.position.y=-.025;g.add(shoulder);const asphalt=new THREE.Mesh(new THREE.PlaneGeometry(w,d),roadMat);asphalt.rotation.x=-Math.PI/2;asphalt.position.y=0;g.add(asphalt);scene.add(g)}
road(0,0,13,520);road(0,0,520,12);road(-78,-80,10,330,.18);road(88,78,10,300,-.22);
for(let i=-2;i<=2;i++){road(i*58,0,7,500);road(0,i*58,500,7)}
// Fields and orchard rows.
for(let f=0;f<18;f++){const x=(f%6-2.5)*125+((f%2)*12),z=(Math.floor(f/6)-1)*175;const field=ground(92,112,x,z,mat([0x82945b,0x9a9a62,0x6f8951][f%3]));field.position.y=-.045;
 for(let row=-4;row<=4;row++)for(let col=-3;col<=3;col++){const px=x+col*11+(row%2)*2,pz=z+row*11;const tree=new THREE.Group();tree.position.set(px,0,pz);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.4,7),trunkMat);trunk.position.y=1.2;trunk.castShadow=true;tree.add(trunk);const crown=new THREE.Mesh(new THREE.SphereGeometry(2.1,9,7),f%2?leafMat:leafLight);crown.position.y=3; crown.scale.set(1.15,.85,1);crown.castShadow=true;tree.add(crown);scene.add(tree)}
}
// Small spaced homes around the village streets; each has walls, roof, door and windows.
function house(x,z,rot=0,scale=1){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(scale);const width=10,depth=8,height=4.2;box(width,height,depth,wallMat,0,height/2,0,g);
 const roof=new THREE.Mesh(new THREE.ConeGeometry(7.1,2.5,4),roofMat);roof.rotation.y=Math.PI/4;roof.position.set(0,height+1.15,0);roof.scale.set(1,1,.85);roof.castShadow=true;g.add(roof);
 box(1.4,2.7,.18,darkMat,0,1.35,4.08,g);
 for(const wx of [-3.1,3.1]){box(1.5,1.35,.2,mat(0x78969a,.35),wx,2.45,4.1,g);box(1.8,.14,.35,wallMat,wx,3.2,4.15,g)}
 scene.add(g);return g}
const homes=[[-30,-34,0],[-58,-37,.2],[31,-35,-.1],[59,-36,.12],[-32,34,.1],[32,35,-.12],[-62,42,.1],[64,39,-.15],[-115,-12,.2],[115,15,-.1],[-115,65,.1],[115,-65,.2]];
homes.forEach((h,i)=>house(h[0],h[1],h[2],i%4===0?1.08:1));
// A small public square and a simple landmark pavilion.
ground(38,34,-8,-8,mat(0xc5b99d));box(10,.25,7,mat(0x8e8a79),-8,.12,-8);box(8,5,6,wallMat,-8,2.7,-8);box(8.5,.4,6.5,roofMat,-8,5.4,-8);
// Player: clean, readable low-poly character with separate limbs.
const player=new THREE.Group();scene.add(player);
const skin=mat(0xc88f62),shirt=mat(0x176b68),pants=mat(0x303b35),hair=mat(0x34251d);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.62,.95,5,9),shirt);torso.position.y=1.8;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.48,16,12),skin);head.position.y=2.85;head.castShadow=true;player.add(head);
const cap=new THREE.Mesh(new THREE.SphereGeometry(.49,16,8,0,Math.PI*2,0,Math.PI/2),hair);cap.position.y=3.03;player.add(cap);
const legs=[];for(const x of [-.3,.3]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.19,.62,4,7),pants);leg.position.set(x,.62,0);leg.castShadow=true;player.add(leg);legs.push(leg)}
player.position.set(0,0,24);
const keys=new Set();addEventListener('keydown',e=>{keys.add(e.code);if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
let yaw=0,pitch=.38,distance=11,drag=false,lastX=0,lastY=0,walkTime=0;
renderer.domElement.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
addEventListener('pointerup',()=>drag=false);addEventListener('pointercancel',()=>drag=false);
addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-lastY)*.005,-.05,1.15);lastX=e.clientX;lastY=e.clientY});
renderer.domElement.addEventListener('wheel',e=>{distance=THREE.MathUtils.clamp(distance+e.deltaY*.012,5,24)},{passive:true});
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);let forward=0,side=0;if(keys.has('KeyW')||keys.has('ArrowUp'))forward+=1;if(keys.has('KeyS')||keys.has('ArrowDown'))forward-=1;if(keys.has('KeyA')||keys.has('ArrowLeft'))side-=1;if(keys.has('KeyD')||keys.has('ArrowRight'))side+=1;const moving=forward!==0||side!==0;
 if(moving){const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));const right=new THREE.Vector3(dir.z,0,-dir.x);const velocity=dir.multiplyScalar(forward).add(right.multiplyScalar(side)).normalize().multiplyScalar(8*dt);player.position.add(velocity);player.rotation.y=Math.atan2(velocity.x,velocity.z);walkTime+=dt*9;legs[0].rotation.x=Math.sin(walkTime)*.65;legs[1].rotation.x=-Math.sin(walkTime)*.65}else{legs.forEach(l=>l.rotation.x=THREE.MathUtils.damp(l.rotation.x,0,8,dt))}
 if(keys.has('Space')&&player.position.y===0){player.userData.vy=5.8}if(player.userData.vy){player.userData.vy-=15*dt;player.position.y+=player.userData.vy*dt;if(player.position.y<0){player.position.y=0;player.userData.vy=0}}
 const horizontal=Math.cos(pitch)*distance,vertical=Math.sin(pitch)*distance;const desired=new THREE.Vector3(player.position.x-Math.sin(yaw)*horizontal,player.position.y+2.4+vertical,player.position.z-Math.cos(yaw)*horizontal);camera.position.lerp(desired,1-Math.exp(-7*dt));camera.lookAt(player.position.x,player.position.y+1.45,player.position.z);
 const now=new Date();document.querySelector('#clock').textContent=now.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});renderer.render(scene,camera)}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});
document.querySelector('#mapBtn').onclick=()=>document.querySelector('#mapPanel').hidden=false;document.querySelector('#closeMap').onclick=()=>document.querySelector('#mapPanel').hidden=true;
document.querySelector('#helpBtn').onclick=()=>document.querySelector('#helpPanel').hidden=false;document.querySelector('#closeHelp').onclick=()=>document.querySelector('#helpPanel').hidden=true;
setTimeout(()=>document.querySelector('#loading').classList.add('done'),900);animate();
