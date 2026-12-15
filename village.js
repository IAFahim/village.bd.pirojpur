(() => {
const T=THREE,G=document.getElementById('world'),$=id=>document.getElementById(id)
let ren
try{ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){$('error').hidden=false;$('error').textContent='This viewer needs WebGL. Try opening it in a hardware-accelerated browser.';return}
G.append(ren.domElement);ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.outputColorSpace=T.SRGBColorSpace;ren.toneMapping=T.ACESFilmicToneMapping
const S=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.08,1000),fog=new T.FogExp2(0xccdec9,.0045)
S.fog=fog
const hemi=new T.HemisphereLight(0xe4efd4,0x77713f,2),sun=new T.DirectionalLight(0xffdfa2,2);sun.position.set(-65,45,-28);S.add(hemi,sun)
const materials=new Map(),geo=new T.BoxGeometry(1,1,1),blocks=[],lamps=[],villagers=[],glasses=[]
const rnd=(()=>{let x=891375;return()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296)})()
function mat(c){if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));return materials.get(c)}
function add(g,c,x,y,z,p=S){const m=new T.Mesh(g,typeof c==='object'?c:mat(c));m.position.set(x,y,z);p.add(m);return m}
function box(x,y,z,w,h,d,c,p=S,a=0){const m=add(geo,c,x,y,z,p);m.scale.set(w,h,d);m.rotation.y=a;return m}
function hit(x,z,w,d){blocks.push([x-w/2,z-d/2,x+w/2,z+d/2])}
const slab=(x,z,w,d,c)=>box(x,.012,z,w,.02,d,c)
function cyl(x,y,z,r,h,c,p=S,r2=r){return add(new T.CylinderGeometry(r,r2,h,8),c,x,y,z,p)}
function beam(a,b,r,c,p=S){const d=new T.Vector3().subVectors(b,a),m=cyl(0,0,0,r,d.length(),c,p);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
const vec=(x,y,z)=>new T.Vector3(x,y,z)
function poly(points,y,material){const s=new T.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));const o=add(new T.ShapeGeometry(s),material,0,y,0);o.rotation.x=-Math.PI/2;return o}
function strip(points,w,y,c){if(points.length<2)return;const a=[],ix=[];for(let i=0;i<points.length;i++){const p=points[i],prev=points[Math.max(i-1,0)],next=points[Math.min(i+1,points.length-1)],dx=next[0]-prev[0],dz=next[1]-prev[1],l=Math.hypot(dx,dz)||1;a.push(p[0]-dz*w/l,y,p[1]+dx*w/l,p[0]+dz*w/l,y,p[1]-dx*w/l);if(i){const j=i*2;ix.push(j-2,j-1,j,j,j-1,j+1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();const m=mat(c);m.side=T.DoubleSide;add(g,m,0,0,0)}
function atSeg(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],q=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*q,z-a[1]-dz*q)}
const roadNear=(x,z)=>mapData.road.some(([,t,p])=>p.some((a,i)=>i&&atSeg(x,z,p[i-1],a)<(t.highway==='secondary'?9:5)))
function inside(x,z,p){let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])v=!v}return v}
const pond=[[-42,32],[-30,31],[-22,34],[-18,38],[-19,49],[-25,55],[-38,52],[-44,46],[-45,38]]
const pools=[...mapData.water.map(d=>d[2]),pond]
const wet=(x,z)=>pools.some(p=>inside(x,z,p))||mapData.canal.some(([,t,p])=>p.some((a,i)=>i&&atSeg(x,z,p[i-1],a)<3.25))
const tg=new T.PlaneGeometry(1370,1250,140,128);tg.rotateX(-Math.PI/2)
const tv=tg.attributes.position, colors=[],tone=new T.Color()
for(let i=0;i<tv.count;i++){const x=tv.getX(i),z=tv.getZ(i),r=rnd();tv.setY(i,-.27+Math.min(.22,Math.hypot(x+57,z-15)*.001)*Math.sin(x*.12+z*.07));tone.setHSL(.235+.055*r+.017*Math.sin(x*.055),.32+.19*r,.19+r*.12);colors.push(tone.r,tone.g,tone.b)}
tg.setAttribute('color',new T.Float32BufferAttribute(colors,3));tg.computeVertexNormals()
const groundTex=document.createElement('canvas');groundTex.width=groundTex.height=128;const gc=groundTex.getContext('2d'),pixels=gc.createImageData(128,128)
for(let j=0;j<128;j++)for(let i=0;i<128;i++){const q=(j*128+i)*4,r=(Math.sin(i*.294+j*.147)+Math.cos(j*.36-i*.247))*.5,v=221+19*r+14*(Math.sin(i*11.8+j*65.23));pixels.data.set([v,v*.995,v*.952,255],q)}
gc.putImageData(pixels,0,0);const grassTex=new T.CanvasTexture(groundTex);grassTex.wrapS=grassTex.wrapT=T.RepeatWrapping;grassTex.repeat.set(136,125);grassTex.colorSpace=T.SRGBColorSpace
add(tg,new T.MeshLambertMaterial({vertexColors:true,map:grassTex}),0,0,0)
for(const [,t,p] of mapData.road){const w=t.highway==='secondary'?3.65:1.85;strip(p,w+1.25,.033,0xa29268);strip(p,w,.05,t.highway==='secondary'?0x535b56:0x7f8067);if(t.bridge)strip(p,w+.86,.095,0x989582)}
const primary=mapData.road.find(([,t])=>t.highway==='secondary')[2]
for(let i=1;i<primary.length;i++){const a=primary[i-1],b=primary[i],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>450)continue;const h=Math.atan2(b[0]-a[0],b[1]-a[1]);for(let j=4;j<d;j+=10){const q=j/d;box(a[0]+(b[0]-a[0])*q,.062,a[1]+(b[1]-a[1])*q,.081,.015,2.25,0xc9c0a2,S,h)}}
for(const [,t,p] of mapData.canal){strip(p,4,-.10,0x776949);strip(p,3.35,t.layer==='-1'?-.13:.028,0x496c5d)}
const water=new T.ShaderMaterial({uniforms:{clock:{value:0},dark:{value:0}},vertexShader:'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec2 p;uniform float clock,dark;void main(){float a=sin(p.x*2.2+p.y*5.1+clock*1.28)+sin(p.x*3.7-p.y*6.2+clock*.94);float b=sin(p.y*.66-p.x*.29+clock*.12);float ca=pow(max(0.,(a+b*.55)/2.55),5.);vec3 d=mix(vec3(.26,.44,.39),vec3(.035,.105,.11),dark);gl_FragColor=vec4(d+ca*mix(vec3(.25,.28,.19),vec3(.14,.22,.26),dark),1.);}'})
for(const p of pools){const x=p.reduce((a,v)=>a+v[0],0)/p.length,z=p.reduce((a,v)=>a+v[1],0)/p.length;poly(p.map(([a,b])=>[x+(a-x)*1.075,z+(b-z)*1.075]),.034,mat(0x807351));poly(p,.044,water)}
strip([[-82,1],[-73,1],[-68,3],[-62,6],[-55,7],[-48,13],[-38,16],[-35,19]],1.45,.069,0xa89466)
strip([[-77,-1],[-76,-7],[-70,-11]],1,.069,0x9a845f)
poly([[-79,-13],[-65,-14],[-59,-7],[-62,5],[-77,5]],.063,mat(0xad966d))
poly([[-41,12],[-28,12],[-27,24],[-41,25]],.075,mat(0xb59d74))
const roofs=[0x7c9b98,0x846b54,0x815e48,0xa29974,0x4e7371,0x868177]
const walls=[0xbdab85,0xa28a69,0x8d9a83,0xb89f7a]
function roof(x,z,w,d,y,c,p=S,ribs=true){const slope=.34,half=w*.59,l=half/Math.cos(slope);for(const k of [-1,1]){const o=box(x+k*half/2,y+.02,z,l,.075,d+1,c,p);o.rotation.z=-k*slope;if(ribs)for(let i=-d/2-.30;i<d/2+.38;i+=.24){const rib=box(x+k*half/2,y+.065,z+i,l,.034,.031,c===0x558583?0x7caaa0:0xa69b86,p);rib.rotation.z=-k*slope}}
box(x,y+half*Math.tan(slope)/2+.074,z,.13,.09,d+1.05,c,p)}
const bazId='586750146',bazFoot=mapData.building.find(([id])=>id===bazId)[2]
let mappedCount=0
for(const [id,t,p] of mapData.building){if(id===bazId){mappedCount++;continue}const x=p.slice(0,-1).reduce((a,b)=>a+b[0],0)/(p.length-1),z=p.slice(0,-1).reduce((a,b)=>a+b[1],0)/(p.length-1);if(x>-83&&x< -19&&z>-17&&z<57)continue;
 const h=2.3+rnd()*1.3; const base=poly(p,h,walls[mappedCount%walls.length]);base.material.side=T.DoubleSide
 for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);box((a[0]+b[0])/2,h/2,(a[1]+b[1])/2,d,h,.11,walls[mappedCount%walls.length],S,-Math.atan2(b[1]-a[1],b[0]-a[0]));}
 const xmin=Math.min(...p.map(v=>v[0])),xmax=Math.max(...p.map(v=>v[0])),zmin=Math.min(...p.map(v=>v[1])),zmax=Math.max(...p.map(v=>v[1]));
 if(xmax-xmin<19&&zmax-zmin<24)roof((xmin+xmax)/2,z,xmax-xmin,zmax-zmin,h,roofs[mappedCount%roofs.length],S,false)
 mappedCount++
}
function batches(g,c,items){if(!items.length)return;const m=new T.InstancedMesh(g,mat(c),items.length),o=new T.Object3D(),co=new T.Color();items.forEach(([x,y,z,a,b,d,r,k],i)=>{o.position.set(x,y,z);o.scale.set(a,b,d);o.rotation.set(0,r||0,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,co.setHSL(.27+(k||0)*.09,.27+(k||0)*.31,.51+(k||0)*.27))});S.add(m)}
const canopy=[],distant=[],twig=[],grass=[],palms=[]
for(let i=0;i<4100;i++){const x=(rnd()-.5)*1220,z=(rnd()-.5)*1050;const near=Math.hypot(x+52,z-15)<120;if(roadNear(x,z)||wet(x,z)||(x>-115&&x<-84&&z>120&&z<171)||(x>-83&&x<-19&&z>-17&&z<56)||mapData.building.some(([,t,p])=>inside(x,z,p)))continue
 const r=rnd(),h=(near?4.5:5)+r*9;twig.push([x,h*.45-.28,z,.19+r*.27,h*.84,.17+r*.24,0,r]);
 for(let j=0;j<(near?4:2);j++){const a=rnd()*6.28,d=rnd()*h*.3;(near?canopy:distant).push([x+Math.cos(a)*d,h*(.7+rnd()*.21),z+Math.sin(a)*d,1.8+h*.27,h*(.15+rnd()*.23),1.8+h*.23,a,rnd()]);}
 if(near&&r>.77)palms.push([x,h,z])
}
const crown=new T.IcosahedronGeometry(1,1),stem=new T.CylinderGeometry(.48,.75,1,5)
batches(crown,0xaec68b,canopy);batches(new T.IcosahedronGeometry(1,0),0x9db984,distant);batches(stem,0xb59165,twig)
for(const [x,h,z] of [...palms.slice(0,30),[-75,12,-15],[-56,11,11],[-45,12,28],[-22,13,24],[-79,12,10],[-52,10,-5],[-25,12,52]]){cyl(x,h/2,z,.105,h,0x8e805c,S,.19);for(let i=0;i<8;i++){const a=i*Math.PI/4,fx=Math.cos(a),fz=Math.sin(a),len=2.15+rnd()*.8;const gp=new T.BufferGeometry(),v=[];for(let j=0;j<6;j++){const u=j/5,w=Math.sin(u*Math.PI)*.38;for(const k of [-1,0,1])v.push(x+fx*len*u-fz*w*k,h+.52*Math.sin(Math.PI*u)-u*u*.9-(k?.09:0),z+fz*len*u+fx*w*k)}
gp.setAttribute('position',new T.Float32BufferAttribute(v,3));const ix=[];for(let j=0;j<5;j++)for(let q=0;q<2;q++){const l=j*3+q;ix.push(l,l+3,l+1,l+1,l+3,l+4)}gp.setIndex(ix);gp.computeVertexNormals();const m=mat(i%2?0x63884a:0x42693e);m.side=T.DoubleSide;add(gp,m,0,0,0)}}
for(let i=0;i<2300;i++){const x=-167+rnd()*229,z=-108+rnd()*230;if(roadNear(x,z)||wet(x,z)||(x>-83&&x<-19&&z>-15&&z<55))continue;grass.push([x,.13,z,.44,.29+rnd()*.8,.46,rnd()*3,rnd()])}
batches(new T.ConeGeometry(.68,1,4),0xb9be65,grass)
const wood=0x604732,bamboo=0xa48a54, iron=0x547573, mud=0xae916c, brass=0xd6a45a
function room(x,z,w,d,opt={}){
const {front=1,back=false,open=false,c=iron,wallc=0x9e9278,pl=.18}=opt,h=2.75, edge=z+front*d/2,rear=z-front*d/2
box(x,pl/2,z,w,pl,d,mud);box(x,pl+.025,z,w,.05,d,0xa68c66)
for(const side of [-1,1]){
 const wx=x+side*w/2;box(wx,h/2+.12,z,.11,h,d,wallc);hit(wx,z,.16,d)
 for(let j=-d/2+.15;j<d/2;j+=.22)box(wx+side*.068,h/2+.12,z+j,.026,h,.023,c)
}
function face(zz,gap){
 if(!gap){box(x,h/2+.12,zz,w,h,.13,wallc);hit(x,zz,w,.16);return}
 const wing=(w-gap)/2;for(const k of [-1,1]){const wx=x+k*(gap/2+wing/2);box(wx,h/2+.12,zz,wing,h,.11,wallc);hit(wx,zz,wing,.16);box(x+k*gap/2,1.22,zz,.08,2.35,.16,wood)}
 box(x,2.58,zz,gap,.59,.13,wallc)
}
face(edge,open?w-.33:1.32);face(rear,back?1.55:0)
for(const k of [-1,1])box(x+k*(w/2+.04),1.33,edge+front*.65,.095,2.65,.10,wood)
box(x,pl*.51,edge+front*.44,w+.19,pl,.88,mud)
box(x,pl*.27,edge+front*.97,1.65,pl*.55,.30,mud)
roof(x,z,w,d,h+.08,c)
return {x,z,edge,rear}
}
const glow=new T.MeshBasicMaterial({color:0xffbd6a});const darkGlass=new T.MeshLambertMaterial({color:0xc3976b})
function lamp(x,y,z){const m=add(new T.SphereGeometry(.085,10,7),glow,x,y,z);cyl(x,y-.11,z,.073,.048,wood);const l=new T.PointLight(0xffb46a,0,11,1.75);l.position.set(x,y,z);S.add(l);lamps.push({x,z,l,m});return l}
function bench(x,z,n=1.6){box(x,.46,z,n,.073,.32,wood);for(const k of [-1,1])box(x+k*n*.38,.24,z,.095,.44,.28,wood)}
function sign(x,y,z,str,w=3.1,front=true){
 const cv=document.createElement('canvas');cv.width=512;cv.height=125;const q=cv.getContext('2d');q.fillStyle='#244f43';q.fillRect(0,0,512,125);q.lineWidth=5;q.strokeStyle='#d5ba80';q.strokeRect(8,8,496,109);q.fillStyle='#fae1a1';q.textAlign='center';q.textBaseline='middle';q.font='bold 53px sans-serif';q.fillText(str,256,67,477);
 const te=new T.CanvasTexture(cv);te.colorSpace=T.SRGBColorSpace;const o=add(new T.PlaneGeometry(w,.52),new T.MeshBasicMaterial({map:te,side:T.DoubleSide}),x,y,z);if(!front)o.rotation.y=Math.PI;return o
}
const tea=room(-74,-4.4,5.2,4.6,{open:true,c:0x558583,wallc:0x9c9c76});sign(-74,2.73,-1.9,'চায়ের দোকান',4.25)
box(-73.12,.76,-5.24,2.62,1.16,.61,wood);hit(-73.12,-5.24,2.62,.61);box(-73.12,1.37,-5.24,2.73,.10,.70,0x9b6c46);
let glass
for(let i=0;i<5;i++){const x=-74.15+i*.37;const m=cyl(x,1.51,-5.11,.059,.17,darkGlass);glasses.push(m);if(i===4)glass=m}
for(let i=0;i<5;i++){const x=-73.93+i*.43;cyl(x,1.57,-6.44,.135,.26,[0xc89a52,0xb08056,0xe0b67f][i%3]);cyl(x,1.713,-6.44,.14,.035,0x86714c)}
box(-73,1.4,-6.45,3.05,.07,.32,wood);
cyl(-72.2,1.55,-5.24,.165,.23,0x383e36);beam(vec(-72.05,1.6,-5.24),vec(-71.92,1.72,-5.24),.039,0x56584a)
bench(-75.12,-3.18,1.35);hit(-75.12,-3.18,1.35,.32)
for(let j=0;j<8;j++)for(let i=0;i<4;i++)box(-76.08+j*.41,2.11-i*.13,-2.41,.12,.095,.033,[0xc08b35,0xa24437,0x928d51,0x427566][(j+i)%4],S,j*.13)
lamp(-74,2.18,-4.2)
const tailor=room(-68.3,-5.34,4.7,5,{open:true,c:0x80766d,wallc:0x9b805f});sign(-68.3,2.73,-2.69,'দর্জির দোকান',3.9)
box(-67.28,.93,-6.55,1.55,.1,.68,wood);hit(-67.28,-6.55,1.55,.68);box(-67.28,1.14,-6.54,.35,.30,.15,0x2c3934);box(-67.55,1.23,-6.54,.65,.10,.15,0x2c3934);cyl(-67.28,1.31,-6.54,.038,.13,0xa94337)
for(let i=0;i<6;i++){box(-69.9,.73+i*.19,-7.61,.67,.072,.27,[0x984c36,0x557e7b,0xbe9d59][i%3]);box(-69.9,1.73+i*.094,-7.61,.60,.059,.28,[0x927368,0x5a8467,0xa19573][i%3])}
lamp(-68,2.18,-5.14)
const grocer=room(-74,9.7,5.65,4.9,{front:-1,open:true,c:0x96694e,wallc:0xad9672});sign(-74,2.73,7.15,'মুদি দোকান',4.8,false)
for(let i=0;i<9;i++){const x=-76+i*.48;box(x,.87,11.72,.37,.20,.37,[0xa98852,0xae6849,0xb3a875][i%3]);box(x,1.35,11.72,.32,.20,.32,[0x718653,0x9f8454,0x936052][i%3])}
for(let y=.75;y<1.45;y+=.5)box(-74,y,11.71,4.7,.072,.55,wood)
box(-72.44,.67,9.55,1.58,1.05,.68,wood);hit(-72.44,9.55,1.58,.68)
bench(-74.6,6.63,1.45);lamp(-74,2.2,9)
const cook=room(-41.6,19.6,3.65,3.7,{front:-1,wallc:0x756956,c:0x8c7a5b})
cyl(-42.41,.42,20.55,.37,.36,0x684e3a);cyl(-42.39,.74,20.55,.22,.23,0x393d34);hit(-42.41,20.55,.72,.72)
for(let i=0;i<4;i++)cyl(-40.49,.42+i*.052,20.78,.25-i*.027,.045,0xa88b68)
lamp(-40.83,2.05,19)
const home=room(-35,26.7,5.9,6.15,{front:-1,back:true,wallc:0xc0af88,c:0x698c81});lamp(-36.8,2.09,24.45)
box(-36.81,.49,27.4,1.5,.39,2.52,wood);hit(-36.81,27.4,1.5,2.52)
box(-36.81,.71,27.4,1.44,.105,2.48,0xa77b57)
for(let i=0;i<11;i++)box(-36.81,.773,26.27+i*.214,1.32,.023,.058,i%2?0xc6a66c:0x654f48)
box(-36.84,.82,28.33,1.04,.13,.39,0xd1bd8f)
box(-33.08,.43,28.05,.83,.48,.61,0x48766a);hit(-33.08,28.05,.83,.61)
box(-33.08,.54,27.71,.12,.08,.05,brass)
for(let i=0;i<4;i++){const x=i%2?-35.97:-37.58,z=i<2?26.12:28.69;box(x,1.31,z,.07,2.48,.073,wood)}
const netmat=new T.MeshBasicMaterial({color:0xf0ddae,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide})
box(-36.81,1.75,27.40,1.62,.022,2.63,netmat);box(-37.605,1.25,27.4,.013,1.02,2.61,netmat);box(-36.70,1.25,26.10,1.85,1.02,.014,netmat)
for(let i=0;i<22;i++)box(-37.578+i*.081,.745,26.095,.081,.026,.025,0x973f36)
for(let j=0;j<3;j++){box(-35,.14-j*.035,30.04+j*.43,1.55,.08,.43,0x957b59)}
for(let i=0;i<6;i++){const x=-35.73+i*.31;box(x,.112,31.15,.28,.073,1.48,wood)}
for(const x of [-35.87,-34.13])for(const z of [30.75,31.7])cyl(x,.23,z,.06,.65,wood)
function woven(x,z,r,h){cyl(x,h/2,z,r,h,bamboo,S,r*.78);for(let i=0;i<4;i++)cyl(x,.06+i*h/4,z,r*(.82+i*.05),.017,wood)}
woven(-38.21,22.15,.29,.46);woven(-40.7,14.6,.33,.53);woven(-68.32,1.75,.25,.40)
for(let i=0;i<8;i++){const x=-31+i*.44;box(x,.04,17.4,.22,.07,.30,0xab9271)}
for(const [x,z] of [[-79,-13],[-80,12],[-52,13],[-30,11]]){cyl(x,2.75,z,.08,5.5,0x7e7462,S,.13);box(x,5.0,z,.64,.08,.11,wood)}
beam(vec(-79,5.03,-13),vec(-80,5.03,12),.015,0x29372e)
beam(vec(-80,5.03,12),vec(-52,5.03,13),.015,0x29372e)
beam(vec(-52,5.03,13),vec(-30,5.03,11),.015,0x29372e)
const other=new T.Group(),red=new T.Group();S.add(other,red)
const seam=[[-68.3,-2.53],[-68.35,.2],[-63,4.5],[-55,7],[-48,13],[-38,16],[-35,22.64],[-35,29.32],[-35,31.67]]
for(let i=1;i<seam.length;i++){const [x,z]=seam[i-1],[u,v]=seam[i],n=Math.hypot(u-x,v-z),r=Math.atan2(v-z,u-x);for(let k=.22;k<n;k+=.52){const t=k/n,zz=z+(v-z)*t,y=zz>23.52&&zz<29.78?.268:.111;box(x+(u-x)*t,y,zz,.37,.022,.037,0xad4039,red,-r)}}
for(const k of [-1,1]){box(-35+k*.63,1.53,29.88,.30,1.43,.024,netmat,red).rotation.y=k*.14;box(-35+k*.63,.81,29.88,.30,.039,.024,0xa7443b,red)}
box(-35,2.29,29.88,1.6,.16,.024,netmat,red)
const echoFloor=box(-35,.028,34.59,3.55,.105,5.98,0x725f48,other);
for(let i=0;i<15;i++)box(-35,.087,31.76+i*.407,3.49,.019,.031,0xa68a60,other)
for(const x of [-36.75,-33.25])for(const z of [32.05,37.2])cyl(x,1.26,z,.085,2.66,0x694c3e,other)
roof(-35,34.65,3.36,5.40,2.42,0x3f6765,other,false)
const echoNet=new T.MeshBasicMaterial({color:0xaad3c1,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide})
box(-36.64,1.42,34.56,.03,2,5.2,echoNet,other);box(-33.36,1.42,34.56,.03,2,5.2,echoNet,other);box(-35,1.42,37.17,3.32,2,.03,echoNet,other)
box(-35.62,.23,36.4,1.51,.08,1.16,0x9e825b,other);for(let i=0;i<9;i++)box(-35.62,.282,35.89+.11*i,1.48,.022,.027,0x514e42,other)
const echoLight=new T.PointLight(0xffad64,1.7,9,1.55);echoLight.position.set(-34.05,1.4,36.08);other.add(echoLight)
cyl(-34.05,.42,36.08,.31,.63,0x57443b,other);add(new T.SphereGeometry(.09,10,8),glow,-34.05,.83,36.08,other)
const ring=add(new T.RingGeometry(.095,.11,20),new T.MeshBasicMaterial({color:0x5f6859,side:T.DoubleSide}),-35.18,.170,31.42);ring.rotation.x=-Math.PI/2
const ghost=new T.Group();ghost.position.set(-35.5,.26,36.47);other.add(ghost)
const ghostMat=new T.MeshLambertMaterial({color:0x99c4aa,emissive:0x274b43,transparent:true,opacity:.87})
add(new T.SphereGeometry(.238,10,8),ghostMat,0,.91,0,ghost).scale.set(.90,1.1,1)
cyl(0,.48,0,.17,.60,ghostMat,ghost,.32);cyl(.09,.13,.13,.29,.21,ghostMat,ghost,.43)
const cup=cyl(.34,.42,.19,.073,.16,0xf6be75,ghost)
const shadow=new T.Group();S.add(shadow)
const ink=new T.MeshBasicMaterial({color:0x081213,transparent:true,opacity:.86,depthWrite:false})
const sh1=add(new T.SphereGeometry(.5,12,10),ink,0,.93,0,shadow);sh1.scale.set(.51,1.92,.57)
const sh2=add(new T.SphereGeometry(.36,10,8),ink,0,1.91,0,shadow);sh2.scale.set(.62,.7,.62)
function human(shirt,skin){const p=new T.Group();S.add(p);box(0,1.03,0,.33,.51,.225,shirt,p);cyl(0,1.41,0,.117,.22,skin,p,.099);cyl(0,1.52,0,.119,.081,0x37382c,p)
 const legs=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.09,.82,0);p.add(g);box(0,-.35,0,.128,.677,.142,0x455951,g);box(0,-.69,.046,.131,.08,.212,0x474333,g);return g})
 const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.21,1.23,0);p.add(g);box(0,-.17,0,.105,.38,.104,shirt,g);cyl(0,-.37,0,.057,.11,skin,g);return g})
 return {p,legs,arms}
}
const bazWidth=Math.hypot(bazFoot[3][0]-bazFoot[0][0],bazFoot[3][1]-bazFoot[0][1])
const bauX=(bazFoot[3][0]-bazFoot[0][0])/bazWidth,bauZ=(bazFoot[3][1]-bazFoot[0][1])/bazWidth
const bavX=-bauZ,bavZ=bauX,bazAngle=-Math.atan2(bauZ,bauX),bazHits=[]
const bazPos=(u,v)=>[bazFoot[0][0]+u*bauX+v*bavX,bazFoot[0][1]+u*bauZ+v*bavZ]
function bazUV(x,z){x-=bazFoot[0][0];z-=bazFoot[0][1];return [x*bauX+z*bauZ,x*bavX+z*bavZ]}
function bazBox(u,y,v,w,h,d,c,solid=false){const [x,z]=bazPos(u,v);if(solid)bazHits.push([u-w*.5,v-d*.5,u+w*.5,v+d*.5]);return box(x,y,z,w,h,d,c,S,bazAngle)}
function bazSign(u,y,v,txt,w){const [x,z]=bazPos(u,v);const o=sign(x,y,z,txt,w);o.rotation.y=bazAngle+Math.PI;return o}
function bazLamp(u,y,v){const [x,z]=bazPos(u,v);lamp(x,y,z)}
const bazDepth=54.24
poly(bazFoot,.185,mat(0xaf9b78))
poly([bazPos(-.05,-1.05),bazPos(bazWidth+.05,-1.05),bazPos(bazWidth,0),bazPos(0,0)],.086,mat(0x978466))
for(const u of [.06,bazWidth-.06])bazBox(u,1.48,bazDepth*.5,.13,2.96,bazDepth,0x987e60,true)
bazBox(bazWidth*.5,1.48,bazDepth-.07,bazWidth,2.96,.14,0x9e8462,true)
bazBox(bazWidth*.5,1.48,9.75,bazWidth,2.96,.15,0xa2967d,true)
bazBox(bazWidth*.5,2.73,0,bazWidth,.47,.13,0x72887c)
for(const u of [.14,3.85,8.06,bazWidth-.14]){bazBox(u,1.30,.07,.19,2.61,.19,wood,true);bazBox(u,1.26,-.93,.13,2.53,.13,0x665849,true)}
for(const u of [3.85,8.06])bazBox(u,1.39,5.54,.13,2.77,8.34,0x9e9275,true)
for(const k of [-1,1]){
 const r=bazBox(bazWidth*.5+k*bazWidth*.255,3.31,bazDepth*.5,bazWidth*.55,.14,bazDepth+.68,0x627d79)
 r.quaternion.multiply(new T.Quaternion().setFromAxisAngle(vec(0,0,1),-k*.14))
 for(let v=-.24;v<bazDepth+.33;v+=.48){const rr=bazBox(bazWidth*.5+k*bazWidth*.255,3.394,v,bazWidth*.55,.034,.037,0x8f9d85);rr.quaternion.multiply(new T.Quaternion().setFromAxisAngle(vec(0,0,1),-k*.14))}
}
bazBox(bazWidth*.5,3.84,bazDepth*.5,.10,.11,bazDepth+.78,0x97a397)
const awn=[0x8e775b,0x658a80,0xb08056,0x9d9d75]
for(let i=0;i<50;i++){const u=.11+i*.25;const can=bazBox(u,2.54,-.48,.245,.073,1.23,awn[(i>=16)+(i>=34)*2]);can.quaternion.multiply(new T.Quaternion().setFromAxisAngle(vec(1,0,0),-.17))}
for(let i=1;i<6;i++)bazBox(bazWidth*.5,.18,-.105*i,bazWidth,.035,.02,0x947250)
bazSign(1.94,2.67,-.13,'সবজি',3.2);bazSign(5.93,2.67,-.13,'মুদি দোকান',3.8);bazSign(10.22,2.67,-.13,'চা',3.1)
for(const u of [2,6,10.22])bazLamp(u,2.05,2.1)
bazBox(2.46,.6,1.76,1.94,.46,.80,wood,true)
for(let i=0;i<4;i++){
 const u=1.78+i*.43;bazBox(u,.91,1.77,.39,.15,.59,0xc2a470)
 for(let j=0;j<12;j++){const a=u-.16+(j%4)*.104,v=1.58+Math.floor(j/4)*.18,h=.999+.036*Math.sin(j*2+i);bazBox(a,h,v,.095,.09,.10,[0x708c48,0x9a7b56,0xb06e4e,0x94647a][i],false)}
}
for(let j=0;j<4;j++){bazBox(.56,.23+j*.22,5.07,.73,.19,.58,0xa88c63);bazBox(.48,.24+j*.25,3.88,.61,.22,.59,0x877656)}
for(let j=0;j<5;j++)for(let i=0;i<5;i++){const u=4.36+i*.62,v=4.78; if(i===0)bazBox(5.57,.54+j*.38,v,3.06,.062,.34,wood);bazBox(u,.65+j*.38,v,.16+(j%2)*.061,.15+(i%3)*.048,.18,[0xc19b62,0x78947b,0xa47752,0xa4a172,0xa56754][(i+j)%5])}
bazBox(6.86,.58,1.63,1.07,.84,.67,wood,true)
bazBox(10.56,.66,2.37,2.41,1.01,.74,wood,true)
for(let i=0;i<4;i++)bazBox(9.65+i*.26,1.253,2.51,.115,.126,.113,brass)
for(const u of [8.76,11.68]){bazBox(u,.38,4.13,.31,.07,2.28,wood,true);for(const v of [3.2,5.01])bazBox(u,.22,v,.12,.39,.16,wood)}
for(let i=0;i<11;i++){const u=8.48+i*.28;for(let j=0;j<3;j++)bazBox(u,1.98-j*.12,.42,.102,.092,.035,[0xa04636,0xaa873a,0x728c64][(i+j)%3])}
for(let i=0;i<8;i++){const u=1.6+i*1.36;bazBox(u,.105,-.65,.45,.043,.39,0xa08b67)}
for(const id of ['586750147','586750149','586750144','586750141']){
 const fp=mapData.building.find(([key])=>key===id)[2].slice(0,-1)
 let edge=0
 for(let j=1;j<fp.length;j++){
  const pair=i=>[fp[i],fp[(i+1)%fp.length]]
  const near=i=>{const [a,b]=pair(i);return Math.abs((a[0]+b[0])*.5+98.15)}
  if(near(j)<near(edge))edge=j
 }
 const a=fp[edge],b=fp[(edge+1)%fp.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),m=(a[0]+b[0])*.5
 if(len>22||len<3)continue
 const k=m < -98?1:-1
 const theta=-Math.atan2(dz,dx)
 for(let u=.45;u<len-.48;u+=.68){
  const x=a[0]+u*dx/len,z=a[1]+u*dz/len
  box(x+k*.054,.345,z,.64,.52,.087,0x8f7060,S,theta)
  box(x+k*.073,1.55,z,.054,1.89,.071,0xb9a079,S,theta)
  box(x+k*.62,2.39,z,.68,.102,.75,u%2<1?0x829284:0x9f8969,S,theta)
 }
 for(let u=1.15;u<len-.5;u+=2.45){
  const x=a[0]+u*dx/len,z=a[1]+u*dz/len
  box(x+k*.085,1.33,z,1.12,1.31,.082,0x5e6956,S,theta)
  for(let i=0;i<8;i++)box(x+k*.136,.73+i*.16,z,1.08,.024,.051,0x93947a,S,theta)
  box(x+k*.80,.11,z,1.18,.14,.48,0xaf9170,S,theta)
 }
}
for(let i=0;i<47;i++){
 const z=113+i*.75,x=-79.52+(z+70.25)*(-18.75/215.72)
 const u=x-5.22
 if(mapData.building.some(([,t,p])=>inside(u,z,p)))continue
 const a=[[u-.61,z-.34],[u+.56,z-.34],[u+.56,z+.35],[u-.61,z+.35]]
 poly(a,.064,mat(i%3===0?0x987958:0xa58a63))
 for(const k of [-1,1])box(u+k*.26,.071,z,.47,.028,.029,0x7f6f54,S,.10)
}
const bazCustomer=human(0x9b6954,0x9b7158),bazKeeper=human(0x709086,0xa07c61)
const bazDuskCrate=bazBox(2.38,1.14,1.84,.60,.22,.54,0x9a754e)
const bazCrateDay=bazPos(2.38,1.84),bazCrateDusk=bazPos(2.6,3.11)
const bazRain=new T.MeshBasicMaterial({color:0x646b62})
const bWet=bazPos(2.38,1.84)
const bazRing=add(new T.RingGeometry(.063,.073,17),bazRain,bWet[0],.8405,bWet[1]);bazRing.rotation.x=-Math.PI/2

