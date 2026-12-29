import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ALQUERÍAS — VIDA EN LA HUERTA
// A new Three.js prototype inspired by the real Murcian village landscape.
// Landmarks are interpretive game models, not a survey-accurate reconstruction.

const root = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7ad);
scene.fog = new THREE.Fog(0x9bb7ad, 180, 1300);
const camera = new THREE.PerspectiveCamera(48, innerWidth/innerHeight, .1, 1800);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
root.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xfff0d8, 0x52654c, 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe1ad, 2.7);
sun.position.set(-65,95,35); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-100; sun.shadow.camera.right=100; sun.shadow.camera.top=100; sun.shadow.camera.bottom=-100; scene.add(sun);
const fill = new THREE.AmbientLight(0xffffff,.25); scene.add(fill);

const mats = {
  asphalt:new THREE.MeshStandardMaterial({color:0x454947,roughness:.96}),
  sidewalk:new THREE.MeshStandardMaterial({color:0xb8b09b,roughness:1}),
  white:new THREE.MeshStandardMaterial({color:0xe9e0ca,roughness:.88}),
  cream:new THREE.MeshStandardMaterial({color:0xd9c8a7,roughness:.9}),
  ochre:new THREE.MeshStandardMaterial({color:0xc38d5e,roughness:.92}),
  terracotta:new THREE.MeshStandardMaterial({color:0xa95e43,roughness:.9}),
  green:new THREE.MeshStandardMaterial({color:0x4f7047,roughness:1}),
  leaf:new THREE.MeshStandardMaterial({color:0x477849,roughness:.95}),
  leaf2:new THREE.MeshStandardMaterial({color:0x638d4c,roughness:.95}),
  darkGreen:new THREE.MeshStandardMaterial({color:0x315c3d,roughness:1}),
  water:new THREE.MeshStandardMaterial({color:0x4c9ba5,roughness:.22,metalness:.1}),
  wood:new THREE.MeshStandardMaterial({color:0x79583b,roughness:.9}),
  roof:new THREE.MeshStandardMaterial({color:0xa85d43,roughness:.92}),
  stone:new THREE.MeshStandardMaterial({color:0xc9b99b,roughness:.95}),
  glass:new THREE.MeshStandardMaterial({color:0x83aeb1,roughness:.2,metalness:.12}),
  gold:new THREE.MeshStandardMaterial({color:0xc5a76c,metalness:.35,roughness:.42}),
  player:new THREE.MeshStandardMaterial({color:0x315f70,roughness:.82}),
  skin:new THREE.MeshStandardMaterial({color:0xc58c67,roughness:.85}),
  pants:new THREE.MeshStandardMaterial({color:0x343d3a,roughness:.9})
};
function mat(color,roughness=.85){return new THREE.MeshStandardMaterial({color,roughness})}
function box(w,h,d,m,x,y,z,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function cyl(rt,rb,h,m,x,y,z,segments=12,parent=scene){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function plane(w,d,m,x,y,z){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);o.rotation.x=-Math.PI/2;o.position.set(x,y,z);o.receiveShadow=true;scene.add(o);return o}

// Real scanned PBR materials from Poly Haven (CC0):
// aerial_asphalt_01, roof_tiles, white_plaster_02, concrete_floor_02 and dirt_floor.
const pbrLoader=new THREE.TextureLoader();
pbrLoader.setCrossOrigin('anonymous');
function planeUVs(geometry,tileSize=3){
 const position=geometry.attributes.position,uvs=[];
 for(let i=0;i<position.count;i++)uvs.push(position.getX(i)/tileSize,position.getY(i)/tileSize);
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));return geometry;
}
function worldUVs(geometry,tileSize=3){
 const position=geometry.attributes.position,normal=geometry.attributes.normal;
 if(!position)return geometry;
 const uvs=[];
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  const nx=normal?normal.getX(i):0,ny=normal?normal.getY(i):1,nz=normal?normal.getZ(i):0;
  let u,v;
  if(Math.abs(ny)>.5){u=x/tileSize;v=z/tileSize}
  else if(Math.abs(nx)>Math.abs(nz)){u=z/tileSize;v=y/tileSize}
  else{u=x/tileSize;v=y/tileSize}
  uvs.push(u,v);
 }
 geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
 return geometry;
}
function makePbrMaterial(slug,{color=0xffffff,roughness=.9,tileSize=3,normalStrength=.65}={}){
 const material=new THREE.MeshStandardMaterial({color,roughness});
 const base='https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/'+slug+'/'+slug;
 const attach=(suffix,property,isColor=false)=>{
  pbrLoader.load(base+suffix,texture=>{
   texture.wrapS=THREE.RepeatWrapping;texture.wrapT=THREE.RepeatWrapping;
   texture.colorSpace=isColor?THREE.SRGBColorSpace:THREE.NoColorSpace;
   texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
   material[property]=texture;
   if(property==='normalMap')material.normalScale.set(normalStrength,normalStrength);
   material.needsUpdate=true;
   for(const instance of material.userData.pbrClones||[]){instance[property]=texture;if(property==='normalMap')instance.normalScale.set(normalStrength,normalStrength);instance.needsUpdate=true;}
  },undefined,error=>console.warn('Textura PBR no disponible:',slug,suffix,error));
 };
 attach('_diff_1k.jpg','map',true);
 attach('_nor_gl_1k.jpg','normalMap');
 attach('_rough_1k.jpg','roughnessMap');
 material.userData.tileSize=tileSize;
 material.userData.pbrClones=[];
 return material;
}
function clonePbrMaterial(source){
 const clone=source.clone();
 source.userData.pbrClones=source.userData.pbrClones||[];
 source.userData.pbrClones.push(clone);
 for(const property of ['map','normalMap','roughnessMap'])if(source[property])clone[property]=source[property];
 return clone;
}
const pbr={
 asphalt:makePbrMaterial('aerial_asphalt_01',{roughness:.96,tileSize:30,normalStrength:.42}),
 roof:makePbrMaterial('roof_tiles',{roughness:.93,tileSize:2,normalStrength:.82}),
 plaster:makePbrMaterial('white_plaster_02',{roughness:.94,tileSize:2,normalStrength:.48}),
 concrete:makePbrMaterial('concrete_floor_02',{roughness:.96,tileSize:2,normalStrength:.55}),
 pavers:makePbrMaterial('pavement_06',{roughness:.93,tileSize:2,normalStrength:.68}),
 dirt:makePbrMaterial('dirt_floor',{roughness:1,tileSize:2,normalStrength:.72}),
 brick:makePbrMaterial('brick_wall_02',{roughness:.96,tileSize:2,normalStrength:.78})
};
function texturedBox(w,h,d,material,x,y,z,parent=scene,tileSize=2){const mesh=box(w,h,d,material,x,y,z,parent);worldUVs(mesh.geometry,tileSize);return mesh}
function roofHouse(x,z,w,d,h,color=0xa85d43){const m=mat(color,.9);const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.72,1.7,4),m);roof.scale.set(1,.7,d/w);roof.position.set(x,h+.85,z);roof.rotation.y=Math.PI/4;roof.castShadow=true;scene.add(roof)}
const solids=[];
function addSolid(x,z,w,d,kind='building'){solids.push({x,z,hw:w/2,hd:d/2,kind})}
function blocked(x,z,r=.48){return solids.some(s=>!(driving&&s.kind==='car')&&Math.abs(x-s.x)<s.hw+r&&Math.abs(z-s.z)<s.hd+r)}

// Ground and the huerta beyond the village
const huertaGround=plane(1900,1500,pbr.dirt,0,-.18,0);
planeUVs(huertaGround.geometry,pbr.dirt.userData.tileSize);
// Las calles del casco urbano se dibujan desde sus trazados OSM reales.
// Se evita la cuadrícula artificial para respetar curvas, cruces y manzanas.

