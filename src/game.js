import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ALQUERÍAS — VIDA EN LA HUERTA
// A new Three.js prototype inspired by the real Murcian village landscape.
// Landmarks are interpretive game models, not a survey-accurate reconstruction.

const root = document.getElementById('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb7ad);
scene.fog = new THREE.Fog(0x9bb7ad, 75, 235);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, .1, 600);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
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
function roofHouse(x,z,w,d,h,color=0xa85d43){const m=mat(color,.9);const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(w,d)*.72,1.7,4),m);roof.scale.set(1,.7,d/w);roof.position.set(x,h+.85,z);roof.rotation.y=Math.PI/4;roof.castShadow=true;scene.add(roof)}
const solids=[];
function addSolid(x,z,w,d){solids.push({x,z,hw:w/2,hd:d/2})}
function blocked(x,z,r=.48){const obstacles=driving?solids.slice(0,-1):solids;return obstacles.some(s=>Math.abs(x-s.x)<s.hw+r&&Math.abs(z-s.z)<s.hd+r)}

// Ground and the huerta beyond the village
plane(520,520,new THREE.MeshStandardMaterial({color:0x8c9b65,roughness:1}),0,-.18,0);
for(let i=-5;i<=5;i++){plane(520,1.2,mat(0x718457),0,-.12,i*37)}
// River Segura at the northern edge of the playable area
const river = new THREE.Mesh(new THREE.PlaneGeometry(330,25),mats.water);
river.rotation.x=-Math.PI/2;river.rotation.z=-.055;river.position.set(0,-.02,-132);scene.add(river);
for(let i=0;i<36;i++){const x=-160+i*9;const reed=cyl(.035,.05,1.1,mats.green,x,.45,-116+(i%3)*1.5,6);reed.rotation.z=(i%2?.2:-.2)}
// Main roads and village streets
plane(220,16,mats.asphalt,0,.005,0);
plane(16,190,mats.asphalt,0,.008,0);
plane(140,9,mats.asphalt,-65,.008,42);
plane(9,150,mats.asphalt,72,.008,-10);
for(let x=-100;x<105;x+=10)box(3.2,.018,.18,mat(0xd7d1b9),x,.025,0);
for(let z=-85;z<85;z+=10)box(.18,.018,3.2,mat(0xd7d1b9),0,.025,z);
// Sidewalks run along the edges of the asphalt instead of covering the road.
box(220,.16,2.2,mats.sidewalk,0,.08,-9.1);box(220,.16,2.2,mats.sidewalk,0,.08,9.1);
box(2.2,.16,190,mats.sidewalk,-9.1,.08,0);box(2.2,.16,190,mats.sidewalk,9.1,.08,0);
box(140,.16,1.8,mats.sidewalk,-65,.08,47.4);box(140,.16,1.8,mats.sidewalk,-65,.08,36.6);
box(1.8,.16,150,mats.sidewalk,67,.08,-10);box(1.8,.16,150,mats.sidewalk,77,.08,-10);

// Plaza Alejo Molina: central public square
plane(72,58,new THREE.MeshStandardMaterial({color:0xc4b89d,roughness:1}),0,.015,8);
for(let x=-32;x<=32;x+=4)for(let z=-18;z<=34;z+=4){if(Math.abs(x)<8&&z<18)continue;const tile=box(3.85,.035,3.85,mat((Math.round(x/4)+Math.round(z/4))%2?0xc8bea7:0xd4c9b2),x,.045,z);tile.receiveShadow=true}
for(const [x,z] of [[-25,-12],[25,-12],[-25,27],[25,27]]){cyl(.13,.16,2.4,mats.wood,x,1.2,z);const lamp=box(.6,.5,.6,mats.gold,x,2.55,z);const light=new THREE.PointLight(0xffd69a,3,14);light.position.set(x,2.8,z);scene.add(light)}
// Square fountain
cyl(4.4,4.4,.48,mats.stone,-22,.25,17,32);
cyl(3.7,3.7,.18,mats.water,-22,.57,17,32);
cyl(.45,.65,1.4,mats.gold,-22,1.35,17,20);
const fountainWater=new THREE.Mesh(new THREE.CircleGeometry(3.65,32),mats.water);fountainWater.rotation.x=-Math.PI/2;fountainWater.position.set(-22,.68,17);scene.add(fountainWater);

// Parish church of San Juan Bautista — recognizable village landmark, stylized reconstruction
const church=new THREE.Group();scene.add(church);church.position.set(0,0,-34);
box(25,12,17,mats.cream,0,6,0,church);
box(25.5,.7,17.5,mats.roof,0,12.25,0,church);
box(12,9,.7,mats.white,0,7,-8.7,church);
const pediment=new THREE.Mesh(new THREE.ConeGeometry(8,3,3),mats.white);pediment.rotation.y=Math.PI/2;pediment.position.set(0,13,-8.7);pediment.castShadow=true;church.add(pediment);
box(3.2,5,.45,mats.wood,0,2.5,-9.12,church);
const arch=new THREE.Mesh(new THREE.TorusGeometry(1.7,.16,8,24,Math.PI),mats.gold);arch.position.set(0,4.8,-9.35);arch.rotation.z=Math.PI;church.add(arch);
for(const x of [-7,-3.5,3.5,7]){box(1.05,3.1,.4,mats.glass,x,7,-9.15,church);box(1.3,.14,.5,mats.gold,x,8.65,-9.1,church)}
// Bell tower
box(5.2,18,5.2,mats.white,8,17,-2,church);
box(5.5,.5,5.5,mats.roof,8,26.2,-2,church);
for(const x of [6.5,9.5])box(.7,3,.18,mats.glass,x,18,-4.7,church);
for(const z of [-3.5,-.5])box(.18,3,.7,mats.glass,10.7,18,z,church);
const towerTop=new THREE.Mesh(new THREE.ConeGeometry(3.8,5,4),mats.roof);towerTop.position.set(8,29,-2);towerTop.castShadow=true;church.add(towerTop);
cyl(.08,.08,3,mats.gold,8,33,-2,8,church);
// Church clock
cyl(.82,.82,.22,mats.gold,8,23.5,-4.75,24,church);
cyl(.67,.67,.24,mats.white,8,23.5,-4.9,24,church);
box(.06,.48,.05,mats.wood,8,23.7,-5.05,church);box(.38,.06,.05,mats.wood,8.17,23.5,-5.05,church);
addSolid(0,-34,29,20);

