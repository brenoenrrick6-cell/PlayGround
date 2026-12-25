import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9abdc0);
scene.fog = new THREE.Fog(0x9abdc0, 62, 210);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 320);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.domElement.id = 'world'; mount.prepend(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xd7f2ff, 0x3c453d, 2.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffedcc, 3.1); sun.position.set(-42, 75, 35); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -100; sun.shadow.camera.right = 100; sun.shadow.camera.top = 100; sun.shadow.camera.bottom = -100; sun.shadow.bias = -.0004; scene.add(sun);
const fill = new THREE.DirectionalLight(0x80b6c4, .55); fill.position.set(45, 28, -45); scene.add(fill);
const mat = (color, roughness=.8, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const mats = { asphalt:mat(0x303a3d), sidewalk:mat(0x9b9d91), grass:mat(0x63805e), white:mat(0xe4e0d2), dark:mat(0x1b2527,.56), glass: new THREE.MeshPhysicalMaterial({color:0x52757b,roughness:.22,metalness:.18,transparent:true,opacity:.76}), skin:mat(0xc98e69), black:mat(0x111719,.65), gold:mat(0xd4aa6d,.28,.7), red:mat(0xd35849,.45), green:mat(0x638d76,.7), police:mat(0xe3e8e4,.42), blue:mat(0x265b8c,.45), tire:mat(0x16191a,.92), lamp:mat(0xfce6b2,.26), neon:mat(0x7be6d1,.3,.2) };
const boxGeo = new THREE.BoxGeometry(1,1,1), cylGeo = new THREE.CylinderGeometry(.5,.5,1,12), sphereGeo = new THREE.SphereGeometry(1,12,10);
function addBox(parent, material, pos, scale, cast=false, receive=false){const m=new THREE.Mesh(boxGeo,material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=cast;m.receiveShadow=receive;parent.add(m);return m;}
function addSphere(parent, material, pos, scale){const m=new THREE.Mesh(sphereGeo,material);m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;parent.add(m);return m;}
function addCylinder(parent, material, pos, radius, length, sides=12, rotation=[0,0,0]){const m=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,length,sides),material);m.position.set(...pos);m.rotation.set(...rotation);m.castShadow=true;parent.add(m);return m;}

// A compact, walkable coastal district built from low-cost procedural meshes.
const ground=addBox(scene, mat(0x62765f), [0,-.55,0], [270,.7,270], false, true);
for(let lane=-2;lane<=2;lane++){
  const p=lane*40;
  addBox(scene,mats.asphalt,[p,.01,0],[12,.12,250],false,true); addBox(scene,mats.asphalt,[0,.012,p],[250,.12,12],false,true);
  for(let n=-5;n<=5;n++) for(const axis of ['x','z']){const c=axis==='x'?[p,.08,n*22]:[n*22,.08,p];addBox(scene,mat(0xd9d3b8,.9),c,axis==='x'?[.13,.025,3.8]:[3.8,.025,.13]);}
  for(const side of [-1,1]){const q=p+side*7.7;addBox(scene,mats.sidewalk,axisPos('v',q),[3,.22,250],false,true);addBox(scene,mats.sidewalk,axisPos('h',q),[250,.22,3],false,true);}
}
function axisPos(axis,q){return axis==='v'?[q,-.12,0]:[0,-.12,q];}
// Block buildings. Different rooflines, balconies and tinted window bands give the skyline depth.
const obstacles=[];
const facadeColors=[0xd9bd9e,0xb7c9c4,0xc3b39f,0x899f9d,0xe0d4bd,0x9eaaa1,0xc08c73,0xabb9c5];
const windowMats=[mat(0x385460,.28,.18),mat(0x58777a,.3,.16),mat(0x263e49,.3,.2)];
for(let gx=-2;gx<=2;gx++)for(let gz=-2;gz<=2;gz++){
 if(gx===0||gz===0)continue;
 const cx=gx*40,cz=gz*40;
 for(let j=0;j<3;j++){
  const x=cx+(j-1)*11.5,z=cz+(j%2?7:-7),w=8+((gx+gz+j+10)%3)*1.5,d=8+((gx*j+gz+20)%3)*1.2,h=12+((gx*7+gz*11+j*13+100)%5)*4;
  const color=facadeColors[Math.abs(gx*9+gz*7+j)%facadeColors.length], building=new THREE.Group();building.position.set(x,0,z);scene.add(building);obstacles.push({x,z,rx:w*.56,rz:d*.56});
  addBox(building,mat(color),[0,h/2,0],[w,h,d],true,true);
  addBox(building,mat(0x6e7774),[0,h+.25,0],[w+.3,.45,d+.3],true);
  const win=windowMats[Math.abs(gx+gz+j)%windowMats.length];
  for(let floor=1;floor<h/3;floor++)for(let col=-1;col<=1;col+=2){
   addBox(building,win,[col*w*.25,floor*2.7,w*.501],[w*.32,1.35,.055]);
   addBox(building,mat(0xd5c4a8),[col*w*.25,floor*2.7-.78,w*.505],[w*.34,.12,.1]);
  }
  for(let floor=1;floor<h/3;floor++)for(let col=-1;col<=1;col+=2)addBox(building,win,[d*.501,floor*2.7,col*d*.25],[.055,1.35,d*.32]);
  if(j===0){addBox(building,mats.dark,[0,1.3,d*.505],[2.5,2.4,.08]);addBox(building,mat(0x53736b),[0,2.6,d*.505],[3,.18,.12]);}
  if(h>22){const roof=addBox(building,mat(0x626e68),[w*.23,h+.9,-d*.1],[w*.25,1.3,d*.25],true);roof.rotation.y=.2;}
 }
}
// Palms, lamps and occasional street furniture along the main avenues.
const trunk=mat(0x745a41), palm=mat(0x40765c), pole=mat(0x454c49), bench=mat(0x765741);
for(let road=-2;road<=2;road++)for(let n=-5;n<=5;n++)for(const side of [-1,1]){
 const p=road*40+side*10.3, q=n*21+(road%2?9:0);if(Math.abs(p)>112||Math.abs(q)>112)continue;
 const x=road===0?p:q,z=road===0?q:p;
 if(n%2===0){addCylinder(scene,trunk,[x,2.2,z],.18,4.4,8);const crown=addSphere(scene,palm,[x,4.8,z],[1.35,.22,.38]);crown.rotation.y=Math.random()*3;for(let k=0;k<4;k++){const leaf=addBox(scene,palm,[x+Math.cos(k*1.57)*.8,4.7,z+Math.sin(k*1.57)*.8],[1.45,.07,.2]);leaf.rotation.y=k*1.57;leaf.rotation.z=(k%2?-.25:.25);}}
 else {addCylinder(scene,pole,[x,3,z],.09,6,8);const arm=addBox(scene,pole,[x+.42,5.75,z],[.9,.09,.09]);const bulb=addBox(scene,mats.lamp,[x+.82,5.65,z],[.32,.16,.3]);bulb.material.emissive=new THREE.Color(0xe1b76a);bulb.material.emissiveIntensity=.08;}
}
for(let i=0;i<18;i++){const x=(Math.random()-.5)*190,z=(Math.random()-.5)*190;if(Math.abs(x%40)<13||Math.abs(z%40)<13)continue;addBox(scene,bench,[x,.45,z],[2.5,.18,.55]);for(const leg of [-.8,.8])addBox(scene,pole,[x+leg,.2,z],[.12,.6,.12]);}