// Las viviendas genéricas se han retirado: solo se añadirán casas cuando
// su ubicación y huella estén respaldadas por cartografía real.
// Edificios reales: huellas consultadas en OpenStreetMap (Overpass).
// Se proyectan desde coordenadas geográficas a metros locales; no se generan
// parcelas ficticias. Si el servicio no responde, el juego sigue funcionando.
const osmOrigin={lat:38.01458,lon:-1.03661};
let hasSavedPlayerPosition=false;
const mapModel={roads:[],buildings:[],areas:[],places:[]};
const MAP_EXTENT={minX:-862.81,maxX:823.39,minZ:-599.77,maxZ:604.67};
const PNOA_TILES={zoom:18,minCol:130309,maxCol:130324,minRow:101097,maxRow:101108};
let orthophotoCanvas=null,orthophotoLoaded=false;
function drawMap(){
 const canvas=document.getElementById('mapCanvas');if(!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const W=canvas.width,H=canvas.height,{minX,maxX,minZ,maxZ}=MAP_EXTENT;
 const xy=(x,z)=>({x:(x-minX)/(maxX-minX)*W,y:(z-minZ)/(maxZ-minZ)*H});
 ctx.clearRect(0,0,W,H);if(orthophotoCanvas){ctx.drawImage(orthophotoCanvas,0,0,W,H)}else{ctx.fillStyle='#b8b995';ctx.fillRect(0,0,W,H)}
 const areaColors={orchard:'#81915b',forest:'#5d794e',farmland:'#b2a477',meadow:'#9eaa79',grass:'#879b68',residential:'#c6bca8',industrial:'#aaa99c',commercial:'#c0b49d',parking:'#707574',paved:'#b99e8d',park:'#71905d',water:'#5a9aa5'};
 for(const area of mapModel.areas){
  if(!area.points?.length)continue;ctx.beginPath();
  area.points.forEach((p,i)=>{const q=xy(p.x,p.z);if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y)});
  ctx.closePath();if(orthophotoCanvas){ctx.strokeStyle='rgba(52,88,48,.38)';ctx.lineWidth=1.2;ctx.stroke()}else{ctx.fillStyle=areaColors[area.kind]||'#9ca77d';ctx.fill()}
 }
 for(const road of mapModel.roads.filter(r=>r.kind==='water')){
  if(road.points.length<2)continue;ctx.beginPath();
  road.points.forEach((p,i)=>{const q=xy(p.x,p.z);if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y)});
  ctx.strokeStyle='#4b929e';ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
 }
 const roadWidth={motorway:9,trunk:8,primary:7,secondary:6,tertiary:5,residential:3.8,living_street:3.2,service:2.6,track:2.1,footway:1.2,path:1.1,pedestrian:3.5};
 for(const road of mapModel.roads.filter(r=>r.kind!=='water')){
  if(road.points.length<2)continue;ctx.beginPath();
  road.points.forEach((p,i)=>{const q=xy(p.x,p.z);if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y)});
  ctx.strokeStyle=['footway','path'].includes(road.kind)?'#d8cfbb':'#ddd6c8';
  ctx.lineWidth=roadWidth[road.kind]||2.5;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();
 }
 for(const building of mapModel.buildings){
  if(building.points.length<3)continue;ctx.beginPath();
  building.points.forEach((p,i)=>{const q=xy(p.x,p.z);if(i===0)ctx.moveTo(q.x,q.y);else ctx.lineTo(q.x,q.y)});
  ctx.closePath();ctx.fillStyle=orthophotoCanvas?'rgba(75,58,43,.2)':'#'+building.color.toString(16).padStart(6,'0');ctx.fill();
  ctx.strokeStyle=orthophotoCanvas?'rgba(70,50,35,.72)':'#746b5c';ctx.lineWidth=.65;ctx.stroke();
 }
 // Road names follow the mapped street geometry, like the labels in the reference image.
 for(const road of mapModel.roads){
  if(road.kind==='water'||!road.name||['footway','path','service'].includes(road.kind)||road.points.length<2)continue;
  const p=road.points[Math.floor(road.points.length/2)],a=road.points[0],b=road.points[road.points.length-1];
  const q=xy(p.x,p.z),qa=xy(a.x,a.z),qb=xy(b.x,b.z);
  let angle=Math.atan2(qb.y-qa.y,qb.x-qa.x);
  if(angle>Math.PI/2||angle< -Math.PI/2)angle+=Math.PI;
  ctx.save();ctx.translate(q.x,q.y);ctx.rotate(angle);
  ctx.font='10px DM Sans, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=3.4;ctx.strokeStyle='#e7e1d1';ctx.strokeText(road.name,0,-3);
  ctx.fillStyle='#455047';ctx.fillText(road.name,0,-3);ctx.restore();
 }
 // Place names originate from named OpenStreetMap features only.
 for(const place of mapModel.places){
  const q=xy(place.x,place.z);ctx.beginPath();ctx.arc(q.x,q.y,3.2,0,Math.PI*2);ctx.fillStyle='#f6f0dc';ctx.fill();
  ctx.strokeStyle='#4d5947';ctx.lineWidth=1.2;ctx.stroke();
  if(W>400){ctx.font='11px DM Sans, sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#f4f0e2';ctx.strokeText(place.name,q.x+6,q.y-4);ctx.fillStyle='#2d382e';ctx.fillText(place.name,q.x+6,q.y-4)}
 }
 // You are here.
 if(typeof player!=='undefined'&&player?.position){
  const q=xy(player.position.x,player.position.z);ctx.beginPath();ctx.arc(q.x,q.y,7,0,Math.PI*2);
  ctx.fillStyle='#e64e36';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 }
}
async function loadPnoaOrthophoto(){
 const {zoom,minCol,maxCol,minRow,maxRow}=PNOA_TILES;
 const tileWidth=(maxCol-minCol+1)*256,tileHeight=(maxRow-minRow+1)*256;
 const tileCanvas=document.createElement('canvas');tileCanvas.width=tileWidth;tileCanvas.height=tileHeight;
 const ctx=tileCanvas.getContext('2d');if(!ctx)return;
 ctx.fillStyle='#8c9b65';ctx.fillRect(0,0,tileWidth,tileHeight);
 const tasks=[];
 for(let row=minRow;row<=maxRow;row++)for(let col=minCol;col<=maxCol;col++){
  tasks.push(new Promise(resolve=>{
   const image=new Image();image.crossOrigin='anonymous';
   image.onload=()=>{ctx.drawImage(image,(col-minCol)*256,(row-minRow)*256,256,256);resolve(true)};
   image.onerror=()=>{const mirror=new Image();mirror.crossOrigin='anonymous';mirror.onload=()=>{ctx.drawImage(mirror,(col-minCol)*256,(row-minRow)*256,256,256);resolve(true)};mirror.onerror=()=>resolve(false);mirror.src='https://tms-pnoa-ma.idee.es/1.0.0/pnoa-ma/'+zoom+'/'+col+'/'+((2**zoom-1)-row)+'.jpeg'};
   image.src='https://www.ign.es/wmts/pnoa-ma?REQUEST=GetTile&SERVICE=WMTS&VERSION=1.0.0&LAYER=OI.OrthoimageCoverage&STYLE=default&FORMAT=image/jpeg&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX='+zoom+'&TILEROW='+row+'&TILECOL='+col;
  }));
 }
 const results=await Promise.all(tasks);
 const loaded=results.filter(Boolean).length;
 if(loaded<Math.ceil(tasks.length*.8)){console.warn('Ortofoto PNOA no disponible; se conserva el terreno cartográfico.');return}
 // Recortar el mosaico por coordenadas Web Mercator para alinearlo con MAP_EXTENT.
 const n=2**zoom,latRad=osmOrigin.lat*Math.PI/180;
 const tileX=(osmOrigin.lon+180)/360*n;
 const tileY=(1-Math.asinh(Math.tan(latRad))/Math.PI)/2*n;
 const metersPerPixel=156543.03392804097*Math.cos(latRad)/n;
 const sourceX=(tileX-minCol)*256+MAP_EXTENT.minX/metersPerPixel;
 const sourceY=(tileY-minRow)*256+MAP_EXTENT.minZ/metersPerPixel;
 const sourceW=(MAP_EXTENT.maxX-MAP_EXTENT.minX)/metersPerPixel;
 const sourceH=(MAP_EXTENT.maxZ-MAP_EXTENT.minZ)/metersPerPixel;
 const canvas=document.createElement('canvas');canvas.width=Math.round(sourceW);canvas.height=Math.round(sourceH);
 const crop=canvas.getContext('2d');if(!crop)return;
 crop.drawImage(tileCanvas,sourceX,sourceY,sourceW,sourceH,0,0,canvas.width,canvas.height);
 orthophotoCanvas=canvas;
 orthophotoLoaded=true;
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=renderer.capabilities.getMaxAnisotropy();
 texture.generateMipmaps=true;
 texture.minFilter=THREE.LinearMipmapLinearFilter;
 texture.magFilter=THREE.LinearFilter;
 // Mantener los colores originales de la ortofoto, sin oscurecerlos con la iluminación 3D.
 const material=new THREE.MeshBasicMaterial({map:texture});
 const groundImage=new THREE.Mesh(new THREE.PlaneGeometry(MAP_EXTENT.maxX-MAP_EXTENT.minX, MAP_EXTENT.maxZ-MAP_EXTENT.minZ),material);
 groundImage.rotation.x=-Math.PI/2;
 groundImage.position.set((MAP_EXTENT.minX+MAP_EXTENT.maxX)/2,-.16,(MAP_EXTENT.minZ+MAP_EXTENT.maxZ)/2);
 groundImage.receiveShadow=true;scene.add(groundImage);
 mapModel.areas.forEach(area=>{area.mesh.material.transparent=true;area.mesh.material.opacity=area.kind==='water'?.55:.2;area.mesh.material.depthWrite=false});
 drawMap();
 console.info('Ortofoto aérea PNOA cargada desde el servicio WMTS del IGN:',loaded,'teselas.');
}

async function loadPnoaDetailPatch(){
 const zoom=19,n=2**zoom,latRad=osmOrigin.lat*Math.PI/180;
 const tileX=(osmOrigin.lon+180)/360*n;
 const tileY=(1-Math.asinh(Math.tan(latRad))/Math.PI)/2*n;
 const centerCol=Math.floor(tileX),centerRow=Math.floor(tileY);
 const minCol=centerCol-3,maxCol=centerCol+3,minRow=centerRow-3,maxRow=centerRow+3;
 const size=7*256,tileCanvas=document.createElement('canvas');tileCanvas.width=size;tileCanvas.height=size;
 const ctx=tileCanvas.getContext('2d');if(!ctx)return;
 const tasks=[];
 for(let row=minRow;row<=maxRow;row++)for(let col=minCol;col<=maxCol;col++){
  tasks.push(new Promise(resolve=>{
   const draw=image=>{ctx.drawImage(image,(col-minCol)*256,(row-minRow)*256,256,256);resolve(true)};
   const primary=new Image();primary.crossOrigin='anonymous';primary.onload=()=>draw(primary);
   primary.onerror=()=>{const mirror=new Image();mirror.crossOrigin='anonymous';mirror.onload=()=>draw(mirror);mirror.onerror=()=>resolve(false);mirror.src='https://tms-pnoa-ma.idee.es/1.0.0/pnoa-ma/'+zoom+'/'+col+'/'+((2**zoom-1)-row)+'.jpeg'};
   primary.src='https://www.ign.es/wmts/pnoa-ma?REQUEST=GetTile&SERVICE=WMTS&VERSION=1.0.0&LAYER=OI.OrthoimageCoverage&STYLE=default&FORMAT=image/jpeg&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX='+zoom+'&TILEROW='+row+'&TILECOL='+col;
  }));
 }
 const results=await Promise.all(tasks),loaded=results.filter(Boolean).length;
 if(loaded<Math.ceil(tasks.length*.8)){console.warn('Teselas PNOA de detalle no disponibles:',loaded,'de',tasks.length);return}
 const metersPerPixel=156543.03392804097*Math.cos(latRad)/n;
 const localMin=-250,localMax=250;
 const sourceX=(tileX-minCol)*256+localMin/metersPerPixel;
 const sourceY=(tileY-minRow)*256+localMin/metersPerPixel;
 const sourceSize=(localMax-localMin)/metersPerPixel;
 const canvas=document.createElement('canvas');canvas.width=Math.round(sourceSize);canvas.height=Math.round(sourceSize);
 const crop=canvas.getContext('2d');if(!crop)return;
 crop.drawImage(tileCanvas,sourceX,sourceY,sourceSize,sourceSize,0,0,canvas.width,canvas.height);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=renderer.capabilities.getMaxAnisotropy();
 texture.generateMipmaps=true;texture.minFilter=THREE.LinearMipmapLinearFilter;texture.magFilter=THREE.LinearFilter;
 const patch=new THREE.Mesh(new THREE.PlaneGeometry(500,500),new THREE.MeshBasicMaterial({map:texture}));
 patch.rotation.x=-Math.PI/2;patch.position.set(0,-.115,0);patch.renderOrder=1;patch.frustumCulled=false;scene.add(patch);
 console.info('PNOA zoom 19 de detalle cargado:',loaded,'teselas.');
}