// Houses, local shops and small streets
function house(x,z,w=10,d=9,h=7,color=0xe0d1b7){
 const wall=mat(color,.92),g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 box(w,h,d,wall,0,h/2,0,g);box(w+.35,.35,d+.35,mats.roof,0,h+.17,0,g);
 box(1.7,2.8,.22,mats.wood,0,1.4,-d/2-.13,g);
 box(.12,2.25,.08,mats.gold,.58,1.4,-d/2-.27,g);
 box(1.95,.16,.35,mats.stone,0,2.95,-d/2-.2,g);
 for(const side of [-1,1]){
  const wx=side*w*.29;
  box(1.3,1.5,.18,mats.glass,wx,h*.57,-d/2-.14,g);
  box(1.48,.13,.24,mats.wood,wx,h*.57-.82,-d/2-.2,g);
  box(.16,1.72,.16,mats.wood,wx-0.82,h*.57,-d/2-.24,g);
  box(.16,1.72,.16,mats.wood,wx+0.82,h*.57,-d/2-.24,g);
  box(1.55,.14,.18,mats.wood,wx,h*.57+.86,-d/2-.23,g);
  box(1.55,.14,.18,mats.wood,wx,h*.57-.86,-d/2-.23,g);
  box(.42,.12,.32,mats.terracotta,wx,h*.57-.98,-d/2-.32,g);
 }
 box(w*.32,.16,.75,mats.wood,0,h*.66,-d/2-.35,g);
 const chimney=box(.85,1.25,.85,mats.terracotta,w*.28,h+.72,d*.18,g);
 box(1.05,.14,1.05,mats.stone,w*.28,h+1.38,d*.18,g);
 for(const bx of [-w*.32,w*.32]){box(.18,.75,.18,mats.wood,bx,.55,-d/2-.38,g)}
 addSolid(x,z,w+1,d+1);
 return g;
}
house(-28,-28,13,9,7,0xe5d6bd);house(28,-29,12,10,8,0xd5c4a4);
house(-42,2,12,10,7,0xe0c6a9);house(42,4,12,10,8,0xe8ddc8);
house(-38,35,13,11,7,0xd9c5a6);house(38,35,13,11,8,0xe4d9c4);
house(-18,48,11,10,7,0xe9d9c0);house(18,49,11,10,7,0xd9c2a2);
house(-80,-5,14,12,7,0xe5d5b9);house(82,30,14,12,8,0xd9c6a7);
function shop(x,z,labelColor=0x9c5b42){
 house(x,z,9,8,5,0xe8d8bc);
 box(5.5,2.1,.2,mat(0x5c4938),x,1.8,z-4.1);
 box(6,.38,.35,mat(labelColor),x,3.2,z-4.1);
 for(let i=0;i<3;i++)box(.8,.8,.25,mat([0x77915a,0xc28b4d,0x9d5c4b][i]),x-1.6+i*1.6,1.2,z-4.28);
}
shop(-52,-22,0x9d6644);shop(53,-22,0x577a55);shop(-57,23,0xa46d46);shop(58,23,0x597c64);

// Expanded playable village: residential streets and outer neighbourhood sectors.
// These are game-design sectors, not official administrative barrio names.
function districtRoadX(x){plane(11,205,mats.asphalt,x,.012,4);box(1.7,.16,205,mats.sidewalk,x-6.3,.08,4);box(1.7,.16,205,mats.sidewalk,x+6.3,.08,4);for(let z=-92;z<100;z+=12)box(.16,.02,3.8,mat(0xd8d4c6),x,.04,z)}
function districtRoadZ(z){plane(285,11,mats.asphalt,0,.012,z);box(285,.16,1.6,mats.sidewalk,0,.08,z-6.3);box(285,.16,1.6,mats.sidewalk,0,.08,z+6.3);for(let x=-135;x<140;x+=12)box(3.8,.02,.16,mat(0xd8d4c6),x,.04,z)}
for(const x of [-118,118])districtRoadX(x);
for(const z of [-82,88])districtRoadZ(z);
// Houses distributed across the north, south, east and west edges of the town.
const outerHomes=[
 [-145,-72,12,10,7,0xe4d5bb],[-128,-72,11,10,7,0xd7c3a2],[-103,-72,12,10,8,0xe9dcc6],
 [102,-72,12,10,7,0xe1cfb1],[128,-72,13,10,8,0xe9dcc7],[147,-72,11,10,7,0xd9c4a4],
 [-145,105,12,10,7,0xe8d8bd],[-127,105,11,10,8,0xd9c5a6],[-102,105,12,10,7,0xe4d4b8],
 [102,105,12,10,7,0xe5d6bd],[128,105,13,10,8,0xd8c4a4],[147,105,11,10,7,0xe9ddc9],
 [-145,18,11,10,7,0xdcc8aa],[-128,18,12,10,8,0xe9dcc8],[105,42,12,10,7,0xe2d1b3],[130,42,12,10,8,0xd9c5a8]
];
for(const h of outerHomes)house(...h);
// Small public sports court on the edge of the residential area.
const court=new THREE.Group();scene.add(court);court.position.set(132,0,4);
box(34,.22,22,mat(0x567b62),0,.12,0,court);box(32,.04,20,mat(0xe4dfc9),0,.25,0,court);
box(32,.035,.16,mat(0xe4dfc9),0,.28,-10,court);box(32,.035,.16,mat(0xe4dfc9),0,.28,10,court);
box(.16,.035,20,mat(0xe4dfc9),-16,.28,0,court);box(.16,.035,20,mat(0xe4dfc9),16,.28,0,court);
cyl(.08,.08,1.2,mats.gold,-12,.85,0,8,court);cyl(.08,.08,1.2,mats.gold,12,.85,0,8,court);
for(const side of [-1,1]){box(2.4,1.5,.16,mat(0xe7e0ca),side*12,2.15,-.55,court);box(.12,1.1,.12,mats.gold,side*12,1.15,-.55,court);cyl(.55,.55,.08,mat(0xe9e1c8),side*12,2.8,-.55,20,court)}
addSolid(132,4,36,24);
// Additional planted verges and trees connect the outer streets to the huerta.
for(const x of [-150,-92,92,150])for(const z of [-55,58,118])roadsideTree(x,z,.85);
const landmarks=[];
const outerDistricts=[
 {name:'Calles del norte',x:-105,z:-72,desc:'Has llegado a la zona norte del pueblo, con calles residenciales y caminos hacia la huerta.'},
 {name:'Zona oeste',x:-140,z:18,desc:'Estás recorriendo las calles del sector oeste de Alquerías.'},
 {name:'Zona este',x:142,z:42,desc:'Has llegado al sector este del pueblo y a sus espacios deportivos.'},
 {name:'Calles del sur',x:108,z:104,desc:'Estás en la zona sur, entre viviendas y caminos de la huerta.'},
 {name:'Pista deportiva',x:132,z:4,desc:'Un espacio de juego y deporte para la vida cotidiana del pueblo.'}
];
for(const l of outerDistricts){const marker=new THREE.Mesh(new THREE.TorusGeometry(1.25,.1,8,24),new THREE.MeshBasicMaterial({color:0xb8d98b}));marker.rotation.x=Math.PI/2;marker.position.set(l.x,.22,l.z);scene.add(marker);l.marker=marker}
landmarks.push(...outerDistricts);