function makePerson(shirtColor=0x456b65, isPolice=false){
 const root=new THREE.Group(), rig=new THREE.Group();root.add(rig);scene.add(root);
 const shirt=mat(shirtColor,.82), pants=mat(isPolice?0x283947:0x30353b,.85);
 const pelvis=new THREE.Group();pelvis.position.y=1.05;rig.add(pelvis);
 addBox(pelvis,pants,[0,0,0],[.44,.32,.27],true);
 const torso=new THREE.Group();torso.position.y=.2;pelvis.add(torso);
 const body=addBox(torso,shirt,[0,.34,0],[.62,.72,.34],true);body.rotation.z=.025;
 addCylinder(torso,mats.skin,[0,.78,0],.115,.2,10);
 const head=new THREE.Group();head.position.set(0,.98,0);torso.add(head);addSphere(head,mats.skin,[0,.12,0],[.19,.24,.18]);
 addSphere(head,mat(0x302722),[0,.28,-.015],[.2,.11,.185]);
 for(const x of [-.07,.07])addSphere(head,mats.dark,[x,.14,-.158],[.025,.022,.018]);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.37,.65,0);torso.add(shoulder);addSphere(shoulder,shirt,[0,-.08,0],[.16,.16,.16]);
  addCylinder(shoulder,shirt,[0,-.28,0],.105,.43,10,[0,0,side*.08]);
  const elbow=new THREE.Group();elbow.position.set(0,-.49,0);shoulder.add(elbow);addSphere(elbow,shirt,[0,-.015,0],[.11,.12,.12]);addCylinder(elbow,shirt,[0,-.2,0],.085,.36,9);addSphere(elbow,mats.skin,[0,-.41,-.015],[.09,.1,.085]);arms.push({shoulder,elbow,side});
  const hip=new THREE.Group();hip.position.set(side*.15,-.15,0);pelvis.add(hip);addCylinder(hip,pants,[0,-.32,0],.12,.55,10);
  const knee=new THREE.Group();knee.position.set(0,-.61,0);hip.add(knee);addSphere(knee,pants,[0,0,0],[.12,.13,.13]);addCylinder(knee,pants,[0,-.27,0],.095,.48,10);addBox(knee,mats.black,[0,-.54,-.055],[.2,.12,.36],true);legs.push({hip,knee,side});
 }
 return {root,rig,pelvis,torso,head,arms,legs,phase:Math.random()*6.28,health:100,isPolice,mode:'wander',target:null,alert:0,walk:0};
}
const player=makePerson(0x2d7770);player.root.position.set(0,0,6);player.root.rotation.y=Math.PI;
const npcs=[],police=[];
for(let i=0;i<13;i++){const p=makePerson([0x48677f,0x985e4c,0x755d85,0x567b62,0xa18b62][i%5]);p.root.position.set((Math.floor(Math.random()*5)-2)*40+(Math.random()-.5)*18,0,(Math.floor(Math.random()*5)-2)*40+(Math.random()-.5)*18);p.mode='wander';npcs.push(p);}