const catastroOrigin={e:672354.488,n:4209251.801};
async function fetchCatastroFootprints(){
 const bbox='671646,4208706,673064,4209802';
 const url='https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=WFS&version=2.0.0&request=GetFeature&typenames=BU.BUILDING&bbox='+encodeURIComponent(bbox)+'&srsName=EPSG::25830';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),9000);
 try{
  const response=await fetch(url,{signal:controller.signal,mode:'cors'});
  if(!response.ok)throw new Error('Catastro HTTP '+response.status);
  const xml=await response.text();
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw new Error('Respuesta GML no válida');
  const features=Array.from(doc.getElementsByTagNameNS('*','Building'));
  const result=[];
  for(let fi=0;fi<features.length;fi++){
   const feature=features[fi];
   const floorNode=feature.getElementsByTagNameNS('*','numberOfFloorsAboveGround')[0];
   const floors=floorNode?parseInt(floorNode.textContent,10):NaN;
   const height=Number.isFinite(floors)?THREE.MathUtils.clamp(floors*3,2.8,18):3.7;
   const exteriors=Array.from(feature.getElementsByTagNameNS('*','exterior'));
   const posLists=exteriors.length
    ?exteriors.flatMap(node=>Array.from(node.getElementsByTagNameNS('*','posList')))
    :Array.from(feature.getElementsByTagNameNS('*','posList'));
   let added=false;
   for(const node of posLists){
    const nums=node.textContent.trim().split(/\s+/).map(Number);
    const rawDim=node.getAttribute('srsDimension')||node.parentElement?.getAttribute('srsDimension')||'2';
    const parsedDim=parseInt(rawDim,10);
    const dim=Number.isFinite(parsedDim)&&parsedDim>=2?parsedDim:2;
    if(nums.length<dim*4||nums.length%dim)continue;
    const points=[];
    for(let i=0;i+1<nums.length;i+=dim){
     const x=nums[i]-catastroOrigin.e,z=catastroOrigin.n-nums[i+1];
     if(Number.isFinite(x)&&Number.isFinite(z))points.push({x,z});
    }
    if(points.length>=4&&Math.abs(points.reduce((a,p)=>a+p.x,0)/points.length)<850&&Math.abs(points.reduce((a,p)=>a+p.z,0)/points.length)<650){
     result.push({points,height,index:fi});added=true;
    }
   }
   if(!added)continue;
  }
  return result;
 }finally{clearTimeout(timer)}
}
async function loadRealBuildings(){
 const catastroPromise=fetchCatastroFootprints().catch(err=>{console.warn('Catastro no disponible en este navegador; se usará OSM:',err);return []});
 const south=38.0098,west=-1.0448,north=38.0194,east=-1.0284;
 const q='[out:json][timeout:45];(way["building"]('+south+','+west+','+north+','+east+');relation["building"]('+south+','+west+','+north+','+east+');way["highway"]('+south+','+west+','+north+','+east+');way["landuse"]('+south+','+west+','+north+','+east+');relation["landuse"]('+south+','+west+','+north+','+east+');way["leisure"]('+south+','+west+','+north+','+east+');relation["leisure"]('+south+','+west+','+north+','+east+');way["natural"="water"]('+south+','+west+','+north+','+east+');relation["natural"="water"]('+south+','+west+','+north+','+east+');way["amenity"]('+south+','+west+','+north+','+east+');relation["amenity"]('+south+','+west+','+north+','+east+');way["shop"]('+south+','+west+','+north+','+east+');relation["shop"]('+south+','+west+','+north+','+east+');way["natural"="wood"]('+south+','+west+','+north+','+east+');relation["natural"="wood"]('+south+','+west+','+north+','+east+');way["waterway"]('+south+','+west+','+north+','+east+');node["natural"="tree"]('+south+','+west+','+north+','+east+');node["amenity"]('+south+','+west+','+north+','+east+');node["shop"]('+south+','+west+','+north+','+east+');node["public_transport"]('+south+','+west+','+north+','+east+');node["highway"="bus_stop"]('+south+','+west+','+north+','+east+');node["highway"="street_lamp"]('+south+','+west+','+north+','+east+');node["highway"="crossing"]('+south+','+west+','+north+','+east+');node["amenity"="bench"]('+south+','+west+','+north+','+east+'););out geom;';
 const endpoints=[
  {url:'https://overpass-api.de/api/interpreter',method:'POST'},
  {url:'https://lz4.overpass-api.de/api/interpreter',method:'POST'},
  {url:'https://overpass.kumi.systems/api/interpreter',method:'GET'},
  {url:'https://overpass.private.coffee/api/interpreter',method:'GET'}
 ];
 let data=null;
 // Consultar los espejos en paralelo: el primer servidor válido gana.
 const requests=endpoints.map(async endpoint=>{
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),12000);
  try{
   const url=endpoint.method==='GET'?endpoint.url+'?data='+encodeURIComponent(q):endpoint.url;
   const options=endpoint.method==='POST'
    ?{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded;charset=UTF-8'},body:'data='+encodeURIComponent(q),signal:controller.signal}
    :{method:'GET',signal:controller.signal};
   const response=await fetch(url,options);
   if(!response.ok)throw new Error('HTTP '+response.status);
   const result=await response.json();
   if(!Array.isArray(result.elements)||!result.elements.length)throw new Error('Respuesta cartográfica vacía');
   return result;
  }finally{clearTimeout(timer)}
 });
 try{data=await Promise.any(requests)}
 catch(err){console.warn('Todos los servidores OSM fallaron; se probará Catastro.',err)}
 if(!data){
  const fallbackFootprints=await catastroPromise;
  if(fallbackFootprints.length){
   const roofColors=[0x9b5b49,0xa96850,0xb7795e,0x8c7669,0xb7a58d,0xc2b39c];
   for(const item of fallbackFootprints){
    const shape=new THREE.Shape();item.points.forEach((p,i)=>i?shape.lineTo(p.x,-p.z):shape.moveTo(p.x,-p.z));shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:item.height,bevelEnabled:false,curveSegments:1});geometry.rotateX(-Math.PI/2);
    const building=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:0xd9cdb8,roughness:.92}));
    building.castShadow=true;building.receiveShadow=true;scene.add(building);
    const roofGeo=new THREE.ShapeGeometry(shape);roofGeo.rotateX(-Math.PI/2);worldUVs(roofGeo,2);
    const color=roofColors[(item.index*13)%roofColors.length];
    const roof=new THREE.Mesh(roofGeo,new THREE.MeshStandardMaterial({color,roughness:.96}));
    roof.position.y=item.height;scene.add(roof);mapModel.buildings.push({points:item.points,color});
   }
   drawMap();
  }
  console.warn('No se pudieron cargar las carreteras OSM; se muestra Catastro si está disponible.');
  return;
 }
 const catastroFootprints=await catastroPromise;
 const useCatastro=catastroFootprints.length>0;
 console.info('Cartografía cargada:',{osmElements:data.elements.length,osmBuildings:data.elements.filter(el=>el.tags?.building&&Array.isArray(el.geometry)).length,catastroBuildings:catastroFootprints.length,buildingSource:useCatastro?'Catastro + OSM':'OSM'});
 const osmRoadIndex=data.elements.filter(el=>el.tags?.highway&&Array.isArray(el.geometry)).map(el=>el.geometry.map(p=>({x:(p.lon-osmOrigin.lon)*111320*Math.cos(osmOrigin.lat*Math.PI/180),z:-(p.lat-osmOrigin.lat)*111320})));
 const osmPoiIndex=data.elements.filter(el=>{
  const amenity=String(el.tags?.amenity||'');
  return !!(el.tags?.shop||el.tags?.office||['bank','restaurant','cafe','pharmacy','post_office','optician'].includes(amenity));
 }).map(el=>{
  let lat=el.lat,lon=el.lon;
  if(Array.isArray(el.geometry)&&el.geometry.length){lat=el.geometry.reduce((a,p)=>a+p.lat,0)/el.geometry.length;lon=el.geometry.reduce((a,p)=>a+p.lon,0)/el.geometry.length}
  if(!Number.isFinite(lat)||!Number.isFinite(lon))return null;
  return {x:(lon-osmOrigin.lon)*111320*Math.cos(osmOrigin.lat*Math.PI/180),z:-(lat-osmOrigin.lat)*111320,tags:el.tags};
 }).filter(Boolean);
 const osmBuildingIndex=data.elements.filter(el=>el.tags?.building&&Array.isArray(el.geometry)).map(el=>{
  const points=el.geometry.map(p=>({x:(p.lon-osmOrigin.lon)*111320*Math.cos(osmOrigin.lat*Math.PI/180),z:-(p.lat-osmOrigin.lat)*111320}));
  const center=points.reduce((a,p)=>({x:a.x+p.x/points.length,z:a.z+p.z/points.length}),{x:0,z:0});
  return {tags:el.tags,center,points};
 });
 function nearbyBuildingTags(points){
  const center=points.reduce((a,p)=>({x:a.x+p.x/points.length,z:a.z+p.z/points.length}),{x:0,z:0});
  let best=null,bestDist=Infinity;
  for(const entry of osmBuildingIndex){const d=Math.hypot(center.x-entry.center.x,center.z-entry.center.z);if(d<bestDist){bestDist=d;best=entry}}
  const tags=bestDist<7?{...(best?.tags||{})}:{};
  let poi=null,poiDist=Infinity;
  for(const feature of osmPoiIndex){const d=Math.hypot(center.x-feature.x,center.z-feature.z);if(d<poiDist){poiDist=d;poi=feature}}
  if(poi&&poiDist<10){
   for(const key of ['name','name:es','shop','amenity','office','brand'])if(poi.tags[key]&&!tags[key])tags[key]=poi.tags[key];
  }
  return tags;
 }
 function addBuildingFacade(points,height,tags={},seed=0){
  const type=String(tags.building||'').toLowerCase();
  if(['church','chapel','industrial','warehouse','barn','greenhouse','shed'].includes(type)||tags.amenity==='place_of_worship')return;
  const center=points.reduce((a,p)=>({x:a.x+p.x/points.length,z:a.z+p.z/points.length}),{x:0,z:0});
  if(Math.abs(center.x)>360||Math.abs(center.z)>330)return;
  const ring=points.slice();
  if(ring.length>3&&Math.hypot(ring[0].x-ring[ring.length-1].x,ring[0].z-ring[ring.length-1].z)<.25)ring.pop();
  if(ring.length<3||height<3)return;
  let edge=null;
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],len=Math.hypot(b.x-a.x,b.z-a.z);
   if(len<4)continue;
   const mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
   let roadDistance=999;
   for(const road of osmRoadIndex)for(let k=0;k<road.length-1;k++){
    const p=road[k],q=road[k+1],dx=q.x-p.x,dz=q.z-p.z,l2=dx*dx+dz*dz||1;
    const t=THREE.MathUtils.clamp(((mx-p.x)*dx+(mz-p.z)*dz)/l2,0,1);
    roadDistance=Math.min(roadDistance,Math.hypot(mx-(p.x+t*dx),mz-(p.z+t*dz)));
   }
   const score=roadDistance-len*.035;
   if(!edge||score<edge.score)edge={a,b,len,score};
  }
  if(!edge||edge.len<4)return;
  const dx=(edge.b.x-edge.a.x)/edge.len,dz=(edge.b.z-edge.a.z)/edge.len;
  let nx=-dz,nz=dx;
  const mx=(edge.a.x+edge.b.x)/2,mz=(edge.a.z+edge.b.z)/2;
  if(pointInRing(mx+nx*.55,mz+nz*.55,ring)){nx=-nx;nz=-nz}
  const facade=new THREE.Group();
  facade.position.set(mx+nx*.09,0,mz+nz*.09);
  facade.rotation.y=Math.atan2(-dz,dx)+(nx===-dz&&nz===dx?0:Math.PI);
  scene.add(facade);
  const wall=clonePbrMaterial(pbr.plaster);wall.color.setHex(0xe5decf);
  const glass=mat(0x536d78,.24),metal=mat(0x303b3b,.68),dark=mat(0x273033,.72),stone=clonePbrMaterial(pbr.concrete);
  stone.color.setHex(0xc9bda9);
  const levelTag=parseInt(tags['building:levels']||tags['building:levels:aboveground']||'',10);
  const floors=THREE.MathUtils.clamp(Number.isFinite(levelTag)?levelTag:Math.round(height/2.9),1,5);
  const shop=!!(tags.shop||tags.office||tags.amenity==='bank'||tags.building==='retail'||tags.building==='commercial');
  const bays=THREE.MathUtils.clamp(Math.floor((edge.len-1.1)/2.8),1,5);
  const bayW=(edge.len-.8)/bays,windowW=Math.min(1.48,bayW*.55),windowH=1.28;
  box(edge.len,.38,.2,stone,0,.2,.1,facade);
  box(edge.len,.13,.16,stone,0,2.95,.08,facade);
  if(shop){
   const shopName=String(tags.name||tags['name:es']||tags.brand||'').trim();
   for(let bay=0;bay<bays;bay++){
    const x=(bay-(bays-1)/2)*bayW,doorBay=bay===Math.floor(bays/2);
    box(bayW-.12,2.35,.14,wall,x,1.42,.12,facade);
    box(bayW-.34,1.92,.055,glass,x,1.38,.22,facade);
    box(.075,1.94,.07,metal,x,1.38,.27,facade);
    box(bayW-.28,.12,.08,metal,x,.43,.28,facade);
    if(doorBay){
     box(Math.min(1.05,bayW*.42),2.02,.08,dark,x,1.38,.31,facade);
     box(.055,2.02,.05,metal,x,1.38,.37,facade);
     box(.055,.055,.05,stone,x+.25,1.35,.42,facade);
    }
    if(shopName&&bay===0){
     box(bayW-.1,.13,.62,stone,x,2.55,.38,facade);
     for(let stripe=0;stripe<5;stripe++)box((bayW-.14)/5,.035,.58,mat(stripe%2?0xe9e0cf:0x9b5140,.8),x-(bayW-.14)/2+(stripe+.5)*(bayW-.14)/5,2.48,.4,facade);
    }
   }
   if(shopName){
    const signCanvas=document.createElement('canvas');signCanvas.width=1024;signCanvas.height=192;
    const c=signCanvas.getContext('2d');
    const lower=shopName.toLowerCase(),signColor=lower.includes('cajamar')?'#087e74':lower.includes('óptica')||lower.includes('optica')?'#8f3734':'#665343';
    c.fillStyle=signColor;c.fillRect(0,0,1024,192);c.fillStyle='#fff7e8';c.font='bold 76px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(shopName.slice(0,28),512,96,950);
    const texture=new THREE.CanvasTexture(signCanvas);texture.colorSpace=THREE.SRGBColorSpace;
    box(edge.len*.78,.43,.09,new THREE.MeshBasicMaterial({map:texture}),0,2.78,.31,facade);
   }
  }else{
   box(1.05,2.12,.13,stone,-edge.len*.27,1.28,.13,facade);
   box(.82,1.92,.06,dark,-edge.len*.27,1.28,.23,facade);
   box(.06,1.85,.06,metal,-edge.len*.27,1.28,.27,facade);
   for(let bay=0;bay<Math.min(3,bays);bay++){
    const x=edge.len*.13+bay*(edge.len*.18);
    box(1.12,1.55,.13,stone,x,1.55,.12,facade);
    box(.9,1.32,.06,glass,x,1.55,.22,facade);
    box(.07,1.32,.06,metal,x,1.55,.27,facade);
   }
  }
  for(let floor=0;floor<floors;floor++){
   const y=(shop?3.65:3.35)+floor*2.72;
   for(let slot=0;slot<bays;slot++){
    const x=(slot-(bays-1)/2)*bayW,ww=Math.min(windowW,bayW*.68),wh=floor===0&&!shop?1.12:windowH;
    box(ww+.24,wh+.24,.14,stone,x,y,.12,facade);
    box(ww,wh,.055,glass,x,y,.22,facade);
    box(.07,wh,.06,metal,x,y,.27,facade);
    box(ww+.32,.1,.14,stone,x,y-wh/2-.16,.13,facade);
    if(floor>0&&(type==='apartments'||type==='residential'||type==='house'||type==='semidetached_house'||tags.balcony==='yes')){
     const balconyW=ww+.42;
     box(balconyW,.12,.58,stone,x,y-wh/2-.36,.43,facade);
     for(let rail=0;rail<=5;rail++){
      const rx=x-balconyW/2+balconyW*rail/5;
      box(.045,.62,.045,metal,rx,y-wh/2-.04,.68,facade);
     }
     box(balconyW,.055,.055,metal,x,y-wh/2+.28,.68,facade);
     box(balconyW,.045,.055,metal,x,y-wh/2-.02,.68,facade);
    }
   }
  }
  box(edge.len,.14,.24,stone,0,height-.08,-.02,facade);
  if(height>5.5)for(const x of [-edge.len*.43,edge.len*.43])box(.16,.42,.2,wall,x,height+.13,-.02,facade);
 }
 let buildingCount=0;
 if(useCatastro){
  const roofColors=[0x9b5b49,0xa96850,0xb7795e,0x8c7669,0xb7a58d,0xc2b39c];
  for(const item of catastroFootprints){
   const tags=nearbyBuildingTags(item.points);
   if(String(tags.building||'').toLowerCase()==='church'||tags.amenity==='place_of_worship'||String(tags.name||tags['name:es']||'').toLowerCase().includes('san juan bautista'))continue;
   const taggedFloors=parseInt(tags['building:levels']||'',10);
   const height=Number.isFinite(taggedFloors)?THREE.MathUtils.clamp(taggedFloors*3,3,18):item.height;
   const shape=new THREE.Shape();item.points.forEach((p,i)=>i?shape.lineTo(p.x,-p.z):shape.moveTo(p.x,-p.z));shape.closePath();
   const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:1});geometry.rotateX(-Math.PI/2);worldUVs(geometry,2.4);
   const wall=clonePbrMaterial(pbr.plaster);wall.color.setHex(0xe5decf);
   const building=new THREE.Mesh(geometry,wall);
   building.castShadow=true;building.receiveShadow=true;scene.add(building);
   const roofGeo=new THREE.ShapeGeometry(shape);roofGeo.rotateX(-Math.PI/2);worldUVs(roofGeo,2);
   const color=roofColors[(item.index*13)%roofColors.length];
   const roof=clonePbrMaterial(pbr.roof);roof.color.setHex(0xffffff);
   const roofMesh=new THREE.Mesh(roofGeo,roof);
   roofMesh.position.y=height;roofMesh.receiveShadow=true;scene.add(roofMesh);
   mapModel.buildings.push({points:item.points,color});
   const xs=item.points.map(p=>p.x),zs=item.points.map(p=>p.z),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
   if(maxX-minX<45&&maxZ-minZ<45)addSolid((minX+maxX)/2,(minZ+maxZ)/2,Math.max(1,maxX-minX),Math.max(1,maxZ-minZ));
   if(tags.building!=='church'&&tags.amenity!=='place_of_worship')addBuildingFacade(item.points,height,tags,item.index);
  }
  buildingCount+=catastroFootprints.length;
  console.info('Huellas de edificios del Catastro INSPIRE cargadas:',catastroFootprints.length);
 }
 const palette=[0xe4d8c2,0xd8cbb7,0xe9e1d2,0xcdbda5,0xded3c1];
 const roofPalette=[0x9b5b49,0xa96850,0xb7795e,0x8c7669,0xb7a58d,0xc2b39c];
 let roadCount=0,areaCount=0,treeCount=0,waterCount=0;
 const crossingNodes=[];
 const toLocal=p=>({x:(p.lon-osmOrigin.lon)*111320*Math.cos(osmOrigin.lat*Math.PI/180),z:-(p.lat-osmOrigin.lat)*111320});
 const same=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<1e-7;
 function outerRings(element){
  if(Array.isArray(element.geometry)&&element.geometry.length>=4)return [element.geometry];
  if(element.type!=='relation')return [];
  const parts=(element.members||[]).filter(m=>m.role==='outer'&&Array.isArray(m.geometry)&&m.geometry.length>=2).map(m=>m.geometry.slice());
  const rings=[];
  while(parts.length){
   let ring=parts.shift(),joined=true,guard=0;
   while(joined&&guard++<parts.length+3){
    joined=false;
    const first=ring[0],last=ring[ring.length-1];
    if(same({x:first.lon,y:first.lat},{x:last.lon,y:last.lat}))break;
    for(let i=0;i<parts.length;i++){
     const seg=parts[i],a=seg[0],b=seg[seg.length-1];
     if(same({x:last.lon,y:last.lat},{x:a.lon,y:a.lat})){ring=ring.concat(seg.slice(1));parts.splice(i,1);joined=true;break}
     if(same({x:last.lon,y:last.lat},{x:b.lon,y:b.lat})){ring=ring.concat(seg.slice(0,-1).reverse());parts.splice(i,1);joined=true;break}
     if(same({x:first.lon,y:first.lat},{x:b.lon,y:b.lat})){ring=seg.slice(0,-1).concat(ring);parts.splice(i,1);joined=true;break}
     if(same({x:first.lon,y:first.lat},{x:a.lon,y:a.lat})){ring=seg.slice(1).reverse().concat(ring);parts.splice(i,1);joined=true;break}
    }
   }
   if(ring.length>=4&&same({x:ring[0].lon,y:ring[0].lat},{x:ring[ring.length-1].lon,y:ring[ring.length-1].lat}))rings.push(ring);
  }
  return rings;
 }
 function pointInRing(x,z,ring){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const a=ring[i],b=ring[j];
   if(((a.z>z)!==(b.z>z))&&(x<(b.x-a.x)*(z-a.z)/(b.z-a.z+1e-9)+a.x))inside=!inside;
  }
  return inside;
 }
 function addMappedArea(ring,kind,seed){
  if(ring.length<4)return;
  const shape=new THREE.Shape();
  ring.forEach((p,i)=>i?shape.lineTo(p.x,-p.z):shape.moveTo(p.x,-p.z));
  shape.closePath();
  const paletteByKind={
   orchard:[0x82905a,0x89965e],vineyard:[0x84945e,0x8d995f],allotments:[0x879967,0x91a16e],paved:[0xa17f6b,0xb08e79],forest:[0x506f49,0x5c7a4e],farmland:[0x9d936c,0xa79a70],meadow:[0x8b9b66,0x93a16e],
   grass:[0x78915c,0x819961],residential:[0xa69b83,0xada18d],industrial:[0x8a8980,0x939187],
   commercial:[0xa69b8a,0xaaa08f],parking:[0x6c706f,0x777b79],park:[0x6f8d59,0x789561],water:[0x4e8d9a,0x5798a3]
  };
  const colors=paletteByKind[kind]||paletteByKind.grass;
  const isField=['orchard','vineyard','allotments','farmland'].includes(kind);
  const material=isField?clonePbrMaterial(pbr.dirt):(kind==='parking'?clonePbrMaterial(pbr.asphalt):kind==='paved'?clonePbrMaterial(pbr.pavers):new THREE.MeshStandardMaterial({color:colors[Math.abs(seed)%colors.length],roughness:kind==='water'?.28:.98,metalness:kind==='water'?.08:0}));
  material.transparent=orthophotoLoaded;material.opacity=orthophotoLoaded?(kind==='water'?.55:(kind==='paved'||kind==='parking'?.86:.2)):1;material.depthWrite=!orthophotoLoaded;material.side=THREE.DoubleSide;
  const geo=new THREE.ShapeGeometry(shape);geo.rotateX(-Math.PI/2);worldUVs(geo,material.userData.tileSize||2);
  const mesh=new THREE.Mesh(geo,material);mesh.position.y=kind==='water'?.012:-.135;mesh.receiveShadow=true;scene.add(mesh);
  mapModel.areas.push({points:ring,kind,color:colors[Math.abs(seed)%colors.length],mesh});
  areaCount++;
  if(kind==='orchard'||kind==='vineyard'){
   const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
   const rowMat=new THREE.LineBasicMaterial({color:0x68784b,transparent:true,opacity:.32});
   for(let z=minZ+3;z<maxZ-2;z+=7){
    const rowPts=[];
    for(let x=minX+2;x<maxX-2;x+=3.5)if(pointInRing(x,z,ring))rowPts.push(new THREE.Vector3(x,-.115,z));
    if(rowPts.length>1)scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(rowPts),rowMat));
   }
  }
 }
 for(const element of data.elements){
  const tags=element.tags||{};
  if(element.type==='node'){
   const nodePoint=toLocal({lat:element.lat,lon:element.lon});
   if(tags.highway==='street_lamp'){
    const pole= cyl(.07,.1,4,mat(0x343b3c,.72),nodePoint.x,2,nodePoint.z,10);
    box(.72,.08,.08,mat(0x343b3c,.72),nodePoint.x+.3,3.8,nodePoint.z);
    const light=new THREE.PointLight(0xffdfad,0,11,2);light.position.set(nodePoint.x+.6,3.55,nodePoint.z);scene.add(light);streetLights.push(light);
   }
   if(tags.amenity==='bench'){
    const g=new THREE.Group();scene.add(g);g.position.set(nodePoint.x,0,nodePoint.z);
    for(let i=0;i<4;i++)box(1.7,.1,.16,mat(0x87664a,.9),0,.62,-.22+i*.15,g);
    for(const side of [-1,1]){box(.12,.58,.12,mat(0x41494a,.8),side*.72,.3,0,g);box(.12,.12,.12,mat(0x41494a,.8),side*.72,.66,-.2,g)}
   }
   if(tags.highway==='crossing')crossingNodes.push(nodePoint);
   if(tags.name&&(tags.amenity||tags.shop||tags.public_transport||tags.highway==='bus_stop')){
    const p=toLocal({lat:element.lat,lon:element.lon});
    mapModel.places.push({x:p.x,z:p.z,name:String(tags.name),kind:tags.shop?'shop':tags.amenity||tags.public_transport||'place'});
   }
   if(tags.natural==='tree'){
    const p=toLocal({lat:element.lat,lon:element.lon});
    if(Math.abs(p.x)<850&&Math.abs(p.z)<650){
     // Urban trees use their mapped OSM coordinates and a restrained raised planter.
     const planter=box(2.1,.28,2.1,mat(0xb7ad99,.95),p.x,.14,p.z);
     box(1.82,.08,1.82,mat(0x6a744b,.98),p.x,.31,p.z);
     const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.09,.15,2.5,8),mat(0x76583b,.96));
     trunk.position.set(p.x,1.55,p.z);trunk.castShadow=true;scene.add(trunk);
     const crown=new THREE.Mesh(new THREE.SphereGeometry(1.05,9,8),mat(0x567c48,.98));
     crown.position.set(p.x,2.85,p.z);crown.scale.set(1.18,.9,1.18);crown.castShadow=true;scene.add(crown);treeCount++;
    }
   }
   continue;
  }
  const rings=outerRings(element);
  const coords=element.geometry;
  const isRoad=!!tags.highway&&Array.isArray(coords);
  const isWaterLine=!!tags.waterway&&tags.waterway!=='riverbank'&&!tags.building&&Array.isArray(coords)&&coords.length>=2;
  if(!rings.length&&!isRoad&&!isWaterLine)continue;
  const localRings=rings.map(r=>r.map(toLocal));
  const pts=(isRoad||isWaterLine)?coords.map(toLocal):localRings[0];
  const cx=pts.reduce((a,p)=>a+p.x,0)/pts.length,cz=pts.reduce((a,p)=>a+p.z,0)/pts.length;
  if(Math.abs(cx)>850||Math.abs(cz)>650)continue;
  if(tags.name&&(tags.amenity||tags.shop||tags.public_transport))mapModel.places.push({x:cx,z:cz,name:String(tags.name),kind:tags.shop?'shop':tags.amenity||'place'});
  if(isRoad){
   const kind=tags.highway;
   const isClosed=pts.length>=4&&Math.hypot(pts[0].x-pts[pts.length-1].x,pts[0].z-pts[pts.length-1].z)<.5;
   if(isClosed&&(tags.area==='yes'||kind==='pedestrian')){
    addMappedArea(pts,'paved',Number(element.id)||0);
    if(tags.name)mapModel.places.push({x:cx,z:cz,name:String(tags.name),kind:'plaza'});
    continue;
   }
   const widths={motorway:10,trunk:9,primary:8,secondary:7,tertiary:6,unclassified:5,residential:4.6,living_street:3.8,service:3.2,track:2.7,footway:1.25,path:1.1,cycleway:1.8,pedestrian:4};
   const explicitWidth=parseFloat(String(tags.width||'').replace('m',''));
   const width=Number.isFinite(explicitWidth)?THREE.MathUtils.clamp(explicitWidth,1.2,18):widths[kind]||3.2;
   const clean=pts.filter((p,i)=>i===0||Math.hypot(p.x-pts[i-1].x,p.z-pts[i-1].z)>.18);
   if(clean.length<2)continue;
   const left=[],right=[],vertices=[],indices=[];
   for(let i=0;i<clean.length;i++){
    const prev=clean[Math.max(0,i-1)],next=clean[Math.min(clean.length-1,i+1)];
    let dx=next.x-prev.x,dz=next.z-prev.z,len=Math.hypot(dx,dz)||1;dx/=len;dz/=len;
    const nx=-dz,nz=dx;let mx=nx,mz=nz;
    if(i>0&&i<clean.length-1){
     const a=clean[i-1],b=clean[i],c=clean[i+1];
     const l1=Math.hypot(b.x-a.x,b.z-a.z)||1,l2=Math.hypot(c.x-b.x,c.z-b.z)||1;
     const n1x=-(b.z-a.z)/l1,n1z=(b.x-a.x)/l1,n2x=-(c.z-b.z)/l2,n2z=(c.x-b.x)/l2;
     let bx=n1x+n2x,bz=n1z+n2z,bl=Math.hypot(bx,bz)||1;bx/=bl;bz/=bl;
     const denom=Math.max(.35,Math.abs(bx*n2x+bz*n2z)),miter=Math.min(width*.9,(width*.5)/denom);
     mx=bx*miter/(width*.5);mz=bz*miter/(width*.5);
    }
    left.push({x:clean[i].x+mx*width*.5,z:clean[i].z+mz*width*.5});
    right.push({x:clean[i].x-mx*width*.5,z:clean[i].z-mz*width*.5});
   }
   for(let i=0;i<clean.length;i++)vertices.push(left[i].x,.035,left[i].z,right[i].x,.035,right[i].z);
   for(let i=0;i<clean.length-1;i++){const b=i*2;indices.push(b,b+2,b+1,b+1,b+2,b+3)}
   const roadGeo=new THREE.BufferGeometry();roadGeo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));roadGeo.setIndex(indices);roadGeo.computeVertexNormals();worldUVs(roadGeo,30);
   const isPath=['footway','path','pedestrian'].includes(kind),surface=String(tags.surface||'').toLowerCase();
   const roadColor=isPath?0xb9b5a8:(surface.includes('gravel')||surface.includes('unpaved')?0x9b927e:(kind==='primary'||kind==='secondary'?0x4c5051:0x626464));
   const isPaved=surface.includes('paving')||surface.includes('sett')||surface.includes('cobble')||kind==='pedestrian'||(kind==='footway'&&!surface);
   const isGravel=surface.includes('gravel')||surface.includes('unpaved');
   const isAsphalt=surface.includes('asphalt');
   const isConcrete=surface.includes('concrete');
   const roadMaterial=isPaved?clonePbrMaterial(pbr.pavers):(isGravel?clonePbrMaterial(pbr.dirt):(isConcrete||isPath&&!isAsphalt?clonePbrMaterial(pbr.concrete):clonePbrMaterial(pbr.asphalt)));
   roadMaterial.color.setHex(0xffffff);roadMaterial.side=THREE.DoubleSide;
   const road=new THREE.Mesh(roadGeo,roadMaterial);
   road.receiveShadow=true;scene.add(road);
   mapModel.roads.push({points:clean,name:String(tags.name||tags.ref||''),kind});
   if(!isPath&&(kind==='primary'||kind==='secondary'||kind==='tertiary')){
    const edgeMat=new THREE.LineBasicMaterial({color:0xb8b3a5,transparent:true,opacity:.28});
    for(const edge of [left,right])scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(edge.map(p=>new THREE.Vector3(p.x,.047,p.z))),edgeMat));
   }
   if(kind==='primary'||kind==='secondary'){
    const dashMat=new THREE.MeshBasicMaterial({color:0xe9e5d7});
    for(let i=0;i<clean.length-1;i++){
     const a=clean[i],b=clean[i+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);if(len<.2)continue;
     const ux=dx/len,uz=dz/len;
     for(let d=2;d<len-2;d+=11){
      const dashLen=Math.min(3.2,len-d-1),dash=new THREE.Mesh(new THREE.PlaneGeometry(.13,dashLen),dashMat);
      dash.rotation.x=-Math.PI/2;dash.rotation.z=-Math.atan2(ux,uz);
      dash.position.set(a.x+ux*(d+dashLen/2),.052,a.z+uz*(d+dashLen/2));scene.add(dash);
     }
    }
   }
   roadCount++;continue;
  }
  if(isWaterLine){
   const radius=tags.waterway==='river'?4.2:tags.waterway==='canal'?1.5:tags.waterway==='ditch'?.48:.8;
   const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p.x,-.075,p.z)));
   scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(12,pts.length*3),radius,7,false),new THREE.MeshStandardMaterial({color:0x4c929d,roughness:.28,metalness:.08})));
   mapModel.roads.push({points:pts,name:String(tags.name||''),kind:'water'});
   waterCount++;continue;
  }
  const landKind=tags.landuse||tags.leisure||(tags.amenity==='parking'?'parking':(tags.natural==='water'?'water':tags.natural==='wood'?'forest':(tags.waterway==='riverbank'?'water':null)));
  if(landKind&&!tags.building){
   const mappedKind=landKind==='orchard'?'orchard':landKind==='vineyard'?'vineyard':landKind==='allotments'?'allotments':landKind==='parking'?'parking':landKind==='farmland'?'farmland':landKind==='meadow'?'meadow':landKind==='grass'?'grass':landKind==='residential'?'residential':landKind==='forest'?'forest':landKind==='industrial'?'industrial':landKind==='commercial'?'commercial':landKind==='park'?'park':landKind==='water'?'water':landKind==='recreation_ground'?'park':landKind;
   for(const ring of localRings){
    addMappedArea(ring,mappedKind,Number(element.id)||0);
    if(mappedKind==='parking'){
     // Stall markings are contained inside actual OSM parking polygons only.
     const xs=ring.map(p=>p.x),zs=ring.map(p=>p.z),minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
     const alongX=(maxX-minX)>=(maxZ-minZ),span=alongX?maxZ-minZ:maxX-minX;
     const count=Math.floor(span/2.7);
     if(count>=2&&Math.max(maxX-minX,maxZ-minZ)>8){
      for(let stall=1;stall<count;stall++){
       const t=stall/count;
       const x=alongX?minX+(maxX-minX)*.12+(maxX-minX)*.76*t:minX+(maxX-minX)*.5;
       const z=alongX?minZ+(maxZ-minZ)*.5:minZ+(maxZ-minZ)*.12+(maxZ-minZ)*.76*t;
       const stripe=[];
       if(alongX){for(let k=-4;k<=4;k++)if(pointInRing(x,z+k*.45,ring))stripe.push(new THREE.Vector3(x,-.105,z+k*.45))}
       else{for(let k=-4;k<=4;k++)if(pointInRing(x+k*.45,z,ring))stripe.push(new THREE.Vector3(x+k*.45,-.105,z))}
       if(stripe.length>1)scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(stripe),new THREE.LineBasicMaterial({color:0xe6e1d4,transparent:true,opacity:.62})));
      }
     }
    }
   }
   continue;
  }
  if(!tags.building)continue;
  const buildingType=String(tags.building||'').toLowerCase();
  const churchText=String(tags.name||tags['name:es']||'').toLowerCase();
  const isParish=buildingType==='church'||tags.amenity==='place_of_worship'||churchText.includes('san juan bautista');
  if(useCatastro&&!isParish)continue;
  const shape=new THREE.Shape();pts.forEach((p,i)=>i?shape.lineTo(p.x,-p.z):shape.moveTo(p.x,-p.z));shape.closePath();
  const rawHeight=parseFloat(tags.height),levels=parseFloat(tags['building:levels']);
  const fallbackHeight=buildingType==='house'||buildingType==='detached'||buildingType==='semidetached_house'?5.2:buildingType==='church'?10:buildingType==='apartments'||buildingType==='commercial'||buildingType==='retail'?7.2:5.0;
  const height=Number.isFinite(rawHeight)?THREE.MathUtils.clamp(rawHeight,3.2,24):Number.isFinite(levels)?THREE.MathUtils.clamp(levels*3.2,3.8,21):fallbackHeight;
  const hash=String(element.id).split('').reduce((a,c)=>a+c.charCodeAt(0),0);
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,curveSegments:1});geometry.rotateX(-Math.PI/2);worldUVs(geometry,2.4);
  const wallMaterial=clonePbrMaterial(pbr.plaster);wallMaterial.color.setHex(0xe5decf);
  const building=new THREE.Mesh(geometry,wallMaterial);
  building.castShadow=true;building.receiveShadow=true;scene.add(building);
  if(!isParish)addBuildingFacade(pts,height,{...nearbyBuildingTags(pts),...tags},hash);
  const minX=Math.min(...pts.map(p=>p.x)),maxX=Math.max(...pts.map(p=>p.x));
  const minZ=Math.min(...pts.map(p=>p.z)),maxZ=Math.max(...pts.map(p=>p.z));
  const buildingWidth=maxX-minX,buildingDepth=maxZ-minZ;
  const cxBuilding=(minX+maxX)/2,czBuilding=(minZ+maxZ)/2;
  // Reconstrucción interpretativa de la fachada a partir de la foto Street View
  // y colocada sobre la huella OSM del edificio, sin inventar su parcela.
  if(isParish){
   building.material=clonePbrMaterial(pbr.plaster);building.material.color.setHex(0xe9dfc8);
   const cx=cxBuilding,cz=czBuilding;
   const width=Math.max(9,Math.min(24,maxX-minX));
   const facadeHeight=Math.max(7,Math.min(12,height+2));
   // La portada mira hacia el lado de la plaza (sur en esta vista local).
   const front=maxZ+.13;
   const cream=clonePbrMaterial(pbr.plaster),warmCream=clonePbrMaterial(pbr.plaster);cream.color.setHex(0xe9dfc8);warmCream.color.setHex(0xd9c7a6);
   const brick=clonePbrMaterial(pbr.brick),brickLight=clonePbrMaterial(pbr.brick);
   const glass=mat(0x344c5a,.42),shadow=mat(0x202a30,.65),stone=mat(0xc9b18d,.88);
   // Zócalo y pilastras laterales.
   box(width*.9,.48,.22,stone,cx,.25,front+.12);
   for(const side of [-1,1]){
    const px=cx+side*width*.39;
    box(.32,facadeHeight*.82,.24,warmCream,px,facadeHeight*.41,front+.12);
    box(width*.12,.2,.3,stone,px,facadeHeight*.82,front+.16);
   }
   // Portada de ladrillo y puerta oscura.
   const doorW=width*.2,doorH=facadeHeight*.48;
   texturedBox(doorW+1.15,doorH+.7,.2,brick,cx,doorH/2+.35,front+.2);
   texturedBox(doorW+.58,.18,.24,brickLight,cx,doorH+.64,front+.24);
   box(doorW,.12,.08,shadow,cx,doorH/2+.05,front+.34);
   box(doorW-.12,doorH-.12,.08,mat(0x263039,.6),cx,doorH/2+.05,front+.35);
   // Three tall windows with stone surrounds.
   for(const side of [-1,1]){
    const px=cx+side*width*.29,wy=facadeHeight*.61,ww=width*.105,wh=facadeHeight*.29;
    box(ww+.42,wh+.5,.16,stone,px,wy,front+.22);
    box(ww,wh,.08,glass,px,wy,front+.32);
    box(.12,wh,.1,brickLight,px,wy,front+.38);
    box(ww+.55,.18,.18,stone,px,wy+wh/2+.22,front+.34);
    box(ww+.35,.16,.18,stone,px,wy-wh/2-.22,front+.34);
   }
   const upperY=facadeHeight*.84;
   const rose=new THREE.Mesh(new THREE.TorusGeometry(width*.055,.12,10,28),brick);
   rose.position.set(cx,upperY,front+.3);scene.add(rose);
   const roseGlass=new THREE.Mesh(new THREE.CircleGeometry(width*.048,28),glass);
   roseGlass.position.set(cx,upperY,front+.28);scene.add(roseGlass);
   // Curved upper gable and central upper window.
   const gable=new THREE.Mesh(new THREE.SphereGeometry(width*.27,24,12,0,Math.PI,0,Math.PI/2),cream);
   gable.scale.set(1,.62,.22);gable.position.set(cx,facadeHeight*.91,front+.02);scene.add(gable);
   box(width*.28,.14,.18,stone,cx,facadeHeight*.72,front+.25);
   // Bell tower rises above the right side, with open bell chamber and clock.
   const towerX=cx+width*.29,towerW=width*.27,towerBase=facadeHeight*.94,towerH=facadeHeight*1.12;
   box(towerW,towerH,towerW*.82,cream,towerX,towerBase+towerH/2,cz);
   texturedBox(towerW+.28,.24,towerW*.9,brickLight,towerX,towerBase+towerH*.86,cz);
   box(towerW+.45,.2,towerW*1.02,stone,towerX,towerBase+towerH*.91,cz);
   // Bell opening and dark bell silhouette.
   box(towerW*.34,towerH*.2,.06,shadow,towerX,towerBase+towerH*.72,cz+towerW*.43);
   const bell=new THREE.Mesh(new THREE.SphereGeometry(towerW*.09,14,10),brick);
   bell.scale.y=1.35;bell.position.set(towerX,towerBase+towerH*.7,cz+towerW*.47);scene.add(bell);
   const clockY=towerBase+towerH*.48;
   const clock=new THREE.Mesh(new THREE.CircleGeometry(towerW*.16,28),mat(0xf4eee0,.6));
   clock.position.set(towerX,clockY,cz+towerW*.43);scene.add(clock);
   const clockRim=new THREE.Mesh(new THREE.TorusGeometry(towerW*.17,.07,8,28),brick);
   clockRim.position.copy(clock.position);scene.add(clockRim);
   box(.055,towerW*.24,.04,shadow,towerX,clockY,cz+towerW*.48);
   box(towerW*.16,.055,.04,shadow,towerX,clockY,cz+towerW*.48);
   // Cross above the bell tower.
   texturedBox(.09,.85,.09,brick,towerX,towerBase+towerH+ .45,cz);
   texturedBox(.48,.09,.09,brick,towerX,towerBase+towerH+.62,cz);
   addSolid(cx,cz,Math.max(1,maxX-minX),Math.max(1,maxZ-minZ));
   landmarks.push({name:'Parroquia San Juan Bautista',x:cx,z:cz,desc:'Parroquia de San Juan Bautista, junto a la Plaza Alejo Molina.'});
   if(!hasSavedPlayerPosition){player.position.set(cxBuilding,0,maxZ+12);yaw=0;}
  }
  const roofShape=new THREE.Shape();pts.forEach((p,i)=>i?roofShape.lineTo(p.x,-p.z):roofShape.moveTo(p.x,-p.z));roofShape.closePath();
  const roofGeo=new THREE.ShapeGeometry(roofShape);roofGeo.rotateX(-Math.PI/2);
  let roofColor=roofPalette[hash%roofPalette.length];
  const taggedRoof=String(tags['roof:colour']||tags['building:colour']||'').replace('#','').trim();
  if(/^[0-9a-f]{6}$/i.test(taggedRoof))roofColor=parseInt(taggedRoof,16);
  mapModel.buildings.push({points:pts,color:roofColor});
  const roofMaterial=clonePbrMaterial(pbr.roof);roofMaterial.color.setHex(taggedRoof&&/^[0-9a-f]{6}$/i.test(taggedRoof)?roofColor:0xffffff);
  const roof=new THREE.Mesh(roofGeo,roofMaterial);
  roof.position.y=height+.08;roof.castShadow=true;roof.receiveShadow=true;scene.add(roof);
  if(buildingWidth<45&&buildingDepth<45)addSolid(cxBuilding,czBuilding,Math.max(1,buildingWidth),Math.max(1,buildingDepth));
  buildingCount++;
 }
 // Crosswalks only where OpenStreetMap marks a real pedestrian crossing.
 for(const crossing of crossingNodes){
  let nearest=null,best=Infinity;
  for(const road of mapModel.roads){
   if(road.kind==='water')continue;
   for(let i=0;i<road.points.length-1;i++){
    const a=road.points[i],b=road.points[i+1],dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz||1;
    const t=THREE.MathUtils.clamp(((crossing.x-a.x)*dx+(crossing.z-a.z)*dz)/len2,0,1);
    const x=a.x+t*dx,z=a.z+t*dz,d=Math.hypot(crossing.x-x,crossing.z-z);
    if(d<best){best=d;nearest={dx, dz, x, z}}
   }
  }
  if(nearest&&best<8){
   const len=Math.hypot(nearest.dx,nearest.dz)||1,ux=nearest.dx/len,uz=nearest.dz/len;
   const acrossX=-uz,acrossZ=ux,angle=Math.atan2(-acrossZ,acrossX);
   for(let stripe=0;stripe<6;stripe++){
    const offset=(stripe-2.5)*.72;
    const mark=box(4.2,.025,.42,mat(0xf0eee4,.92),nearest.x+ux*offset,.065,nearest.z+uz*offset);
    mark.rotation.y=angle;
   }
  }
 }
 console.info('Cartografía OSM cargada:',buildingCount,'edificios,',roadCount,'tramos de calles,',areaCount,'parcelas,',treeCount,'árboles y',waterCount,'cauces. © OpenStreetMap contributors');
 drawMap();
}
loadRealBuildings();
loadPnoaOrthophoto().then(()=>loadPnoaDetailPatch()).catch(err=>console.warn('PNOA de detalle no disponible:',err));

