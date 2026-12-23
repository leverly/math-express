import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const PI=Math.PI, Tau=2*PI, sin=Math.sin, cos=Math.cos, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
let seed=204
const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const pick=a=>a[Math.floor(r()*a.length)]
const cache=new Map(), col=new T.Color(), v=new T.Vector3(), norm=new T.Vector3(), tr=new T.Object3D(), nt=new T.Matrix3()
function geo(id, make){
 if(!cache.has(id)){let g=make();if(g.index)g=g.toNonIndexed();cache.set(id,g)}return cache.get(id)
}
const cube=geo('box',()=>new T.BoxGeometry()), ball=geo('ball',()=>new T.DodecahedronGeometry(1,0)), gem=geo('gem',()=>new T.IcosahedronGeometry(1,0)),orb=geo('orb',()=>new T.IcosahedronGeometry(1,1)),round=geo('round',()=>new RoundedBoxGeometry(1,1,1,1,.12))
const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
class Model{
 p=[];n=[];c=[];
 put(g,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,ao=0){
  tr.position.set(x,y,z);tr.rotation.set(rx,ry,rz);tr.scale.set(w,h,d);tr.updateMatrix();nt.getNormalMatrix(tr.matrix)
  let {position,normal}=g.attributes
  col.set(color)
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i)
   let f=ao?1-ao*clamp(.5-v.y):1
   v.applyMatrix4(tr.matrix);norm.fromBufferAttribute(normal,i).applyNormalMatrix(nt)
   this.p.push(v.x,v.y,v.z);this.n.push(norm.x,norm.y,norm.z);this.c.push(col.r*f,col.g*f,col.b*f)
  }
  return this
 }
 box(c,x,y,z,w,h,d,a=0,b=0,k=0){this.put(cube,c,x,y,z,w,h,d,a,b,k)}
 soft(c,x,y,z,w,h,d,a=0,b=0,k=0){this.put(round,c,x,y,z,w,h,d,a,b,k)}
 rock(c,x,y,z,w,h,d,a=0,b=0,k=0,shape=ball){this.put(shape,c,x,y,z,w,h,d,a,b,k,.22)}
 cyl(c,x,y,z,w,h,top=1,n=10,rx=0,rz=0){let g=geo('cy'+top+'-'+n,()=>new T.CylinderGeometry(top,1,1,n));this.put(g,c,x,y,z,w,h,w,rx,0,rz,.09)}
 tri(c,a,b,d){
  let normal=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).cross(new T.Vector3(...d).sub(new T.Vector3(...a))).normalize()
  if(normal.y<0){let q=b;b=d;d=q;normal.negate()}
  col.set(c)
  for(let p of [a,b,d]){this.p.push(...p);this.n.push(normal.x,normal.y,normal.z);this.c.push(col.r,col.g,col.b)}
 }
 finish(parent,material=mat,shadow=true){
  let g=new T.BufferGeometry()
  for(let [a,b] of [['position',this.p],['normal',this.n],['color',this.c]])g.setAttribute(a,new T.Float32BufferAttribute(b,3))
  let mesh=new T.Mesh(g,material)
  mesh.receiveShadow=shadow;mesh.castShadow=shadow;parent.add(mesh)
  this.p=[];this.n=[];this.c=[]
  return mesh
 }
 oval(c,x,y,z,w,h=w,d=w,rz=0,ry=0,rx=0){
  this.put(geo('smooth',()=>new T.SphereGeometry(1,24,16)),c,x,y,z,w,h,d,rx,ry,rz,.14)
 }
 line(c,x,y,z,X,Y,Z,rad){
  const u=new T.Vector3(X-x,Y-y,Z-z),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.clone().normalize()),rot=new T.Euler().setFromQuaternion(q)
  this.put(geo('pipe',()=>new T.CylinderGeometry(1,1,1,12)),c,(x+X)/2,(y+Y)/2,(z+Z)/2,rad,u.length(),rad,rot.x,rot.y,rot.z,.08)
 }
 arc(c,pts,rad){
  this.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),14,rad,8).toNonIndexed(),c,0,0,0)
 }
 ring(c,x,y,z,rad,tube,ry=0,rx=0){this.put(geo('ring'+rad+'-'+tube,()=>new T.TorusGeometry(rad,tube,10,48)),c,x,y,z,1,1,1,rx,ry)}
}
const cream='#fff6df',milk='#fff9f1',eye='#402a2a',blush='#ff9681',yolk='#ffbb26',beak='#ff7715',red='#f64a32',green='#09967c'
const two=[-1,1]
function face(m,h,x,z,r){
 for(let a of two){
  m.oval(eye,x*a,h,z,r,r*1.28,r*.68,0,a*.28)
  m.oval('#fffdfa',x*a-.025,h+.044,z+r*.62-a*.006,r*.31)
  m.oval('#ffb892',x*a+.032,h-.032,z+r*.617+a*.004,r*.11)
 }
}
function chicken(m){
 for(const a of two){
  m.oval('#fa9121',a*.34,.23,0,.118,.225,.11)
  for(let i=-1;i<2;i++)m.oval(beak,a*.34+i*.104,.111,.139,.105,.11,.27,0,i*.41)
  m.oval('#fc8317',a*.34,.104,-.12,.11,.081,.19)
 }
 m.oval('#ffbe27',0,1.07,-.038,1.033,.86,.871)
 m.oval('#ffdd65',0,.986,.415,.815,.703,.516)
 for(const a of two) {
  m.oval('#fea421',a*.92,1.107,.005,.258,.502,.496,a*.38,0,-.28)
  m.oval('#ffbb34',a*.99,1.014,.046,.154,.312,.44,a*.4,0,-.28)
 }
 for(let i=-1;i<2;i++)m.oval(yolk,i*.2,1.27,-.913,.21,.67,.19,-i*.38,0,-.78)
 m.oval('#ffcc36',0,1.72,.097,1.016,.892,.928)
 for(let i=-1;i<2;i++)m.oval(red,i*.245,2.59-Math.abs(i)*.045,.095,.186,.31-.056*Math.abs(i),.2,-i*.43)
 for(let a of two){
  m.oval('#ff8860',a*.588,1.525,.822,.184,.099,.056,0,a*.56)
  m.oval('#ffd794',a*.644,1.54,.798,.018,.029,.015,-.3)
  m.oval('#b97028',a*.379,2.062,.896,.082,.024,.025,a*-.18,a*.35)
 }
 face(m,1.795,.376,.957,.108)
 m.oval('#f53b26',0,1.221,.924,.119,.15,.088)
 m.oval('#e65e1a',0,1.457,1.026,.183,.104,.155)
 m.oval('#7f361b',0,1.518,1.035,.194,.039,.171)
 m.oval('#ff8b12',0,1.597,1.037,.228,.098,.2)
}
function rabbit(m){
 m.oval('#efe6dd',.59,.58,-.567,.326,.334,.325)
 m.oval(milk,0,.802,0,.716,.74,.605)
 for(let a of two){
  m.oval('#f8e8de',a*.59,.47,-.041,.333,.429,.439,-a*.33)
  m.oval('#fff6ef',a*.58,.178,.27,.328,.166,.415,-.06*a,-.12*a)
  m.oval('#fff5ef',a*.239,.46,.495,.176,.383,.181,a*.055,a*.18)
  m.oval('#fffaf1',a*.218,.145,.57,.204,.143,.227)
  let s=a===1?.27:.194
  m.oval(milk,a*.509,2.659,-.049,.285,.893,.247,-a*s)
  m.oval('#ffa19e',a*.524,2.73,.127,.166,.659,.096,-a*s)
 }
 m.oval(green,0,1.015,.053,.718,.173,.6)
 m.oval('#23b590',.444,.88,.588,.155,.32,.135,.66)
 m.oval('#10a184',.248,.815,.62,.13,.249,.122,.18)
 m.oval('#ffb823',.234,.986,.657,.12)
 m.oval(milk,0,1.762,.04,.932,.838,.798)
 for(let a of two){
  m.oval(milk,a*.431,1.542,.131,.561,.469,.616)
  m.oval('#ffa6a2',a*.564,1.542,.733,.156,.093,.042,0,a*.29)
  m.oval('#ad7861',a*.34,2.05,.756,.08,.022,.023,-a*.17,a*.41)
  m.oval('#fffdfa',a*.106,1.484,.821,.19,.139,.061)
  m.arc('#5b3630',[[0,1.505,.887],[a*.073,1.443,.888],[a*.135,1.451,.883],[a*.191,1.507,.875]],.017)
 }
 face(m,1.782,.357,.799,.103)
 m.oval('#ec8071',0,1.572,.877,.098,.067,.053)
 m.oval('#ffb5ae',-.022,1.595,.926,.025,.014,.009)
}
function barn(m){
 const brick='#ce472f',white='#fff4d3'
 m.soft('#af3924',0,1.264,0,3.91,2.525,2.41)
 m.tri(brick,[-1.86,2.45,1.17],[1.86,2.45,1.17],[0,3.92,1.17])
 for(let n=-6;n<=6;n++){
  let hh=3.94-Math.abs(n)*.205
  m.soft(n%2?'#e95b3b':'#ed6742',.286*n,hh/2,1.215,.282,hh,.13)
 }
 for(let a of two){
  m.soft(white,1.875*a,1.288,1.24,.167,2.576,.224)
  m.soft('#63322a',a*1.091,3.265,0,2.795,.21,3.09,0,0,-a*.604)
  for(let j=0;j<8;j++)m.soft(j%2?'#d04429':'#e85433',a*1.096,3.366,-1.379+j*.393,2.789,.153,.379,0,0,-a*.604)
  m.soft(white,a*1.081,3.292,1.54,2.778,.207,.148,0,0,-a*.604)
  m.soft(white,a*.405,2.899,1.33,1.063,.087,.081,0,0,a*.931)
 }
 m.soft(white,0,2.54,1.351,3.875,.147,.202)
 m.soft(white,0,.163,1.27,3.858,.159,.184)
 m.soft('#672e22',0,1.116,1.3,2.968,2.243,.116)
 for(let i=-5;i<5;i++)m.soft(i%2?'#ad3f20':'#bd4823',.268*(i+.5),1.082,1.384,.266,2.121,.093)
 m.soft('#ffdeab',0,2.289,1.397,3.188,.177,.182)
 for(let a of two){
  m.soft(white,1.432*a,1.115,1.407,.136,2.205,.122)
  for(let i of two)m.soft('#f4c481',a*.713,1.124,1.441,2.341,.1,.095,0,0,i*.995)
  m.soft('#ffda98',a*.069,1.102,1.482,.107,2.187,.098)
  for(let y of [.38,1.895]){
   m.soft('#533a29',a*1.307,y,1.524,.334,.097,.08)
   m.oval(white,a*1.293,y,1.579,.027)
  }
 }
 m.cyl('#ffbe35',0,1.316,1.588,.625,.12,1,48,PI/2)
 m.cyl('#116a5e',0,1.316,1.682,.543,.095,1,48,PI/2)
 m.arc(white,[[-.195,1.471,1.749],[-.098,1.577,1.749],[.11,1.58,1.749],[.195,1.453,1.749],[.124,1.326,1.749],[0,1.247,1.749],[0,1.177,1.749]],.064)
 m.oval(white,0,.982,1.759,.071)
}
function cycle(m,tri){
 const bike=tri?'#f76c28':'#09978b',metal='#454552'
 function tire(x,z,r){
  m.ring('#343342',x,r+.045,z,r,.082)
  m.ring('#fff2d6',x,r+.045,z,r-.093,.035)
  for(let i=0;i<5;i++){
   const a=i*PI/5,u=(r-.096)*cos(a),v=(r-.096)*sin(a)
   m.line('#b5ced2',x-u,r+.045-v,z,x+u,r+.045+v,z,.017)
  }
  m.cyl('#e49b25',x,r+.045,z,.101,.218,1,16,PI/2)
 }
 tire(1,0,.639)
 for(let a of tri?two:[0])tire(-1,a*.71,tri?.453:.639)
 if(tri)m.line(metal,-1,.505,-.71,-1,.505,.71,.063)
 m.line(bike,-1,tri?.51:.688,0,-.252,.55,0,.074)
 m.line(bike,-1,tri?.51:.688,0,-.503,1.287,0,.065)
 m.line(bike,-.252,.55,0,-.541,1.435,0,.089)
 m.line(bike,-.252,.55,0,.74,1.308,0,.093)
 m.line(bike,-.5,1.234,0,.74,1.308,0,.08)
 for(let a of two)m.line(bike,.741,1.379,a*.052,1,.684,.125*a,.055)
 m.oval('#83452d',-.531,1.496,0,.338,.091,.184)
 m.line(metal,.741,1.379,0,.6,1.775,0,.069)
 m.line(metal,.6,1.775,.451,.6,1.775,-.451,.049)
 for(let a of two)m.line('#8f5238',.6,1.775,.263*a,.6,1.775,.529*a,.077)
 m.cyl('#ffc13c',-.252,.55,0,.182,.235,1,24,PI/2)
 m.line(metal,-.252,.55,.15,-.389,.312,.15,.032)
 m.soft(metal,-.39,.312,.247,.211,.079,.218)
 if(tri){
  m.soft('#ffbd2c',-1.22,1.13,0,.868,.538,1.63)
  m.soft('#ff8533',-1.22,1.44,0,.93,.13,1.688)
  m.soft('#b56224',-1.22,1.51,0,.814,.018,1.572)
 }
}