const vehicles=[];
function makeVehicle(name='BMW M3 · Sport', kind='car', color=0x3c8782, policeCar=false){
 const root=new THREE.Group(),body=new THREE.Group();root.add(body);scene.add(root);const wheels=[];
 const isBike=kind==='bike';
 if(!isBike){
  addBox(body,mat(color,.32,.42),[0,.72,0],[1.9,.55,3.8],true);
  addBox(body,mat(color,.3,.38),[0,1.08,-.2],[1.65,.18,2.4],true);
  const cabin=addBox(body,mats.glass,[0,1.48,-.22],[1.42,.77,1.85],true);cabin.rotation.x=-.04;
  addBox(body,mat(color,.35,.3),[0,1.88,-.17],[1.5,.12,1.95],true);
  for(const x of [-.76,.76]){addBox(body,mats.dark,[x,1.48,-.21],[.045,.72,1.65]);addBox(body,mats.dark,[x,.78,-1.15],[.06,.22,.46]);}
  for(const x of [-.65,.65]){const head=addBox(body,mats.lamp,[x,.82,-1.93],[.38,.2,.04]);head.material.emissive=new THREE.Color(0xffe6aa);head.material.emissiveIntensity=.2;addBox(body,mat(0xf05e53),[x,.82,1.93],[.36,.19,.04]);}
  addBox(body,mats.dark,[0,.57,-1.96],[1.2,.12,.1]);addBox(body,mats.dark,[0,.57,1.96],[1.2,.12,.1]);
  for(const x of [-.99,.99])for(const z of [-1.25,1.25]){const wheel=new THREE.Group();wheel.position.set(x,.43,z);body.add(wheel);const tire=addCylinder(wheel,mats.tire,[0,0,0],.43,.24,16,[0,0,Math.PI/2]);addCylinder(wheel,mats.gold,[0,0,0],.23,.25,12,[0,0,Math.PI/2]);for(let k=0;k<5;k++){const spoke=addBox(wheel,mat(0xb7c2bd,.3,.65),[0,Math.cos(k*1.257)*.15,Math.sin(k*1.257)*.15],[.03,.28,.035]);spoke.rotation.x=k*1.257;}wheels.push(wheel);}
  if(policeCar){addBox(body,mats.police,[0,1.94,0],[.8,.12,.42]);for(const x of [-.26,.26]){const light=addBox(body,mat(x<0?0x2976ff:0xf04b43),[x,2.04,0],[.25,.13,.19]);light.material.emissive=new THREE.Color(x<0?0x236bff:0xff2533);light.material.emissiveIntensity=1.3;}}
 }else{
  const frame=addBox(body,mat(color,.34,.45),[0,1.03,0],[.34,.32,1.5],true);frame.rotation.x=-.1;
  addBox(body,mat(0x20292a,.45,.2),[0,1.29,-.25],[.5,.1,.72],true);
  addBox(body,mats.dark,[0,1.34,.45],[.42,.13,.46],true);
  for(const z of [-.92,.88]){const wheel=new THREE.Group();wheel.position.set(0,.48,z);body.add(wheel);addCylinder(wheel,mats.tire,[0,0,0],.48,.2,16,[0,0,Math.PI/2]);addCylinder(wheel,mats.gold,[0,0,0],.22,.21,12,[0,0,Math.PI/2]);wheels.push(wheel);}
  addBox(body,mats.lamp,[0,1.12,-.76],[.24,.12,.04]);
 }
 const v={root,body,wheels,name,kind,police:policeCar,speed:0,yaw:0,health:100,active:false,cruise:0};vehicles.push(v);return v;
}
const carA=makeVehicle('BMW M3 · Sport','car',0x2d8781),carB=makeVehicle('Nissan GT-R R35 · Sport','car',0x655a84),bikeA=makeVehicle('Yamaha R1 · Moto','bike',0xd9463d),copCar=makeVehicle('Ford Explorer · Polícia','car',0xe8e8df,true);
carA.root.position.set(5,0,0);carA.root.rotation.y=0;carB.root.position.set(-5,0,-40);carB.root.rotation.y=Math.PI/2;bikeA.root.position.set(12,0,7);bikeA.root.rotation.y=Math.PI/2;copCar.root.position.set(55,0,45);copCar.root.rotation.y=Math.PI;

const pickups=[];
for(let i=0;i<8;i++){const p=new THREE.Group(), x=[-18,18,57,-57,76,-76,18,-18][i],z=[-18,18,57,-57,-76,76,58,-58][i];p.position.set(x,.85,z);scene.add(p);const gem=addCylinder(p,mats.neon,[0,0,0],.25,.12,6,[Math.PI/2,0,0]);gem.rotation.y=Math.PI/4;const orb=addSphere(p,mat(0xa6f4db,.22,.15),[0,0,0],[.17,.17,.17]);orb.material.emissive=new THREE.Color(0x55d6aa);orb.material.emissiveIntensity=.9;pickups.push(p);}

