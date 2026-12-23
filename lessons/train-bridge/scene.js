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
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,side:T.DoubleSide}),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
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
}
function tree(b,x,y,z,h,far=false){
 let c=pick(['#1d875f','#267d59','#459949','#2c985e','#408e55','#136c5a'])
 if(far){b.cyl(c,x,y+h*.43,z,h*.29,h,0,5);return}
 b.cyl('#755036',x,y+h*.19,z,h*.057,h*.38,.8,6)
 if(r()<.2){
  let l=pick(['#79b539','#97bd39','#62ad48','#ffc23d'])
  b.rock(l,x,y+.6*h,z,h*.34,h*.43,h*.32,r()*.4,r(),0)
  b.rock(l,x+h*.17,y+.53*h,z+.06*h,h*.26,h*.29,h*.27,0,r(),.2)
 }else{
  for(let i=0;i<3;i++)b.cyl(new T.Color(c).multiplyScalar(.72+i*.24),x,y+h*(.39+.189*i),z,h*(.27-i*.052),h*(.49-.015*i),.035,7,0,.035*sin(x))
 }
}
function house(b,x,y,z,s,red){
 let w=s*1.42,roof=red||pick(['#c84d2a','#e8723a','#ba4026','#2f6382'])
 b.box('#f6dfaf',x,y+.49*s,z,w,s,1.12*s)
 b.box('#fff5d8',x,y+1.03*s,z,w,.72*s,.72*s,PI/4)
 for(let k of [-1,1])b.box(roof,x,y+s*1.24,z+k*.36*s,w*1.15,.13*s,.91*s,k*.62)
 b.box('#654634',x-w*.22,y+1.48*s,z-.2*s,.2*s,.6*s,.22*s)
 b.box('#673d2a',x,y+.29*s,z+.565*s,.25*s,.58*s,.04*s)
 for(let k of [-1,1]){
  b.box('#386578',x+k*.43*s,y+.55*s,z+.571*s,.29*s,.31*s,.04*s)
  b.box('#f6c45c',x+k*.43*s,y+.54*s,z+.595*s,.047*s,.32*s,.04*s)
  b.box('#aa5931',x+k*.43*s,y+.36*s,z+.61*s,.39*s,.05*s,.13*s)
 }
}
function alpine(sc){
 let b=new Model()
 for(let i=0;i<24;i++){
  let x=-136+i*11.6,z=-75-r()*20,h=6+r()*9.5+3.5*cos(x*.12)
  // Triangulated ridges with broken snow lines
  let rings=[],N=10
  for(let j=0;j<4;j++){
   let ring=[]
   for(let k=0;k<N;k++){
    let a=Tau*k/N,d=(1+.22*r())*[21,10.7,4.7,0][j]
    ring.push([x+d*cos(a)-j*1.1,[-11,h*.27-3+r()*3,h*(.56+r()*.25),h][j],z+d*sin(a)])
   }
   if(j)for(let k=0;k<N;k++){
    let l=(k+1)%N, tone=pick(j===3?['#f1f8fb','#e8f5fc','#e6f1f6']:['#76a4bd','#6584a6','#7d9cb4','#6296ad'])
    b.tri(tone,rings[k],rings[l],ring[k]);if(j<3)b.tri(tone,rings[l],ring[l],ring[k])
   }
   rings=ring
  }
 }
 b.finish(sc,mat,false)
 for(let i=0;i<38;i++){
  let x=-104+i*5.9,z=-40-r()*17,h=8+r()*6
  b.rock(pick(['#477f91','#408e86','#609e88','#64a085']),x,-8,z,9+r()*9,h,9+r()*7,0,r(),.14,gem)
 }
 for(let i=0;i<53;i++){
  let x=-78+i*3,z=-24-r()*12,h=4+r()*5
  b.rock(pick(['#78b56e','#62ac6d','#399766','#7cbb66']),x,-7.7,z,5+r()*5,h,6+r()*5,0,r(),.1)
 }
 for(let i=0;i<600;i++){
  const x=r()*94-47,z=-26-r()*8
  const y=-3.63+1.1*sin(x*.32)+.62*sin(z*.57)
  b.rock(pick(['#5b9d72','#58965b','#639f64']),x,y-1.8,z,2.8,2.52,2.4,0,r(),.18,gem)
  tree(b,x,y,z,1.8+r()*2.4,true)
 }
 b.finish(sc,mat,false)
 // islands in the far lake
 for(let i=0;i<5;i++){
  let x=-28+i*13,z=-16-r()*6
  b.rock('#5b9e62',x,-7.5,z,10,3.1,5,0,r(),0,orb)
  for(let j=0;j<100;j++){
   let a=r()*Tau,d=r()*.93
   tree(b,x+cos(a)*d*8,-4.9-d*d*1.5,z+sin(a)*d*4,1+r()*2,true)
  }
 }
 b.finish(sc,mat,false)
 // Clouds grouped like small floating cotton banks
 let clouds=new Model()
 for(let [x,y,z,s] of [[-44,12,-28,3.2],[28,14,-55,3.6],[6,13,-57,2],[-5,9,-40,1.2],[-33,18,-62,3.4],[51,9,-37,2.7],[-70,14,-44,4],[65,16,-54,4]]){
  for(let j=0;j<9;j++){
   let u=r()*2-1
   clouds.rock('#fffefa',x+u*s*2.4,y+s*(.3+r()*.6)*(1-Math.abs(u)),z+r()*s,s*(.95+r()),s*(.45+r()*.54)*(1-.56*Math.abs(u)),s*.71,0,r(),0,orb)
  }
  clouds.rock('#ffffff',x,y-.4*s,z,s*3.1,s*.29,s*.84,0,0,0,orb)
 }
 let cm=clouds.finish(sc,new T.MeshLambertMaterial({vertexColors:true,emissive:0x647380,fog:false}),false)
 return cm
}
const lake=-6.9
function terrain(sc){
 let b=new Model()
 for(let k of [-1,1]){
  // left and right bluffs, projected faces and piles of boulders
  for(let i=0;i<18;i++){
   let z=-18+i*2.02,x=15+(z<0?z*.5:z*.43)+r()*.8
   if(Math.abs(z)<3.5)x=15.2
   let y= Math.abs(z)>4.5? -1.1+.9*sin(z*.53+k):-.5
   b.rock('#e7d1a1',k*(x+1.3),lake-.36,z,4.8,.68,3.3,0,r(),0)
   b.rock(pick(['#9d907b','#aa9576','#afa087','#b5a587']),k*(x+3.4),-4.9,z,4.76,4.2,3.7,0,r()*.42,0)
   for(let j=0;j<4;j++){
    let hh=r()*1.35+.35
    b.rock(pick(['#a49d8f','#b9a68b','#8b887c','#dcc9a2']),k*(x-1-r()*2.6),lake+.04,z+r(),hh*1.4,hh,hh*1.1,r()*.3,r(),0)
   }
   if(Math.abs(z)>3.9){
    b.rock(pick(['#94c84b','#7eb83c','#a1c747']),k*(x+4.45),y-1.84,z,6.2,2.3,3.4,0,.08,0,orb)
    for(let j=0;j<6;j++){
     let d=r()*6
     if(z<-3.9 && z>-10 && k===1)continue
     tree(b,k*(x+d),y-1,z-r(),z>0?.65+r()*.65:1.38+r()*4.1)
    }
   }
  }
  b.box('#967658',k*44.9,-4.25,0,59.8,7.28,9.8)
  b.box('#96c745',k*44.9,-.91,0,59.8,.91,9.85)
  for(let j=0;j<56;j++){
   let x=k*(15.5+r()*29),z=1.46+r()*3.26
   b.rock(pick(['#60a533','#94c63a','#7dbd38']),x,-.62,z,.35+r()*.76,.28+r()*.3,.52+r()*.45,0,r(),0)
  }
  for(let j=0;j<98;j++){
   let x=k*(15.4+r()*20),z=1.34+r()*3.23
   let h=.13+r()*.28
   b.cyl('#628c25',x,-.43+h*.5,z,.028,h,.8,4)
   b.rock(pick(['#fff5d3','#ffbc17','#f68e2e','#ffeeae']),x,h-.41,z,.106,.082,.099,0,r(),0,gem)
  }
  for(let j=0;j<82;j++){
   let x=k*(16.7+r()*37),z=-2.8-r()*5
   if(k===1 && Math.abs(x)<24)continue
   tree(b,x,-.77,z,1.3+r()*3.3)
  }
  for(let j=0;j<45;j++){
   let x=k*(36+r()*35),z=5+r()*5
   tree(b,x,-1.53,z,2+r()*3.8)
  }
  // Rustic fence
  for(let j=0;j<25;j++){
   let x=k*(15.7+j*1.48)
   b.box('#b47838',x,-.02,2.79,.15,.91,.16)
   b.box('#f9daa1',x,.43,2.79,.18,.1,.19)
   for(let y of [-.14,.24])b.box('#e6a560',x+k*.74,y,2.79,1.51,.102,.11)
  }
 }
 b.rock('#91bc40',19,-1.98,-6,9,2.06,4.9,0,0,0,orb)
 house(b,17.9,-.28,-5.85,1.57,'#e24927')
 house(b,21.56,-.48,-4.6,1.18)
 house(b,14.6,-.77,-8,1.14,'#f77d36')
 for(let j=0;j<11;j++)tree(b,11+r()*13,-.95,-8.1-r()*3.7,1.5+r()*3)
 b.finish(sc)
 b.box('#22b9ce',0,-31,0,160,48,104);b.finish(sc,flat,false)
 let water=new T.Mesh(new T.PlaneGeometry(175,114),new T.MeshStandardMaterial({color:'#22b9ce',roughness:.66}))
 water.rotation.x=-PI/2;water.position.y=lake;water.receiveShadow=true;sc.add(water)
 for(let i=0;i<520;i++){
  let x=r()*44-22,z=-18+r()*44
  b.rock(pick(['#51c9d9','#35bed0','#76d1dc','#46c4d2']),x,lake+.05,z,.22+r()*.6,.022,.065+r()*.095,0,0,0,gem)
 }
 return b.finish(sc,flat,false)
}
function viaduct(sc){
 let b=new Model(), dark='#544c49',rail='#455565'
 for(let i=0;i<=6;i++){
  let x=-15+i*5
  b.box('#d4a275',x,-4.6,0,.94,5.3,1.91)
  for(let j=0;j<6;j++){
   b.box(pick(['#eaba82','#e9bc93','#f1cda3']),x,-5.92+j*.56,0,1.03-j*.019,.55,2.03-j*.018)
  }
  b.box('#a57051',x,-6.42,0,1.42,.93,2.45)
  b.box('#ffd6a3',x,-6,0,1.49,.19,2.49)
  b.box('#b18464',x,-3.22,0,1.2,.35,2.17)
  b.box('#ffe3b8',x,-3.09,0,1.24,.21,2.24)
  if(i===6)break
  let sh=new T.Shape()
  sh.moveTo(-2.5,-3.1);sh.lineTo(-2.04,-3.1);sh.absarc(0,-3.1,2.04,PI,0,true);sh.lineTo(2.5,-3.1);sh.lineTo(2.5,-.67);sh.lineTo(-2.5,-.67);sh.closePath()
  b.put(geo('arch',()=>new T.ExtrudeGeometry(sh,{depth:1.88,bevelEnabled:false,curveSegments:15})),'#cea57a',x+2.5,0,-.94)
  for(let j=0;j<17;j++){
   let a=PI*(j+.5)/17
   b.box(j===8?'#fff0ca':pick(['#f8d3a6','#f6c58e','#ffe2b6']),x+2.5+2.21*cos(a),-3.1+2.21*sin(a),0,j===8?.46:.33,.391,2.019,0,0,a)
  }
  for(let j=0;j<7;j++)b.box(pick(['#e4b98d','#d09e73','#edc093']),x+(j+.5)*5/7,-.91,0,.7,.33,1.927)
 }
 b.box('#9d6747',0,-.716,0,30.1,.22,2.21)
 b.box('#f7dab1',0,-.58,0,30.16,.19,2.32)
 b.box('#a54d33',0,-.37,0,30,.29,2.16)
 for(let k of [-1,1]){
  b.box('#572f2c',0,-.33,k*1.087,30,.08,.041)
  for(let i=0;i<=60;i++){
   b.box('#a2472c',-15+i*.5,-.32,k*1.103,.065,.31,.076)
   b.box('#dd9460',-15+i*.5,-.32,k*1.154,.046,.048,.022)
  }
  b.box('#e38349',0,-.215,k*1.096,30,.078,.12)
  // Small trackside marker flags
  let x=k*15
  b.cyl('#304358',x,.62,-1.12,.071,1.8,1,8)
  b.cyl('#fffbdd',x,1.43,-1.12,.077,.3)
  b.rock('#ffb317',x,1.66,-1.12,.115,.115,.115)
  b.tri('#f6402d',[x,1.52,-1.1],[x+.77,1.29,-1.09],[x,1.10,-1.1])
 }
 const bridge=b.finish(sc)
 b.box('#635445',0,-.187,0,112,.104,1.68)
 for(let i=-130;i<=130;i++)b.box(dark,i*.4,-.117,0,.223,.094,1.572)
 for(let k of [-1,1]){
  b.box(rail,0,-.031,k*.54,111,.136,.097)
  b.box('#959e9b',0,.038,k*.54,111,.035,.126)
 }
 b.finish(sc)
 return bridge
}
const red='#df211a',ruby='#9d1716',gold='#ffba36',ink='#172333',coal='#252f3b',cream='#fff0bf',glass='#184460'
function buildTrain(sc,coaches=2){
 let t=new T.Group();sc.add(t)
 let b=new Model(),wheels=[],rods=[]
 function wheel(x,rad,rod=false){
  let w=new Model()
  for(let k of [-1,1]){
   w.cyl(ink,0,0,k*.53,rad,.19,1,18,PI/2)
   w.cyl('#d4a363',0,0,k*.635,rad*.84,.04,1,18,PI/2)
   w.cyl(ruby,0,0,k*.67,rad*.76,.04,1,18,PI/2)
   for(let j=0;j<5;j++)w.box('#c43120',0,0,k*.701,rad*1.43,.054,.03,0,0,j*PI/5)
   w.cyl(gold,0,0,k*.728,rad*.29,.09,1,10,PI/2)
  }
  let mesh=w.finish(t);mesh.position.set(x,rad+.052,0)
  wheels.push({mesh,rad})
 }
 for(let i=0;i<coaches;i++){
  let x=-5.28-i*3.15
  b.box(ink,x,.499,0,3.14,.22,.96)
  b.soft(ruby,x,.982,0,3.016,1.04,1.31)
  b.soft(red,x,1.04,0,2.92,.964,1.361)
  b.box(cream,x,1.246,0,2.93,.64,1.375)
  for(let k of [-1,1]){
   b.box(gold,x,.655,k*.691,2.88,.063,.016)
   for(let j=-2;j<=2;j++){
    let u=x+j*.543
    b.soft('#c7772e',u,1.266,k*.69,.438,.5,.028)
    b.soft(glass,u,1.254,k*.711,.368,.411,.024)
    b.box('#468196',u,1.164,k*.728,.319,.163,.009)
    b.box('#74b5c0',u+.093,1.332,k*.742,.058,.18,.013,0,0,-.57)
   }
   b.box('#e8b95a',x,1.58,k*.689,2.98,.064,.07)
  }
  b.soft(ink,x,1.72,0,3.12,.259,1.529)
  b.soft('#465867',x,1.807,0,3.044,.13,1.42)
  for(let k of [-1,1])wheel(x+.946*k,.295)
 }
 b.box('#182737',-9.92-3.15*(coaches-2),.495,0,.16,.302,1.07)
 b.box(ink,-1.881,.601,0,3.344,.323,1.32)
 b.soft(red,-1.846,.766,0,3.49,.173,1.432)
 b.soft(red,-2.99,1.365,0,1.243,1.47,1.335)
 b.box(ruby,-2.974,.978,0,1.31,.261,1.389)
 b.soft(ink,-2.99,2.085,0,1.54,.24,1.563)
 b.soft('#485564',-2.99,2.203,0,1.487,.131,1.419)
 for(let k of [-1,1]){
  b.soft(gold,-2.984,1.607,k*.676,.86,.674,.061)
  b.soft('#183547',-2.984,1.607,k*.72,.71,.554,.05)
  b.box('#68b6c7',-2.84,1.636,k*.752,.116,.438,.027,0,0,-.34)
  b.cyl(gold,-2.988,1.046,k*.717,.148,.04,1,12,PI/2)
  b.box(gold,-1.213,.851,k*.703,2.042,.06,.065)
 }
 b.cyl(red,-1.465,1.274,0,.567,2.14,1,22,0,PI/2)
 b.cyl(coal,-.71,1.274,0,.574,.632,1,22,0,PI/2)
 for(let x of [-2.29,-1.756,-1.055,-.442])b.cyl(gold,x,1.274,0,.592,.085,1,22,0,PI/2)
 b.cyl(ink,-.37,1.274,0,.513,.154,.91,22,0,-PI/2)
 b.cyl(gold,-.27,1.274,0,.299,.08,1,18,0,PI/2)
 b.cyl('#fff6ba',-.218,1.274,0,.222,.042,1,16,0,PI/2)
 b.cyl(ink,-.779,2.012,0,.19,.573,1.38,14)
 b.cyl(gold,-.779,2.27,0,.27,.087,1,14)
 b.cyl(coal,-.779,2.368,0,.328,.173,1.05,14)
 b.cyl('#111726',-.779,2.455,0,.24,.018,1,14)
 b.cyl(gold,-1.724,1.926,0,.23,.279,1,14)
 b.rock(gold,-1.724,2.086,0,.239,.167,.237,0,0,0,orb)
 b.cyl(gold,-2.148,1.985,0,.071,.373,1.35)
 b.box(ruby,-.219,.52,0,.236,.41,1.49)
 b.box('#f23a18',-.115,.252,0,.23,.118,1.541)
 for(let i=-3;i<=3;i++)b.box(red,-.132,.362,i*.205,.07,.4,.096,0,0,.41)
 for(let i=0;i<3;i++)wheel(-3.107+i*.949,.451,true)
 wheel(-.481,.253)
 for(let k of [-1,1]){
  let m=new Model()
  m.soft('#e3dacf',0,0,0,2.086,.116,.072)
  for(let i=-1;i<=1;i++)m.cyl(ink,i*.949,0,k*.049,.078,.061,1,10,PI/2)
  let mesh=m.finish(t);mesh.position.z=k*.824;rods.push(mesh)
 }
 b.finish(t)
 const fumes=[]
 let smoke=new Model()
 for(let i=0;i<5;i++)smoke.rock('#fffdf5',r()*.83-.4,r()*.5,r()*.7-.33,.64,.618,.631,0,r(),0,orb)
 const puff=smoke.finish(t,new T.MeshLambertMaterial({emissive:0x424a50,color:0xe7eef5,transparent:true,depthWrite:false,side:T.FrontSide}),false)
 for(let i=0;i<8;i++){
  const m=puff.clone();m.material=puff.material.clone();t.add(m);fumes.push(m)
 }
 puff.visible=false
 return (x,scale,sec)=>{
  t.visible=scale>0;if(!t.visible)return
  t.position.x=x;t.scale.x=scale*10/(10+3.15*(coaches-2))
  for(let {mesh,rad} of wheels)mesh.rotation.z=-x/rad
  for(let m of rods){m.position.x=-2.158+.212*cos(x/.451);m.position.y=.507-.212*sin(x/.451)}
  for(let i=0;i<fumes.length;i++){
   let p=(sec*.173+i/8)%1, f=fumes[i]
   f.position.set(-.779-4.42*p*p,2.55+p*2.4,.194*sin(p*11));f.scale.setScalar(.09+.67*p);f.material.opacity=.68*clamp(p*12)*clamp((1-p)*1.25);f.rotation.y=p*1.8
  }
 }
}
function balloon(sc,x,y,z,s){
 let b=new Model()
 const colors=['#f75532','#fff2cf','#ffb425','#fff2cf']
 for(let i=0;i<12;i++){
  let a=i*Tau/12
  let g=new T.SphereGeometry(1,4,12,a,Tau/12,0,PI*.846)
  b.put(g.toNonIndexed(),colors[i%4],0,0,0,1,1.115,1)
 }
 b.cyl('#f65529',0,-1.06,0,.29,.253,1.76,12)
 b.box('#a75c26',0,-1.636,0,.491,.393,.49)
 b.box('#ffce6c',0,-1.46,0,.558,.084,.56)
 for(let i of [-1,1])b.box('#704022',i*.237,-1.328,0,.029,.328,.029)
 let m=b.finish(sc,mat,false);m.position.set(x,y,z);m.scale.setScalar(s);return m
}
// Cutaway tunnel. The front wall is removable while learners track a single point.
function mountainRailway(sc){
 const hill=new T.Group();sc.add(hill)
 const b=new Model()
 b.box('#8f775d',0,-4.05,0,30.6,7.64,9.5)
 b.box('#1d3648',0,1.26,-1.53,29.9,3.3,.22)
 b.box('#483e38',0,3.03,0,29.9,.43,3.6)
 b.box('#b6a48d',0,3.45,0,29.9,.58,4.2)
 b.box('#81ac42',0,3.8,0,29.9,.26,4.4)
 for(let i=-7;i<=7;i++){
  const x=i*2,h=1.16+1.96*(1-Math.abs(i/7))+r()*.62
  b.rock('#8bc148',x,3.65+h*.42,-.54,Math.abs(i)===7?.95:2.23,h*.56,2.76,0,.02,0)
  b.rock('#638e51',x,4.4+h*.45,-3.1,Math.abs(i)===7?1:2.37,h*.78,1.41,.02,.01,.14)
  for(let k=0;k<3;k++)tree(b,x+(r()-.5),2.85+h,-.89-r(),.88+1.37*r())
  b.box('#8a7155',x,3,1.86,1.94,.38,.3)
  b.box('#b9a489',x,-.5,1.86,1.94,.47,.3)
  b.box('#f6d69b',x,-.38,4.79,1.93,.32,.15)
  b.rock('#697e3b',x,-1,3.14,2.2,.69,1.64,.1,r(),.05)
  b.rock('#a29b80',x,-2.5,4.6,2.36,1.4,1.9,.1,r(),.1)
  b.rock('#887664',x,-4.88,4.35,2.76,2.75,1.97,.12,r(),.26)
  b.rock('#857f68',x,-6.34,5.82,1.9,1.7,1.95,.18,r(),.2)
  b.rock('#78ac40',x,-.9,4.59,1.9,.62,1.63,.13,r(),.1)
  b.box('#324852',x,1.1,-1.25,.11,2.55,.15)
  if(i%2===0){
   b.box('#ffaf28',x,2.81,.24,.8,.12,1.23)
   b.box('#ffe59b',x,2.595,1.15,.67,.137,.92)
  }
 }
 for(let k of [-1,1]){
  let x=14.78*k
  for(let i=0;i<7;i++)b.box(i%2?'#e1dbbc':'#edd1a9',x,.08+i*.48,1.54,.45,.46,.72)
  b.box('#ffe6c0',x,3.3,0,.78,.3,4.5)
  for(let i=0;i<7;i++)b.box(i%2?'#183047':'#ffc239',x,.19+i*.32,1.924,.31,.301,.1,0,0,0)
 }
 b.finish(hill)
 // Hide the forward terrain only in cutaway mode.
 b.box('#8aa65f',0,1.27,2.54,29.28,4.13,1.38)
 for(let i=-6;i<=6;i++){
  let x=i*2.14
  b.rock('#899273',x,1.74,3,2.12,2.26,1.28,.13,.12,.03)
  b.rock('#9dc749',x,3.68,2.61,2,r()+.62,1.74,.1,.21,.02)
  tree(b,x+.24,.4,4.6,r()*1.2+1.53)
 }
 const cover=b.finish(hill)
 cover.castShadow=false
 hill.visible=false
 return (on,cut)=>{hill.visible=on;cover.visible=!cut}
}

