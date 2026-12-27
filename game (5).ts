// @ts-nocheck  (typing this file is the next milestone)
import * as B from 'babylonjs';
import 'babylonjs-loaders';
import { createInput } from './input';
import { createAudio } from './audio';
import './style.css';
const $=i=>document.getElementById(i);
function fail(e){$('ov').style.display='flex';$('msg').textContent='The game could not load: '+e+'. Check your connection and reload.'}
try{
const pick=(k,n)=>(Number(localStorage.getItem(k))||0)%n;
// name, sky top, horizon, ground, sun, ambient, bend3, bend5, hill, city, night
const MAPS=[['Alpine','#2f6fc4','#cfe4f5',[.2,.38,.18],1.1,.55,.22,.09,1,0,0],['Dubai','#3b86d6','#f3ddb5',[.76,.62,.4],1.3,.55,.16,.05,.15,1,0],['Tokyo night','#03040f','#3a1d55',[.07,.07,.1],.25,.35,.2,.12,.2,1,1],['Coast','#1f78d0','#bfe9f2',[.72,.66,.45],1.2,.6,.12,.07,.6,0,0],['Wild Meadow','#4f86c9','#dce8ee',[.24,.36,.12],1.35,.6,.18,.07,.7,0,0]];
// name, acceleration, top speed, grip, nitro, width, height
const CARS=[['Red Flow',20,73,8,30,1,1,'flowing-red'],['Orange Track',22,71,10,27,1.06,.9,'orange-track'],['Silver Tail',18,80,7,32,1,.95,'silver-long'],['Slate Shark',23,76,8,34,1.05,.92,'slate-shark']];
const PAINTS=['#c81e2a','#e8431f','#1565ff','#ffc400','#10b765','#d9dee6','#7b2cff'];
const mi=pick('map',5),ci=pick('car',4),pi=pick('paint',7),M=MAPS[mi],C=CARS[ci];
const V=B.Vector3,eng=new B.Engine($('cv'),true),sc=new B.Scene(eng);
sc.fogMode=B.Scene.FOGMODE_LINEAR;sc.fogStart=180;sc.fogEnd=750;sc.fogColor=B.Color3.FromHexString(M[2]);
function tex(w,h,draw){const t=new B.DynamicTexture('t',{width:w,height:h},sc,true);draw(t.getContext());t.update();return t}
const sky=B.MeshBuilder.CreateSphere('sky',{diameter:2600,sideOrientation:B.Mesh.BACKSIDE},sc),sm=new B.StandardMaterial('sm',sc);
sm.disableLighting=true;sm.emissiveTexture=tex(64,512,g=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(.15,M[1]);q.addColorStop(.5,M[2]);q.addColorStop(1,M[2]);g.fillStyle=q;g.fillRect(0,0,64,512);g.fillStyle='#fff';if(M[10])for(let i=0;i<60;i++)g.fillRect(Math.random()*64,Math.random()*200,.6,1.5)});
sm.emissiveTexture.update(false);
sky.material=sm;sky.infiniteDistance=true;sky.applyFog=false;
const probe=new B.ReflectionProbe('p',128,sc);probe.renderList.push(sky);probe.refreshRate=B.RenderTargetTexture.REFRESHRATE_RENDER_ONCE;
const skyUrl=Object.values(import.meta.glob('../sky.{jpg,jpeg,png,webp}',{eager:true,query:'?url',import:'default'}))[0];
if(skyUrl&&!M[10]){sc.environmentTexture=new B.EquiRectangularCubeTexture(skyUrl,sc,256,false,false);const photo=new B.Texture(skyUrl,sc,false,false,B.Texture.TRILINEAR_SAMPLINGMODE,()=>{sm.emissiveTexture=photo;probe.refreshRate=B.RenderTargetTexture.REFRESHRATE_RENDER_ONCE})}
const hl=new B.HemisphericLight('h',new V(0,1,0),sc);hl.intensity=M[5]*(M[10]?1.4:1.7);hl.groundColor=M[10]?new B.Color3(.2,.15,.3):new B.Color3(.55,.52,.45);
const sun=new B.DirectionalLight('d',new V(-.5,-1,.3),sc);sun.intensity=M[4];
function mat(hex,spec=0,glow){const m=new B.StandardMaterial('m',sc);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(spec,spec,spec);m.backFaceCulling=false;m.twoSidedLighting=true;if(glow)m.emissiveColor=m.diffuseColor;return m}
function mesh(pos,idx,m,cols){const o=new B.Mesh('g',sc),d=new B.VertexData(),n=[];d.positions=pos;d.indices=idx;B.VertexData.ComputeNormals(pos,idx,n);d.normals=n;if(cols)d.colors=cols;d.applyToMesh(o);o.material=m;return o}
const N=600,HW=8,T=[];
for(let i=0;i<N;i++){const a=i/N*Math.PI*2,r=270*(1+M[6]*Math.sin(3*a)+M[7]*Math.sin(5*a));T.push({x:r*Math.cos(a),z:r*Math.sin(a),y:16+M[8]*(11*Math.sin(a)+5*Math.sin(2*a))})}
T.forEach((s,i)=>{const n=T[(i+1)%N],p=T[(i+N-1)%N],dx=n.x-p.x,dz=n.z-p.z,l=Math.hypot(dx,dz);s.tx=dx/l;s.tz=dz/l;s.nx=s.tz;s.nz=-s.tx});
const bridge=i=>i>100&&i<150,tunnel=i=>i>330&&i<385;
function strip(a,ya,b,yb,m,f=0,t=N,dash=0){const p=[],x=[],uv=[];for(let i=f;i<t;i++){if(dash&&i%6>2)continue;const k=p.length/3;for(const s of[T[i%N],T[(i+1)%N]])p.push(s.x+s.nx*a,s.y+ya,s.z+s.nz*a,s.x+s.nx*b,s.y+yb,s.z+s.nz*b);x.push(k,k+1,k+2,k+1,k+3,k+2);uv.push(0,i/6,1,i/6,0,(i+1)/6,1,(i+1)/6)}const o=mesh(p,x,m);o.setVerticesData('uv',uv);return o}
const asphalt=mat('#383d45',.15),white=mat('#e9edf2'),steel=mat(M[10]?'#ff2fa8':'#aab6c2',.6,M[10]),stone=mat('#b5aea3');stone.diffuseTexture=tex(256,256,g=>{g.fillStyle='#6d675f';g.fillRect(0,0,256,256);for(let r=0;r<8;r++)for(let c=-1;c<5;c++){const v=170+Math.random()*70;g.fillStyle=`rgb(${v},${v-6},${v-16})`;g.fillRect(c*64+(r%2)*32+2,r*32+2,60,28);for(let i=0;i<25;i++){g.fillStyle='#0002';g.fillRect(c*64+(r%2)*32+Math.random()*60,r*32+Math.random()*28,3,3)}}});stone.diffuseTexture.uScale=2;stone.diffuseTexture.vScale=3;
asphalt.diffuseColor=new B.Color3(1,1,1);asphalt.diffuseTexture=tex(256,256,g=>{g.fillStyle=M[10]?'#2a2d38':'#43474e';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){const v=40+Math.random()*60;g.fillStyle=`rgb(${v},${v},${v+5})`;g.fillRect(Math.random()*256,Math.random()*256,2,2)}g.fillStyle='#0004';g.fillRect(55,0,35,256);g.fillRect(166,0,35,256)});
const roadUrl=Object.values(import.meta.glob('../road.{jpg,jpeg,png,webp}',{eager:true,query:'?url',import:'default'}))[0];
if(roadUrl){const t=new B.Texture(roadUrl,sc);t.uScale=4;t.vScale=4;t.anisotropicFilteringLevel=8;asphalt.diffuseTexture=t}
const bump=tex(256,256,g=>{g.fillStyle='rgb(128,128,255)';g.fillRect(0,0,256,256);for(let i=0;i<7000;i++){g.fillStyle=`rgb(${90+Math.random()*76},${90+Math.random()*76},255)`;g.fillRect(Math.random()*256,Math.random()*256,3,3)}});bump.uScale=8;bump.vScale=6;asphalt.bumpTexture=bump;asphalt.specularColor=new B.Color3(.3,.3,.32);asphalt.specularPower=24;
const road=strip(-HW,0,HW,0,asphalt);road.receiveShadows=true;
const red=mat('#d8232a'),lampGlow=mat('#ffe3a0',0,1);
for(const e of[-1,1])for(let i=0;i<N;i+=4)strip(e*7.6,.04,e*8,.04,i%8?white:red,i,i+4);strip(-.15,.03,.15,.03,white,0,N,1);
for(const s of[-1,1]){strip(s*7.3,.03,s*7.6,.03,white);strip(s*HW,.6,s*HW,1.1,steel);strip(s*HW,0,s*HW,-3,stone)}
strip(-9,6,9,6,stone,330,385);strip(-9,0,-9,6,stone,330,385);strip(9,0,9,6,stone,330,385);
for(let i=333;i<385;i+=6)strip(-2,5.9,2,5.9,lampGlow,i,i+1);
for(let i=104;i<150;i+=8)for(const s of[-6,6]){const c=B.MeshBuilder.CreateCylinder('p',{height:30,diameter:2},sc);c.position.set(T[i].x+T[i].nx*s,T[i].y-15.2,T[i].z+T[i].nz*s);c.material=stone}
strip(-1.5,.04,1.5,.04,mat('#ffd12e'),0,1);
function near(x,z){let d=1e9,j=0;for(let i=0;i<N;i+=3){const q=(T[i].x-x)**2+(T[i].z-z)**2;if(q<d){d=q;j=i}}return[Math.sqrt(d),j]}
function ground(x,z){const[d,j]=near(x,z),k=Math.min(1,Math.max(0,(d-24)/110)),m=12+Math.max(0,45*Math.sin(x*.013)*Math.cos(z*.011)+25*Math.sin((x+z)*.029))+Math.max(0,Math.hypot(x,z)-380)*.45;const base=bridge(j)&&d<45?-12:T[j].y-2,far=mi===4&&Math.hypot(x,z)<125?-14:mi===3&&Math.hypot(x,z)>330?-10:T[j].y-2+(m-T[j].y+2)*M[8];return base*(1-k)+far*k+(mi===4&&d>16?Math.sin(x*.21)*Math.cos(z*.17)*1.3*Math.min(1,(d-16)/20):0)}
const G=110,S=1200,gp=[],gi=[],gc=[];
for(let r=0;r<=G;r++)for(let c=0;c<=G;c++){const x=c/G*S-S/2,z=r/G*S-S/2,y=ground(x,z);gp.push(x,y,z);const v=.85+.3*Math.random(),steep=!M[9]&&Math.abs(ground(x+7,z)-y)+Math.abs(ground(x,z+7)-y)>9,w=Math.sin(x*.05)*Math.sin(z*.043);gc.push(...((!mi||mi===4)&&y>78?[.93,.95,1,1]:steep?[.42*v,.4*v,.37*v,1]:[M[3][0]*v+w*(mi?0:.08),M[3][1]*v,M[3][2]*v,1]));if(r<G&&c<G){const a=r*(G+1)+c;gi.push(a,a+1,a+G+1,a+1,a+G+2,a+G+1)}}
const land=mesh(gp,gi,mat('#ffffff'),gc),uvs=[];for(let i=0;i<gp.length;i+=3)uvs.push(gp[i]/14,gp[i+2]/14);land.setVerticesData('uv',uvs);
land.material.diffuseTexture=tex(256,256,g=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,256,256);for(let i=0;i<6000;i++){const v=150+Math.random()*105;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*256,Math.random()*256,2,5)}});
function scatter(m,count,min,lift,sMin,tall=0){const a=[];let seed=count;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;while(a.length<count*16){const x=rnd()*900-450,z=rnd()*900-450;if(near(x,z)[0]<min)continue;const s=sMin+rnd(),sy=s*(1+rnd()*tall);a.push(...B.Matrix.Compose(new V(s,sy,s),B.Quaternion.FromEulerAngles(0,rnd()*6,0),new V(x,ground(x,z)+lift*sy,z)).toArray())}inst(m,a)}
function inst(m,a){const g=[...Array(12)].map(()=>[]);for(let i=0;i<a.length;i+=16)g[Math.floor((Math.atan2(a[i+14],a[i+12])+Math.PI)/6.2832*12)%12].push(...a.slice(i,i+16));
g.forEach(q=>{if(!q.length)return;const c=m.clone('i');c.makeGeometryUnique();c.thinInstanceSetBuffer('matrix',new Float32Array(q),16);c.thinInstanceRefreshBoundingInfo();(inst.far||(inst.far=[])).push(c)});m.setEnabled(false)}
let tp=[],ti=[],tc=[];
function tri(a,b,c,ca,cb,cc){const k=tp.length/3;tp.push(...a,...b,...c);tc.push(...ca,1,...cb,1,...cc,1);ti.push(k,k+1,k+2)}
const bark=[.22,.14,.08];for(let i=0;i<5;i++){const a=i*1.2566,b=a+1.2566;tri([Math.cos(a)*.35,0,Math.sin(a)*.35],[Math.cos(b)*.35,0,Math.sin(b)*.35],[0,4,0],bark,bark,bark)}
for(let t=0;t<6;t++){const y=1.6+t*1.25,r=2.8-t*.38;for(let i=0;i<14;i++){const at=j=>{const a=(j+t*.5)/14*6.283,q=r*(j%2?.6:1);return[Math.cos(a)*q,y-(j%2?0:.35),Math.sin(a)*q]},tip=j=>j%2?[.08,.22,.12]:[.2,.4,.18];tri(at(i),at(i+1),[0,y+1.9,0],tip(i),tip(i+1),[.05,.16,.1])}}
const pine=mesh(tp,ti,mat('#ffffff'),tc);
if(!M[9]){for(const[hex,count,size]of mi===4?[]:[['#5d7f35',3500,.8],[mi?'#d9c27a':'#d8649a',900,.55],['#f2f0e4',600,.45]]){
const bp=[],bi=[];for(let i=0;i<7;i++){const a=i*.9,c=Math.cos(a)*.5,d=Math.sin(a)*.5,k=bp.length/3;bp.push(c-.09,0,d,c+.09,0,d,c*1.7,.6+(i%3)*.25,d*1.7);bi.push(k,k+1,k+2)}
const tuft=mesh(bp,bi,mat(hex)),a=[];tuft.material.emissiveColor=tuft.material.diffuseColor.scale(.25);
for(let i=0;i<count;i++){const q=T[Math.floor(Math.random()*N)],d=(Math.random()<.5?-1:1)*(9.5+Math.random()*20),x=q.x+q.nx*d+Math.random()*4,z=q.z+q.nz*d+Math.random()*4;if(near(x,z)[0]<9.5)continue;const k=size*(.7+Math.random());a.push(...B.Matrix.Compose(new V(k,k,k),B.Quaternion.FromEulerAngles(0,i,0),new V(x,ground(x,z),z)).toArray())}
inst(tuft,a)}
const mp=[],mx=[],mc=[],R=96;for(let i=0;i<=R;i++){const a=i/R*6.283,n=i%R,top=90+70*Math.abs(Math.sin(n*.4))+45*Math.abs(Math.sin(n*1.13))+(n*37%29);for(const[r,y,c]of[[600,-20,[.25,.38,.3]],[680,top*.55,[.36,.4,.46]],[760,top,mi&&mi<4?[.55,.5,.45]:[.95,.97,1]]]){mp.push(Math.cos(a)*r,y,Math.sin(a)*r);mc.push(...c,1)}if(i<R)for(const j of[0,1]){const k=i*3+j;mx.push(k,k+3,k+1,k+1,k+3,k+4)}}
const peaks=mesh(mp,mx,mat('#ffffff'),mc);peaks.convertToFlatShadedMesh();peaks.material.fogEnabled=false}if(M[9]){pine.setEnabled(false);const tw=B.MeshBuilder.CreateBox('tw',{width:14,depth:14,height:30},sc),tm=mat(M[10]?'#1a1c30':'#9fb8cc',.8),w=tex(128,256,g=>{g.fillStyle='#000';g.fillRect(0,0,128,256);for(let y=6;y<250;y+=14)for(let x=6;x<120;x+=16)if(Math.random()<.55){g.fillStyle=M[10]?['#ffd27a','#6fe8ff','#ff5fc0'][x%3]:'#35566f';g.fillRect(x,y,9,8)}});tm.emissiveTexture=w;tw.material=tm;scatter(tw,170,30,15,.6,2.5)}else if(mi!==4)scatter(pine,mi?300:1500,12,-.3,.6,.5);else{pine.setEnabled(false);
// alpha-masked foliage painted in code
function leafMat(draw){const t=tex(256,256,draw);t.hasAlpha=true;const m=mat('#ffffff');m.diffuseTexture=t;m.emissiveColor=new B.Color3(.2,.22,.14);m.twoSidedLighting=false;return m}
const dots=(hues,n,w,h)=>g=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*115,y=128+Math.sin(a)*r;g.fillStyle=hues[y<100?2:y<160?1:0];g.beginPath();g.ellipse(128+Math.cos(a)*r,y,w,h,Math.random()*3,0,6.283);g.fill()}};
function cards(list,m){const p=[],x=[],uv=[],nr=[];for(const[cx,cy,cz,w,h,a]of list){const k=p.length/3,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2;p.push(cx-dx,cy,cz-dz,cx+dx,cy,cz+dz,cx-dx,cy+h,cz-dz,cx+dx,cy+h,cz+dz);uv.push(0,0,1,0,0,1,1,1);for(let i=0;i<4;i++)nr.push(0,1,0);x.push(k,k+1,k+2,k+1,k+3,k+2)}const o=mesh(p,x,m);o.setVerticesData('uv',uv);o.setVerticesData('normal',nr);return o}
const leaves=leafMat(dots(['#24451c','#3f6b26','#7b9c38'],750,9,5)),crown=[];
for(let i=0;i<14;i++){const a=i*2.4,r=i<4?.6:2.1;crown.push([Math.cos(a)*r,3+(i%5)*.95,Math.sin(a)*r,3.6,3.2,a+1.57])}
const oak=cards(crown,leaves),trunk=B.MeshBuilder.CreateCylinder('tr',{height:5,diameterTop:.3,diameterBottom:.7,tessellation:6},sc);trunk.position.y=2.5;trunk.bakeCurrentTransformIntoVertices();trunk.material=mat('#4a3522');
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,woods=[],shade=[];
while(woods.length<520*16){const x=rnd()*800-400,z=rnd()*800-400,h0=Math.hypot(x,z);if(near(x,z)[0]<13||h0<135)continue;const k=.7+rnd()*.8,y=ground(x,z),q=B.Quaternion.FromEulerAngles(0,rnd()*6,0);woods.push(...B.Matrix.Compose(new V(k,k,k),q,new V(x,y-.2,z)).toArray());shade.push(...B.Matrix.Compose(new V(k,1,k),q,new V(x,y+.25,z)).toArray())}
inst(oak,woods);inst(trunk,woods);
// soft contact shading under trees
const ao=B.MeshBuilder.CreateGround('ao',{width:7,height:7},sc),am=mat('#000000');am.opacityTexture=tex(64,64,g=>{const r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#000b');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,64,64)});am.disableLighting=true;ao.material=am;inst(ao,shade);
const blades=(flower)=>g=>{for(let i=0;i<70;i++){const x=20+Math.random()*216,tx=x+Math.random()*50-25,ty=30+Math.random()*150;g.strokeStyle=['#3e5c1e','#6f8a2c','#a8a24a'][i%3];g.lineWidth=4;g.beginPath();g.moveTo(x,256);g.quadraticCurveTo(x,(256+ty)/2,tx,ty);g.stroke();if(flower&&i%2){g.fillStyle=flower;for(let k=0;k<5;k++){g.beginPath();g.arc(tx+Math.random()*10-5,ty+k*8,5,0,6.3);g.fill()}}}};
const cross=[0,1.05,2.1].map(a=>[0,0,0,1.8,1.2,a]);
for(const[m,count,far,big]of[[leafMat(blades()),2600,24,1],[leafMat(blades('#e0609c')),700,26,1],[leafMat(blades('#f5f1e6')),450,22,.8],[leaves,350,45,1.6]]){const t=cards(cross,m),a=[];while(a.length<count*16){const q=T[Math.floor(rnd()*N)],d=(rnd()<.5?-1:1)*(10+rnd()*far),x=q.x+q.nx*d+rnd()*5,z=q.z+q.nz*d+rnd()*5;if(near(x,z)[0]<10)continue;const k=big*(.6+rnd()*.8);a.push(...B.Matrix.Compose(new V(k,k,k),B.Quaternion.FromEulerAngles(0,rnd()*6,0),new V(x,ground(x,z)-.1,z)).toArray())}inst(t,a)}
const lake=B.MeshBuilder.CreateDisc('lake',{radius:135,tessellation:48},sc),lm=mat('#12a3a8',1);lake.rotation.x=Math.PI/2;lake.position.y=-4;lm.reflectionTexture=probe.cubeTexture;probe.cubeTexture.level=.5;lake.material=lm;
// light shafts
const sm2=mat('#000000');sm2.disableLighting=true;sm2.emissiveColor=new B.Color3(1,.9,.65);sm2.opacityTexture=tex(64,256,g=>{const r=g.createLinearGradient(0,0,64,0);r.addColorStop(0,'#0000');r.addColorStop(.5,'#fff2');r.addColorStop(1,'#0000');g.fillStyle=r;g.fillRect(0,0,64,256)});sm2.alphaMode=B.Engine.ALPHA_ADD;
for(let i=20;i<N;i+=55){const q=T[i],b=B.MeshBuilder.CreatePlane('ray',{width:7,height:45},sc);b.position.set(q.x+q.nx*16,q.y+18,q.z+q.nz*16);b.rotation.set(0,Math.atan2(q.tx,q.tz),.55);b.material=sm2}}
if(mi===3){const sea=B.MeshBuilder.CreateGround('sea',{width:2400,height:2400},sc);sea.position.y=-3;sea.material=mat('#0d6f9c',.9)}
const rock=B.MeshBuilder.CreatePolyhedron('r',{type:2,size:1.4},sc);rock.material=stone;if(!M[9])scatter(rock,180,14,.5,.4);else rock.setEnabled(false);
// Lofted car body: each section is [z, half width, floor, deck]
function along(m,step,d,sc1){const a=[];for(let i=0;i<N;i+=step){if(bridge(i)||tunnel(i))continue;const q=T[i],e=(i/step)%2?1:-1;a.push(...B.Matrix.Compose(new V(sc1,sc1,sc1),B.Quaternion.FromEulerAngles(0,Math.atan2(q.tx,q.tz)+(e>0?0:Math.PI),0),new V(q.x+q.nx*d*e,q.y,q.z+q.nz*d*e)).toArray())}inst(m,a)}
if(mi===1||mi===3){tp=[];ti=[];tc=[];const w=[.4,.28,.16],g=[.12,.42,.18],l=[.35,.6,.2];for(let i=0;i<5;i++){const a=i*1.2566,b=a+1.2566;tri([Math.cos(a)*.3,-1,Math.sin(a)*.3],[Math.cos(b)*.3,-1,Math.sin(b)*.3],[0,7,0],w,w,w)}
for(let i=0;i<9;i++){const a=i*.698,c=Math.cos(a),d=Math.sin(a),m1=[c*1.8,7.6,d*1.8],e=[c*3.8,5.9,d*3.8];tri([0,7,0],[m1[0]-d*.7,m1[1],m1[2]+c*.7],e,g,g,l);tri([0,7,0],e,[m1[0]+d*.7,m1[1],m1[2]-c*.7],g,l,g)}along(mesh(tp,ti,mat('#ffffff'),tc),7,12,1)}
if(M[9]){const post=B.MeshBuilder.CreateBox('lp',{width:.25,height:6,depth:.25},sc),head=B.MeshBuilder.CreateBox('lh',{width:2,height:.2,depth:.5},sc);post.position.y=3;post.bakeCurrentTransformIntoVertices();head.position.set(-.9,6,0);head.bakeCurrentTransformIntoVertices();post.material=steel;head.material=lampGlow;along(post,10,9.5,1);along(head,10,9.5,1)}
if(mi&&mi<4){const h1=[0,220,160,45][mi],l=B.MeshBuilder.CreateCylinder('lm',{height:h1,diameterBottom:h1/6,diameterTop:mi===3?5:.5,tessellation:mi===2?4:10},sc);l.position.set(0,h1/2,0);l.material=mat(['','#bcd4ea','#e8402a','#f4f1ea'][mi],.7,mi===2)}
{const q=T[0],yaw=Math.atan2(q.tx,q.tz),dark2=mat('#16181f',.4);for(const[w,h2,o,yy,m2]of[[.6,8,-9,4,dark2],[.6,8,9,4,dark2],[18.6,1.4,0,8,red]]){const b2=B.MeshBuilder.CreateBox('g',{width:w,height:h2,depth:.6},sc);b2.position.set(q.x+q.nx*o,q.y+yy,q.z+q.nz*o);b2.rotation.y=yaw;b2.material=m2}}
{const post=B.MeshBuilder.CreateBox('po',{width:.16,height:1.2,depth:.16},sc);post.position.y=.6;post.bakeCurrentTransformIntoVertices();post.material=steel;
const a=[];for(let i=0;i<N;i+=2)for(const e of[-8.05,8.05]){const q=T[i];a.push(...B.Matrix.Translation(q.x+q.nx*e,q.y,q.z+q.nz*e).toArray())}inst(post,a)}
function sign(w,h,draw){const m=mat('#ffffff');m.diffuseTexture=tex(512,128,draw);m.emissiveColor=new B.Color3(.55,.55,.55);const o=B.MeshBuilder.CreatePlane('sg',{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},sc);o.material=m;return o}
const arrow=sign(5,1.3,g=>{g.fillStyle='#ffc400';g.fillRect(0,0,512,128);g.fillStyle='#111';for(let x=40;x<460;x+=110){g.beginPath();g.moveTo(x,14);g.lineTo(x+55,64);g.lineTo(x,114);g.lineTo(x+40,114);g.lineTo(x+95,64);g.lineTo(x+40,14);g.fill()}});
const board=sign(14,3.5,g=>{const q=g.createLinearGradient(0,0,512,0);q.addColorStop(0,'#ff2f6d');q.addColorStop(1,'#2a5bff');g.fillStyle=q;g.fillRect(0,0,512,128);g.fillStyle='#fff';g.font='italic bold 70px sans-serif';g.fillText('VELOCITY',90,90)});
for(let i=30;i<N;i+=12){const q=T[i],n=T[(i+10)%N],bend=q.tx*n.tz-q.tz*n.tx;if(Math.abs(bend)<.25||tunnel(i))continue;const o=arrow.clone('a'),e=bend>0?-10:10;o.position.set(q.x+q.nx*e,q.y+1.6,q.z+q.nz*e);o.rotation.y=Math.atan2(q.tx,q.tz)+(bend>0?-1:1)*1.2;if(bend<0)o.scaling.x=-1}
for(let i=60;i<N;i+=110){if(tunnel(i)||bridge(i))continue;const q=T[i],o=board.clone('b');o.position.set(q.x+q.nx*13,q.y+4,q.z+q.nz*13);o.rotation.y=Math.atan2(q.tx,q.tz)+.9}
arrow.setEnabled(false);board.setEnabled(false)
const groups=new Map();for(const m of sc.meshes.slice()){if(!m.isEnabled()||m===sky||m.hasThinInstances||!m.material||!m.getTotalVertices())continue;if(!groups.has(m.material))groups.set(m.material,[]);groups.get(m.material).push(m)}
groups.forEach(list=>{if(list.length>1)try{B.Mesh.MergeMeshes(list,true,true).freezeWorldMatrix()}catch(e){console.warn(e)}});
const panels=[];
const car=new B.TransformNode('car',sc),body=new B.TransformNode('b',sc);body.parent=car;
function loft(sec,m){sec=sec.map(([z,w,b,t])=>[z,w*C[5],b,b+(t-b)*C[6]]);const p=[],x=[],n=8;for(const[z,w,b,t]of sec)for(const[u,v]of[[-.85,b],[-1,b+.18],[-.95,t-.08],[-.6,t],[.6,t],[.95,t-.08],[1,b+.18],[.85,b]])p.push(u*w,v,z);for(let s=0;s<sec.length-1;s++)for(let i=0;i<n;i++){const a=s*n+i,c=s*n+(i+1)%n;x.push(a,c,a+n,c,c+n,a+n)}for(const o of[0,(sec.length-1)*n])for(let i=1;i<n-1;i++)x.push(o,o+i,o+i+1);const q=mesh(p,x,m);q.convertToFlatShadedMesh();q.parent=body;panels.push(q);return q}
const paint=mat(PAINTS[pi],1);paint.specularPower=128;paint.reflectionTexture=probe.cubeTexture;probe.cubeTexture.level=.5;
loft([[-2.3,.86,.38,.82],[-1.95,1.06,.25,1.02],[-1.45,1.11,.45,1.05],[-.9,.97,.22,.86],[0,.9,.22,.77],[.8,.97,.22,.79],[1.45,1.09,.45,.87],[1.95,1,.22,.65],[2.42,.68,.18,.38]],paint);
const glass=mat('#10202f',1);glass.reflectionTexture=probe.cubeTexture;
loft([[-1.6,.5,.85,.96],[-.8,.7,.82,1.27],[-.15,.7,.75,1.32],[.4,.62,.75,1.18],[1.15,.55,.7,.81]],glass);
const box=(w,h,d,x,y,z,m)=>{const q=B.MeshBuilder.CreateBox('k',{width:w,height:h,depth:d},sc);q.position.set(x,y,z);q.material=m;q.parent=body;return q};
const dark=mat('#111318',.2),tail=mat('#c00010',0,1),flame=mat('#4fc8ff',0,1);
box(2.1,.07,.45,0,1.17,-2.05,dark);for(const x of[-.65,.65]){box(.08,.35,.2,x,.98,-2.05,dark);box(.5,.1,.06,x,.7,-2.27,tail);box(.35,.08,.1,x*.7,.43,2.34,white)}
const carbon=mat('#0b0c10',.5),chrome=mat('#c9d2dc',1);
box(1.7,.06,.5,0,.2,2.3,carbon);for(const e of[-1,1]){box(.12,.14,1.9,e*.98,.24,0,carbon);box(.3,.12,.18,e*1.02,.98,.75,paint);box(.06,.22,.5,e*.3,.3,-2.3,carbon);box(.2,.12,.08,e*.65,.42,-2.33,chrome);box(.04,.03,1.2,e*.45,[.84,.88,.8,.84][ci]*C[6],1.55,carbon)}
if(ci===1)box(.07,.3,1.3,0,1.18,-1.4,paint);if(ci===2)box(.9,.14,.9,0,1.5,-.3,carbon);
const fl=[-.4,.4].map(x=>{const q=B.MeshBuilder.CreateCylinder('f',{height:1.3,diameterTop:.28,diameterBottom:0,tessellation:8},sc);q.rotation.x=Math.PI/2;q.position.set(x,.45,-2.9);q.material=flame;q.parent=body;return q});
const wheels=[];
for(const[x,z]of[[-1,1.45],[1,1.45],[-1,-1.45],[1,-1.45]]){const h=new B.TransformNode('h',sc),sp=new B.TransformNode('s',sc);h.parent=car;h.position.set(x,.38,z);sp.parent=h;
for(const[d,w,m]of[[.76,.38,dark],[.46,.4,steel]]){const c=B.MeshBuilder.CreateCylinder('w',{diameter:d,height:w,tessellation:18},sc);c.rotation.z=Math.PI/2;c.material=m;c.parent=sp}
for(const a of[0,.628,1.257,1.885,2.513]){const k=B.MeshBuilder.CreateBox('sp',{width:.43,height:.45,depth:.05},sc);k.rotation.x=a;k.material=dark;k.parent=sp}
wheels.push({h,sp,front:z>0})}
const cam=new B.FreeCamera('c',new V(0,30,0),sc);cam.minZ=.3;cam.maxZ=1600;
const{K,P}=createInput();
const audio=createAudio();
const shadow=new B.ShadowGenerator(1024,sun);shadow.usePoissonSampling=true;car.getChildMeshes().forEach(o=>shadow.addShadowCaster(o));
const fx2=new B.DefaultRenderingPipeline('fx',true,sc,[cam]);fx2.fxaaEnabled=true;fx2.bloomEnabled=true;fx2.bloomThreshold=.85;fx2.bloomWeight=.35;fx2.bloomScale=.5;
fx2.imageProcessing.contrast=1.2;fx2.imageProcessing.toneMappingEnabled=true;fx2.imageProcessing.toneMappingType=1;fx2.imageProcessing.exposure=1.45;const cc=new B.ColorCurves();cc.globalSaturation=45;fx2.imageProcessing.colorCurves=cc;fx2.imageProcessing.colorCurvesEnabled=true;fx2.sharpenEnabled=true;fx2.sharpen.edgeAmount=.25;fx2.imageProcessing.vignetteEnabled=true;fx2.imageProcessing.vignetteWeight=.8;
const dot=tex(32,32,g=>{const q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,32,32)});dot.hasAlpha=true;
const smoke=new B.ParticleSystem('s',200,sc),tailPos=new V(0,.3,0);smoke.particleTexture=dot;smoke.emitter=tailPos;smoke.minSize=.5;smoke.maxSize=1.8;smoke.minLifeTime=.2;smoke.maxLifeTime=.6;smoke.color1=new B.Color4(.8,.8,.85,.4);smoke.color2=new B.Color4(.6,.6,.65,.3);smoke.minEmitBox=new V(-1,0,-.3);smoke.maxEmitBox=new V(1,0,.3);smoke.emitRate=0;smoke.blendMode=B.ParticleSystem.BLENDMODE_STANDARD;smoke.start();
const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:center';
for(const[key,list,label]of[['map',MAPS,'Map: '+M[0]],['car',CARS,'Car: '+C[0]],['paint',PAINTS,pi?'Paint '+pi:'Paint: original']]){const b=document.createElement('button');b.textContent=label+' ▸';if(key==='paint')b.style.background=PAINTS[pi];b.onclick=()=>{localStorage.setItem(key,String((pick(key,list.length)+1)%list.length));location.reload()};row.appendChild(b)}
$('ov').insertBefore(row,$('go'));
let rig=null,spin=0;const glbPaint=[];
const files=import.meta.glob('../*.glb',{eager:true,query:'?url',import:'default'}),key=Object.keys(files).find(k=>k.includes(C[7]));
const note=document.createElement('small');note.textContent=key?'Loading '+C[0]+'…':C[7]+' GLB not found, using built-in car';$('ov').appendChild(note);
if(key){const builtIn=car.getChildMeshes();B.SceneLoader.ImportMeshAsync('','',files[key],sc).then(res=>{
sc.environmentTexture=sc.environmentTexture||probe.cubeTexture;
res.meshes[0].parent=car;
const all=[...res.meshes,...res.transformNodes],get=n=>all.find(o=>o.name===n);
builtIn.forEach(o=>{o.isVisible=false;shadow.removeShadowCaster(o,false)});
const hubs=[];for(const lod of['','_LOD1'])for(const id of['FL','FR','RL','RR']){const hub=get('Hub_'+id+lod),wh=get('Wheel_'+id+lod);if(!hub||!wh)continue;const sp=new B.TransformNode('spin',sc);sp.parent=hub;wh.parent=sp;hub.rotationQuaternion=null;hubs.push({hub,sp,front:id[0]==='F'})}
const parts=n=>{const o=get(n);return o?[o,...o.getChildMeshes()].filter(m=>m.getTotalVertices&&m.getTotalVertices()>0):[]};
for(const n of['Body','Bonnet','Front_Bumper','Rear_Bumper'])for(const q of parts(n)){q.flip=true;panels.push(q);originals.push(Array.from(q.getVerticesData('position')))}
for(const m of res.meshes){if(!m.material)continue;if(m.name.indexOf('LOD1')<0)shadow.addShadowCaster(m,false);if(m.material.name.startsWith('Paint')&&!glbPaint.some(g=>g.m===m.material)){m.material.environmentIntensity=1.35;if(pi)m.material.albedoColor=B.Color3.FromHexString(PAINTS[pi]).toLinearSpace();m.material.metallic=.55;m.material.roughness=.2;glbPaint.push({m:m.material,c:m.material.albedoColor.clone()})}}
const chassis=['Chassis','Chassis_LOD1'].map(get).filter(Boolean);chassis.forEach(c=>c.rotationQuaternion=null);
const many=(...n)=>n.flatMap(x=>[get(x),get(x+'_LOD1')]).filter(Boolean);
rig={hubs,chassis,hi:get('Car'),lo:get('Car_LOD1'),brake:many('Brake_Glow'),head:many('Headlight_Glow'),fire:many('Nitro_Flame_1','Nitro_Flame_2','Nitro_Flame_3','Nitro_Flame_4'),mirrorL:many('Mirror_L'),mirrorR:many('Mirror_R'),wing:many('Rear_Wing')};
rig.wing.forEach(w=>w.rotationQuaternion=null);
note.textContent='Car models by vinish.dev, CC BY 4.0 (modified in game)';
}).catch(e=>{note.textContent='Car model failed to load: '+e.message})}
let dmg=0,shake=0,cd=0,skidAt=0;
const originals=panels.map(q=>Array.from(q.getVerticesData('position'))),base=paint.diffuseColor.clone();
const agents=[];function repair(){for(const a of agents)a.p=a.start;dmg=0;glbPaint.forEach(g=>g.m.albedoColor=g.c.clone());paint.diffuseColor=base.clone();panels.forEach((q,i)=>q.setVerticesData('position',originals[i].slice(),true))}
const sparkPos=new V(0,0,0),sparks=new B.ParticleSystem('k',150,sc);sparks.particleTexture=dot;sparks.emitter=sparkPos;sparks.minSize=.08;sparks.maxSize=.22;sparks.minLifeTime=.15;sparks.maxLifeTime=.4;sparks.color1=new B.Color4(1,.8,.2,1);sparks.color2=new B.Color4(1,.45,.1,1);sparks.direction1=new V(-4,1,-4);sparks.direction2=new V(4,6,4);sparks.gravity=new V(0,-18,0);sparks.manualEmitCount=0;sparks.start();
function hit(v,side){if(v<5||cd>0)return;cd=.3;dmg=Math.min(1,dmg+v/160);shake=Math.min(.6,v/45);sparks.manualEmitCount=Math.min(70,Math.round(v*4));
for(const q of panels){const sd=q.flip?-side:side,a=q.getVerticesData('position');for(let i=0;i<a.length;i+=3)if(a[i]*sd>.55)a[i]-=sd*Math.max(0,Math.sin(a[i+1]*9+cd*7)*Math.sin(a[i+2]*7))*Math.min(.05,v*.0015);q.setVerticesData('position',a,true)}
paint.diffuseColor=base.scale(1-dmg*.45);glbPaint.forEach(g=>g.m.albedoColor=g.c.scale(1-dmg*.55))}
const skid=B.MeshBuilder.CreateGround('sk',{width:.34,height:1.3},sc),sk=mat('#050505'),skids=new Float32Array(200*16);sk.alpha=.55;skid.material=sk;skid.thinInstanceSetBuffer('matrix',skids,16,false);skid.alwaysSelectAsActiveMesh=true;
const lines=document.createElement('div');lines.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:repeating-conic-gradient(#fff4 0 .4deg,#0000 .4deg 7deg);-webkit-mask-image:radial-gradient(#0000 35%,#000 80%)';document.body.appendChild(lines);
const CFG=Object.assign({fps:60,sens:1,size:17,alpha:.85,gfx:2,pos:{}},JSON.parse(localStorage.getItem('cfg')||'{}'));
let steer=0,yaw=0;
let x,z,h,vx,vz,idx,nitro,lap,time,best=Number(localStorage.getItem('best'+mi))||0,half,paused=true,mode=0,drift=false,snap=true;
function reset(){const s=T[4];x=s.x;z=s.z;h=Math.atan2(s.tx,s.tz);repair();vx=vz=steer=yaw=0;idx=4;nitro=1;lap=1;time=0;half=false;snap=true}
reset();
function pause(v,t){paused=v;$('ov').style.display=v?'flex':'none';if(v){$('msg').textContent=t;$('go').textContent='Resume';audio.mute()}}
$('go').hidden=false;$('msg').textContent='Hold Brake while steering at speed to drift. Turn your phone sideways.';
$('go').onclick=()=>{audio.start();pause(false)};
$('pau').onclick=()=>pause(true,'Paused');
$('res').onclick=()=>{reset();pause(false)};
$('cam').onclick=()=>{mode=(mode+1)%3;snap=true};
let low=false;function quality(v){low=v;fx2.bloomEnabled=!low;shadow.getShadowMap().refreshRate=low?0:1;eng.setHardwareScalingLevel(1/Math.min(devicePixelRatio||1,low?1.1:1.8));$('q').textContent='Quality: '+(low?'low':'high');pine.visibility=1;sc.fogEnd=low?500:750;cam.maxZ=1600}
$('q').onclick=()=>quality(!low);
quality(false);$('hud').style.fontSize='13px';
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(true,'Paused')});
let slow=0,roll=0;
function step(dt){
const on=k=>K[k]||P[k],raw=(on('R')?1:0)-(on('L')?1:0);
steer+=(raw-steer)*Math.min(1,(raw?7:12)*dt);const st=Math.abs(steer)<.02?0:steer;
let fx=Math.sin(h),fz=Math.cos(h),f=vx*fx+vz*fz,l=vx*fz-vz*fx;
drift=on('B')&&Math.abs(st)>.3&&f>18;
const boost=on('N')&&nitro>0;
if(on('G'))f+=(f<C[2]*.8?C[1]*(1-f/C[2])*(1-dmg*.25):0)*dt;
if(boost){f+=(f<C[2]+10?C[4]:0)*dt;nitro-=.3*dt}else nitro+=(drift?.22:.05)*dt;
nitro=Math.max(0,Math.min(1,nitro));
if(on('B'))f-=(drift?9:f>0?38:12)*dt;
f=Math.max(-12,f*(1-.08*dt));if(!on('G')&&!on('B')&&!boost)f*=1-.35*dt;
const turn=CFG.sens*st*(drift?2.1:1.45)*Math.max(-1,Math.min(1,f/14))*(1-Math.min(.45,Math.abs(f)/160));yaw+=(turn-yaw)*Math.min(1,(drift?4:11)*dt);h+=yaw*dt;
vx=fx*f+fz*l;vz=fz*f-fx*l;fx=Math.sin(h);fz=Math.cos(h);
f=vx*fx+vz*fz;l=(vx*fz-vz*fx)*Math.exp(-(drift?1.6:C[3])*dt);
vx=fx*f+fz*l;vz=fz*f-fx*l;x+=vx*dt;z+=vz*dt;
let d=1e9,j=idx;for(let o=-12;o<=12;o++){const i=(idx+o+N)%N,q=(T[i].x-x)**2+(T[i].z-z)**2;if(q<d){d=q;j=i}}
if(j>N*.45&&j<N*.55)half=true;
if(half&&idx>N*.9&&j<N*.1){if(!best||time<best){best=time;localStorage.setItem('best'+mi,String(best))}lap++;time=0;half=false}
idx=j;time+=dt;
const s=T[j];let lat=(x-s.x)*s.nx+(z-s.z)*s.nz;
if(Math.abs(lat)>6.8){const over=lat-Math.sign(lat)*6.8;x-=s.nx*over;z-=s.nz*over;const vn=vx*s.nx+vz*s.nz;if(vn*lat>0){vx-=s.nx*vn*1.3;vz-=s.nz*vn*1.3;vx*=.98;vz*=.98;hit(Math.abs(vn),Math.sign(lat*(s.nx*fz-s.nz*fx)));sparkPos.set(x+s.nx*Math.sign(lat),s.y+.5,z+s.nz*Math.sign(lat));const q=Math.atan2(s.tx,s.tz)-h;h+=Math.atan2(Math.sin(q),Math.cos(q))*.06}}
const along=(x-s.x)*s.tx+(z-s.z)*s.tz,n=T[(j+(along>0?1:N-1))%N],u=Math.min(1,Math.abs(along)/Math.hypot(n.x-s.x,n.z-s.z)),y=s.y+(n.y-s.y)*u;
const slope=(T[(j+2)%N].y-T[(j+N-2)%N].y)/Math.hypot(T[(j+2)%N].x-T[(j+N-2)%N].x,T[(j+2)%N].z-T[(j+N-2)%N].z);
car.position.set(x,y,z);car.rotation.set(-Math.atan(slope*(fx*s.tx+fz*s.tz)),h,0);
roll+=(-st*Math.min(1,Math.abs(f)/40)*.07-roll)*Math.min(1,8*dt);body.rotation.z=roll;body.rotation.x+=((on('B')&&f>2?.04:on('G')?-.022:0)-body.rotation.x)*Math.min(1,6*dt);
for(const w of wheels){w.sp.rotation.x+=f/.38*dt;if(w.front)w.h.rotation.y=st*.38}
fl.forEach(q=>{q.setEnabled(boost);q.scaling.y=.7+Math.random()*.6});tail.emissiveColor.r=on('B')?1:.35;
const[back,up,look]=[[8,3,5],[14,5.5,7],[-1.5,1.05,20]][mode],want=new V(x-fx*back,y+up,z-fz*back);
if(mode===2||snap)cam.position.copyFrom(want);else V.LerpToRef(cam.position,want,1-Math.exp(-9*dt),cam.position);
snap=false;
if(boost){cam.position.x+=(Math.random()-.5)*.09;cam.position.y+=(Math.random()-.5)*.09}
cam.setTarget(new V(x+fx*look,y+1,z+fz*look));
cam.fov+=((boost?1.15:.85+Math.abs(f)/500)-cam.fov)*Math.min(1,5*dt);
sun.position.set(x+15,y+30,z-9);tailPos.set(x-fx*2,y+.3,z-fz*2);smoke.emitRate=drift?120:dmg>.6?50:0;
cd-=dt;lines.style.opacity=boost?'1':'0';if(shake>.01){cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake;shake*=Math.exp(-7*dt)}
if(drift){const rot=B.Quaternion.FromEulerAngles(0,h,0);for(const e of[-1,1]){B.Matrix.Compose(new V(1,1,1),rot,new V(x-fx*1.45+fz*e,y+.05,z-fz*1.45-fx*e)).copyToArray(skids,skidAt*16);skidAt=(skidAt+1)%200}skid.thinInstanceBufferUpdated('matrix')}
if(rig){spin+=f/.35*dt;rig.hi?.setEnabled(!low);rig.lo?.setEnabled(low);
for(const w of rig.hubs){w.sp.rotation.x=spin;if(w.front)w.hub.rotation.y=-st*.38}
for(const c of rig.chassis)c.rotation.set(body.rotation.x,0,-body.rotation.z);
const show=(list,on,k=1)=>list.forEach(o=>o.scaling.setAll(on?k:.001));show(rig.brake,on('B'),1);show(rig.head,!!M[10]);show(rig.fire,boost,.8+Math.random()*.4);fl.forEach(q=>q.isVisible=false);
rig.mirrorL.forEach(o=>o.setEnabled(dmg<.35));rig.mirrorR.forEach(o=>o.setEnabled(dmg<.55));rig.wing.forEach(o=>o.rotation.z=dmg>.7?.14:0)}
for(const w of wheels)w.h.position.y=.38+Math.sin(performance.now()*.03+w.h.position.x*3+(w.front?2:0))*Math.min(.018,Math.abs(f)*.0004);
const kmh=Math.round(Math.abs(f)*3.6);$('spd').textContent=kmh+' km/h';$('nf').style.width=nitro*100+'%';
audio.engine(Math.abs(f),boost);
}
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
const css=document.createElement('style');css.textContent=`
button{background:linear-gradient(135deg,#0b1424d9,#16294699)!important;border:1px solid #38e1ff99!important;border-radius:6px!important;transform:skewX(-9deg);transition:transform .12s,box-shadow .2s;letter-spacing:1px;text-transform:uppercase}
button.on,button:active{transform:skewX(-9deg) scale(.92);box-shadow:0 0 22px #38e1ff;background:#38e1ffcc!important;color:#04101c}
#go,#ov #go{background:#d7ff1f!important;color:#06101a!important;font-size:24px;padding:10px 56px}
#hud{border-left:4px solid #d7ff1f;border-radius:0;transform:skewX(-9deg)}
#ov{background:linear-gradient(110deg,#050b16f2 35%,#0a1c3599)!important;animation:in .4s ease;z-index:5}
@keyframes in{from{opacity:0;transform:scale(1.06)}}
#ov h1{text-transform:uppercase;letter-spacing:4px;border-bottom:4px solid #d7ff1f}
#spd{--v:0deg;width:27vmin;height:27vmin;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:5.5vmin!important;bottom:26px!important;background:radial-gradient(#07101ee6 58%,#0000 59%),conic-gradient(from 225deg,#38e1ff var(--v),#ffffff22 var(--v) 270deg,#0000 0)}
.panel{overflow:auto;justify-content:safe center!important;position:fixed;inset:0;z-index:8;background:#060d19f5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;animation:in .3s ease}
.panel button{position:static;padding:8px 26px}.panel input{width:220px;accent-color:#d7ff1f}
#count{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-size:30vmin;color:#d7ff1f;pointer-events:none;text-shadow:0 0 30px #000;z-index:7}`;document.head.appendChild(css);
const pads=[...document.querySelectorAll('button.c')],save=()=>localStorage.setItem('cfg',JSON.stringify(CFG)),NAMES=['Low','Medium','High','Ultra'];
function el(tag,parent,text,click){const e=document.createElement(tag);if(text)e.textContent=text;if(click)e.onclick=click;parent.appendChild(e);return e}
let rays=null;
function apply(){pads.forEach(b=>{b.style.width=b.style.height=CFG.size+'vmin';b.style.opacity=CFG.alpha;const p=CFG.pos[b.dataset.k];if(p){b.style.left=p[0]+'%';b.style.top=p[1]+'%';b.style.right=b.style.bottom='auto'}});
quality(CFG.gfx===0);if(CFG.gfx===1)eng.setHardwareScalingLevel(1/Math.min(devicePixelRatio||1,1.4));
if(CFG.gfx===3&&!rays){try{rays=new B.VolumetricLightScatteringPostProcess('rays',{passRatio:.25,postProcessRatio:1},cam,null,40,B.Texture.BILINEAR_SAMPLINGMODE,eng,false);rays.mesh.scaling.setAll(60);rays.exposure=.18;rays.weight=.45;rays.decay=.96}catch(e){rays=null}}
if(rays&&CFG.gfx!==3){rays.dispose(cam);rays=null}$('q').textContent='Graphics: '+NAMES[CFG.gfx]}
$('q').onclick=()=>{CFG.gfx=(CFG.gfx+1)%4;save();apply()};
function slider(p,label,key,min,max,step2){const l=el('label',p,label+' '),i=el('input',l);i.type='range';i.min=min;i.max=max;i.step=step2;i.value=CFG[key];i.oninput=()=>{CFG[key]=Number(i.value);save();apply()}}
let editing=false,drag=null;
function layout(){editing=true;$('ov').style.display='none';const bar=el('div',document.body);bar.style.cssText='position:fixed;top:40%;left:0;right:0;text-align:center;z-index:9';el('div',bar,'Drag the buttons where you want them');
const done=el('button',bar,'Done',()=>{editing=false;bar.remove();save();$('ov').style.display='flex'}),rs=el('button',bar,'Reset',()=>{CFG.pos={};save();location.reload()});done.style.position=rs.style.position='static';done.style.margin=rs.style.margin='8px'}
for(const b of pads){b.addEventListener('pointerdown',()=>{if(editing)drag=b});b.addEventListener('pointerup',()=>drag=null);b.addEventListener('pointermove',e=>{if(!editing||drag!==b)return;CFG.pos[b.dataset.k]=[Math.max(0,Math.min(90,e.clientX/innerWidth*100-6)),Math.max(10,Math.min(80,e.clientY/innerHeight*100-9))];apply()})}
el('button',row,'⚙ Settings',()=>{const p=el('div',document.body);p.className='panel';el('h2',p,'Settings');
const g=el('button',p,'Graphics: '+NAMES[CFG.gfx],()=>{CFG.gfx=(CFG.gfx+1)%4;save();apply();g.textContent='Graphics: '+NAMES[CFG.gfx]});
const rate=()=>'Frame rate: '+(CFG.fps<120?CFG.fps+' FPS':'Max (up to screen)'),fb=el('button',p,rate(),()=>{CFG.fps={30:60,60:90,90:120}[CFG.fps]||30;save();fb.textContent=rate()});
slider(p,'Steering sensitivity','sens',.5,1.8,.1);slider(p,'Button size','size',12,23,1);slider(p,'Button visibility','alpha',.3,1,.05);
el('button',p,'Move buttons',()=>{p.remove();layout()});el('button',p,'Back',()=>p.remove())});
$('go').onclick=()=>{audio.start();pause(false);if(time>.1)return;paused=true;const c=el('div',document.body);c.id='count';let n=3;c.textContent=n;const t=setInterval(()=>{if($('ov').style.display!=='none'){clearInterval(t);c.remove();return}c.textContent=--n||'GO';if(n<=0){clearInterval(t);paused=false;setTimeout(()=>c.remove(),600)}},800)};
sc.onAfterRenderObservable.add(()=>{$('spd').style.setProperty('--v',Math.min(270,parseInt($('spd').textContent)||0)+'deg');if(rays)rays.mesh.position.set(cam.position.x+150,cam.position.y+90,cam.position.z-90)});
apply();
let place=4;
function addAgent(node,p,v,lane,racer){agents.push({node,p,start:p,v,lane,home:lane,speed:0,racer})}
(async()=>{let n=0;for(const k of Object.keys(files)){if(k===key||!/flowing|orange|silver|slate/.test(k)||n>2)continue;try{
const res=await B.SceneLoader.ImportMeshAsync('','',files[k],sc);const all=[...res.meshes,...res.transformNodes];all.find(o=>o.name==='Car')?.dispose();
const hold=new B.TransformNode('r',sc);res.meshes[0].parent=hold;
for(let j=0;j<2;j++){const copy=hold.instantiateHierarchy(null);addAgent(copy,110+n*170+j*85,17+n*2,j?3.6:-3.6,false)}
addAgent(hold,10+n*5,46+n*3,[-3.5,0,3.5][n],true);n++}catch(e){console.warn(e)}}})();
function race(dt){const me=(lap-1)*N+idx;let ahead=0;
for(const a of agents){const i=Math.floor(a.p)%N,q=T[i],m=T[(i+1)%N],far=T[(i+14)%N],u=a.p%1,len=Math.hypot(m.x-q.x,m.z-q.z);
let want=a.v;if(a.racer){want*=1-Math.min(.35,(1-q.tx*far.tx-q.tz*far.tz)*.9);want*=a.p-me>60?.82:me-a.p>60?1.12:1;if(a.p>me)ahead++}
a.speed+=(want-a.speed)*Math.min(1,.8*dt);a.p+=a.speed*dt/len;
let lane=a.home;if(a.racer)for(const b of[...agents,{p:me%N,lane:(x-T[idx].x)*T[idx].nx+(z-T[idx].z)*T[idx].nz}]){const gap=((b.p-a.p)%N+N)%N;if(b!==a&&gap<7&&Math.abs(b.lane-a.lane)<2.6)lane=b.lane>0?b.lane-3.8:b.lane+3.8}
a.lane+=(Math.max(-5.5,Math.min(5.5,lane))-a.lane)*Math.min(1,2.5*dt);
const px=q.x+(m.x-q.x)*u+q.nx*a.lane,pz=q.z+(m.z-q.z)*u+q.nz*a.lane;a.node.position.set(px,q.y+(m.y-q.y)*u,pz);a.node.rotation.set(-Math.atan((m.y-q.y)/len),Math.atan2(q.tx,q.tz),0);
const dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);if(d<2.6&&d>.01){const push=2.6-d;x+=dx/d*push;z+=dz/d*push;const rel=Math.abs(Math.hypot(vx,vz)-a.speed);vx*=.97;vz*=.97;a.speed*=.96;hit(rel*.5,dx*Math.cos(h)-dz*Math.sin(h)>0?-1:1)}}
place=1+ahead;if(lap>3){const text='Race finished. You placed '+place+' of 4. Tap to race again.';reset();pause(true,text)}}
let nextCull=0;function cull(){if(performance.now()<nextCull)return;nextCull=performance.now()+300;for(const c of inst.far||[]){const b=c.getBoundingInfo().boundingSphere;c.setEnabled(B.Vector3.Distance(cam.position,b.centerWorld)-b.radiusWorld<520)}}
css.textContent+=`#spd{background:radial-gradient(#07101e40 60%,#0000 61%),conic-gradient(from 225deg,#38e1ffcc var(--v),#ffffff30 var(--v) 270deg,#0000 0)!important;left:48vmin!important;transform:none!important;width:22vmin!important;height:22vmin!important;box-shadow:inset 0 0 0 2px #ffffff22;text-shadow:0 2px 6px #000}#nb{left:48vmin!important;width:22vmin!important}button.c{background:#0b142455!important}.s{font-size:12px!important;padding:5px 9px!important}`;
$('spd').style.zIndex='1';let edge=12;for(const id of['cam','pau','res','q']){$(id).style.right=edge+'px';edge+=($(id).offsetWidth||80)+10}
step(.001);
let due=0,last=performance.now(),frames=0,since=last,fps=CFG.fps;
eng.runRenderLoop(()=>{const now=performance.now(),gap=1000/CFG.fps;if(CFG.fps<120){if(now<due-2)return;due=Math.max(due+gap,now)}
const dt=Math.min(.05,(now-last)/1000);last=now;frames++;if(now-since>=1000){fps=frames*1000/(now-since);frames=0;since=now}if(!paused){step(dt);race(dt);slow=fps<Math.min(30,CFG.fps*.85)?slow+dt:0;if(slow>4&&!low)quality(true)}cull();sc.render();$('hud').textContent='Lap '+lap+'   '+fmt(time)+'   Best '+(best?fmt(best):'none')+'   '+Math.round(fps)+' FPS  P'+place+'/4   Damage '+Math.round(dmg*100)+'%'});
addEventListener('resize',()=>eng.resize());
}catch(e){fail(e.message)}
