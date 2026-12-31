import * as THREE from 'https://esm.sh/three@0.160.0';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.setSize(innerWidth,innerHeight);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x87c9ff);scene.fog=new THREE.Fog(0x87c9ff,55,115);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,200);camera.position.set(0,12,18);

const hemi=new THREE.HemisphereLight(0xcceaff,0x55752e,2);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xfff1c8,2.5);sun.position.set(-30,40,20);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);

const geo=new THREE.BoxGeometry(1,1,1);const mats={grass:new THREE.MeshStandardMaterial({color:0x6aa644}),dirt:new THREE.MeshStandardMaterial({color:0x80603a}),stone:new THREE.MeshStandardMaterial({color:0x777b7d}),wood:new THREE.MeshStandardMaterial({color:0x8a5a32}),leaf:new THREE.MeshStandardMaterial({color:0x3b7d32}),sand:new THREE.MeshStandardMaterial({color:0xd9c277}),bedrock:new THREE.MeshStandardMaterial({color:0x3a3a3a})};
const blocks=new Map();
function key(x,y,z){return `${x},${y},${z}`} function addBlock(x,y,z,type='grass'){
 if(blocks.has(key(x,y,z)))return;const b=new THREE.Mesh(geo,mats[type]);b.position.set(x,y,z);b.castShadow=true;b.receiveShadow=true;b.userData={type};b.userData.pos=[x,y,z];scene.add(b);blocks.set(key(x,y,z),b);
}
function h(x,z){return Math.floor(3+Math.sin(x*.23)*2+Math.cos(z*.19)*2+Math.sin((x+z)*.11)*1.5)}
for(let x=-24;x<=24;x++)for(let z=-24;z<=24;z++){const y=h(x,z);if(Math.abs(x)>21||Math.abs(z)>21){addBlock(x,y,z,'sand');continue}for(let yy=-2;yy<=y;yy++)addBlock(x,yy,z,yy===y?'grass':(yy>-2?'dirt':'stone'));}
// trees
for(const [x,z] of [[-10,-8],[9,-10],[-14,8],[13,12],[2,15]]){const y=h(x,z)+1;for(let i=0;i<4;i++)addBlock(x,y+i,z,'wood');for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=3;dy<=4;dy++)if(Math.abs(dx)+Math.abs(dz)+Math.abs(dy-3)<5)addBlock(x+dx,y+dy,z+dz,'leaf');addBlock(x,y+5,z,'leaf')}
// small house
for(let x=-3;x<=3;x++)for(let z=18;z<=22;z++)if(z===18||z===22||x===-3||x===3)addBlock(x,h(x,z)+1,z,'wood');

const clouds=[];const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.9});for(let i=0;i<18;i++){const g=new THREE.Group();for(let j=0;j<3;j++){const c=new THREE.Mesh(new THREE.BoxGeometry(4+Math.random()*4,1.2,3),cloudMat);c.position.x=j*3;c.position.y=Math.random();g.add(c)}g.position.set((Math.random()-1)*60,18+Math.random()*12,(Math.random()-1)*60);scene.add(g);clouds.push(g)}

let yaw=0,pitch=0,keys={},fly=true,canPlay=false,vy=0;
const menu=document.querySelector('#menu');document.querySelector('#play').onclick=()=>{menu.style.display='none';if(matchMedia('(pointer:fine)').matches)canvas.requestPointerLock();canPlay=true};
document.addEventListener('pointerlockchange',()=>{canPlay=menu.style.display==='none';});
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyR')camera.position.set(0,12,18)});addEventListener('keyup',e=>keys[e.code]=false);
canvas.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas){yaw-=e.movementX*.0022;pitch-=e.movementY*.0022;pitch=Math.max(-1.55,Math.min(1.55,pitch))}});
canvas.addEventListener('mousedown',e=>{if(!canPlay)return;if(e.button===0)breakBlock();if(e.button===2)placeBlock()});canvas.addEventListener('contextmenu',e=>e.preventDefault());

const ray=new THREE.Raycaster();
function targetBlock(){ray.setFromCamera(new THREE.Vector2(0,0),camera);const hits=ray.intersectObjects([...blocks.values()],false);for(const hit of hits){if(hit.distance<7)return hit}return null}
function breakBlock(){const hit=targetBlock();if(!hit)return;const p=hit.object.userData.pos;if(p[1]<-1)return;scene.remove(hit.object);blocks.delete(key(...p))}
function placeBlock(){const hit=targetBlock();if(!hit)return;const p=hit.object.position.clone().add(hit.face.normal);const dx=Math.round(p.x-camera.position.x),dy=Math.round(p.y-camera.position.y),dz=Math.round(p.z-camera.position.z);if(Math.abs(dx)<1.5&&Math.abs(dy)<2&&Math.abs(dz)<1.5)return;addBlock(p.x,p.y,p.z,'dirt')}

// touch
let touchMove={x:0,y:0};const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');let touchId=null;
stick.addEventListener('touchstart',e=>{touchId=e.changedTouches[0].identifier;e.preventDefault()},{passive:false});stick.addEventListener('touchmove',e=>{for(const t of e.touches)if(t.identifier===touchId){const r=stick.getBoundingClientRect();let x=t.clientX-(r.left+r.width/2),y=t.clientY-(r.top+r.height/2);const d=Math.hypot(x,y),m=48;if(d>m){x=x/d*m;y=y/d*m}knob.style.transform=`translate(${x}px,${y}px)`;touchMove.x=x/m;touchMove.y=y/m}e.preventDefault()},{passive:false});stick.addEventListener('touchend',()=>{touchId=null;touchMove={x:0,y:0};knob.style.transform=''});
let lookTouch=null;canvas.addEventListener('touchstart',e=>{if(e.touches.length===1){const t=e.touches[0];if(t.clientX>170)lookTouch={id:t.identifier,x:t.clientX,y:t.clientY}}},{passive:true});canvas.addEventListener('touchmove',e=>{if(!lookTouch)return;for(const t of e.touches)if(t.identifier===lookTouch.id){yaw-= (t.clientX-lookTouch.x)*.008;pitch-= (t.clientY-lookTouch.y)*.008;pitch=Math.max(-1.55,Math.min(1.55,pitch));lookTouch.x=t.clientX;lookTouch.y=t.clientY}e.preventDefault()},{passive:false});
for(const [id,code] of [['up','Space'],['down','ShiftLeft']])document.querySelector('#'+id).addEventListener('touchstart',()=>keys[code]=true,{passive:true});for(const [id,code] of [['up','Space'],['down','ShiftLeft']])document.querySelector('#'+id).addEventListener('touchend',()=>keys[code]=false);

let last=performance.now();function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;if(canPlay){const sin=Math.sin(yaw),cos=Math.cos(yaw);let mx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+touchMove.x,mz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+touchMove.y;const len=Math.hypot(mx,mz)||1;mx/=len;mz/=len;const speed=keys.ControlLeft?14:7;camera.position.x+=(cos*mx+sin*mz)*speed*dt;camera.position.z+=(-sin*mx+cos*mz)*speed*dt;if(keys.Space)camera.position.y+=speed*dt;if(keys.ShiftLeft)camera.position.y-=speed*dt;camera.position.y=Math.max(1,camera.position.y)}camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch;clouds.forEach(c=>{c.position.x+=dt*.8;if(c.position.x>70)c.position.x=-70});renderer.render(scene,camera)}requestAnimationFrame(animate);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()});