// Irrigated huerta plots, lemon/orange trees and acequia channels
function citrusTree(x,z,scale=1,fruit=true){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.scale.setScalar(scale);
 cyl(.22,.35,2.7,mats.wood,0,1.35,0,9,g);
 for(let i=0;i<5;i++){const crown=new THREE.Mesh(new THREE.SphereGeometry(1.25,12,10),i%2?mats.leaf:mats.leaf2);crown.position.set(Math.sin(i*1.8)*.55,2.45+(i%2)*.45,Math.cos(i*1.8)*.55);crown.scale.set(1.1,.78,1);crown.castShadow=true;g.add(crown)}
 if(fruit)for(let i=0;i<8;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),mat(i%2?0xe9a332:0xf0b73d));f.position.set(Math.sin(i*2.4)*.85,2.2+(i%3)*.35,Math.cos(i*2.4)*.85);g.add(f)}
 return g;
}
for(let row=0;row<8;row++)for(let col=0;col<13;col++){
 const x=-150+col*13+(row%2)*3,z=65+row*12;
 if(Math.abs(x)<65&&z<90)continue;
 citrusTree(x,z,.72+((row+col)%3)*.08);
}
for(let i=0;i<5;i++){const x=-145+i*60;box(1,.15,125,mat(0x6da2a0),x,.015,125)}
// Orchard dirt lanes
for(let z=70;z<160;z+=24)plane(270,2,mat(0xb5a078),0,.01,z);

// Río Segura walking path and simple bridge
plane(300,7,mat(0xc3b89e),0,.03,-112);
for(const x of [-13,13])box(2.2,1.5,30,mats.stone,x,.75,-131);
box(31,.65,5.2,mats.stone,0,1.55,-132);
for(let x=-14;x<=14;x+=4){cyl(.12,.12,1.1,mats.gold,x,2.35,-134,8);cyl(.12,.12,1.1,mats.gold,x,2.35,-130,8)}
// Landmarks with plaques
function plaque(x,z,title){const p=new THREE.Group();scene.add(p);box(2.3,1.3,.18,mats.wood,x,1.15,z,p);box(2.05,1.05,.08,mats.gold,x,1.15,z-.12,p);return p}
const churchPlaque=plaque(-16,-23,'IGLESIA');
landmarks.push(
 {name:'Iglesia de San Juan Bautista',x:-8,z:-22,desc:'La iglesia parroquial es uno de los lugares históricos más reconocibles de Alquerías.'},
 {name:'Plaza Alejo Molina',x:-22,z:17,desc:'Estás en el corazón del pueblo. Aquí empieza tu recorrido por Alquerías.'},
 {name:'La huerta murciana',x:88,z:92,desc:'Los caminos de la huerta, los cítricos y las acequias forman parte del paisaje de Alquerías.'},
 {name:'Río Segura',x:20,z:-119,desc:'El río Segura discurre al norte de Alquerías, junto al paisaje de la Vega Media.'},
 {name:'Casa Torre Miralles',x:46,z:45,desc:'Este lugar recuerda el patrimonio tradicional de Alquerías.'}
);
for(const l of landmarks){const marker=new THREE.Mesh(new THREE.TorusGeometry(1.25,.1,8,24),new THREE.MeshBasicMaterial({color:0xf0d18a}));marker.rotation.x=Math.PI/2;marker.position.set(l.x,.22,l.z);scene.add(marker);l.marker=marker}

// Fine-scale village details: roof tiles, utility poles, street signs and orchard edges.
const detailMat=mat(0xd9cbb0,.95), ironMat=mat(0x3e4b43,.7);
function utilityPole(x,z){cyl(.12,.16,7,mats.wood,x,3.5,z,8);box(2.2,.12,.12,ironMat,x,6.65,z);for(const dx of [-.75,0,.75]){cyl(.035,.035,.55,ironMat,x+dx,6.95,z,6)}}
for(const [x,z] of [[-90,-38],[-90,38],[90,-38],[90,72],[-145,80],[145,80]])utilityPole(x,z);
function streetSign(x,z,rot=0){const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=rot;cyl(.07,.09,2.5,ironMat,0,1.25,0,8,g);box(2.2,.55,.12,mat(0x55745b),0,2.25,0,g);box(2.02,.37,.04,detailMat,0,2.25,-.08,g)}
streetSign(-10,-11,0);streetSign(10,44,Math.PI/2);streetSign(110,-80,Math.PI/2);streetSign(-112,88,0);
function huertaEdge(x,z){box(5,.18,.18,mats.wood,x,.55,z);for(let dx=-2;dx<=2;dx+=2)cyl(.07,.07,1.1,mats.wood,x+dx,.55,z,8)}
for(let x=-145;x<150;x+=18){huertaEdge(x,160);huertaEdge(x,62)}
for(let i=0;i<18;i++){const x=-130+i*15;const post=cyl(.045,.06,1.4,ironMat,x,.7,-102,6);box(.12,.12,.12,mat(0xe8d7a8),x,1.42,-102)}