const landmarks=[];
const streetLights=[];

// Player character — more rounded proportions and visible clothing details.
const player=new THREE.Group();scene.add(player);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.78,8,16),mats.player);
torso.position.y=1.12;torso.castShadow=true;player.add(torso);
const neck=new THREE.Mesh(new THREE.CylinderGeometry(.115,.13,.2,16),mats.skin);
neck.position.y=1.72;player.add(neck);
const head=new THREE.Mesh(new THREE.SphereGeometry(.29,24,18),mats.skin);
head.scale.set(1,.98,.94);head.position.set(0,1.99,0);head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.3,24,14,0,Math.PI*2,0,Math.PI*.56),mat(0x38291f));
hair.position.set(0,2.08,.015);player.add(hair);
const eyeMat=mat(0x30251e),eyeWhite=mat(0xf1e9db);
for(const x of [-.105,.105]){
 const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),eyeWhite);
 eye.position.set(x,2.005,-.258);player.add(eye);
 const pupil=new THREE.Mesh(new THREE.SphereGeometry(.016,8,6),eyeMat);
 pupil.position.set(x,2.002,-.288);player.add(pupil);
}
const nose=new THREE.Mesh(new THREE.SphereGeometry(.045,10,8),mats.skin);
nose.scale.set(.75,1,.75);nose.position.set(0,1.96,-.285);player.add(nose);
const armGeometry=new THREE.CapsuleGeometry(.125,.52,6,12);
const armL=new THREE.Mesh(armGeometry,mats.player),armR=new THREE.Mesh(armGeometry,mats.player);
armL.position.set(-.46,1.12,0);armR.position.set(.46,1.12,0);
armL.rotation.z=-.08;armR.rotation.z=.08;player.add(armL,armR);
const handL=new THREE.Mesh(new THREE.SphereGeometry(.115,12,10),mats.skin);
const handR=handL.clone();handL.position.set(-.46,.78,-.015);handR.position.set(.46,.78,-.015);player.add(handL,handR);
const legGeometry=new THREE.CapsuleGeometry(.135,.43,6,12);
const legL=new THREE.Mesh(legGeometry,mats.pants),legR=new THREE.Mesh(legGeometry,mats.pants);
legL.position.set(-.19,.39,0);legR.position.set(.19,.39,0);player.add(legL,legR);
const shoeMat=mat(0x272923,.9);
const shoeL=box(.25,.14,.42,shoeMat,-.19,.1,-.075,player);
const shoeR=box(.25,.14,.42,shoeMat,.19,.1,-.075,player);
player.position.set(-7,0,18);