export function setup(canvas){
 let renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const sc=new T.Scene(), pc=new T.PerspectiveCamera(35,1,2,230), oc=new T.OrthographicCamera()
 sc.fog=new T.Fog('#c5e9f6',56,178)
 sc.add(new T.HemisphereLight('#fffaff','#cfdef2',1.87))
 const light=new T.DirectionalLight('#fff0d0',1.91)
 light.position.set(-22,38,22);light.castShadow=true
 Object.assign(light.shadow.camera,{left:-31,right:31,top:21,bottom:-21,near:2,far:99})
 light.shadow.mapSize.set(2048,2048);light.shadow.normalBias=.04;light.shadow.bias=-.00032;light.shadow.radius=2.7
 sc.add(light)
 alpine(sc);terrain(sc)
 const bridge=viaduct(sc),trains=[1,2,3,4].map(i=>buildTrain(sc,i)),mountain=mountainRailway(sc)
 balloon(sc,17,8,-18,1.38)
 let W,H,cam,ox=0,oy=0
 function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight
  renderer.setPixelRatio(Math.min(Math.max(1.5,devicePixelRatio),2,Math.sqrt(3600000/(W*H))))
  renderer.setSize(W,H,false)
 }
 resize()
 const temp=new T.Vector3()
 const project=(x,y,z)=>{temp.set(x,y,z).project(cam);return [(temp.x+1)*.5*W,(1-temp.y)*.5*H]}
 function draw({d=0,L=100,B=300,view='wide',time=0,custom=null,tunnel=false,cut=true,fixed=false}){
  if(W!==canvas.clientWidth||H!==canvas.clientHeight)resize()
  let x=d*30/B-15,len=30*L/B
  const index=clamp(Math.round((len-10)/3.15)+1,0,3)
  trains.forEach((fn,i)=>fn(x,i===index?len/10:0,time))
  bridge.visible=!tunnel;mountain(tunnel,cut)
  // Keep both bridge ends fixed while measuring, even during manual scrubbing.
  // Only the explicitly selected tracking shot follows the locomotive.
  let center=.8,yaw=.074,pitch=.137,dist=54,width=35.8+len*2,rail=.545
  if(view==='ride'){center=x-len*.42;yaw=.46;pitch=.174;dist=29;width=14+len*.91;rail=.565}
  if(view==='side'){center=.5;pitch=.11;rail=.535;width=36.5+len*2}
  if(fixed&&view!=='ride'){center=1.2;dist=54;width=56;pitch=.092;rail=.54}
  if(tunnel&&view!=='ride'){center=.8;width=67;pitch=.115;rail=.565}
  if(custom)({center,yaw,pitch,dist,width,rail}={center,yaw,pitch,dist,width,rail,...custom})
  if(W/H<1)rail=H<660?.476:.5
  if(W/H>2)width*=1+(W/H-2)*.14
  cam=view==='side'?oc:pc
  if(cam===pc){
   cam.aspect=W/H;cam.fov=Math.atan(width/(2*dist*cam.aspect))*360/PI
   cam.setViewOffset(W,H,0,(.5-rail)*H,W,H)
   cam.position.set(center+dist*sin(yaw)*cos(pitch),dist*sin(pitch),dist*cos(pitch)*cos(yaw))
  }else{
   Object.assign(cam,{left:-width*.5,right:width*.5,top:width*H/W*rail,bottom:-width*H/W*(1-rail),near:2,far:230})
   cam.position.set(center,dist*sin(pitch),dist*cos(pitch))
  }
  cam.lookAt(center,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  renderer.render(sc,cam)
  return {p:project,x,len,start:project(-15,0,0),end:project(15,0,0),nose:project(x,0,0),tail:project(x-len,0,0)}
 }
 return {draw,renderer}
}