// More village life: benches, street trees, planters, bins and warm public lighting.
const streetLights=[];
function streetLamp(x,z){
 const pole=cyl(.075,.11,4.2,mats.wood,x,2.1,z,10);
 const arm=box(.85,.09,.09,mats.gold,x+.36,4.05,z);
 const hood=cyl(.28,.2,.16,mats.gold,x+.72,3.98,z,12);
 const bulb=new THREE.PointLight(0xffd49a,0,13,2);bulb.position.set(x+.72,3.82,z);scene.add(bulb);
 streetLights.push(bulb);
}
for(const [x,z] of [[-13,-8],[13,-8],[-13,25],[13,25],[-48,-4],[48,-4],[-48,38],[48,38]])streetLamp(x,z);
function bench(x,z,rot=0){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 box(2.4,.16,.55,mats.wood,0,.62,0,g);
 box(2.4,.72,.16,mats.wood,0,1.05,-.2,g);
 for(const sx of [-.9,.9]){box(.14,.62,.14,mats.darkGreen,sx,.31,0,g);box(.14,.62,.14,mats.darkGreen,sx,.31,-.2,g)}
}
bench(-8,24,.15);bench(8,24,-.15);bench(-31,5,Math.PI/2);bench(31,5,-Math.PI/2);
function planter(x,z){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 box(1.7,.48,1.7,mats.terracotta,0,.24,0,g);
 cyl(.55,.7,.1,mats.green,0,.51,0,12,g);
 for(let i=0;i<5;i++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.38,8,7),mats.leaf2);leaf.position.set(Math.sin(i*1.25)*.35,.85+(i%2)*.12,Math.cos(i*1.25)*.35);leaf.scale.set(1,.7,1);g.add(leaf)}
}
for(const [x,z] of [[-30,-15],[30,-15],[-30,29],[30,29],[-12,4],[12,4]])planter(x,z);
function bin(x,z){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 cyl(.34,.4,.85,mat(0x536d61),0,.43,0,12,g);
 cyl(.38,.38,.12,mats.darkGreen,0,.91,0,12,g);
 box(.2,.08,.08,mats.gold,0,.93,-.36,g);
}
bin(-17,29);bin(17,-13);bin(47,11);
function roadsideTree(x,z,scale=1){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.scale.setScalar(scale);
 cyl(.2,.27,2.4,mats.wood,0,1.2,0,9,g);
 const crown=new THREE.Mesh(new THREE.SphereGeometry(1.45,12,10),mats.leaf);crown.position.y=2.65;crown.scale.set(1,.82,1);crown.castShadow=true;g.add(crown);
 const crown2=new THREE.Mesh(new THREE.SphereGeometry(.95,10,8),mats.leaf2);crown2.position.set(.65,2.9,.1);g.add(crown2);
}
for(const z of [-75,-55,55,75]){roadsideTree(-18,z,.9);roadsideTree(18,z,.9)}
for(const x of [-105,-85,85,105]){roadsideTree(x,12,1.1);roadsideTree(x,42,.95)}
// Short white crossing stripes and subtle lane edge markings.
for(let i=-3;i<=3;i++){box(.72,.025,4.5,mat(0xe4e0d1),i*1.5,.04,-10.7);box(.72,.025,4.5,mat(0xe4e0d1),i*1.5,.04,10.7)}
for(let z=-80;z<80;z+=8){box(.13,.02,3.1,mat(0xe2dfcf),-1.1,.04,z);box(.13,.02,3.1,mat(0xe2dfcf),1.1,.04,z)}


// ALQUERÍAS EXPANSION — huerta, caminos y vida cotidiana.
// Decorative reconstruction: these extra locations enrich the playable world
// without claiming survey-level accuracy for individual properties.
const ruralStone=mat(0xb9ad91,.96), irrigation=mat(0x5d9ba0,.28), cropGreen=mat(0x557c3d,.98);
const terracottaDark=mat(0x8c4c38,.94), metalGrey=mat(0x56605b,.72), canvasMat=mat(0xd8d0b8,.92);
function ruralShed(x,z,w=13,d=9,h=4.2){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 box(w,h,d,mat(0xc9b58e),0,h/2,0,g);
 box(w+.5,.35,d+.5,mats.roof,0,h+.16,0,g);
 box(3.2,3.2,.18,terracottaDark,0,1.6,-d/2-.11,g);
 box(3.45,.18,.3,mats.wood,0,3.25,-d/2-.2,g);
 for(let k=-1;k<=1;k++)box(.1,3.1,.12,mats.gold,k*1.05,1.55,-d/2-.23,g);
 box(1.1,1.5,.16,mats.glass,w*.31,2,-d/2-.12,g);
 addSolid(x,z,w+1,d+1);return g;
}
ruralShed(-165,132,15,10,4.4);
ruralShed(165,139,17,11,4.8);
function acequia(x,z,length,rot=0){
 const g=new THREE.Group();scene.add(g);g.position.set(x,.03,z);g.rotation.y=rot;
 box(.9,.22,length,ruralStone,0,.12,0,g);
 box(.55,.07,length-.3,irrigation,0,.25,0,g);
 for(const side of [-1,1])box(.13,.25,length,ruralStone,side*.39,.25,0,g);
 return g;
}
acequia(-151,112,76,Math.PI/2);acequia(-75,145,72,Math.PI/2);
acequia(78,133,78,Math.PI/2);acequia(151,90,68,0);
function cropBed(x,z,w=8,d=12){
 box(w,.12,d,mat(0x8d7955),x,.04,z);
 for(let row=-1;row<=1;row++)for(let col=-2;col<=2;col++){
  const plant=new THREE.Group();scene.add(plant);plant.position.set(x+col*w*.17,.12,z+row*d*.28);
  cyl(.035,.05,.35,mats.green,0,.17,0,6,plant);
  for(let n=0;n<3;n++){const leaf=new THREE.Mesh(new THREE.SphereGeometry(.18,7,6),cropGreen);leaf.scale.set(1.5,.35,.65);leaf.position.set((n-1)*.12,.28,(n%2?1:-1)*.1);leaf.rotation.z=(n-1)*.45;plant.add(leaf)}
 }
}
cropBed(-178,104,10,14);cropBed(-160,91,9,12);cropBed(177,111,12,14);cropBed(157,151,10,12);
function greenhouse(x,z,w=12,d=18){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 const glass=new THREE.MeshStandardMaterial({color:0xb8d4c7,transparent:true,opacity:.32,roughness:.22,metalness:.08});
 box(w,.18,d,mats.wood,0,.1,0,g);
 for(const xx of [-w/2,w/2]){const rib=new THREE.Mesh(new THREE.CylinderGeometry(w/2,w/2,d,16,1,true,0,Math.PI),glass);rib.rotation.x=Math.PI/2;rib.position.set(0,w/2+.1,0);rib.scale.set(1,.72,1);rib.castShadow=false;g.add(rib);box(.1,w*.72,.12,metalGrey,xx*.92,w*.36,0,g)}
 for(let z0=-d/2+2;z0<d/2;z0+=3)box(w-.5,.05,.05,metalGrey,0,.2,z0,g);
}
greenhouse(-178,145,12,20);greenhouse(178,88,14,22);
function irrigationWheel(x,z){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 cyl(.09,.09,2.1,metalGrey,0,1.05,0,10,g);
 const wheel=new THREE.Mesh(new THREE.TorusGeometry(1.05,.075,8,24),metalGrey);wheel.position.set(0,1.9,0);wheel.rotation.y=Math.PI/2;g.add(wheel);
 for(let i=0;i<8;i++){const spoke=box(.06,1.95,.06,metalGrey,0,1.9,0,g);spoke.rotation.z=i*Math.PI/4}
 box(1.6,.1,.1,mats.wood,0,.35,0,g);
}
irrigationWheel(-147,126);irrigationWheel(148,145);
function roadsideBench(x,z,rot=0){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 for(let i=0;i<4;i++)box(2.2,.12,.16,mats.wood,0,.7,-.24+i*.16,g);
 for(const sx of [-.85,.85]){box(.12,.65,.12,metalGrey,sx,.34,0,g);box(.12,.12,.12,metalGrey,sx,.72,-.16,g)}
}
roadsideBench(-122,-108,.2);roadsideBench(118,-108,-.2);roadsideBench(0,151,Math.PI/2);
function roadMarker(x,z,textColor=0xd6c28f){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 cyl(.07,.1,2.3,metalGrey,0,1.15,0,8,g);
 box(2.4,.62,.14,mats.wood,0,2.15,0,g);
 box(2.15,.39,.04,mat(textColor),0,2.15,-.09,g);
}
roadMarker(-136,64);roadMarker(136,64);roadMarker(0,154);
function orchardRow(x,z,count=9,spacing=5){
 for(let i=0;i<count;i++)citrusTree(x+i*spacing,z+(i%2)*.7,.58+(i%3)*.035,true);
}
orchardRow(-190,177,15,5);orchardRow(112,177,15,5);
orchardRow(-190,190,15,5);orchardRow(112,190,15,5);
// Low field walls and gates make the transition from streets to farmland legible.
for(const x of [-190,-105,105,190]){
 box(42,.48,.35,ruralStone,x,.24,198);
 for(let k=-19;k<=19;k+=3)box(.18,.8,.18,mats.wood,x+k,.4,197.7);
 box(4,.12,.18,mats.gold,x,.9,197.7);
}
// Additional small public-space details.
function bollard(x,z){cyl(.12,.16,.85,metalGrey,x,.42,z,10);cyl(.13,.13,.12,mats.gold,x,.88,z,10)}
for(const [x,z] of [[-36,-4],[-34,-4],[-32,-4],[34,31],[36,31],[38,31]])bollard(x,z);
function wallFountain(x,z){
 box(3.2,2.6,.5,ruralStone,x,1.3,z);
 box(2.3,.35,.6,mats.water,x,2.65,z-.1);
 cyl(.15,.15,.65,mats.gold,x,2.95,z-.3,12);
}
wallFountain(45,48);
const ruralLandmarks=[
 {name:'Caminos de la huerta',x:-158,z:119,desc:'Los caminos rurales conectan los campos de cultivo, las acequias y las parcelas de cítricos.'},
 {name:'Almacén agrícola',x:-165,z:132,desc:'Un pequeño almacén de aperos y herramientas para las tareas de la huerta.'},
 {name:'Invernaderos',x:178,z:88,desc:'Una zona de cultivo protegido entre caminos y parcelas agrícolas.'},
 {name:'Acequia',x:78,z:133,desc:'El agua de riego recorre las acequias que ayudan a mantener los cultivos de la huerta.'}
];
for(const l of ruralLandmarks){const marker=new THREE.Mesh(new THREE.TorusGeometry(1.15,.09,8,22),new THREE.MeshBasicMaterial({color:0x9bc88a}));marker.rotation.x=Math.PI/2;marker.position.set(l.x,.22,l.z);scene.add(marker);l.marker=marker}
landmarks.push(...ruralLandmarks);