// Small parked town car
const car=new THREE.Group();scene.add(car);car.position.set(16,0,13);
box(2.05,.72,4,mat(0x9b563f,.55),0,.78,0,car);box(1.7,.7,1.9,mat(0xd9d3c3,.35),0,1.45,-.12,car);
box(1.72,.5,.08,mats.glass,0,1.5,-1.1,car);box(1.72,.5,.08,mats.glass,0,1.5,.85,car);
const wheels=[];for(const x of [-1.05,1.05])for(const z of [-1.25,1.25]){const w=cyl(.38,.38,.2,mats.pants,x,.42,z,16,car);w.rotation.z=Math.PI/2;wheels.push(w)}
addSolid(16,13,3,5,'car');

// Dynamic weather: a lightweight local rain system that follows the player.
let weather='clear';
const rainCount=1250;
const rainPositions=new Float32Array(rainCount*3);
for(let i=0;i<rainCount;i++){
 rainPositions[i*3]=(Math.random()-.5)*95;
 rainPositions[i*3+1]=Math.random()*34;
 rainPositions[i*3+2]=(Math.random()-.5)*95;
}
const rainGeometry=new THREE.BufferGeometry();
rainGeometry.setAttribute('position',new THREE.BufferAttribute(rainPositions,3));
const rainMaterial=new THREE.PointsMaterial({color:0xc9dce5,size:.105,transparent:true,opacity:.72,depthWrite:false});
const rain=new THREE.Points(rainGeometry,rainMaterial);rain.visible=false;scene.add(rain);
function setWeather(){
 weather=weather==='clear'?'rain':'clear';
 const rainy=weather==='rain',night=clockHour>=19||clockHour<6;
 rain.visible=rainy;
 rain.position.set(player.position.x,0,player.position.z);
 scene.background.setHex(rainy?(night?0x111d2a:0x71818a):(night?0x18283a:0x9bb7ad));
 scene.fog.color.setHex(rainy?(night?0x1b2b38:0x788993):(night?0x263646:0x9bb7ad));
 scene.fog.near=rainy?35:75;scene.fog.far=rainy?900:1300;
 sun.intensity=night?(rainy?.12:.28):(rainy?1.15:2.7);
 hemi.intensity=night?.55:(rainy?1.05:1.7);
 streetLights.forEach(light=>light.intensity=night||rainy?2.2:0);
 mats.asphalt.roughness=rainy?.34:.96;
 document.getElementById('weatherBtn').textContent=rainy?'☀':'☂';
 document.getElementById('weatherBtn').title=rainy?'Volver al tiempo despejado':'Activar lluvia';
 say(rainy?'Ha empezado a llover en Alquerías.':'La lluvia ha parado. Vuelve a salir el sol.');
}
document.getElementById('weatherBtn').addEventListener('click',setWeather);

