import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const root=document.querySelector('#world');const scene=new THREE.Scene();scene.background=new THREE.Color(0xb7c4a4);scene.fog=new THREE.Fog(0xb7c4a4,100,520);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,1000);const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xeaf0dc,0x6a654c,2));const sun=new THREE.DirectionalLight(0xffedce,2.4);sun.position.set(-80,110,45);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-120;sun.shadow.camera.right=120;sun.shadow.camera.top=120;sun.shadow.camera.bottom=-120;scene.add(sun);
const material=(c,r=1)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
// Cielo ambiental para dar profundidad al horizonte.
const sky=new THREE.Mesh(new THREE.SphereGeometry(850,32,20),new THREE.MeshBasicMaterial({color:0xbacbb4,side:THREE.BackSide}));scene.add(sky);const grass=material(0x788e55),roadmat=material(0x555b58,.94),buildingMat=material(0xd0c3a9,.88),roofMat=material(0x98664d,.9);
// Materiales usados por las cubiertas y ventanas de los edificios cartografiados.
const roofSurface=new THREE.MeshStandardMaterial({color:0x98664d,roughness:.92,side:THREE.DoubleSide});
const windowGlass=new THREE.MeshStandardMaterial({color:0x78918c,roughness:.28,metalness:.12,side:THREE.DoubleSide});
const windowTrim=new THREE.MeshStandardMaterial({color:0xe1d6bf,roughness:.8,side:THREE.DoubleSide});
function plane(w,d,x,z,m){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,-.06,z);o.receiveShadow=true;scene.add(o);return o}
plane(1000,1000,0,0,grass);
// Geometría real de OpenStreetMap: no se inventan casas ni calles si el servicio falla.
const mapStatus=document.createElement('div');mapStatus.id='map-status';mapStatus.textContent='CARGANDO CALLES Y EDIFICIOS REALES…';document.body.appendChild(mapStatus);
const mapOrigin={lat:38.01458,lon:-1.03661};
function project(lat,lon){return {x:(lon-mapOrigin.lon)*111320*Math.cos(mapOrigin.lat*Math.PI/180),z:-(lat-mapOrigin.lat)*111320}}
function roadWidth(tags={}){const type=tags.highway;return type==='motorway'?12:type==='trunk'||type==='primary'?9:type==='secondary'?7:type==='tertiary'?6:type==='residential'?5:type==='service'?3.5:2.5}
function stripAlong(points,offset,width,y,mat){
 if(points.length<2)return;
 const vertices=[],indices=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)];
  const dx=next.x-prev.x,dz=next.z-prev.z,len=Math.hypot(dx,dz)||1,nx=-dz/len,nz=dx/len;
  const cx=p.x+nx*offset,cz=p.z+nz*offset;
  vertices.push(cx+nx*width/2,y,cz+nz*width/2,cx-nx*width/2,y,cz-nz*width/2);
  if(i<points.length-1){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}
 }
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,mat);mesh.receiveShadow=true;scene.add(mesh);
}
const shoulderMat=new THREE.MeshStandardMaterial({color:0xb5aa91,roughness:1});
const sidewalkMat=new THREE.MeshStandardMaterial({color:0xc2bba9,roughness:1});
const curbMat=new THREE.MeshStandardMaterial({color:0xe1d9c7,roughness:.9});
const edgeLineMat=new THREE.MeshStandardMaterial({color:0xe6dfc9,roughness:.8});
const centreLineMat=new THREE.MeshStandardMaterial({color:0xe8d8a4,roughness:.8});
const roadCorridors=[];
function addRoad(points,width){
 if(points.length<2)return;
 roadCorridors.push({points,width});
 stripAlong(points,0,width+.75,.0,shoulderMat);
 stripAlong(points,0,width,.035,roadmat);
 if(width>=4.5&&width<=9){stripAlong(points,width/2+.55,.78,.045,sidewalkMat);stripAlong(points,-width/2-.55,.78,.045,sidewalkMat);stripAlong(points,width/2+.13,.18,.09,curbMat);stripAlong(points,-width/2-.13,.18,.09,curbMat)}
 stripAlong(points,width/2-.22,.12,.052,edgeLineMat);
 stripAlong(points,-width/2+.22,.12,.052,edgeLineMat);
 if(width>=5.5){
  const dashes=[];
  for(let i=0;i<points.length-1;i++){
   const p=points[i],q=points[i+1],dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
   if(len<5)continue;
   const pieces=Math.max(1,Math.floor(len/9));
   for(let j=0;j<pieces;j+=2){
    const t0=j/pieces,t1=Math.min(1,(j+1)/pieces);
    dashes.push({x:p.x+dx*t0,z:p.z+dz*t0},{x:p.x+dx*t1,z:p.z+dz*t1});
   }
  }
  for(let i=0;i<dashes.length;i+=2){
   const p=dashes[i],q=dashes[i+1];if(!q)continue;
   const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz)||1,nx=-dz/len*.055,nz=dx/len*.055;
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([p.x+nx,.058,p.z+nz,p.x-nx,.058,p.z-nz,q.x+nx,.058,q.z+nz,q.x-nx,.058,q.z-nz],3));geo.setIndex([0,1,2,1,3,2]);geo.computeVertexNormals();
   const mark=new THREE.Mesh(geo,centreLineMat);scene.add(mark);
  }
 }
}
function distanceToSegment(px,pz,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;
 const t=len2?THREE.MathUtils.clamp(((px-a.x)*dx+(pz-a.z)*dz)/len2,0,1):0;
 return Math.hypot(px-(a.x+t*dx),pz-(a.z+t*dz));
}
function treeIsClearOfRoad(p){
 for(const road of roadCorridors){
  const clearance=road.width/2+2.2;
  for(let i=0;i<road.points.length-1;i++){
   if(distanceToSegment(p.x,p.z,road.points[i],road.points[i+1])<clearance)return false;
  }
 }
 return true;
}
function addMappedTree(lat,lon){
 const p=project(lat,lon);
 // OSM puede colocar árboles sobre la calzada; se descartan para no bloquear el tráfico.
 if(!treeIsClearOfRoad(p))return false;
 const g=new THREE.Group();g.position.set(p.x,0,p.z);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,2.1,7),new THREE.MeshStandardMaterial({color:0x735039,roughness:1}));
 trunk.position.y=1.05;trunk.castShadow=true;g.add(trunk);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.35,9,7),new THREE.MeshStandardMaterial({color:0x47713e,roughness:1}));
 crown.position.y=2.55;crown.scale.set(1,.9,1);crown.castShadow=true;g.add(crown);scene.add(g);return true;
}
const lampGlowMat=new THREE.MeshStandardMaterial({color:0xffe6ae,emissive:0xffc56d,emissiveIntensity:1.6});
function addMappedLamp(lat,lon){
 const p=project(lat,lon),g=new THREE.Group();g.position.set(p.x,0,p.z);
 const metal=new THREE.MeshStandardMaterial({color:0x343b37,metalness:.65,roughness:.4});
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,4.2,8),metal);pole.position.y=2.1;pole.castShadow=true;g.add(pole);
 const arm=new THREE.Mesh(new THREE.BoxGeometry(.8,.07,.07),metal);arm.position.set(.35,4.05,0);g.add(arm);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),lampGlowMat);bulb.position.set(.7,3.98,0);g.add(bulb);
 const shade=new THREE.Mesh(new THREE.ConeGeometry(.28,.2,10),metal);shade.position.set(.7,4.1,0);shade.rotation.x=Math.PI;g.add(shade);
 const glow=new THREE.PointLight(0xffd18a,.85,13,2);glow.position.set(.7,3.8,0);g.add(glow);
 scene.add(g);lampLights.push(glow);
}
const lampLights=[];
function addBuilding(points,tags={}){
 if(points.length<4)return;
 const pts=points.map(p=>project(p.lat,p.lon));
 const shape=new THREE.Shape();shape.moveTo(pts[0].x,-pts[0].z);
 for(let i=1;i<pts.length;i++)shape.lineTo(pts[i].x,-pts[i].z);
 shape.closePath();
 const raw=parseFloat(tags.height),levels=parseFloat(tags['building:levels']);
 const height=Number.isFinite(raw)?THREE.MathUtils.clamp(raw,2.5,35):Number.isFinite(levels)?THREE.MathUtils.clamp(levels*3,3,30):5;
 const geo=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:1});
 geo.rotateX(-Math.PI/2);geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,buildingMat);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 // Cubierta plana siguiendo la huella real del edificio.
 const roofGeo=new THREE.ShapeGeometry(shape);roofGeo.rotateX(-Math.PI/2);
 const roofMesh=new THREE.Mesh(roofGeo,roofSurface);
 roofMesh.position.y=height+.025;roofMesh.receiveShadow=true;scene.add(roofMesh);
 // Ventanas discretas colocadas sobre los lados de la huella, no casas prefabricadas.
 if(height>=4){
  const floors=Math.max(1,Math.min(8,Math.floor(height/3)));
  for(let i=0;i<pts.length;i++){
   const p=pts[i],q=pts[(i+1)%pts.length],dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);
   if(len<5)continue;
   const count=Math.max(1,Math.min(5,Math.floor(len/5)));
   const nx=-dz/len,nz=dx/len,angle=Math.atan2(nx,nz);
   for(let floor=0;floor<floors;floor++)for(let w=0;w<count;w++){
    const t=(w+1)/(count+1),x=p.x+dx*t+nx*.035,z=p.z+dz*t+nz*.035,y=1.35+floor*2.7;
    const pane=new THREE.Mesh(new THREE.PlaneGeometry(1.05,1.15),windowGlass);
    pane.position.set(x,y,z);pane.rotation.y=angle;scene.add(pane);
    const frame=new THREE.Mesh(new THREE.PlaneGeometry(1.18,1.28),windowTrim);
    frame.position.set(x-nx*.012,y,z-nz*.012);frame.rotation.y=angle;frame.scale.set(1,1,1);frame.position.y=y;frame.position.x=x-nx*.018;frame.position.z=z-nz*.018;frame.renderOrder=1;scene.add(frame);
    pane.renderOrder=2;
   }
  }
 }
}
async function loadRealMap(){
 const bbox='38.0098,-1.0448,38.0194,-1.0284';
 const query='[out:json][timeout:20];(way["building"]('+bbox+');way["highway"]('+bbox+');node["natural"="tree"]('+bbox+');node["highway"="street_lamp"]('+bbox+'););out body geom;';
 const endpoints=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'];
 mapStatus.textContent='CARGANDO MAPA REAL DE ALQUERÍAS…';
 const attempts=endpoints.map(async endpoint=>{
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),14000);
  try{
   const response=await fetch(endpoint+'?data='+encodeURIComponent(query),{signal:controller.signal,cache:'no-store'});
   if(!response.ok)throw new Error('HTTP '+response.status);
   const result=await response.json();
   if(!Array.isArray(result.elements)||!result.elements.length)throw new Error('Sin geometrías');
   return result;
  }finally{clearTimeout(timer)}
 });
 let data;
 try{data=await Promise.any(attempts)}
 catch(error){
  console.warn('No se pudo cargar el mapa de OpenStreetMap:',error);
  mapStatus.textContent='MAPA REAL NO DISPONIBLE · RECARGA LA PÁGINA PARA REINTENTAR';
  return;
 }
 let roads=0,buildings=0,trees=0,lamps=0;
 const ordered=[...data.elements].sort((a,b)=>{
  const priority=el=>el.type==='way'&&el.tags?.highway?0:el.type==='way'&&el.tags?.building?1:2;
  return priority(a)-priority(b);
 });
 for(const el of ordered){
  if(el.type==='node'&&Number.isFinite(el.lat)&&Number.isFinite(el.lon)){
   if(el.tags?.natural==='tree'){if(addMappedTree(el.lat,el.lon))trees++}
   else if(el.tags?.highway==='street_lamp'){addMappedLamp(el.lat,el.lon);lamps++}
   continue;
  }
  if(el.type!=='way'||!el.geometry)continue;
  const pts=el.geometry.map(p=>project(p.lat,p.lon));
  if(el.tags?.highway){addRoad(pts,roadWidth(el.tags));roads++}
  else if(el.tags?.building){addBuilding(el.geometry,el.tags);buildings++}
 }
 mapStatus.textContent=roads+' CALLES · '+buildings+' EDIFICIOS · '+trees+' ÁRBOLES · '+lamps+' FAROLAS · © OPENSTREETMAP';
}