/* EXPANSIÓN URBANA: servicios, ocio y vida de barrio */
function publicBuilding(x,z,w,d,h,wall,accent,sign){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 box(w,h,d,mat(wall,.9),0,h/2,0,g);
 box(w+.5,.4,d+.5,mat(0x9a5942),0,h+.2,0,g);
 box(w*.72,.55,.2,mat(accent,.75),0,h*.72,-d/2-.12,g);
 for(let i=0;i<Math.max(2,Math.floor(w/4));i++){
  const xx=-w*.34+i*(w*.68/(Math.max(2,Math.floor(w/4))-1));
  box(1.25,1.65,.12,mats.glass,xx,h*.43,-d/2-.13,g);
  box(1.42,.12,.18,mats.white,xx,h*.43-.88,-d/2-.18,g);
 }
 box(1.7,2.7,.18,mats.wood,0,1.35,-d/2-.14,g);
 box(w*.45,.09,.65,mats.wood,0,h*.56,-d/2-.42,g);
 const plaque=box(w*.58,.55,.12,mat(0xf0e5c9),0,h*.86,-d/2-.15,g);
 plaque.userData.label=sign;
 addSolid(x,z,w+2,d+2);
 return g;
}
publicBuilding(-218,-65,24,17,8,0xe3d5bc,0x557c61,'CENTRO EDUCATIVO');
publicBuilding(218,-65,22,17,7.5,0xe8ddc8,0x6a8b9b,'CENTRO DE SALUD');
publicBuilding(-218,12,23,18,7.5,0xd9c7a8,0xa46b47,'CENTRO SOCIAL');
publicBuilding(218,118,25,18,8,0xe7d9bd,0x8c6847,'MERCADO');
publicBuilding(-218,118,20,16,7,0xe5d6bd,0x547b55,'TALLER');
function busStop(x,z,rot=0){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=rot;
 box(5,.16,1.8,mats.sidewalk,0,.08,0,g);
 for(const xx of [-2.2,2.2])box(.12,2.5,.12,metalGrey,xx,1.25,0,g);
 box(4.8,.14,1.8,mats.wood,0,2.5,0,g);
 box(4.4,1.2,.08,mats.glass,0,1.35,-.75,g);
 box(2.2,.45,.12,mat(0x416f79),0,2.15,-.82,g);
 box(2.2,.12,.12,mats.wood,0,.85,0,g);
}
busStop(-190,-42,.2);busStop(190,72,-.3);
function playground(x,z){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 box(25,.18,19,mat(0xc9b58e),0,.09,0,g);
 box(7,.12,5,mat(0x4c9ba5),0,.2,0,g);
 for(const [xx,zz] of [[-9,-6],[9,-6],[-9,6],[9,6]]){cyl(.12,.12,2.3,mat(0x477849),xx,1.15,zz,8,g);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.1,10,8),mats.leaf);crown.position.set(xx,2.6,zz);g.add(crown)}
 for(const xx of [-3,3]){box(.12,2.5,.12,mats.wood,xx,1.25,-5,g)}
 box(6,.12,.12,mats.wood,0,2.5,-5,g);
 box(3,.18,1.2,mats.wood,0,1.1,5,g);
}
playground(-184,35);playground(185,-12);
function workshop(x,z){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 box(19,6,14,mat(0xb9ad91),0,3,0,g);box(19.5,.35,14.5,mats.roof,0,6.18,0,g);
 box(7,3.8,.2,mat(0x56605b),0,1.9,-7.12,g);
 for(const xx of [-3.1,3.1])box(.12,3.8,.25,mats.gold,xx,1.9,-7.25,g);
 box(2.4,1.6,.18,mats.glass,6,3,-7.12,g);
 addSolid(x,z,21,16);
}
workshop(185,153);
function petrolStation(x,z){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 box(25,.16,20,mat(0x777b70),0,.08,0,g);
 box(12,.25,8,mats.white,0,4.2,0,g);
 for(const xx of [-5,5])box(.25,4,.25,mats.gold,xx,2,0,g);
 box(12,.22,8,mat(0xb45d43),0,4.35,0,g);
 for(const xx of [-7,7]){box(1.1,2.5,1.1,mat(0x426e83),xx,1.25,-2,g);box(.8,.35,.08,mats.white,xx,2.2,-2.58,g)}
 addSolid(x,z,27,22);
}
petrolStation(-184,-155);
function parkArea(x,z){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 box(42,.16,30,mat(0x6e8b59),0,.08,0,g);
 for(let i=0;i<12;i++){
  const xx=-17+(i%4)*11,zz=-10+Math.floor(i/4)*10;
  cyl(.18,.24,2.8,mats.wood,xx,1.4,zz,8,g);
  const crown=new THREE.Mesh(new THREE.SphereGeometry(2.1,10,8),mats.leaf);crown.position.set(xx,3.7,zz);crown.scale.y=.8;g.add(crown);
 }
 for(let i=-1;i<=1;i++)box(3,.12,.18,mats.wood,i*5,.7,9,g);
 cyl(2.5,2.5,.22,mats.stone,0,.25,-2,24,g);
 cyl(1.9,1.9,.12,mats.water,0,.42,-2,24,g);
}
parkArea(0,177);
const civicLandmarks=[
 {name:'Centro educativo',x:-218,z:-65,desc:'Un espacio de aprendizaje y encuentro para el vecindario.'},
 {name:'Centro de salud',x:218,z:-65,desc:'Equipamiento sanitario del municipio.'},
 {name:'Centro social',x:-218,z:12,desc:'Un lugar de actividades y reuniones vecinales.'},
 {name:'Mercado',x:218,z:118,desc:'Zona comercial para la vida cotidiana del pueblo.'},
 {name:'Taller mecánico',x:185,z:153,desc:'Un taller para reparar y mantener vehículos.'},
 {name:'Gasolinera',x:-184,z:-155,desc:'Punto de servicio junto a los caminos de salida.'},
 {name:'Parque municipal',x:0,z:177,desc:'Zona verde con árboles, bancos y una pequeña fuente.'},
 {name:'Paradas de autobús',x:-190,z:-42,desc:'Parada de transporte público del barrio.'}
];
for(const l of civicLandmarks){const marker=new THREE.Mesh(new THREE.TorusGeometry(1.15,.09,8,22),new THREE.MeshBasicMaterial({color:0x9bc88a}));marker.rotation.x=Math.PI/2;marker.position.set(l.x,.22,l.z);scene.add(marker);l.marker=marker}
landmarks.push(...civicLandmarks);