const keys={},touch={up:false,down:false,left:false,right:false,run:false};let paused=false,inventoryOpen=false,health=100,energy=100,wanted=0,cash=2450,medkits=2,ammo=18,weapon='Mãos livres',missionCount=0,gameTime=0,toastTimer=0,fireCooldown=0,meleeCooldown=0,hitCooldown=0,damageTimer=0,fallTimer=0,respawnTimer=0,camYaw=Math.PI,targetSpeed=0;
const ui={healthNum:document.querySelector('#healthNum'),healthBar:document.querySelector('#healthBar'),energyNum:document.querySelector('#energyNum'),energyBar:document.querySelector('#energyBar'),stars:document.querySelector('#stars'),cash:document.querySelector('#cash'),speed:document.querySelector('#speed'),gear:document.querySelector('#gear'),vehicleLabel:document.querySelector('#vehicleLabel'),weaponName:document.querySelector('#weaponName'),ammo:document.querySelector('#ammo'),toast:document.querySelector('#toast'),inventory:document.querySelector('#inventory'),pause:document.querySelector('#pause'),missionTitle:document.querySelector('#missionTitle'),missionText:document.querySelector('#missionText'),missionFill:document.querySelector('#missionFill'),clock:document.querySelector('#clock'),damage:document.querySelector('#damage'),hint:document.querySelector('#hint'),reticle:document.querySelector('#centerMessage')};
function showToast(text){ui.toast.textContent=text;ui.toast.classList.add('show');toastTimer=2.2;}
function toggleInventory(force){inventoryOpen=force??!inventoryOpen;ui.inventory.classList.toggle('open',inventoryOpen);if(inventoryOpen){paused=true;keysClear();}}
function setPaused(value){paused=value;ui.pause.classList.toggle('open',paused);if(paused)keysClear();}
function keysClear(){for(const k in keys)keys[k]=false;for(const k in touch)touch[k]=false;}
function forward(yaw){return new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));}
function nearestVehicle(){let best=null,dist=5.5;for(const v of vehicles){if(v.police)continue;const d=v.root.position.distanceTo(player.root.position);if(d<dist){best=v;dist=d;}}return best;}
function enterVehicle(v){if(activeVehicle===v)return;if(activeVehicle){activeVehicle.active=false;activeVehicle.speed=0;activeVehicle=null;player.root.visible=true;player.root.position.copy(v.root.position).add(new THREE.Vector3(1.7,0,0));player.root.rotation.y=v.yaw;showToast('Você saiu do veículo');return;}
 activeVehicle=v;v.active=true;player.root.visible=false;v.speed=0;showToast(`A bordo · ${v.name}`);}
let activeVehicle=null;
function makeCop(){const c=makeVehicle('Viatura · Interceptor','car',0xe8ece9,true);c.root.position.set(player.root.position.x+28,0,player.root.position.z+32);c.yaw=Math.atan2(player.root.position.x-c.root.position.x,player.root.position.z-c.root.position.z);c.root.rotation.y=c.yaw;c.cruise=.24;const p=makePerson(0x243b52,true);p.root.visible=false;police.push(c);return c;}
function increaseWanted(amount=1){wanted=Math.min(6,wanted+amount);wanted=Math.max(1,wanted);showToast(`Nível de procura: ${wanted} estrela${wanted>1?'s':''}`);}
function fire(){if(paused||inventoryOpen||respawnTimer>0)return;if(weapon==='Mãos livres'){punch();return;}if(fireCooldown>0||ammo<=0)return;fireCooldown=.32;ammo--;ui.ammo.textContent=`${ammo} / 72`;ui.reticle.classList.add('active');setTimeout(()=>ui.reticle.classList.remove('active'),130);
 const origin=activeVehicle?activeVehicle.root.position:player.root.position;const dir=forward(activeVehicle?activeVehicle.yaw:player.root.rotation.y);let target=null,best=34;
 for(const npc of [...npcs,...police.map(p=>p.ped).filter(Boolean)]){if(!npc||npc.health<=0)continue;const delta=npc.root.position.clone().sub(origin);const dist=delta.length(),dot=delta.normalize().dot(dir);if(dot>.94&&dist<best){best=dist;target=npc;}}
 const start=origin.clone().add(new THREE.Vector3(0,1.3,0)),end=target?target.root.position.clone().add(new THREE.Vector3(0,1.2,0)):start.clone().add(dir.multiplyScalar(24));const geom=new THREE.BufferGeometry().setFromPoints([start,end]);const line=new THREE.Line(geom,new THREE.LineBasicMaterial({color:0xffe6a3,transparent:true,opacity:.8}));scene.add(line);setTimeout(()=>{scene.remove(line);geom.dispose();line.material.dispose();},90);
 if(target){target.health-=weapon==='Carabina'?48:34;target.mode=target.isPolice?'attack':'flee';target.alert=5;target.root.rotation.y=Math.atan2(origin.x-target.root.position.x,origin.z-target.root.position.z);if(target.health<=0){target.root.visible=false;target.health=0;}showToast(target.isPolice?'Viatura sob ataque!':'Alvo atingido · atenção da polícia');increaseWanted(1);}else showToast('Disparo');}
function punch(){if(meleeCooldown>0)return;meleeCooldown=.58;player.arms.forEach(a=>a.shoulder.rotation.x=-1.05);const origin=activeVehicle?activeVehicle.root.position:player.root.position,dir=forward(player.root.rotation.y);let target=null,distBest=2.6;for(const npc of npcs){if(npc.health<=0)continue;const d=npc.root.position.clone().sub(origin),dist=d.length();if(dist<distBest&&d.normalize().dot(dir)>.15){target=npc;distBest=dist;}}
 if(target){target.health-=38;target.mode=target.health<=0?'down':'flee';target.alert=3;target.root.position.addScaledVector(dir,1.3);if(target.health<=0){target.root.visible=false;target.health=0;}increaseWanted(1);showToast('Impacto · alguém chamou a polícia');}else showToast('Soco no ar');}
function useMedkit(){if(medkits<1){showToast('Sem kits médicos');return;}if(health>=100){showToast('Saúde já está cheia');return;}medkits--;health=Math.min(100,health+35);document.querySelector('#medkits').textContent=`${medkits} un.`;showToast('Kit médico usado · +35 saúde');}

