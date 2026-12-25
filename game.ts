// @ts-nocheck  (typing this file is the next milestone)
import * as B from 'babylonjs';
import { createInput } from './input';
import { createAudio } from './audio';
import './style.css';
const $=i=>document.getElementById(i);
function fail(e){$('ov').style.display='flex';$('msg').textContent='The game could not load: '+e+'. Check your connection and reload.'}
try{
const V=B.Vector3,eng=new B.Engine($('cv'),true),sc=new B.Scene(eng);
sc.clearColor=new B.Color4(.55,.72,.9,1);sc.fogMode=B.Scene.FOGMODE_LINEAR;sc.fogStart=180;sc.fogEnd=750;sc.fogColor=new B.Color3(.62,.75,.89);
const hl=new B.HemisphericLight('h',new V(0,1,0),sc);hl.intensity=.7;
new B.DirectionalLight('d',new V(-.5,-1,.3),sc).intensity=.8;
function mat(hex,spec=0,glow){const m=new B.StandardMaterial('m',sc);m.diffuseColor=B.Color3.FromHexString(hex);m.specularColor=new B.Color3(spec,spec,spec);m.backFaceCulling=false;m.twoSidedLighting=true;if(glow)m.emissiveColor=m.diffuseColor;return m}
function mesh(pos,idx,m,cols){const o=new B.Mesh('g',sc),d=new B.VertexData(),n=[];d.positions=pos;d.indices=idx;B.VertexData.ComputeNormals(pos,idx,n);d.normals=n;if(cols)d.colors=cols;d.applyToMesh(o);o.material=m;return o}
const N=600,HW=8,T=[];
for(let i=0;i<N;i++){const a=i/N*Math.PI*2,r=270*(1+.22*Math.sin(3*a)+.09*Math.sin(5*a));T.push({x:r*Math.cos(a),z:r*Math.sin(a),y:16+11*Math.sin(a)+5*Math.sin(2*a)})}
T.forEach((s,i)=>{const n=T[(i+1)%N],p=T[(i+N-1)%N],dx=n.x-p.x,dz=n.z-p.z,l=Math.hypot(dx,dz);s.tx=dx/l;s.tz=dz/l;s.nx=s.tz;s.nz=-s.tx});
const bridge=i=>i>100&&i<150,tunnel=i=>i>330&&i<385;
function strip(a,ya,b,yb,m,f=0,t=N,dash=0){const p=[],x=[];for(let i=f;i<t;i++){if(dash&&i%6>2)continue;const k=p.length/3;for(const s of[T[i%N],T[(i+1)%N]])p.push(s.x+s.nx*a,s.y+ya,s.z+s.nz*a,s.x+s.nx*b,s.y+yb,s.z+s.nz*b);x.push(k,k+1,k+2,k+1,k+3,k+2)}mesh(p,x,m)}
const asphalt=mat('#383d45',.15),white=mat('#e9edf2'),steel=mat('#aab6c2',.6),stone=mat('#77736c');
strip(-HW,0,HW,0,asphalt);strip(-.15,.03,.15,.03,white,0,N,1);
for(const s of[-1,1]){strip(s*7.3,.03,s*7.6,.03,white);strip(s*HW,.6,s*HW,1.1,steel);strip(s*HW,0,s*HW,-3,stone)}
strip(-9,6,9,6,stone,330,385);strip(-9,0,-9,6,stone,330,385);strip(9,0,9,6,stone,330,385);
for(let i=333;i<385;i+=6)strip(-2,5.9,2,5.9,mat('#ffe3a0',0,1),i,i+1);
for(let i=104;i<150;i+=8)for(const s of[-6,6]){const c=B.MeshBuilder.CreateCylinder('p',{height:30,diameter:2},sc);c.position.set(T[i].x+T[i].nx*s,T[i].y-15.2,T[i].z+T[i].nz*s);c.material=stone}
strip(-1.5,.04,1.5,.04,mat('#ffd12e'),0,1);
function near(x,z){let d=1e9,j=0;for(let i=0;i<N;i+=3){const q=(T[i].x-x)**2+(T[i].z-z)**2;if(q<d){d=q;j=i}}return[Math.sqrt(d),j]}
function ground(x,z){const[d,j]=near(x,z),k=Math.min(1,Math.max(0,(d-24)/110)),m=12+Math.max(0,45*Math.sin(x*.013)*Math.cos(z*.011)+25*Math.sin((x+z)*.029))+Math.max(0,Math.hypot(x,z)-380)*.45;const base=bridge(j)&&d<45?-12:T[j].y-2;return base*(1-k)+m*k}
const G=110,S=1200,gp=[],gi=[],gc=[];
for(let r=0;r<=G;r++)for(let c=0;c<=G;c++){const x=c/G*S-S/2,z=r/G*S-S/2,y=ground(x,z);gp.push(x,y,z);gc.push(...(y>75?[.93,.95,1,1]:y>48?[.45,.43,.4,1]:[.22+.05*Math.sin(x*z),.4,.2,1]));if(r<G&&c<G){const a=r*(G+1)+c;gi.push(a,a+1,a+G+1,a+1,a+G+2,a+G+1)}}
mesh(gp,gi,mat('#ffffff'),gc);
function scatter(m,count,min,lift,sMin){const a=[];let seed=count;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;while(a.length<count*16){const x=rnd()*900-450,z=rnd()*900-450;if(near(x,z)[0]<min)continue;const s=sMin+rnd();a.push(...B.Matrix.Compose(new V(s,s,s),B.Quaternion.FromEulerAngles(0,rnd()*6,0),new V(x,ground(x,z)+lift*s,z)).toArray())}m.thinInstanceSetBuffer('matrix',new Float32Array(a),16);m.alwaysSelectAsActiveMesh=true}
const pine=B.MeshBuilder.CreateCylinder('t',{height:9,diameterTop:0,diameterBottom:4.5,tessellation:7},sc);pine.material=mat('#1d4a34');scatter(pine,700,15,4,.6);
const rock=B.MeshBuilder.CreatePolyhedron('r',{type:2,size:1.4},sc);rock.material=stone;scatter(rock,180,14,.5,.4);
// Lofted car body: each section is [z, half width, floor, deck]
const car=new B.TransformNode('car',sc),body=new B.TransformNode('b',sc);body.parent=car;
function loft(sec,m){const p=[],x=[],n=8;for(const[z,w,b,t]of sec)for(const[u,v]of[[-.85,b],[-1,b+.18],[-.95,t-.08],[-.6,t],[.6,t],[.95,t-.08],[1,b+.18],[.85,b]])p.push(u*w,v,z);for(let s=0;s<sec.length-1;s++)for(let i=0;i<n;i++){const a=s*n+i,c=s*n+(i+1)%n;x.push(a,c,a+n,c,c+n,a+n)}for(const o of[0,(sec.length-1)*n])for(let i=1;i<n-1;i++)x.push(o,o+i,o+i+1);const q=mesh(p,x,m);q.convertToFlatShadedMesh();q.parent=body;return q}
loft([[-2.25,.9,.35,.85],[-1.7,1.05,.22,.98],[-.8,.98,.22,.85],[.5,.95,.22,.8],[1.4,1.04,.22,.72],[2.35,.72,.2,.42]],mat('#e8431f',.9));
loft([[-1.5,.62,.8,.9],[-.6,.72,.8,1.3],[.15,.68,.75,1.28],[1,.62,.72,.8]],mat('#10202f',1));
const box=(w,h,d,x,y,z,m)=>{const q=B.MeshBuilder.CreateBox('k',{width:w,height:h,depth:d},sc);q.position.set(x,y,z);q.material=m;q.parent=body;return q};
const dark=mat('#111318',.2),tail=mat('#c00010',0,1),flame=mat('#4fc8ff',0,1);
box(2.1,.07,.45,0,1.17,-2.05,dark);for(const x of[-.65,.65]){box(.08,.35,.2,x,.98,-2.05,dark);box(.5,.1,.06,x,.7,-2.27,tail);box(.35,.08,.1,x*.7,.43,2.34,white)}
const fl=[-.4,.4].map(x=>{const q=B.MeshBuilder.CreateCylinder('f',{height:1.3,diameterTop:.28,diameterBottom:0,tessellation:8},sc);q.rotation.x=Math.PI/2;q.position.set(x,.45,-2.9);q.material=flame;q.parent=body;return q});
const wheels=[];
for(const[x,z]of[[-1,1.45],[1,1.45],[-1,-1.45],[1,-1.45]]){const h=new B.TransformNode('h',sc),sp=new B.TransformNode('s',sc);h.parent=car;h.position.set(x,.38,z);sp.parent=h;
for(const[d,w,m]of[[.76,.38,dark],[.46,.4,steel]]){const c=B.MeshBuilder.CreateCylinder('w',{diameter:d,height:w,tessellation:18},sc);c.rotation.z=Math.PI/2;c.material=m;c.parent=sp}
for(const a of[0,Math.PI/2]){const k=B.MeshBuilder.CreateBox('sp',{width:.42,height:.42,depth:.07},sc);k.rotation.x=a;k.material=dark;k.parent=sp}
wheels.push({h,sp,front:z>0})}
const cam=new B.FreeCamera('c',new V(0,30,0),sc);cam.minZ=.3;cam.maxZ=1600;
const{K,P}=createInput();
const audio=createAudio();
let x,z,h,vx,vz,idx,nitro,lap,time,best=Number(localStorage.getItem('best'))||0,half,paused=true,mode=0,drift=false,snap=true;
function reset(){const s=T[4];x=s.x;z=s.z;h=Math.atan2(s.tx,s.tz);vx=vz=0;idx=4;nitro=1;lap=1;time=0;half=false;snap=true}
reset();
function pause(v,t){paused=v;$('ov').style.display=v?'flex':'none';if(v){$('msg').textContent=t;$('go').textContent='Resume';audio.mute()}}
$('go').hidden=false;$('msg').textContent='Hold Brake while steering at speed to drift. Turn your phone sideways.';
$('go').onclick=()=>{audio.start();pause(false)};
$('pau').onclick=()=>pause(true,'Paused');
$('res').onclick=()=>{reset();pause(false)};
$('cam').onclick=()=>{mode=(mode+1)%3;snap=true};
let low=false;function quality(v){low=v;eng.setHardwareScalingLevel(low?1.4:Math.max(1,1/(devicePixelRatio||1)));$('q').textContent='Quality: '+(low?'low':'high');pine.visibility=1;sc.fogEnd=low?500:750;cam.maxZ=low?520:1600}
$('q').onclick=()=>quality(!low);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused)pause(true,'Paused')});
let slow=0,roll=0;
function step(dt){
const on=k=>K[k]||P[k],st=(on('R')?1:0)-(on('L')?1:0);
let fx=Math.sin(h),fz=Math.cos(h),f=vx*fx+vz*fz,l=vx*fz-vz*fx;
drift=on('B')&&st!==0&&f>18;
const boost=on('N')&&nitro>0;
if(on('G'))f+=(f<55?19*(1-f/70):0)*dt;
if(boost){f+=(f<78?28:0)*dt;nitro-=.3*dt}else nitro+=(drift?.22:.05)*dt;
nitro=Math.max(0,Math.min(1,nitro));
if(on('B'))f-=(drift?9:f>0?38:12)*dt;
f=Math.max(-12,f*(1-.08*dt));if(!on('G')&&!on('B')&&!boost)f*=1-.35*dt;
h+=st*(drift?1.9:1.35)*Math.max(-1,Math.min(1,f/14))*(1-Math.min(.45,Math.abs(f)/160))*dt;
vx=fx*f+fz*l;vz=fz*f-fx*l;fx=Math.sin(h);fz=Math.cos(h);
f=vx*fx+vz*fz;l=(vx*fz-vz*fx)*Math.exp(-(drift?1.6:7)*dt);
vx=fx*f+fz*l;vz=fz*f-fx*l;x+=vx*dt;z+=vz*dt;
let d=1e9,j=idx;for(let o=-12;o<=12;o++){const i=(idx+o+N)%N,q=(T[i].x-x)**2+(T[i].z-z)**2;if(q<d){d=q;j=i}}
if(j>N*.45&&j<N*.55)half=true;
if(half&&idx>N*.9&&j<N*.1){if(!best||time<best){best=time;localStorage.setItem('best',String(best))}lap++;time=0;half=false}
idx=j;time+=dt;
const s=T[j];let lat=(x-s.x)*s.nx+(z-s.z)*s.nz;
if(Math.abs(lat)>6.8){const over=lat-Math.sign(lat)*6.8;x-=s.nx*over;z-=s.nz*over;const vn=vx*s.nx+vz*s.nz;if(vn*lat>0){vx-=s.nx*vn*1.3;vz-=s.nz*vn*1.3;vx*=.96;vz*=.96}}
const along=(x-s.x)*s.tx+(z-s.z)*s.tz,n=T[(j+(along>0?1:N-1))%N],u=Math.min(1,Math.abs(along)/Math.hypot(n.x-s.x,n.z-s.z)),y=s.y+(n.y-s.y)*u;
const slope=(T[(j+2)%N].y-T[(j+N-2)%N].y)/Math.hypot(T[(j+2)%N].x-T[(j+N-2)%N].x,T[(j+2)%N].z-T[(j+N-2)%N].z);
car.position.set(x,y,z);car.rotation.set(-Math.atan(slope*(fx*s.tx+fz*s.tz)),h,0);
roll+=(-st*Math.min(1,Math.abs(f)/40)*.07-roll)*Math.min(1,8*dt);body.rotation.z=roll;body.rotation.x=on('B')&&f>2?.025:on('G')?-.015:0;
for(const w of wheels){w.sp.rotation.x+=f/.38*dt;if(w.front)w.h.rotation.y=st*.38}
fl.forEach(q=>{q.setEnabled(boost);q.scaling.y=.7+Math.random()*.6});tail.emissiveColor.r=on('B')?1:.35;
const[back,up,look]=[[8,3,5],[14,5.5,7],[-.7,1.3,20]][mode],want=new V(x-fx*back,y+up,z-fz*back);
if(mode===2||snap)cam.position.copyFrom(want);else V.LerpToRef(cam.position,want,1-Math.exp(-9*dt),cam.position);
snap=false;
if(boost){cam.position.x+=(Math.random()-.5)*.09;cam.position.y+=(Math.random()-.5)*.09}
cam.setTarget(new V(x+fx*look,y+1,z+fz*look));
cam.fov+=((boost?1.15:.85+Math.abs(f)/500)-cam.fov)*Math.min(1,5*dt);
const kmh=Math.round(Math.abs(f)*3.6);$('spd').textContent=kmh+' km/h';$('nf').style.width=nitro*100+'%';
audio.engine(Math.abs(f),boost);
}
const fmt=t=>Math.floor(t/60)+':'+(t%60).toFixed(2).padStart(5,'0');
step(.001);
eng.runRenderLoop(()=>{const dt=Math.min(.05,eng.getDeltaTime()/1000);if(!paused){step(dt);slow=eng.getFps()<30?slow+dt:0;if(slow>4&&!low)quality(true)}sc.render();$('hud').textContent='Lap '+lap+'   '+fmt(time)+'   Best '+(best?fmt(best):'none')+'   '+Math.round(eng.getFps())+' FPS'});
addEventListener('resize',()=>eng.resize());
}catch(e){fail(e.message)}