// PATRIMONIO REAL DE ALQUERÍAS
// Modelos interpretativos de lugares documentados de la pedanía.
// La colocación es orientativa dentro del mapa de juego, no un levantamiento catastral.
function heritageManor(x,z,opts={}){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);
 const width=opts.width||16, depth=opts.depth||12, height=opts.height||7;
 const wall=mat(opts.wall||0xd8c6a7,.94), trim=mat(opts.trim||0xf0e4cf,.9);
 box(width,height,depth,wall,0,height/2,0,g);
 box(width+.5,.28,depth+.5,mats.roof,0,height+.14,0,g);
 // Cornice, entrance, wooden door and framed windows.
 box(width+.35,.22,.28,trim,0,height-.35,-depth/2-.13,g);
 box(2.1,3.2,.22,mats.wood,0,1.6,-depth/2-.15,g);
 box(2.35,.18,.35,mats.stone,0,3.25,-depth/2-.2,g);
 for(const side of [-1,1]){
  const wx=side*width*.27;
  box(1.45,1.8,.14,mats.glass,wx,height*.62,-depth/2-.14,g);
  for(const dx of [-.82,.82])box(.13,2,.12,mats.wood,wx+dx,height*.62,-depth/2-.22,g);
  box(1.7,.14,.16,mats.wood,wx,height*.62+1,-depth/2-.22,g);
  box(1.7,.14,.16,mats.wood,wx,height*.62-1,-depth/2-.22,g);
  box(1.65,.12,.4,mats.stone,wx,height*.62-1.08,-depth/2-.25,g);
 }
 if(opts.tower){
  const tx=width*.32;
  box(5.2,height+4,5.2,wall,tx,(height+4)/2,depth*.18,g);
  box(5.5,.3,5.5,mats.roof,tx,height+4.15,depth*.18,g);
  for(const yy of [height*.55,height+2.2]){
   box(1.1,1.6,.15,mats.glass,tx,yy,depth*.18-2.66,g);
  }
  const cap=new THREE.Mesh(new THREE.ConeGeometry(3.9,3.2,4),mats.roof);
  cap.position.set(tx,height+6,depth*.18);cap.castShadow=true;g.add(cap);
 }
 if(opts.patio){
  box(width+5,.18,2.4,mats.stone,0,.09,depth/2+2,g);
  for(const xx of [-width*.35,width*.35]){cyl(.18,.18,2.8,trim,xx,1.4,depth/2+2,g)}
 }
 addSolid(x,z,width+8,depth+8);
 return g;
}
function heritageMarker(name,x,z,desc){
 const marker=new THREE.Mesh(new THREE.TorusGeometry(1.2,.1,8,24),new THREE.MeshBasicMaterial({color:0xe9c77e}));
 marker.rotation.x=Math.PI/2;marker.position.set(x,.22,z);scene.add(marker);
 landmarks.push({name,x,z,desc,marker});
}
// Casa Torre Miralles — casa histórica con volumen de torre.
heritageManor(54,58,{width:17,depth:13,height:7.5,wall:0xd9c7a8,tower:true,patio:true});
heritageMarker('Casa Torre Miralles',54,58,'Casa Torre Miralles es uno de los inmuebles históricos destacados de Alquerías. Su modelo recrea el carácter de una casa tradicional con torre.');
// Casa Grande — gran vivienda tradicional de la pedanía.
heritageManor(-78,124,{width:21,depth:15,height:8,wall:0xe0d2b9,patio:true});
heritageMarker('Casa Grande',-78,124,'Casa Grande forma parte del patrimonio histórico señalado entre los lugares de interés de Alquerías.');
// Casa Almodóvar — vivienda histórica con fachada y patio.
heritageManor(78,116,{width:18,depth:14,height:7.5,wall:0xd8c2a2,patio:true});
heritageMarker('Casa Almodóvar',78,116,'Casa Almodóvar es otro de los edificios históricos reconocidos en Alquerías.');
// Ermita de la Virgen de la Oliva — pequeña ermita huertana azul y blanca.
{
 const g=new THREE.Group();scene.add(g);g.position.set(151,168,0);
 const blue=mat(0x668da0,.9),white=mat(0xf0eee2,.9);
 box(13,6.2,10,blue,0,3.1,0,g);
 box(13.4,.3,10.4,mats.roof,0,6.25,0,g);
 box(7,2.3,.22,white,0,7.35,-5.05,g);
 const ped=new THREE.Mesh(new THREE.ConeGeometry(4.5,2.1,3),white);
 ped.rotation.y=Math.PI/2;ped.position.set(0,7.9,-5.1);g.add(ped);
 box(2,3.5,.2,mat(0x79583b),0,1.75,-5.12,g);
 const arch=new THREE.Mesh(new THREE.TorusGeometry(1.2,.12,8,20,Math.PI),white);
 arch.position.set(0,3.8,-5.22);arch.rotation.z=Math.PI;g.add(arch);
 cyl(.55,.55,.12,white,0,5.2,-5.18,20,g);
 box(2.4,.2,.3,white,0,6.5,-5.18,g);
 for(const xx of [-4.3,4.3])box(.16,5.4,.18,white,xx,2.7,-5.16,g);
 addSolid(151,168,19,17);
}
heritageMarker('Ermita de la Virgen de la Oliva',151,168,'La ermita de la Virgen de la Oliva está ligada a la huerta de Alquerías y a la tradicional romería de La Candelaria.');
// El paseo del Segura recibe vegetación de ribera y pequeñas zonas de descanso.
for(let i=0;i<18;i++){
 const x=-138+i*16;
 roadsideTree(x,-107,.68+(i%3)*.08);
}
for(const [x,z] of [[-90,-108],[-30,-108],[35,-108],[95,-108]])roadsideBench(x,z,.1);