window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys[e.code.toLowerCase()]=true;if(e.repeat)return;
 if(e.code==='Escape'){if(inventoryOpen)toggleInventory(false);else setPaused(!paused);}if(e.code==='KeyE')toggleInventory();if(e.code==='KeyF'){const near=nearestVehicle();if(activeVehicle)enterVehicle(activeVehicle);else if(near)enterVehicle(near);else showToast('Chegue perto de um veículo para entrar');}if(e.code==='KeyQ')punch();if(e.code==='KeyR')useMedkit();if(e.code==='Space'&&!activeVehicle&&fallTimer<=0)player.root.userData.jump=5.8;
});window.addEventListener('keyup',e=>keys[e.code.toLowerCase()]=false);
window.addEventListener('blur',keysClear);
renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0&&!e.target.closest('button'))fire();});
document.querySelector('#pauseBtn').onclick=()=>setPaused(!paused);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{toggleInventory(false);setPaused(false);});
document.querySelector('#resetBtn').onclick=()=>location.reload();
document.querySelectorAll('[data-weapon]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-weapon]').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');weapon=b.dataset.weapon;ui.weaponName.textContent=weapon;ui.ammo.textContent=weapon==='Mãos livres'?'∞':`${ammo} / 72`;showToast(`${weapon} equipado`);});
document.querySelector('[data-use="medkit"]').onclick=useMedkit;
document.querySelector('#vehicleSelect').onchange=e=>{const selected=e.target.value, bike=selected.includes('Moto')||/Africa Twin|S1000RR|Yamaha R1|XRE 300|CB 1000R|Ninja H2|CG 160|MT-09|Panigale|Sahara 300|R 1250/.test(selected), policeCar=selected.includes('Polícia'),v=activeVehicle||nearestVehicle()||carA;v.name=selected.split(' · ')[0];v.kind=bike?'bike':'car';v.police=policeCar;showToast(`Veículo selecionado · ${v.name}`);toggleInventory(false);setPaused(false);};
for(const button of document.querySelectorAll('[data-hold]')){const name=button.dataset.hold;const state={up:'up',down:'down',left:'left',right:'right'}[name];button.addEventListener('pointerdown',e=>{e.preventDefault();touch[state]=true;button.setPointerCapture(e.pointerId);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,()=>touch[state]=false);}
for(const button of document.querySelectorAll('[data-action]')){const action=button.dataset.action;button.addEventListener('pointerdown',e=>{e.preventDefault();button.classList.add('active');if(action==='fire')fire();if(action==='melee')punch();if(action==='jump')player.root.userData.jump=5.8;if(action==='run')touch.run=true;});for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,()=>{button.classList.remove('active');if(action==='run')touch.run=false;});}

const aerials=[],armored=[];
function makeHeli(){const g=new THREE.Group();scene.add(g);addBox(g,mats.police,[0,0,0],[1.8,.75,2.7],true);const cockpit=addSphere(g,mats.glass,[0,.1,-1.05],[.8,.55,.72]);addBox(g,mats.dark,[0,0,1.8],[.16,.16,2],true);addBox(g,mats.dark,[0,.92,0],[.12,.08,4.8]);const rotor=new THREE.Group();rotor.position.y=.98;g.add(rotor);addBox(rotor,mats.dark,[0,0,0],[5.3,.07,.12]);addBox(rotor,mats.dark,[0,0,0],[.12,.07,5.3]);for(const x of [-.65,.65])addCylinder(g,mats.dark,[x,-.55,.2],.06,1.7,8);const beacon=addSphere(g,mat(0xff4545,.25),[0,.4,.1],[.12,.12,.12]);beacon.material.emissive=new THREE.Color(0xff1422);beacon.material.emissiveIntensity=1.5;const h={root:g,rotor,target:null};aerials.push(h);return h;}
function makeArmored(){const g=new THREE.Group();scene.add(g);addBox(g,mat(0x536554,.55,.25),[0,.7,0],[2.5,1.15,3.8],true);addBox(g,mat(0x405147,.45,.25),[0,1.42,-.15],[1.65,.55,2],true);addCylinder(g,mat(0x3c4740),[0,1.52,-.65],.22,2.4,12,[Math.PI/2,0,0]);for(const x of [-1.25,1.25])for(const z of [-1.25,-.4,.5,1.3]){const wheel=addCylinder(g,mats.tire,[x,.42,z],.38,.22,12,[0,0,Math.PI/2]);}armored.push({root:g,speed:0});return g;}
let heli=null;
function desiredPolice(){return wanted<=0?0:wanted<=2?2:wanted<=4?4:7;}
function ensurePolice(){const target=desiredPolice();while(police.length<target)makeCop();while(police.length>target){const c=police.pop();scene.remove(c.root);}}
function setVehicleModel(selected){const old=activeVehicle||nearestVehicle()||carA;const isBike=/Moto|Africa Twin|S1000RR|Yamaha R1|XRE 300|CB 1000R|Ninja H2|CG 160|MT-09|Panigale|Sahara 300|R 1250/.test(selected),isCop=selected.includes('Polícia');const p=old.root.position.clone(),yaw=old.yaw,wasActive=old.active;scene.remove(old.root);const idx=vehicles.indexOf(old);if(idx>=0)vehicles.splice(idx,1);const colors=[0x39847c,0x535f89,0xb6493e,0xc0a150];const fresh=makeVehicle(selected.split(' · ')[0],isBike?'bike':'car',isCop?0xe8ece9:colors[Math.floor(Math.random()*colors.length)],isCop);fresh.root.position.copy(p);fresh.yaw=yaw;fresh.root.rotation.y=yaw;if(wasActive){activeVehicle=fresh;fresh.active=true;}showToast(`Veículo selecionado · ${fresh.name}`);toggleInventory(false);setPaused(false);}