// World units are CSS pixels. The fixed camera makes the two rows stay aligned
// with their focusable controls, even when the phone rotates.
function scenery(m,aspect){
 const w=10*aspect
 function bloom(x,y,t,s,col){
  m.line('#538421',x,y,0,x+t,y+s,0,.027)
  for(const a of two)m.oval('#62ac26',x+a*.074+t*.5,y+.14,-.013,.052,.137,.044,-a*.93)
  for(let i=0;i<7;i++){
   let a=i*Tau/7
   m.oval(col,x+t+.108*sin(a),y+s+.108*cos(a),0,.065,.111,.057,-a)
  }
  m.oval('#ff9822',x+t,y+s,.059,.086)
 }
 function shrub(x,y,s){
  for(let i=0;i<12;i++){
   let u=(r()-.5)*s*2
   let sz=(r()*.27+.21)*s
   m.oval(pick(['#89c734','#65b13d','#5dab33','#98ce3b']),x+u,y+(s-Math.abs(u))*.42,-1+r()*.33,sz,sz,sz)
  }
 }
 for(const a of two){
  let near=w*.5
  for(let i=0;i<Math.max(1,near*.68);i++){
   let x=a*(near-i*.97),y=4.035+i*.115
   for(let j of [.1,.43])m.soft('#d9924d',x-a*.45,y+j,-1.4,1.139,.158,.122,0,0,-a*.106)
   m.soft('#b36637',x,y+.265,-1.32,.206,.901,.172)
   m.soft('#ffda90',x,y+.294,-1.283,.19,.886,.151)
   m.soft('#fff0b2',x,y+.718,-1.263,.218,.077,.198)
   m.oval('#98592f',x,y+.418,-1.19,.026)
  }
  shrub(a*(near-.21),3.859,.685)
  shrub(a*(near-.29),.31,1.55)
  shrub(a*(near-1.74),-.05,.96)
  for(let i=0;i<10;i++){
   let x=a*(near-r()*Math.min(2.34,w*.22))
   bloom(x,.22+r()*.907,r()*.35-.175,.28+r()*.46,pick([milk,'#ffce32',milk,'#ff9355']))
  }
  if(aspect>1.02){
   let x=a*(near-.33)
   m.line('#975230',x,4.11,-2,x+a*.16,6.76,-2,.266)
   m.line('#93562f',x,5.1,-2,x-a*.76,5.98,-2,.156)
   for(const [dx,dy,s,c] of [[.08,6.9,1.48,'#82bc37'],[-.74,6.21,.992,'#96c934'],[-.05,5.89,.972,'#5da833'],[.23,6.85,.992,'#92c83b'],[-.514,6.655,.641,'#a5d737']])m.oval(c,x+a*dx,dy,-1.77,s,s,s)
   for(let i=0;i<6;i++){
    let f=i*.9,u=x-a*(.64+.512*cos(f)),v=6.452+.62*sin(f)
    m.oval('#ef6342',u,v,-.569,.121,.119,.118)
    m.oval('#4a8931',u+.051,v+.123,-.576,.047,.095,.052,-.87)
   }
  }
 }
 for(let i=0;i<36;i++){
  let x=w*(r()-.5),y=r()*3.2+.81
  if(Math.abs(x)<w*.29||r()<.3)continue
  for(let a of [-1,0,1])m.oval(pick(['#aad42f','#83c13c','#8dc63f']),x+a*.035,y,.02,.033,.081+r()*.06,.035,-a*.58)
 }
}
const meta={hen:[2.55,2.94,.39],rabbit:[2.16,3.64,.33],barn:[4.63,4.5,.14],bike:[3.63,2.22,-.36],trike:[3.69,2.22,-.54]}
function makeModels(){
 const stock={}
 for(let [name,fn] of Object.entries({hen:chicken,rabbit,barn,bike:m=>cycle(m,false),trike:m=>cycle(m,true)})){
  let m=new Model(), holder=new T.Group();fn(m);m.finish(holder)
  stock[name]=holder
 }
 return stock
}
function shade(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let ctx=canvas.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'rgba(50,41,9,0.56)');grad.addColorStop(.53,'rgba(62,54,10,0.27)');grad.addColorStop(1,'rgba(76,69,13,0)')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
}
export function setup(canvas){
 const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!ctx)throw new Error('WebGL2 unavailable')
 let renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,12000)
 camera.position.set(0,0,6000)
 scene.add(new T.HemisphereLight('#fffaff','#ffe2bb',1.73))
 const key=new T.DirectionalLight('#fff3dc',2.13),rim=new T.DirectionalLight('#fffbe8',1.38)
 key.position.set(-4,7.5,4.9);rim.position.set(2,4.3,-5)
 scene.add(key,rim)
 const stock=makeModels(),shadow=shade(),pool=[],decor=new T.Group()
 scene.add(decor)
 let W,H
 function resize(w,h){
  if(w===W&&h===H)return
  W=w;H=h
  renderer.setPixelRatio(Math.min(2.35,Math.max(devicePixelRatio,1.55),Math.sqrt(3900000/(w*h))))
  renderer.setSize(W,H,false)
  Object.assign(camera,{left:0,right:W,top:H,bottom:0})
  camera.updateProjectionMatrix()
  for(const c of decor.children)c.geometry.dispose()
  decor.clear()
  seed=456
  const m=new Model();scenery(m,w/h);m.finish(decor,mat,false)
  decor.scale.setScalar(h/10);decor.position.set(w*.5,0,-2800)
 }
 function draw(w,h,items){
  resize(w,h)
  for(let i=0;i<Math.max(pool.length,items.length);i++){
   if(!pool[i]){
    const node=new T.Group(),d=shadow.clone()
    scene.add(node,d);pool[i]={node,d}
   }
   let {node,d}=pool[i],o=items[i]
   d.visible=node.visible=!!o
   if(!o)continue
   let {type,x,y,width,height,hop=0,angle}=o
   if(node.name!==type){node.clear();node.add(stock[type].clone());node.name=type}
   let [mw,mh,def]=meta[type],s=Math.min(width/mw,height/mh)
   let tilt=angle??(type==='rabbit'?-def:type==='barn'?0:def)
   node.position.set(x,h-y+hop*s*.342,i*2)
   node.scale.set(s*(1-hop*.04),s*(1+hop*.039),s)
   node.rotation.set(type==='barn'?.059:type==='trike'?.194:.122,tilt,.052*hop)
   d.scale.set(s*mw*1,s*(type==='barn'?1.09:.465),1)
   d.position.set(x,h-y-s*.021,-600)
  }
  renderer.render(scene,camera)
 }
 return {draw,renderer}
}