// Player character
const player=new THREE.Group();scene.add(player);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.38,.85,5,10),mats.player);torso.position.y=1.1;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.29,16,12),mats.skin);head.position.y=1.94;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.3,12,8,0,Math.PI*2,0,Math.PI/2),mat(0x46382f));hair.position.y=2.06;player.add(hair);
const armL=box(.17,.72,.18,mats.player,-.48,1.13,0,player),armR=box(.17,.72,.18,mats.player,.48,1.13,0,player);
const legL=box(.21,.62,.23,mats.pants,-.19,.34,0,player),legR=box(.21,.62,.23,mats.pants,.19,.34,0,player);
player.position.set(-7,0,18);

// People around the plaza
const walkers=[];
const clothing=[mat(0x8e5840),mat(0x476c56),mat(0x46647b),mat(0x9a7849),mat(0x765d7e),mat(0xb1a27f)];
function makeWalker(x,z,i){
 const g=new THREE.Group();scene.add(g);
 const b=new THREE.Mesh(new THREE.CapsuleGeometry(.28,.7,4,8),clothing[i%clothing.length]);b.position.y=.9;g.add(b);
 const h=new THREE.Mesh(new THREE.SphereGeometry(.21,12,10),mats.skin);h.position.y=1.55;g.add(h);
 const legs=[];for(const side of [-1,1]){const leg=box(.15,.5,.17,mats.pants,side*.12,.25,0,g);legs.push(leg)}
 walkers.push({g,legs,origin:new THREE.Vector3(x,0,z),phase:i*1.8,speed:.45+(i%3)*.12});
}
for(let i=0;i<10;i++)makeWalker(-26+(i%5)*13,-4+Math.floor(i/5)*19,i);

// Small parked town car
const car=new THREE.Group();scene.add(car);car.position.set(16,0,13);
box(2.05,.72,4,mat(0x9b563f,.55),0,.78,0,car);box(1.7,.7,1.9,mat(0xd9d3c3,.35),0,1.45,-.12,car);
box(1.72,.5,.08,mats.glass,0,1.5,-1.1,car);box(1.72,.5,.08,mats.glass,0,1.5,.85,car);
const wheels=[];for(const x of [-1.05,1.05])for(const z of [-1.25,1.25]){const w=cyl(.38,.38,.2,mats.pants,x,.42,z,16,car);w.rotation.z=Math.PI/2;wheels.push(w)}
addSolid(16,13,3,5);