document.querySelector('#vehicleSelect').onchange=e=>setVehicleModel(e.target.value);

function blocked(x,z,radius=1){return obstacles.some(o=>Math.abs(x-o.x)<o.rx+radius&&Math.abs(z-o.z)<o.rz+radius);}
function animatePerson(p,dt){p.phase+=dt*(p.walk>0?8:2);const swing=Math.sin(p.phase)*Math.min(1,p.walk)*.55;p.legs.forEach(l=>{l.hip.rotation.x=swing*l.side*-1;l.knee.rotation.x=Math.max(0,-swing*l.side)*.7;});p.arms.forEach(a=>{a.shoulder.rotation.x=swing*a.side*.72;if(p.mode==='attack'){a.shoulder.rotation.x=-.8+Math.sin(p.phase*2)*.22;a.elbow.rotation.x=-.45;}else if(p.mode==='flee'){a.shoulder.rotation.x=-.35+swing*.5;}});p.torso.rotation.z=Math.sin(p.phase*.5)*.025;p.head.rotation.y=Math.sin(p.phase*.31)*.08;}
function hitPlayer(amount){if(hitCooldown>0||respawnTimer>0)return;health=Math.max(0,health-amount);hitCooldown=.65;damageTimer=.32;ui.damage.style.opacity='.85';if(health<=0){respawnTimer=2.2;showToast('Você foi derrubado · voltando ao ponto seguro');if(activeVehicle){activeVehicle.active=false;activeVehicle=null;}player.root.visible=true;player.root.position.set(0,0,6);player.root.rotation.y=Math.PI;}}
function updatePlayer(dt){
 if(respawnTimer>0){respawnTimer-=dt;player.root.rotation.z=Math.sin(gameTime*18)*.1;if(respawnTimer<=0){health=70;player.root.rotation.z=0;showToast('De volta à cidade');}return;}
 const f=keys.w||keys.arrowup||touch.up,b=keys.s||keys.arrowdown||touch.down,l=keys.a||keys.arrowleft||touch.left,r=keys.d||keys.arrowright||touch.right,run=keys.shift||touch.run;
 if(activeVehicle){const v=activeVehicle,accel=(f?1:0)-(b?1:0);v.speed+=accel*(run?19:13)*dt;v.speed*=Math.pow(.985,dt*60);v.speed=THREE.MathUtils.clamp(v.speed,-9,run?30:23);const steering=(r?1:0)-(l?1:0);if(Math.abs(v.speed)>.3)v.yaw-=steering*Math.sign(v.speed)*Math.min(Math.abs(v.speed)/9,1)*1.65*dt;
  const dir=forward(v.yaw),next=v.root.position.clone().addScaledVector(dir,v.speed*dt);let collided=blocked(next.x,next.z,1.35)||Math.abs(next.x)>124||Math.abs(next.z)>124;
  if(collided){if(Math.abs(v.speed)>9){v.health-=Math.abs(v.speed)*.72;showToast('Colisão · veículo danificado');if(Math.abs(v.speed)>18){health-=12;fallTimer=1.3;showToast('Impacto forte · personagem lançado');v.speed*=.46;}}v.speed*=-.23;}else v.root.position.copy(next);
  v.root.rotation.y=v.yaw;v.wheels.forEach(w=>w.rotation.x-=v.speed*dt*2.7);ui.speed.textContent=`${Math.round(Math.abs(v.speed)*3.6)} `;ui.gear.textContent=v.speed>1?'D':v.speed< -1?'R':'N';ui.vehicleLabel.textContent=v.name.toUpperCase();
  for(const p of npcs){if(p.health<=0||!p.root.visible)continue;if(p.root.position.distanceTo(v.root.position)<1.9&&Math.abs(v.speed)>3){p.health=0;p.mode='down';p.root.visible=false;increaseWanted(1);showToast('Colisão com pedestre · polícia alertada');}}
  return;
 }
 if(f||b){player.root.rotation.y+=((r?1:0)-(l?1:0))*dt*2.45;}
 const direction=forward(player.root.rotation.y),speed=run&&energy>1?7.2:4.25;let amount=(f?1:0)-(b?1:0);if(run&&f&&energy>0)energy=Math.max(0,energy-18*dt);else energy=Math.min(100,energy+10*dt);
 if(f||b){const next=player.root.position.clone().addScaledVector(direction,amount*speed*dt);if(!blocked(next.x,next.z,.38)&&Math.abs(next.x)<126&&Math.abs(next.z)<126)player.root.position.copy(next);player.walk=1;}else player.walk=0;
 if(player.root.userData.jump>0&&player.root.position.y<=.01)player.root.userData.vy=player.root.userData.jump,player.root.userData.jump=0;
 player.root.userData.vy=(player.root.userData.vy||0)-16*dt;player.root.position.y+=player.root.userData.vy*dt;if(player.root.position.y<0){player.root.position.y=0;player.root.userData.vy=0;}
 if(fallTimer>0){fallTimer-=dt;player.root.rotation.z=Math.sin(gameTime*16)*.42;player.root.position.y=Math.max(0,player.root.position.y+Math.sin(gameTime*22)*.012);}else player.root.rotation.z=THREE.MathUtils.damp(player.root.rotation.z,0,6,dt);
 player.arms.forEach(a=>{if(meleeCooldown>.4)a.shoulder.rotation.x=THREE.MathUtils.damp(a.shoulder.rotation.x,-1,12,dt);else a.shoulder.rotation.x=THREE.MathUtils.damp(a.shoulder.rotation.x,0,8,dt);});
 for(const v of vehicles){if(v.police||v.speed<2)continue;if(v.root.position.distanceTo(player.root.position)<1.6){hitPlayer(Math.min(25,Math.abs(v.speed)*.7));const push=forward(v.yaw);player.root.position.addScaledVector(push,2.1);if(v.speed>18){fallTimer=1.1;player.root.userData.vy=3.5;}}}
 ui.vehicleLabel.textContent='A PÉ';ui.speed.textContent='0 ';ui.gear.textContent='—';
}
function updateNpcs(dt){for(const p of npcs){if(p.health<=0)continue;p.alert=Math.max(0,p.alert-dt);if(p.mode==='flee'||p.mode==='attack'){
 const away=p.root.position.clone().sub(player.root.position);if(away.length()>32&&p.alert<=0)p.mode='wander';else if(away.length()<24){away.y=0;away.normalize();const next=p.root.position.clone().addScaledVector(away,(p.mode==='flee'?3.4:1.6)*dt);if(!blocked(next.x,next.z,.35))p.root.position.copy(next);p.root.rotation.y=Math.atan2(-away.x,-away.z);p.walk=1;}
 }else{p.walk=Math.random()<.008?.55:0;if(p.walk){const next=p.root.position.clone().addScaledVector(forward(p.root.rotation.y),.7*dt);if(blocked(next.x,next.z,.35)||Math.random()<.01)p.root.rotation.y+=(Math.random()-.5)*2;else p.root.position.copy(next);}}
 animatePerson(p,dt);
 }
 for(const p of npcs){if(p.health<=0)continue;if(p.root.position.distanceTo(player.root.position)<1.5&&p.mode==='attack'){if(Math.random()<.035)hitPlayer(4);}}
}
function updatePolice(dt){if(wanted===0)return;ensurePolice();const playerPos=activeVehicle?activeVehicle.root.position:player.root.position;
 for(let i=0;i<police.length;i++){const c=police[i],angle=i*Math.PI*2/Math.max(1,police.length)+gameTime*.08,offset=new THREE.Vector3(Math.cos(angle)*9,0,Math.sin(angle)*9),target=playerPos.clone().add(offset),delta=target.sub(c.root.position);delta.y=0;const dist=delta.length();if(dist>1){const desired=Math.atan2(-delta.x,-delta.z);let diff=((desired-c.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;c.yaw+=THREE.MathUtils.clamp(diff,-dt*1.35,dt*1.35);c.speed=THREE.MathUtils.damp(c.speed,Math.min(19,5+dist*.23),1.2,dt);const next=c.root.position.clone().addScaledVector(forward(c.yaw),c.speed*dt);if(!blocked(next.x,next.z,1.4))c.root.position.copy(next);else c.yaw+=.9*dt;}c.root.rotation.y=c.yaw;c.wheels.forEach(w=>w.rotation.x-=c.speed*dt*2.4);
  if(dist<8&&hitCooldown<=0&&Math.random()<.025)hitPlayer(3+wanted*.5);
 }
 if(wanted>=4&&!heli)heli=makeHeli();if(wanted<4&&heli){scene.remove(heli.root);aerials.splice(aerials.indexOf(heli),1);heli=null;}
 if(heli){heli.root.position.set(playerPos.x+Math.sin(gameTime*.4)*11,13+Math.sin(gameTime*1.6)*.6,playerPos.z+Math.cos(gameTime*.4)*11);heli.root.rotation.y=gameTime*.25;heli.rotor.rotation.y+=dt*16;}
 if(wanted>=5&&armored.length===0){makeArmored();if(wanted>=6)makeArmored();}
 while(wanted<5&&armored.length){const a=armored.pop();scene.remove(a.root);}
 armored.forEach((a,i)=>{const aPos=playerPos.clone().add(new THREE.Vector3((i?1:-1)*10,0,13));const d=aPos.sub(a.root.position);d.y=0;const yaw=Math.atan2(-d.x,-d.z);a.root.rotation.y=THREE.MathUtils.damp(a.root.rotation.y,yaw,.7,dt);if(!blocked(a.root.position.x,a.root.position.z,1.7))a.root.position.addScaledVector(d.normalize(),1.1*dt);});
}

function drawMap(){const canvas=document.querySelector('#minimap'),ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,cx=w/2,cy=h/2,scale=1.35,p=activeVehicle?activeVehicle.root.position:player.root.position;ctx.clearRect(0,0,w,h);ctx.fillStyle='#25383a';ctx.fillRect(0,0,w,h);
 const startX=Math.floor((p.x-70)/40)*40,startZ=Math.floor((p.z-70)/40)*40;ctx.fillStyle='#65706a';for(let x=startX;x<p.x+70;x+=40){const sx=cx+(x-p.x)*scale;ctx.fillRect(sx-5*scale,0,10*scale,h);}for(let z=startZ;z<p.z+70;z+=40){const sz=cy+(z-p.z)*scale;ctx.fillRect(0,sz-5*scale,w,10*scale);}
 ctx.fillStyle='#45584b';for(const o of obstacles){const x=cx+(o.x-p.x)*scale,z=cy+(o.z-p.z)*scale;if(x>-12&&x<w+12&&z>-12&&z<h+12)ctx.fillRect(x-o.rx*scale,z-o.rz*scale,o.rx*2*scale,o.rz*2*scale);}
 for(const c of police){const x=cx+(c.root.position.x-p.x)*scale,y=cy+(c.root.position.z-p.z)*scale;if(x>0&&x<w&&y>0&&y<h){ctx.fillStyle='#ff7770';ctx.fillRect(x-2,y-2,4,4);}}
 for(const pck of pickups){if(!pck.visible)continue;const x=cx+(pck.position.x-p.x)*scale,y=cy+(pck.position.z-p.z)*scale;if(x>0&&x<w&&y>0&&y<h){ctx.fillStyle='#a8f0d2';ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();}}
 ctx.save();ctx.translate(cx,cy);ctx.rotate(-(activeVehicle?activeVehicle.yaw:player.root.rotation.y));ctx.fillStyle='#e7fff5';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,5);ctx.lineTo(0,3);ctx.lineTo(-5,5);ctx.closePath();ctx.fill();ctx.restore();}
let escapeTime=0;
function updateHud(dt){ui.healthNum.textContent=Math.round(health);ui.healthBar.style.width=`${health}%`;ui.energyNum.textContent=Math.round(energy);ui.energyBar.style.width=`${energy}%`;ui.stars.textContent='★'.repeat(wanted)+'☆'.repeat(6-wanted);ui.cash.textContent=`$ ${cash.toLocaleString('pt-BR')}`;ui.weaponName.textContent=weapon;if(wanted){ui.stars.style.color='#f1c66c';}else ui.stars.style.color='#65716e';
 const hour=(8+Math.floor(gameTime/34))%24,minute=Math.floor((42+gameTime*1.78)%60);ui.clock.textContent=`${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;const dayFactor=(Math.sin((gameTime/190)*Math.PI*2-Math.PI/2)+1)/2;const night=1-dayFactor;sun.position.set(Math.cos(gameTime/190*Math.PI*2)*65,20+dayFactor*65,35);sun.intensity=.22+dayFactor*3;hemi.intensity=.55+dayFactor*1.5;scene.fog.color.setRGB(.055+dayFactor*.53,.09+dayFactor*.57,.13+dayFactor*.56);scene.background.copy(scene.fog.color);renderer.toneMappingExposure=.78+dayFactor*.4;document.querySelector('#weather').textContent=night>.7?'NIGHT · 22°':dayFactor<.55?'EVENING · 23°':'CLEAR · 24°';
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)ui.toast.classList.remove('show');}if(hitCooldown>0)hitCooldown-=dt;if(fireCooldown>0)fireCooldown-=dt;if(meleeCooldown>0)meleeCooldown-=dt;if(damageTimer>0){damageTimer-=dt;if(damageTimer<=0)ui.damage.style.opacity='0';}
 if(wanted){const close=police.some(c=>c.root.position.distanceTo(player.root.position)<42);if(!close)escapeTime+=dt;else escapeTime=0;if(escapeTime>17){wanted=Math.max(0,wanted-1);escapeTime=0;showToast(wanted?'A procura diminuiu':'Você despistou a polícia');}}
 ui.missionFill.style.width=`${Math.min(100,missionCount/5*100)}%`;if(missionCount<5){ui.missionTitle.textContent='Fichas pela cidade';ui.missionText.textContent=`Encontre fichas brilhantes no distrito · ${missionCount}/5`;}else{ui.missionTitle.textContent='Distrito explorado';ui.missionText.textContent='Boa! Continue explorando e evite a polícia.';ui.missionFill.style.width='100%';}
 if(!activeVehicle){const near=nearestVehicle();if(near&&innerWidth>700)ui.hint.innerHTML='<span>F</span> entrar <span>WASD</span> mover <span>SHIFT</span> correr <span>Q</span> soco <span>E</span> mochila <span>CLIQUE</span> usar';else ui.hint.innerHTML='<span>WASD</span> mover <span>SHIFT</span> correr <span>F</span> veículo <span>Q</span> ação <span>E</span> mochila <span>CLIQUE</span> usar';}
 drawMap();}
let prev=performance.now();
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.035,(now-prev)/1000);prev=now;if(!paused){gameTime+=dt;updatePlayer(dt);updateNpcs(dt);updatePolice(dt);
 for(const p of pickups){p.rotation.y+=dt*1.6;p.position.y=.85+Math.sin(gameTime*2+p.position.x)*.13;if(p.visible&&p.position.distanceTo(player.root.position)<1.65){p.visible=false;missionCount++;cash+=250;showToast('+ $250 · ficha encontrada');if(missionCount===5){cash+=800;showToast('Objetivo concluído · bônus de $800');}}}
 for(const p of [player,...npcs])if(p.root.visible)animatePerson(p,dt);
 if(activeVehicle){const desired=activeVehicle.root.position.clone().add(new THREE.Vector3(0,4.7,9).applyAxisAngle(new THREE.Vector3(0,1,0),activeVehicle.yaw));camera.position.lerp(desired,1-Math.exp(-4.4*dt));camera.lookAt(activeVehicle.root.position.x,activeVehicle.root.position.y+1.15,activeVehicle.root.position.z);}else{const desired=player.root.position.clone().add(new THREE.Vector3(0,4.6,8.5).applyAxisAngle(new THREE.Vector3(0,1,0),player.root.rotation.y));camera.position.lerp(desired,1-Math.exp(-5.3*dt));camera.lookAt(player.root.position.x,player.root.position.y+1.22,player.root.position.z);}
 updateHud(dt);
 }renderer.render(scene,camera);}
requestAnimationFrame(loop);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
showToast('Bem-vindo a Vice City · encontre um veículo ou explore');