// Iniciar la descarga de geometrías reales al arrancar el mundo.
loadRealMap().catch(error=>{
 console.error('Error inesperado cargando el mapa:',error);
 mapStatus.textContent='ERROR AL CARGAR EL MAPA REAL · RECARGA LA PÁGINA';
});

const player=new THREE.Group();scene.add(player);const shirt=material(0x286b63),pants=material(0x303b36),skin=material(0xc58b62);const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.8,5,9),shirt);torso.position.y=1.55;torso.castShadow=true;player.add(torso);const head=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),skin);head.position.y=2.55;player.add(head);const legs=[];for(const x of [-.23,.23]){const l=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,4,8),pants);l.position.set(x,.55,0);l.castShadow=true;player.add(l);legs.push(l)}
const arms=[];for(const x of [-.57,.57]){const a=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.55,4,8),shirt);a.position.set(x,1.58,0);a.rotation.z=x<0?-.12:.12;a.castShadow=true;player.add(a);arms.push(a)}
for(const x of [-.23,.23]){const sh=new THREE.Mesh(new THREE.BoxGeometry(.27,.16,.42),material(0x282b27));sh.position.set(x,.12,.08);sh.castShadow=true;player.add(sh)}player.position.set(0,0,20);
const keys=new Set();addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space')e.preventDefault()});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());let yaw=0,pitch=.38,distance=10,drag=false,lx=0,ly=0,walk=0;renderer.domElement.addEventListener('pointerdown',e=>{drag=true;lx=e.clientX;ly=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});addEventListener('pointerup',()=>drag=false);addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-lx)*.006;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-ly)*.006,-.12,1.2);lx=e.clientX;ly=e.clientY});renderer.domElement.addEventListener('wheel',e=>distance=THREE.MathUtils.clamp(distance+e.deltaY*.012,4,25),{passive:true});
const clock=new THREE.Clock();function frame(){requestAnimationFrame(frame);const night=(Math.sin(clock.elapsedTime/180*Math.PI*2-Math.PI/2)+1)/2;sun.intensity=THREE.MathUtils.lerp(2.4,.12,night);scene.background.setRGB(THREE.MathUtils.lerp(.72,.035,night),THREE.MathUtils.lerp(.77,.055,night),THREE.MathUtils.lerp(.64,.12,night));sky.material.color.copy(scene.background);scene.fog.color.copy(scene.background);lampLights.forEach(l=>{l.intensity=.03+night*1.5});const dt=Math.min(clock.getDelta(),.04);let f=0,s=0;if(keys.has('KeyW'))f++;if(keys.has('KeyS'))f--;if(keys.has('KeyA'))s--;if(keys.has('KeyD'))s++;if(f||s){const dir=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));const right=new THREE.Vector3(dir.z,0,-dir.x);const sprint=keys.has('ShiftLeft')||keys.has('ShiftRight');const speed=sprint?11:6.5;const v=dir.multiplyScalar(f).add(right.multiplyScalar(s)).normalize().multiplyScalar(speed*dt);player.position.add(v);player.rotation.y=Math.atan2(v.x,v.z);walk+=dt*(sprint?15:9);legs[0].rotation.x=Math.sin(walk)*.68;legs[1].rotation.x=-Math.sin(walk)*.68;arms[0].rotation.x=-Math.sin(walk)*.48;arms[1].rotation.x=Math.sin(walk)*.48;torso.position.y=1.55+Math.abs(Math.sin(walk*2))*.045}else{legs.forEach(l=>l.rotation.x=THREE.MathUtils.damp(l.rotation.x,0,8,dt));arms.forEach(a=>a.rotation.x=THREE.MathUtils.damp(a.rotation.x,0,8,dt));torso.position.y=THREE.MathUtils.damp(torso.position.y,1.55,8,dt)}if(keys.has('Space')&&player.position.y===0)player.userData.vy=5;if(player.userData.vy){player.userData.vy-=14*dt;player.position.y+=player.userData.vy*dt;if(player.position.y<0){player.position.y=0;player.userData.vy=0}}const h=Math.cos(pitch)*distance,v=Math.sin(pitch)*distance;const target=new THREE.Vector3(player.position.x-Math.sin(yaw)*h,player.position.y+2.2+v,player.position.z-Math.cos(yaw)*h);camera.position.lerp(target,1-Math.exp(-7*dt));camera.lookAt(player.position.x,player.position.y+1.35,player.position.z);document.querySelector('#time').textContent=new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});renderer.render(scene,camera)}frame();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});document.querySelector('#help').onclick=()=>document.querySelector('#helpbox').hidden=false;document.querySelector('#close').onclick=()=>document.querySelector('#helpbox').hidden=true;setTimeout(()=>document.querySelector('#loading').classList.add('loaded'),800);