// Game state, missions and interactions
const keys={};const touch={forward:false,back:false,left:false,right:false};
let yaw=0,cameraPitch=0,dragging=false,lastPointerX=0,lastPointerY=0,started=false,clockHour=8,money=120,reputation=1,missionStep=0;
let driving=false,carSpeed=0,carSteer=0;
let lastSaveAt=0;
function saveGame(force=false){if(!force&&Date.now()-lastSaveAt<1000)return;lastSaveAt=Date.now();try{localStorage.setItem('alquerias-save-v1',JSON.stringify({money,reputation,missionStep,clockHour,player:{x:player.position.x,z:player.position.z},car:{x:car.position.x,z:car.position.z,rotation:car.rotation.y}}));}catch(e){}}
function loadGame(){try{const data=JSON.parse(localStorage.getItem('alquerias-save-v1')||'null');if(!data)return;money=Number.isFinite(data.money)?data.money:money;reputation=Number.isFinite(data.reputation)?data.reputation:reputation;missionStep=THREE.MathUtils.clamp(Number(data.missionStep)||0,0,3);clockHour=Number.isFinite(data.clockHour)?data.clockHour:clockHour;if(data.player){hasSavedPlayerPosition=true;player.position.x=THREE.MathUtils.clamp(Number(data.player.x)||0,-840,840);player.position.z=THREE.MathUtils.clamp(Number(data.player.z)||0,-640,640)}if(data.car){car.position.x=THREE.MathUtils.clamp(Number(data.car.x)||16,-840,840);car.position.z=THREE.MathUtils.clamp(Number(data.car.z)||13,-640,640);car.rotation.y=Number(data.car.rotation)||0}}catch(e){}}
loadGame();
const prompt=document.getElementById('prompt'),toast=document.getElementById('toast');
function say(text){toast.textContent=text;toast.classList.remove('hidden');clearTimeout(say.timer);say.timer=setTimeout(()=>toast.classList.add('hidden'),3200)}
function updateMission(){saveGame();const title=document.getElementById('missionTitle'),desc=document.getElementById('missionText'),bar=document.getElementById('progressBar');title.textContent='Explora Alquerías';desc.textContent='Recorre las calles y edificios disponibles en la cartografía.';bar.style.width='0%';}
function setStats(){document.getElementById('money').textContent=money;document.getElementById('rep').textContent=reputation;saveGame()}
function nearestLandmark(){let best=null,dist=Infinity;for(const l of landmarks){const d=Math.hypot(player.position.x-l.x,player.position.z-l.z);if(d<dist){dist=d;best=l}}return dist<5?best:null}
function interact(){
 if(Math.hypot(player.position.x-car.position.x,player.position.z-car.position.z)<5){
  if(!driving){driving=true;player.visible=false;carSpeed=0;say('Has subido al coche. Usa W/S para acelerar y frenar, A/D para girar. Pulsa E para bajar.');}
  else{driving=false;player.visible=true;player.position.set(car.position.x+3,0,car.position.z);yaw=car.rotation.y;say('Has bajado del coche.');}
  return;
 }
 if(driving){driving=false;player.visible=true;player.position.set(car.position.x+3,0,car.position.z);say('Has bajado del coche.');return;}
 const l=nearestLandmark();if(l){say(l.desc);if(l.name==='Plaza Alejo Molina'&&missionStep===0){missionStep=1;reputation++;updateMission();setStats()}else if(l.name==='Iglesia de San Juan Bautista'&&missionStep===1){missionStep=2;reputation++;updateMission();setStats()}else if(l.name==='La huerta murciana'&&missionStep===2){missionStep=3;money+=50;reputation++;updateMission();setStats();say('¡Paseo completado! Has encontrado 50 € en una pequeña recompensa de exploración.')}return}say('No hay nadie cerca con quien hablar. Sigue explorando el pueblo.')}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e'&&started)interact()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.getElementById('touchInteract').addEventListener('pointerdown',e=>{e.preventDefault();if(started)interact()});