// Light local traffic on the main village avenue.
const traffic=[];
function makeTrafficCar(x,z,color,dir,speed){
 const g=new THREE.Group();scene.add(g);g.position.set(x,0,z);g.rotation.y=dir>0?-Math.PI/2:Math.PI/2;
 const paint=mat(color,.42), glass=mat(0x9ab8bd,.22);
 box(1.9,.68,3.8,paint,0,.72,0,g);
 box(1.58,.62,1.85,glass,0,1.34,-.08,g);
 box(1.62,.12,.08,mat(0xffe6a1,.25),0,.82,-1.94,g);
 box(1.62,.12,.08,mat(0xb72d27,.3),0,.82,1.94,g);
 const rolling=[];
 for(const a of [-1,1])for(const b of [-1.18,1.18]){
  const wheel=cyl(.32,.32,.18,mats.pants,a*.98,.36,b,14,g);wheel.rotation.z=Math.PI/2;rolling.push(wheel);
 }
 traffic.push({g,dir,speed,rolling,originZ:z});
}
makeTrafficCar(-92,-4,0x557c86,1,7.2);
makeTrafficCar(78,4,0xc17a42,-1,6.1);
makeTrafficCar(-35,-8,0x687b5b,1,5.2);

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
 scene.fog.near=rainy?35:75;scene.fog.far=rainy?145:235;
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
let yaw=0,dragging=false,lastPointer=0,started=false,clockHour=8,money=120,reputation=1,missionStep=0;
let driving=false,carSpeed=0,carSteer=0;
let lastSaveAt=0;
function saveGame(force=false){if(!force&&Date.now()-lastSaveAt<1000)return;lastSaveAt=Date.now();try{localStorage.setItem('alquerias-save-v1',JSON.stringify({money,reputation,missionStep,clockHour,player:{x:player.position.x,z:player.position.z},car:{x:car.position.x,z:car.position.z,rotation:car.rotation.y}}));}catch(e){}}
function loadGame(){try{const data=JSON.parse(localStorage.getItem('alquerias-save-v1')||'null');if(!data)return;money=Number.isFinite(data.money)?data.money:money;reputation=Number.isFinite(data.reputation)?data.reputation:reputation;missionStep=THREE.MathUtils.clamp(Number(data.missionStep)||0,0,3);clockHour=Number.isFinite(data.clockHour)?data.clockHour:clockHour;if(data.player){player.position.x=THREE.MathUtils.clamp(Number(data.player.x)||0,-190,190);player.position.z=THREE.MathUtils.clamp(Number(data.player.z)||0,-190,175)}if(data.car){car.position.x=THREE.MathUtils.clamp(Number(data.car.x)||16,-190,190);car.position.z=THREE.MathUtils.clamp(Number(data.car.z)||13,-190,175);car.rotation.y=Number(data.car.rotation)||0}}catch(e){}}
loadGame();
const prompt=document.getElementById('prompt'),toast=document.getElementById('toast');
function say(text){toast.textContent=text;toast.classList.remove('hidden');clearTimeout(say.timer);say.timer=setTimeout(()=>toast.classList.add('hidden'),3200)}
function updateMission(){saveGame();const title=document.getElementById('missionTitle'),desc=document.getElementById('missionText'),bar=document.getElementById('progressBar');if(missionStep===0){title.textContent='Descubre Alquerías';desc.textContent='Pasea hasta la Plaza Alejo Molina y conoce el centro del pueblo.';bar.style.width='0%'}else if(missionStep===1){title.textContent='Visita San Juan Bautista';desc.textContent='Acércate a la iglesia parroquial y descubre su historia.';bar.style.width='35%'}else if(missionStep===2){title.textContent='Un paseo por la huerta';desc.textContent='Sigue el camino hasta los campos de cítricos.';bar.style.width='70%'}else{title.textContent='Primer día completado';desc.textContent='Ya conoces algunos rincones de Alquerías. Sigue explorando.';bar.style.width='100%'}}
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
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastPointer=e.clientX});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{if(dragging){yaw-=(e.clientX-lastPointer)*.004;lastPointer=e.clientX}});
function setNight(){clockHour=clockHour<18?21:9;applyTime()}
function applyTime(){saveGame();const night=clockHour>=19||clockHour<6,rainy=weather==='rain';scene.background.setHex(rainy?(night?0x111d2a:0x71818a):(night?0x18283a:0x9bb7ad));scene.fog.color.setHex(rainy?(night?0x1b2b38:0x788993):(night?0x263646:0x9bb7ad));scene.fog.near=rainy?35:75;scene.fog.far=rainy?145:235;sun.intensity=night?(rainy?.12:.28):(rainy?1.15:2.7);hemi.intensity=night?.55:(rainy?1.05:1.7);streetLights.forEach(light=>light.intensity=night||rainy?2.2:0);mats.asphalt.roughness=rainy?.34:.96;document.getElementById('timeLabel').textContent=String(clockHour).padStart(2,'0')+':00';document.getElementById('day').textContent=night?'NOCHE':'LUNES'}
document.getElementById('timeBtn').onclick=setNight;
document.getElementById('mapBtn').onclick=()=>document.getElementById('mapPanel').classList.remove('hidden');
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
let lastTime=0;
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
   const cx=THREE.MathUtils.clamp(nx,-190,190),cz=THREE.MathUtils.clamp(nz,-190,175);
   if(!blocked(cx,car.position.z,.9))car.position.x=cx;else carSpeed*=-.2;
   if(!blocked(car.position.x,cz,.9))car.position.z=cz;else carSpeed*=-.2;
   if(Math.abs(carSpeed)>.2)saveGame();
   wheels.forEach(w=>{w.rotation.x+=carSpeed*dt*1.8});
   const target=new THREE.Vector3(car.position.x+Math.sin(car.rotation.y)*10,6.2,car.position.z+Math.cos(car.rotation.y)*10);
   camera.position.lerp(target,.09);camera.lookAt(car.position.x,1.1,car.position.z);
   prompt.textContent='Pulsa E para bajar del coche';prompt.classList.remove('hidden');
  }else{

  const side=(keys.d||keys.arrowright||touch.right?1:0)-(keys.a||keys.arrowleft||touch.left?1:0);
  if(forward||side){const speed=dt*7;const nx=player.position.x+Math.sin(yaw)*forward*speed+Math.cos(yaw)*side*speed;const nz=player.position.z-Math.cos(yaw)*forward*speed+Math.sin(yaw)*side*speed;const cx=THREE.MathUtils.clamp(nx,-190,190),cz=THREE.MathUtils.clamp(nz,-190,175);if(!blocked(cx,player.position.z))player.position.x=cx;if(!blocked(player.position.x,cz))player.position.z=cz;saveGame();player.rotation.y=yaw+Math.atan2(side,forward)*.35;armL.rotation.x=Math.sin(now*.012)*.4;armR.rotation.x=-Math.sin(now*.012)*.4;legL.rotation.x=Math.sin(now*.012)*.55;legR.rotation.x=-Math.sin(now*.012)*.55}
  else{for(const limb of [armL,armR,legL,legR])limb.rotation.x=THREE.MathUtils.damp(limb.rotation.x,0,8,dt)}
  const camTarget=new THREE.Vector3(player.position.x+Math.sin(yaw)*9,5.3,player.position.z+Math.cos(yaw)*9);camera.position.lerp(camTarget,.085);camera.lookAt(player.position.x,1.2,player.position.z);
  const l=nearestLandmark();if(l){prompt.textContent='Pulsa E para descubrir: '+l.name;prompt.classList.remove('hidden')}else if(!driving)prompt.classList.add('hidden');
  }
 }
 if(weather==='rain'){rain.position.set(player.position.x,0,player.position.z);const p=rainGeometry.attributes.position.array;for(let i=0;i<rainCount;i++){p[i*3+1]-=dt*24;if(p[i*3+1]<.15){p[i*3+1]=26+Math.random()*10;p[i*3]=(Math.random()-.5)*95;p[i*3+2]=(Math.random()-.5)*95}}rainGeometry.attributes.position.needsUpdate=true}
 traffic.forEach(t=>{t.g.position.x+=t.dir*t.speed*dt;if(t.g.position.x>112)t.g.position.x=-112;if(t.g.position.x< -112)t.g.position.x=112;t.rolling.forEach(w=>w.rotation.x+=t.speed*dt*2.1)});
 walkers.forEach(w=>{w.phase+=dt*w.speed;w.g.position.x=w.origin.x+Math.sin(w.phase*.55)*2.1;w.g.position.z=w.origin.z+Math.cos(w.phase*.6)*1.5;w.g.rotation.y=Math.sin(w.phase*.55)*.6;w.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(w.phase*2.2+i*Math.PI)*.35)});
 landmarks.forEach(l=>{l.marker.position.y=.22+Math.sin(now*.002+l.x)*.12;l.marker.rotation.z+=dt*.5});
 fountainWater.position.y=.68+Math.sin(now*.002)*.025;
 renderer.render(scene,camera);
}
camera.position.set(-7,6,28);camera.lookAt(0,1,-12);applyTime();setStats();updateMission();requestAnimationFrame(animate);
addEventListener('beforeunload',()=>saveGame(true));
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