for(let i=0;i<6;i++)villagers.push(human([0x99704f,0x637e79,0xccc1a0,0x9b6750,0x6d8b67,0xd3a473][i],0xa0775d))
const bike=new T.Group();S.add(bike)
for(const [x,z] of [[-.63,-.57],[.63,-.57],[0,.95]]){const m=add(new T.TorusGeometry(.32,.031,6,20),0x343b35,x,.34,z,bike);m.rotation.y=Math.PI/2;for(let j=0;j<6;j++){const a=j*Math.PI/3;beam(vec(x,.34,z),vec(x,.34+Math.cos(a)*.308,z+Math.sin(a)*.308),.005,0x969582,bike)}}
box(0,.61,-.45,1.08,.18,.68,0x446e53,bike);box(0,.93,-.75,1.05,.52,.12,0x9e7055,bike)
for(const x of [-.51,.51])beam(vec(x,.66,-.79),vec(x,1.62,-.81),.028,wood,bike)
const hood=add(new T.CylinderGeometry(.58,.58,.69,12,1,true,0,Math.PI),0x5a7661,0,1.4,-.51,bike);hood.rotation.z=Math.PI/2;hood.rotation.y=Math.PI/2;hood.material.side=T.DoubleSide
beam(vec(0,.65,-.38),vec(0,.34,.95),.035,0x6c775b,bike);beam(vec(0,.34,.95),vec(0,1.09,.62),.033,0x6c775b,bike)
box(0,1.11,.64,.36,.05,.11,wood,bike)
const flies=[],fm=new T.MeshBasicMaterial({color:0xf7d476});
for(let i=0;i<62;i++)flies.push([add(new T.SphereGeometry(.032+rnd()*.018,5,4),fm,0,0,0),[rnd(),rnd(),rnd(),rnd()]])
const settings=[
 {sky:0xd0dfc6,fog:0xc5d9c5,top:0xe1eed5,land:0x8c764e,hi:1.95,key:2.1,light:0xffdfa3,opacity:0,exposure:1.08},
 {sky:0xc2906d,fog:0xb39176,top:0xe5b5a4,land:0x71624b,hi:1.16,key:1.22,light:0xffb06a,opacity:.49,exposure:1.02},
 {sky:0x172c38,fog:0x1f3740,top:0x90b3c9,land:0x354d43,hi:.66,key:.43,light:0x9dbed6,opacity:1,exposure:1.05}
]
let mode=0,now=0,transition=0,walk=false,yaw=1.88,pitch=-.03,px=-80.8,pz=3.7,latched=false,visited=false,nightStart=-99,showEcho=false
S.background=new T.Color(settings[0].sky)
const init=new T.Vector3(-99.5,5.25,15.8),target=new T.Vector3(-64.5,1.1,0)
let orbA=Math.atan2(init.x-target.x,init.z-target.z),orbB=.108,dist=init.distanceTo(target)
const keys=new Set()
function setMode(m){if(m===2&&mode!==2)nightStart=now;if(mode===2&&m!==2&&pz>31.70&&px>-36.67&&px<-33.33)latched=true;mode=m;['day','dusk','night'].forEach((s,i)=>$(s).setAttribute('aria-pressed',i===m))}
;['day','dusk','night'].forEach((s,i)=>$(s).onclick=()=>setMode(i))
function walking(v){walk=v;document.body.classList.toggle('walk',v);$('walk').setAttribute('aria-pressed',v);$('walk').textContent=v?'Overview':'Walk';$('help').textContent=v?(matchMedia('(pointer:coarse)').matches?'Arrows to walk · drag to look':'WASD to walk · drag to look'):'Drag to orbit · scroll to zoom'}
$('walk').onclick=()=>walking(!walk)
function setPlace(){
 const baz=$('place').value==='roadside'
 latched=false;pitch=-.035
 if(baz){
  const spawn=bazPos(1.10,-3.46);px=spawn[0];pz=spawn[1];yaw=Math.atan2(bavX,bavZ)
  target.set(-108.1,1.34,149.8);orbA=2.20;orbB=.135;dist=14.2
 }else{
  px=-80.8;pz=3.7;yaw=1.88
  target.set(-64.5,1.1,0);orbA=Math.atan2(init.x-target.x,init.z-target.z);orbB=.108;dist=init.distanceTo(target)
 }
}
$('place').onchange=setPlace
onkeydown=e=>{if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ShiftLeft'].includes(e.code)&&walk&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){e.preventDefault();keys.add(e.code)}if(e.code==='Escape'){keys.clear();walking(false)}}
onkeyup=e=>keys.delete(e.code);onblur=()=>keys.clear()
document.querySelectorAll('#pads button').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.key)})
let pointer
G.onpointerdown=e=>{G.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY,e.pointerId]}
G.onpointerup=G.onlostpointercapture=()=>{pointer=null}
G.onpointermove=e=>{if(!pointer||pointer[2]!==e.pointerId)return;const dx=e.clientX-pointer[0],dy=e.clientY-pointer[1];pointer=[e.clientX,e.clientY,e.pointerId];if(walk){yaw-=dx*.0045;pitch=Math.max(-1.1,Math.min(1.1,pitch-dy*.004))}else{orbA-=dx*.005;orbB=Math.max(.025,Math.min(1.48,orbB+dy*.004))}}
G.addEventListener('wheel',e=>{if(!walk){e.preventDefault();dist=Math.min(275,Math.max(8,dist*Math.exp(e.deltaY*.0012)))}},{passive:false})
let ac,vol,hush
$('sound').onclick=async()=>{
 try{
 if(!ac){ac=new AudioContext();vol=ac.createGain();vol.gain.value=0;vol.connect(ac.destination);const n=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),a=n.getChannelData(0);let s=0;for(let i=0;i<a.length;i++){s=.92*s+.08*(Math.random()*2-1);a[i]=s*.55}const src=ac.createBufferSource();src.buffer=n;src.loop=true;hush=ac.createBiquadFilter();hush.type='bandpass';hush.frequency.value=490;hush.Q.value=.38;src.connect(hush).connect(vol);src.start()}
 await ac.resume();const on=$('sound').getAttribute('aria-pressed')!=='true';$('sound').setAttribute('aria-pressed',on);$('sound').textContent=on?'Sound on':'Sound off';vol.gain.setTargetAtTime(on?.48:0,ac.currentTime,.14)
 }catch(e){$('sound').disabled=true}
}
function permitted(x,z){
 if(x< -620||x>620||z<-550||z>550)return false
 const deck=x> -35.9&&x< -34.1&&z>29.6&&z<31.87
 const eth=showEcho&&x> -36.47&&x< -33.53&&z>31.55&&z<37.05
 if(inside(x,z,pond)&&!deck&&!eth)return false
 if(!inside(x,z,pond)&&wet(x,z)&&!roadNear(x,z))return false
 if(z>31.67&&z<37.3&&showEcho&&x> -38&&x< -32.2&&!eth&&!deck)return false
 const [u,v]=bazUV(x,z)
 if(u>-.38&&u<bazWidth+.38&&v>-.38&&v<bazDepth+.38){
  if(v>=9.65)return false
  if(bazHits.some(([a,b,c,d])=>u>a-.17&&u<c+.17&&v>b-.17&&v<d+.17))return false
 }
 if(blocks.some(([a,b,c,d])=>x>a-.165&&x<c+.165&&z>b-.165&&z<d+.165))return false
 return !mapData.building.some(([id,t,p])=>{if(id===bazId)return false;const a=p[0];return (a[0]<=-83||a[0]>=-19||a[1]<=-17||a[1]>=57)&&Math.abs(x-a[0])<35&&Math.abs(z-a[1])<35&&inside(x,z,p)})
}
const lerp=T.MathUtils.lerp,C=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),f)
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight)}
const boxGroups=new Map()
for(const o of S.children){if(o.geometry!==geo)continue;const k=o.material.uuid;if(!boxGroups.has(k))boxGroups.set(k,[]);boxGroups.get(k).push(o)}
for(const list of boxGroups.values()){if(list.length<3)continue;const inst=new T.InstancedMesh(geo,list[0].material,list.length);list.forEach((o,i)=>{o.updateMatrix();inst.setMatrixAt(i,o.matrix);S.remove(o)});S.add(inst)}
addEventListener('resize',resize);resize();let prev=performance.now(), y=1.67
function animate(ms){
 const dt=Math.min(.17,(ms-prev)/1000||.016);prev=ms;now+=dt
 transition+= (mode-transition)*Math.min(1,dt*2.1)
 const k=Math.min(1,Math.floor(transition)),f=Math.min(1,transition-k),a=settings[k],b=settings[k+1],dark=lerp(a.opacity,b.opacity,f)
 S.background.copy(C(a.sky,b.sky,f));fog.color.copy(C(a.fog,b.fog,f));fog.density=.0048+dark*.0042;hemi.color.copy(C(a.top,b.top,f));hemi.groundColor.copy(C(a.land,b.land,f));hemi.intensity=lerp(a.hi,b.hi,f);sun.intensity=lerp(a.key,b.key,f);sun.color.copy(C(a.light,b.light,f));ren.toneMappingExposure=lerp(a.exposure,b.exposure,f)
 showEcho=mode===2||latched;if(latched&&pz<31.65)latched=false
 other.visible=showEcho;red.visible=mode===1||mode===2;ring.visible=visited&&mode!==2
 water.uniforms.clock.value=now;water.uniforms.dark.value=dark
 const phase=((now-nightStart)%38+38)%38, progress=Math.min(1,phase/21)
 shadow.visible=mode===2&&phase>1&&phase<22;shadow.position.set(-79+40*progress,-.03,1.03+18*progress+Math.sin(progress*6)*1.7)
 const sip=phase%3.8,cupMotion=Math.max(0,Math.sin((sip-1)*Math.PI*.67))*(sip>1&&sip<2.5?1:0)
 cup.position.set(.34-.24*cupMotion,.42+.44*cupMotion,.19-.073*cupMotion)
 for(const l of lamps){const row=l.x<-39, prox=Math.hypot(shadow.position.x-l.x,shadow.position.z-l.z),trail=shadow.position.x-l.x,lose=mode===2&&row&&phase>1&&phase<26&&((prox<11)||(trail>0&&trail<21));l.l.intensity=(.18+dark*2.35)*(lose?.035:1)*(.98+Math.sin(now*7+l.x)*.02);l.m.visible=!lose}
 glass.material=mode===2?glow:darkGlass
 for(let i=0;i<villagers.length;i++){const v=villagers[i],p=v.p,t=now*.53+i*1.83;p.visible=mode!==2;
 if(i<4){p.position.set(-78+i*4.75+Math.sin(t*.43)*2.65,.025,2.4+i*.54+Math.sin(t*.62)*1.14);p.rotation.y=Math.cos(t*.43)>0?1.08:4.23;}else{p.position.set(i===4?-74:-69.1,.18,i===4?-6.1:-6.98);p.rotation.y=.32*i}
 v.legs.forEach((g,j)=>g.rotation.x=i<4?Math.sin(t*6.6+j*Math.PI)*.30:0);v.arms.forEach((g,j)=>g.rotation.x=Math.sin(t*(i<4?6.6:2)+j*Math.PI)*(i<4?.2:.29))
 }
 const packProgress=mode===0?0:mode===2?1:Math.min(1,(Math.sin(now*.43)+1)*.5)
 bazDuskCrate.position.set(lerp(bazCrateDay[0],bazCrateDusk[0],packProgress),1.14+(mode===2?0:Math.sin(packProgress*Math.PI)*.13),lerp(bazCrateDay[1],bazCrateDusk[1],packProgress))
 bazRing.visible=packProgress>.75
 for(const v of [bazCustomer,bazKeeper])v.p.visible=mode!==2
 const [qx,qz]=bazPos(mode===0?1.55+Math.sin(now*.48)*.58:2.56,mode===0?-.55:1.18+packProgress*1.52)
 bazKeeper.p.position.set(qx,.183,qz);bazKeeper.p.rotation.y=mode===0?Math.PI*.62:Math.PI*1.43
 bazKeeper.arms.forEach((g,i)=>g.rotation.x=mode===1?-.77-.55*Math.sin(packProgress*Math.PI)+i*.081:Math.sin(now*3+i)*.13)
 const [cx,cz]=bazPos(9.04+Math.sin(now*.27)*.77,-.66)
 bazCustomer.p.position.set(cx,.087,cz);bazCustomer.p.rotation.y=mode===0?Math.PI*1.23:Math.PI
 bazCustomer.legs.forEach((g,i)=>g.rotation.x=Math.sin(now*3.4+i*Math.PI)*.18)
 const rb=90-(now*3.45%174);bike.visible=mode!==2;bike.position.set(-85.7-rb*.077,.08,rb);bike.rotation.y=Math.PI-.08
 for(const [m,[aa,bb,cc,dd]] of flies){m.visible=dark>.28&&Math.sin(now*(1+bb)+dd*28)>.11;m.position.set(-52+aa*34+Math.sin(now*.6+dd*8)*.71,.35+bb*2.7+Math.sin(now*.58+cc*22)*.38,14+cc*43+Math.sin(now*.44+aa*15)*1.02)}
 if(hush)hush.frequency.value=400+dark*240
 if(walk){
 const forward=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0),side=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)
 const sc=(keys.has('ShiftLeft')?5.1:3.22)*dt/(Math.hypot(forward,side)||1),dx=(Math.sin(yaw)*forward-Math.cos(yaw)*side)*sc,dz=(Math.cos(yaw)*forward+Math.sin(yaw)*side)*sc
 const steps=Math.max(1,Math.ceil(dt/.032));for(let i=0;i<steps;i++){if(permitted(px+dx/steps,pz))px+=dx/steps;if(permitted(px,pz+dz/steps))pz+=dz/steps}
 const inRoom=[tea,tailor,grocer,cook,home].some((v,i)=>Math.abs(px-v.x)<[2.6,2.35,2.825,1.825,2.95][i]&&pz>Math.min(v.edge,v.rear)-.36&&pz<Math.max(v.edge,v.rear)+.36)
 const [bu,bv]=bazUV(px,pz), inBaz=bu>0&&bu<bazWidth&&bv>0&&bv<9.65
 const ground=inRoom?.205:inBaz?.183:(pz>=30&&pz<31.7&&Math.abs(px+35)<.9?.12:showEcho&&pz>=31.7&&Math.abs(px+35)<1.5?.08:0)
 y=lerp(y,1.62+ground+(forward||side?Math.sin(now*11)*.035:0),Math.min(dt*11,1))
 if(showEcho&&pz>33&&Math.abs(px+35)<1.55)visited=true
 cam.position.set(px,y,pz);cam.lookAt(px+Math.sin(yaw)*Math.cos(pitch),y+Math.sin(pitch),pz+Math.cos(yaw)*Math.cos(pitch))
 }else{
 cam.position.set(target.x+dist*Math.cos(orbB)*Math.sin(orbA),target.y+dist*Math.sin(orbB),target.z+dist*Math.cos(orbB)*Math.cos(orbA));cam.lookAt(target)
 }
 ren.render(S,cam);requestAnimationFrame(animate)
}
if(new URLSearchParams(location.search).has('test'))window.kadamtala={get mode(){return mode},get walk(){return walk},get pos(){return [px,pz]},get echo(){return showEcho},get visited(){return visited},bazPos,bazUV,get stats(){return {mappedCount,calls:ren.info.render.calls,triangles:ren.info.render.triangles}},probe(x,z){return permitted(x,z)},setCamera(x,z,a){px=x;pz=z;yaw=a;walking(true)}}
requestAnimationFrame(animate)
})()