document.querySelectorAll('[data-key]').forEach(btn=>{const k=btn.dataset.key;btn.addEventListener('pointerdown',e=>{e.preventDefault();touch[k]=true});['pointerup','pointerleave','pointercancel'].forEach(ev=>btn.addEventListener(ev,()=>touch[k]=false))});
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastPointerX=e.clientX;lastPointerY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId)});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointercancel',()=>dragging=false);
addEventListener('pointermove',e=>{if(dragging){yaw-=(e.clientX-lastPointerX)*.004;cameraPitch=THREE.MathUtils.clamp(cameraPitch-(e.clientY-lastPointerY)*.045,-4.2,7.5);lastPointerX=e.clientX;lastPointerY=e.clientY}});
function setNight(){clockHour=clockHour<18?21:9;applyTime()}
function applyTime(){saveGame();const night=clockHour>=19||clockHour<6,rainy=weather==='rain';scene.background.setHex(rainy?(night?0x111d2a:0x71818a):(night?0x18283a:0x9bb7ad));scene.fog.color.setHex(rainy?(night?0x1b2b38:0x788993):(night?0x263646:0x9bb7ad));scene.fog.near=rainy?35:75;scene.fog.far=rainy?900:1300;sun.intensity=night?(rainy?.12:.28):(rainy?1.15:2.7);hemi.intensity=night?.55:(rainy?1.05:1.7);streetLights.forEach(light=>light.intensity=night||rainy?2.2:0);mats.asphalt.roughness=rainy?.34:.96;document.getElementById('timeLabel').textContent=String(clockHour).padStart(2,'0')+':00';document.getElementById('day').textContent=night?'NOCHE':'LUNES'}
document.getElementById('timeBtn').onclick=setNight;
document.getElementById('mapBtn').onclick=()=>{document.getElementById('mapPanel').classList.remove('hidden');drawMap()};
document.getElementById('closeMap').onclick=()=>document.getElementById('mapPanel').classList.add('hidden');
document.getElementById('helpBtn').onclick=()=>document.getElementById('helpPanel').classList.remove('hidden');
document.getElementById('closeHelp').onclick=()=>document.getElementById('helpPanel').classList.add('hidden');
// Generated HeyGen welcome voice. Play during the logo intro; if autoplay is
// blocked by the browser, retry once on the first user gesture.
const introScreen=document.getElementById('intro');
const welcomeAudio=new Audio('data:audio/mpeg;base64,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');
welcomeAudio.preload='auto';
welcomeAudio.volume=1;
let welcomePlayed=false;
function playWelcomeAudio(){
 if(welcomePlayed)return;
 welcomeAudio.play().then(()=>{welcomePlayed=true;}).catch(()=>{});
}
playWelcomeAudio();
function unlockWelcomeAudio(){
 playWelcomeAudio();
 window.removeEventListener('pointerdown',unlockWelcomeAudio);
 window.removeEventListener('keydown',unlockWelcomeAudio);
}
window.addEventListener('pointerdown',unlockWelcomeAudio,{once:true});
window.addEventListener('keydown',unlockWelcomeAudio,{once:true});
window.setTimeout(()=>{started=true;introScreen.classList.add('out');},4000);

// Animation loop
let lastTime=0,mapDrawTime=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,(now-lastTime)/1000||0);lastTime=now;
 if(started){
  const forward=(keys.w||keys.arrowup||touch.forward?1:0)-(keys.s||keys.arrowdown||touch.back?1:0);
  if(driving){
   const throttle=(keys.w||keys.arrowup||touch.forward?1:0)-(keys.s||keys.arrowdown||touch.back?1:0);
   const steer=(keys.d||keys.arrowright||touch.right?1:0)-(keys.a||keys.arrowleft||touch.left?1:0);
   carSpeed=THREE.MathUtils.damp(carSpeed,throttle*17,throttle?2.2:3.8,dt);
   carSteer=THREE.MathUtils.damp(carSteer,steer,.18,dt);
   car.rotation.y-=carSteer*dt*Math.min(Math.abs(carSpeed)*.075,.85)*Math.sign(carSpeed||1);
   const nx=car.position.x+Math.sin(car.rotation.y)*carSpeed*dt;
   const nz=car.position.z-Math.cos(car.rotation.y)*carSpeed*dt;
   const cx=THREE.MathUtils.clamp(nx,-840,840),cz=THREE.MathUtils.clamp(nz,-640,640);
   if(!blocked(cx,car.position.z,.9))car.position.x=cx;else carSpeed*=-.2;
   if(!blocked(car.position.x,cz,.9))car.position.z=cz;else carSpeed*=-.2;
   if(Math.abs(carSpeed)>.2)saveGame();
   wheels.forEach(w=>{w.rotation.x+=carSpeed*dt*1.8});
   const target=new THREE.Vector3(car.position.x+Math.sin(car.rotation.y)*7.2,5.8,car.position.z+Math.cos(car.rotation.y)*7.2);
   camera.position.lerp(target,.09);camera.lookAt(car.position.x,1.1,car.position.z);
   prompt.textContent='Pulsa E para bajar del coche';prompt.classList.remove('hidden');
  }else{

  const side=(keys.d||keys.arrowright||touch.right?1:0)-(keys.a||keys.arrowleft||touch.left?1:0);
  if(forward||side){const speed=dt*7;const nx=player.position.x+Math.sin(yaw)*forward*speed+Math.cos(yaw)*side*speed;const nz=player.position.z-Math.cos(yaw)*forward*speed+Math.sin(yaw)*side*speed;const cx=THREE.MathUtils.clamp(nx,-840,840),cz=THREE.MathUtils.clamp(nz,-640,640);if(!blocked(cx,player.position.z))player.position.x=cx;if(!blocked(player.position.x,cz))player.position.z=cz;saveGame();player.rotation.y=yaw+Math.atan2(side,forward)*.35;armL.rotation.x=Math.sin(now*.012)*.4;armR.rotation.x=-Math.sin(now*.012)*.4;legL.rotation.x=Math.sin(now*.012)*.55;legR.rotation.x=-Math.sin(now*.012)*.55}
  else{for(const limb of [armL,armR,legL,legR])limb.rotation.x=THREE.MathUtils.damp(limb.rotation.x,0,8,dt)}
  const camTarget=new THREE.Vector3(player.position.x+Math.sin(yaw)*6.2,7.1+cameraPitch,player.position.z+Math.cos(yaw)*6.2);camera.position.lerp(camTarget,.085);camera.lookAt(player.position.x,1.15+cameraPitch*.75,player.position.z);
  const l=nearestLandmark();if(l){prompt.textContent='Pulsa E para descubrir: '+l.name;prompt.classList.remove('hidden')}else if(!driving)prompt.classList.add('hidden');
  }
 }
 if(now-mapDrawTime>500){mapDrawTime=now;drawMap()}
 if(weather==='rain'){rain.position.set(player.position.x,0,player.position.z);const p=rainGeometry.attributes.position.array;for(let i=0;i<rainCount;i++){p[i*3+1]-=dt*24;if(p[i*3+1]<.15){p[i*3+1]=26+Math.random()*10;p[i*3]=(Math.random()-.5)*95;p[i*3+2]=(Math.random()-.5)*95}}rainGeometry.attributes.position.needsUpdate=true}
 renderer.render(scene,camera);
}
camera.position.set(-7,7.1,24.2);camera.lookAt(-7,1.15,18);applyTime();setStats();updateMission();requestAnimationFrame(animate);
addEventListener('beforeunload',()=>saveGame(true));
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});drawMap();
