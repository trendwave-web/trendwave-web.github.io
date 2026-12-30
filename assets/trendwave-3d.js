(function(){
if(!window.THREE)return;
var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function M(c,r,m,e){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?.55:r,metalness:m==null?.08:m,emissive:e||0x000000,emissiveIntensity:e?.85:0});}
function add(p,geo,mat,x,y,z,rx,ry,rz){var o=new THREE.Mesh(geo,mat);o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);p.add(o);return o;}
function sph(p,r,mat,x,y,z,sx,sy,sz){var o=add(p,new THREE.SphereGeometry(r,28,22),mat,x,y,z);o.scale.set(sx||1,sy||1,sz||1);return o;}
function box(p,w,h,d,mat,x,y,z,rx,ry,rz){return add(p,new THREE.BoxGeometry(w,h,d),mat,x,y,z,rx,ry,rz);}
function cyl(p,rt,rb,h,mat,x,y,z,rx,ry,rz){return add(p,new THREE.CylinderGeometry(rt,rb,h,24),mat,x,y,z,rx,ry,rz);}
function cone(p,r,h,mat,x,y,z,rx,ry,rz){return add(p,new THREE.ConeGeometry(r,h,20),mat,x,y,z,rx,ry,rz);}
function limb(p,ax,ay,az,bx,by,bz,r,mat){
  var a=new THREE.Vector3(ax,ay,az),b=new THREE.Vector3(bx,by,bz);
  var d=new THREE.Vector3().subVectors(b,a),len=d.length();
  var o=new THREE.Mesh(new THREE.CylinderGeometry(r*.82,r,len,18),mat);
  o.position.copy(a).addScaledVector(d,.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  p.add(o);sph(p,r,mat,ax,ay,az);sph(p,r*.85,mat,bx,by,bz);return o;
}
function hand(p,x,y,z,s,skin,spread){
  var g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);
  sph(g,.20,skin,0,0,0,1.05,1.15,.55);
  var fx=[-.15,-.05,.05,.15],fl=[.30,.38,.36,.27];
  for(var i=0;i<4;i++){
    var tipX=fx[i]*(spread||1.7),tipY=.20+fl[i],tipZ=.22;
    limb(g,fx[i],.16,.05,tipX,tipY,tipZ,.045,skin);
  }
  limb(g,-.18,-.05,.05,-.34,.14,.20,.05,skin);
  return g;
}
function controller(p,x,y,z,s,body,accent){
  var g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);
  sph(g,.34,body,0,0,0,1.55,.82,.55);
  sph(g,.20,body,-.48,-.18,0,1,1.25,.55);sph(g,.20,body,.48,-.18,0,1,1.25,.55);
  cyl(g,.075,.075,.07,M(0x14142a,.4,.2),-.20,.06,.20,Math.PI/2);
  cyl(g,.075,.075,.07,M(0x14142a,.4,.2),.08,-.10,.20,Math.PI/2);
  var cols=[0xff3d9a,0x38b6ff,0xffd23d,0x39ff88];
  for(var i=0;i<4;i++)sph(g,.045,M(cols[i],.3,.1,cols[i]),.30+((i%2)*.14-.07),.10+((i<2)?.09:-.09),.21);
  box(g,.30,.05,.03,accent,0,.20,.19);
  return g;
}
function crown(p,x,y,z,s,mat){
  var g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);
  box(g,.62,.16,.10,mat,0,0,0);
  cone(g,.13,.34,mat,-.24,.22,0);cone(g,.15,.44,mat,0,.27,0);cone(g,.13,.34,mat,.24,.22,0);
  return g;
}
function eyes(p,y,z,dx,r,mat){
  sph(p,r,mat,-dx,y,z,1,1.25,.5);sph(p,r,mat,dx,y,z,1,1.25,.5);
}
function headset(p,y,mat,glow){
  var band=add(p,new THREE.TorusGeometry(.46,.055,12,36,Math.PI),mat,0,y+.05,0,0,0,0);
  cyl(p,.16,.16,.13,mat,-.46,y,0,0,0,Math.PI/2);
  cyl(p,.16,.16,.13,mat,.46,y,0,0,0,Math.PI/2);
  sph(p,.07,glow,-.53,y,0,1,1,1);sph(p,.07,glow,.53,y,0,1,1,1);
  limb(p,.46,y-.08,.05,.30,y-.34,.34,.028,mat);
  sph(p,.055,glow,.28,y-.36,.38);
  return band;
}

/* ---------- HERO GAMER: masked, hand reaching out of the screen ---------- */
function buildHero(){
  var g=new THREE.Group();
  var skin=M(0xc98a64,.62),hair=M(0x15101f,.5),hoodie=M(0x1b1030,.72),purple=M(0x8b3dff,.45,.15,0x3a0a80),pink=M(0xff3d9a,.4,.1,0x66002e),dark=M(0x0d0d1c,.45,.25);
  var torso=cyl(g,.60,.82,1.85,hoodie,0,-.75,0);torso.scale.z=.62;
  sph(g,.62,hoodie,0,.16,0,1.08,.55,.62);
  box(g,.07,1.55,.05,purple,0,-.72,.40);
  box(g,.52,.42,.06,M(0x241243,.7),0,-1.28,.38);
  crown(g,0,-.18,.43,.55,pink);
  var hood=add(g,new THREE.TorusGeometry(.42,.15,14,32),M(0x2a1650,.75),0,.38,-.18,Math.PI/2.4,0,0);hood.scale.set(1,1,.8);
  cyl(g,.17,.20,.34,skin,0,.48,0);
  var head=new THREE.Group();head.position.set(0,.98,0);g.add(head);
  sph(head,.43,skin,0,0,0,.92,1.05,.95);
  sph(head,.45,hair,0,.20,-.07,1,.78,1);
  cone(head,.15,.48,hair,-.28,.48,.05,0,0,.45);cone(head,.16,.56,hair,-.05,.56,.02,0,0,.12);
  cone(head,.15,.50,hair,.20,.50,.03,0,0,-.3);cone(head,.12,.40,hair,.36,.36,-.05,0,0,-.65);
  box(head,.17,.045,.03,hair,-.16,.17,.40,0,0,.18);box(head,.17,.045,.03,hair,.16,.17,.40,0,0,-.18);
  eyes(head,.06,.40,.16,.045,M(0x140f1e,.3));
  sph(head,.30,M(0x11111f,.6),0,-.24,.24,1.08,.78,.62);
  box(head,.44,.05,.04,purple,0,-.13,.43);
  headset(head,.08,dark,pink);
  /* left arm down holding a controller */
  limb(g,-.60,.05,0,-1.02,-.62,.28,.19,hoodie);
  limb(g,-1.02,-.62,.28,-.82,-1.02,.78,.155,hoodie);
  hand(g,-.80,-1.06,.92,.72,skin,1.1);
  var pad=controller(g,-.86,-1.02,1.02,.78,M(0xf2f2ff,.35,.15),purple);pad.rotation.set(-.35,.35,.15);
  /* right arm reaching straight toward the viewer: real depth, hand nearest camera */
  limb(g,.60,.05,0,1.02,-.28,.55,.20,hoodie);
  limb(g,1.02,-.28,.55,.82,-.42,1.45,.165,hoodie);
  cyl(g,.19,.21,.22,purple,.86,-.40,1.30,1.15,0,-.2);
  var reach=hand(g,.80,-.38,1.88,1.28,skin,1.9);
  reach.rotation.set(-.25,-.15,.1);
  /* floating 3D props at different depths */
  var pad2=controller(g,-1.45,.92,.35,.62,M(0xf2f2ff,.35,.15),pink);
  var helm=new THREE.Group();helm.position.set(1.42,1.05,-.15);g.add(helm);
  sph(helm,.40,M(0x2a2a3a,.35,.45),0,0,0,1,.92,1);
  sph(helm,.34,M(0x0a0a16,.2,.6),0,-.06,.18,1,.62,.7);
  box(helm,.55,.07,.06,pink,0,.30,.30);
  var cr1=crown(g,-1.15,1.62,-.3,.8,M(0xffd23d,.3,.7,0x664d00));
  var cr2=crown(g,1.25,-1.35,.5,.62,purple);
  sph(g,.13,pink,-1.55,-.35,.7);sph(g,.10,purple,1.6,.25,.9);
  return {group:g,animate:function(t){
    head.rotation.y=Math.sin(t*.7)*.14;head.rotation.z=Math.sin(t*.9)*.045;
    reach.position.z=1.88+Math.sin(t*1.5)*.14;
    reach.rotation.z=.1+Math.sin(t*1.5)*.06;
    pad2.rotation.y=Math.sin(t*.9)*.55;pad2.position.y=.92+Math.sin(t*1.3)*.10;
    helm.rotation.y=Math.sin(t*.8+1)*.5;helm.position.y=1.05+Math.cos(t*1.2)*.09;
    cr1.rotation.y=t*.7;cr2.rotation.y=-t*.6;
    cr1.position.y=1.62+Math.sin(t*1.4)*.07;
  }};
}

/* ---------- GAMING: helmet character holding controller toward viewer ---------- */
function buildGaming(){
  var g=new THREE.Group();
  var skin=M(0xb97a52,.62),olive=M(0x4a5238,.6,.15),vest=M(0x2e3324,.7),dark=M(0x14141f,.45,.3),purple=M(0x8b3dff,.45,.15,0x3a0a80);
  var torso=cyl(g,.58,.78,1.8,M(0x6b7280,.75),0,-.78,0);torso.scale.z=.62;
  box(g,.78,1.05,.16,vest,0,-.55,.30);
  box(g,.30,.34,.08,olive,-.22,-.85,.42);box(g,.30,.34,.08,olive,.22,-.85,.42);
  box(g,.62,.10,.06,purple,0,-.08,.42);
  box(g,.72,1.15,.34,olive,0,-.55,-.48);
  cyl(g,.16,.19,.32,skin,0,.42,0);
  var head=new THREE.Group();head.position.set(0,.92,0);g.add(head);
  sph(head,.42,skin,0,0,0,.92,1.05,.95);
  sph(head,.50,olive,0,.14,-.04,1.02,.88,1.02);
  sph(head,.43,M(0x0c1220,.15,.65),0,.02,.20,.95,.72,.72);
  box(head,.70,.08,.10,dark,0,-.28,.30);
  cyl(head,.09,.09,.30,dark,.48,-.05,.05,0,0,.5);
  sph(head,.06,M(0x39ff88,.3,.1,0x0a662e),.55,.12,.10);
  limb(g,-.58,.02,0,-.95,-.55,.45,.19,M(0x6b7280,.75));
  limb(g,.58,.02,0,.95,-.55,.45,.19,M(0x6b7280,.75));
  limb(g,-.95,-.55,.45,-.42,-.82,1.05,.15,skin);
  limb(g,.95,-.55,.45,.42,-.82,1.05,.15,skin);
  hand(g,-.40,-.84,1.18,.7,skin,1.05);hand(g,.40,-.84,1.18,.7,skin,1.05);
  var pad=controller(g,0,-.82,1.28,.95,dark,purple);pad.rotation.x=-.3;
  var cr=crown(g,-1.25,1.35,-.2,.7,M(0xffd23d,.3,.7,0x664d00));
  sph(g,.11,purple,1.35,.75,.5);sph(g,.09,M(0xff3d9a,.4,.1,0x66002e),-1.4,.15,.6);
  return {group:g,animate:function(t){
    head.rotation.y=Math.sin(t*.8)*.16;
    pad.position.z=1.28+Math.sin(t*1.6)*.10;pad.rotation.y=Math.sin(t*1.1)*.14;
    cr.rotation.y=t*.8;cr.position.y=1.35+Math.sin(t*1.5)*.07;
  }};
}

/* ---------- AI ROBOT with laptop, hand toward viewer ---------- */
function buildAI(){
  var g=new THREE.Group();
  var white=M(0xf4f7ff,.28,.25),blue=M(0x1677ff,.35,.3,0x003a80),cyan=M(0x38e1ff,.25,.1,0x0a7ea8),dark=M(0x0a1428,.3,.4);
  var torso=cyl(g,.52,.68,1.45,white,0,-.85,0);torso.scale.z=.7;
  sph(g,.30,cyan,0,-.62,.40,1,1,.45);
  sph(g,.16,M(0xbffbff,.2,.1,0x38e1ff),0,-.62,.52,1,1,.5);
  box(g,.72,.12,.08,blue,0,-1.35,.36);
  cyl(g,.16,.18,.30,dark,0,.02,0);
  var head=new THREE.Group();head.position.set(0,.72,0);g.add(head);
  sph(head,.56,white,0,0,0,1.08,.92,.92);
  sph(head,.47,dark,0,-.02,.22,1.02,.78,.72);
  sph(head,.085,cyan,-.19,.06,.58,1,1.35,.5);sph(head,.085,cyan,.19,.06,.58,1,1.35,.5);
  box(head,.20,.045,.03,cyan,0,-.20,.60);
  cyl(head,.15,.15,.12,blue,-.60,0,0,0,0,Math.PI/2);cyl(head,.15,.15,.12,blue,.60,0,0,0,0,Math.PI/2);
  limb(head,0,.50,0,.16,.86,0,.035,dark);sph(head,.085,cyan,.18,.90,0);
  /* left arm holding laptop */
  limb(g,-.55,-.35,0,-.98,-.85,.35,.15,white);
  limb(g,-.98,-.85,.35,-.62,-1.05,.85,.12,white);
  var lap=new THREE.Group();lap.position.set(-.55,-1.02,1.02);lap.rotation.set(-.25,.45,0);g.add(lap);
  box(lap,.95,.62,.06,dark,0,.28,0);
  box(lap,.84,.51,.02,M(0x0e2a52,.25,.2,0x0a4a80),0,.28,.045);
  sph(lap,.13,cyan,0,.32,.07,1,1,.4);
  box(lap,.95,.06,.55,M(0x1c2b4a,.4,.4),0,-.04,.22,.35,0,0);
  /* right arm reaching toward viewer */
  limb(g,.55,-.35,0,.98,-.62,.55,.15,white);
  limb(g,.98,-.62,.55,.82,-.55,1.35,.12,white);
  var reach=hand(g,.80,-.52,1.72,1.05,white,1.8);reach.rotation.set(-.2,-.12,.08);
  var gear=new THREE.Group();gear.position.set(-1.35,1.05,-.1);g.add(gear);
  cyl(gear,.30,.30,.12,blue,0,0,0,Math.PI/2);
  for(var i=0;i<8;i++){var a=i/8*Math.PI*2;box(gear,.13,.20,.12,blue,Math.cos(a)*.36,Math.sin(a)*.36,0,0,0,a);}
  sph(gear,.13,dark,0,0,.08,1,1,.6);
  sph(g,.10,cyan,1.42,.95,.4);sph(g,.08,blue,-1.45,-.15,.6);
  box(g,.20,.20,.20,cyan,1.35,-1.25,.3,.5,.6,0);
  return {group:g,animate:function(t){
    head.rotation.y=Math.sin(t*.75)*.18;head.rotation.z=Math.sin(t*1.1)*.05;
    reach.position.z=1.72+Math.sin(t*1.5)*.13;
    gear.rotation.z=t*.9;gear.position.y=1.05+Math.sin(t*1.3)*.08;
    lap.rotation.y=.45+Math.sin(t*.9)*.08;
  }};
}

/* ---------- UGC CREATOR with ring light, hand toward viewer ---------- */
function buildUGC(){
  var g=new THREE.Group();
  var skin=M(0xd99a72,.6),hair=M(0x4a2410,.55),top=M(0xff3d9a,.6),dark=M(0x171722,.45,.3),pink=M(0xff5da2,.35,.1,0x800040);
  sph(g,.62,hair,0,-.15,-.34,.95,1.65,.62);
  var torso=cyl(g,.50,.70,1.65,top,0,-.85,0);torso.scale.z=.62;
  sph(g,.52,top,0,-.10,0,1.05,.55,.62);
  box(g,.46,.09,.05,M(0xffffff,.5),0,-.42,.37);
  cyl(g,.15,.18,.34,skin,0,.42,0);
  var head=new THREE.Group();head.position.set(0,.94,0);g.add(head);
  sph(head,.42,skin,0,0,0,.9,1.06,.94);
  sph(head,.46,hair,0,.20,-.10,1,.82,1);
  sph(head,.30,hair,-.40,-.35,-.08,.55,1.5,.6);sph(head,.30,hair,.40,-.35,-.08,.55,1.5,.6);
  box(head,.16,.04,.03,hair,-.15,.16,.39,0,0,.15);box(head,.16,.04,.03,hair,.15,.16,.39,0,0,-.15);
  eyes(head,.05,.39,.15,.05,M(0x20101a,.3));
  sph(head,.09,M(0xff8fb8,.5),-.24,-.12,.34,1,.7,.4);sph(head,.09,M(0xff8fb8,.5),.24,-.12,.34,1,.7,.4);
  sph(head,.10,M(0xc2185b,.45),0,-.24,.38,1.25,.55,.5);
  sph(head,.055,M(0xffd23d,.3,.7),-.42,-.18,.05);sph(head,.055,M(0xffd23d,.3,.7),.42,-.18,.05);
  /* left arm up, peace hand near face */
  limb(g,-.52,-.05,0,-.92,.42,.30,.155,skin);
  limb(g,-.92,.42,.30,-.68,.92,.62,.13,skin);
  var peace=hand(g,-.66,1.02,.72,.72,skin,.55);peace.rotation.z=.25;
  /* right arm reaching toward viewer holding phone */
  limb(g,.52,-.05,0,.95,-.42,.55,.155,skin);
  limb(g,.95,-.42,.55,.80,-.48,1.32,.13,skin);
  var reach=hand(g,.78,-.46,1.62,.95,skin,1.5);reach.rotation.set(-.2,-.1,.1);
  var phone=new THREE.Group();phone.position.set(.80,-.28,1.86);phone.rotation.set(-.15,-.2,.12);g.add(phone);
  box(phone,.34,.62,.05,dark,0,0,0);
  box(phone,.29,.55,.02,M(0x35104a,.25,.2,0x5b21b6),0,0,.04);
  sph(phone,.045,pink,0,.20,.06,1,1,.5);
  /* ring light on stand, right side, real 3D torus */
  var ring=new THREE.Group();ring.position.set(1.42,.35,-.25);g.add(ring);
  add(ring,new THREE.TorusGeometry(.52,.055,14,48),M(0xffffff,.3,.1,0xffc2dd),0,0,0);
  box(ring,.16,.30,.05,dark,0,0,-.04);
  limb(ring,0,-.52,-.05,0,-1.85,-.05,.04,dark);
  limb(ring,0,-1.55,-.05,-.42,-2.05,.15,.032,dark);
  limb(ring,0,-1.55,-.05,.42,-2.05,.15,.032,dark);
  /* microphone left */
  limb(g,-1.35,-1.7,.2,-1.25,-.35,.35,.035,dark);
  sph(g,.17,M(0x2a2a3a,.8),-1.24,-.18,.38,.85,1.25,.85);
  box(g,.24,.06,.06,pink,-1.24,-.42,.42);
  sph(g,.09,pink,-1.45,1.25,.3);sph(g,.07,M(0xffd23d,.3,.7),1.15,1.55,.2);
  return {group:g,animate:function(t){
    head.rotation.y=Math.sin(t*.8)*.15;head.rotation.z=Math.sin(t*1.05)*.05;
    peace.rotation.z=.25+Math.sin(t*2)*.10;
    reach.position.z=1.62+Math.sin(t*1.5)*.11;
    phone.position.z=1.86+Math.sin(t*1.5)*.11;phone.rotation.y=-.2+Math.sin(t*1.1)*.10;
    ring.rotation.y=Math.sin(t*.7)*.18;
  }};
}

var BUILDERS={hero:buildHero,gaming:buildGaming,ai:buildAI,ugc:buildUGC};
var ACCENT={hero:0xb04dff,gaming:0xb04dff,ai:0x38b6ff,ugc:0xff3d9a};
var scenes=[];

function makeScene(canvas){
  var type=canvas.getAttribute('data-model')||'gaming';
  var renderer;
  try{renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:true});}
  catch(e){return null;}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
  var scene=new THREE.Scene();
  scene.fog=new THREE.Fog(0x0a0620,9,17);
  var camera=new THREE.PerspectiveCamera(34,1,.1,60);
  camera.position.set(0,.15,7.4);camera.lookAt(0,-.05,0);
  scene.add(new THREE.AmbientLight(0xffffff,.55));
  var key=new THREE.DirectionalLight(0xffffff,1.05);key.position.set(3,5,6);scene.add(key);
  var rim=new THREE.PointLight(ACCENT[type]||0xb04dff,1.6,20);rim.position.set(-4,2,-2);scene.add(rim);
  var fill=new THREE.PointLight(0x38b6ff,.65,20);fill.position.set(4,-2,4);scene.add(fill);
  var front=new THREE.PointLight(0xffffff,.5,16);front.position.set(0,1,7);scene.add(front);
  /* depth particles behind the character */
  var n=130,pos=new Float32Array(n*3);
  for(var i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*11;pos[i*3+1]=(Math.random()-.5)*6.5;pos[i*3+2]=-2.5-Math.random()*4;}
  var pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  var points=new THREE.Points(pg,new THREE.PointsMaterial({color:ACCENT[type]||0xb04dff,size:.055,transparent:true,opacity:.85}));
  scene.add(points);
  var built=BUILDERS[type]();
  var root=new THREE.Group();root.add(built.group);scene.add(root);
  var isHero=type==='hero',isThumb=canvas.closest&&canvas.closest('.thumb');
  var baseY=isHero?-.15:(isThumb?.35:.30);
  var baseScale=isHero?1.12:(isThumb?.92:1.02);
  root.position.y=baseY;root.scale.setScalar(baseScale);
  var st={canvas:canvas,renderer:renderer,scene:scene,camera:camera,root:root,built:built,type:type,
    baseY:baseY,baseScale:baseScale,active:false,tx:0,ty:0,rx:0,ry:0,phase:Math.random()*6.28,points:points};
  var host=canvas.parentElement;
  function pointer(e){
    var r=host.getBoundingClientRect();if(!r.width)return;
    st.ty=((e.clientX-r.left)/r.width-.5)*.85;
    st.tx=((e.clientY-r.top)/r.height-.5)*.45;
  }
  host.addEventListener('pointermove',pointer);
  host.addEventListener('pointerleave',function(){st.tx=0;st.ty=0;});
  st.resize=function(){
    var w=host.clientWidth||300,h=host.clientHeight||300;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    var fit=w/h<.8?.82:(w/h<1.15?.94:1);
    root.scale.setScalar(baseScale*fit);
    root.position.x=(st.type==='hero'&&w<760)?.62:0;
  };
  st.setType=function(next){
    if(next===st.type)return;
    root.remove(st.built.group);
    st.type=next;st.built=BUILDERS[next]();root.add(st.built.group);
    rim.color.setHex(ACCENT[next]||0xb04dff);
    points.material.color.setHex(ACCENT[next]||0xb04dff);
    canvas.setAttribute('data-model',next);
  };
  st.resize();
  return st;
}

document.querySelectorAll('canvas.model3d').forEach(function(c){
  var st=makeScene(c);if(st)scenes.push(st);
});
var catScene=null;
scenes.forEach(function(st){if(st.canvas.id==='catCanvas')catScene=st;});
window.setCatModel=function(k){if(catScene){catScene.setType(k);catScene.resize();}};

if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      scenes.forEach(function(st){if(st.canvas===en.target)st.active=en.isIntersecting;});
    });
  },{rootMargin:'120px'});
  scenes.forEach(function(st){io.observe(st.canvas);});
}else{scenes.forEach(function(st){st.active=true;});}

var resizeTimer;
window.addEventListener('resize',function(){
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(function(){scenes.forEach(function(st){st.resize();});},120);
});


/* ---------- 9 DISTINCT GAMING CHARACTERS for homepage cards ----------
   One shared WebGL renderer draws each character into its own card thumb
   (scissor-clipped to the thumb), so the full character always fits with
   margin on phone / tablet / laptop / PC — never cut, no text on model. */
var VARIANTS=[
 {skin:0xb97a52,outfit:0x2e1065,accent:0x875cff,gear:'helmet',prop:'controller',pose:'pad'},
 {skin:0x8a5a3b,outfit:0x0f766e,accent:0x2dd4bf,gear:'hood',prop:'trophy',pose:'reach'},
 {skin:0xe8b08a,outfit:0x991b1b,accent:0xf87171,gear:'cap',prop:'keyboard',pose:'pad'},
 {skin:0xc98a64,outfit:0x1e3a8a,accent:0x38bdf8,gear:'robot',prop:'gem',pose:'reach'},
 {skin:0x6b4226,outfit:0x166534,accent:0x4ade80,gear:'beanie',prop:'ball',pose:'reach'},
 {skin:0xd99a72,outfit:0x9a3412,accent:0xfb923c,gear:'mohawk',prop:'wheel',pose:'pad'},
 {skin:0xe8b08a,outfit:0x86198f,accent:0xe879f9,gear:'bun',prop:'phone',pose:'reach',female:true},
 {skin:0xa06a42,outfit:0x713f12,accent:0xfacc15,gear:'knight',prop:'shield',pose:'reach'},
 {skin:0xc98a64,outfit:0x155e75,accent:0x22d3ee,gear:'space',prop:'planet',pose:'reach'}
];
function buildVariant(v){
  var g=new THREE.Group();
  var skin=M(v.skin,.6),outfit=M(v.outfit,.68),accent=M(v.accent,.35,.2,v.accent),dark=M(0x12121f,.45,.3),white=M(0xf4f7ff,.35,.1);
  var torso=cyl(g,.56,.80,1.85,outfit,0,-.80,0);torso.scale.z=.62;
  sph(g,.58,outfit,0,.08,0,1.12,.55,.62);
  box(g,.70,.95,.14,M(0x0c1220,.55,.25),0,-.55,.32);
  box(g,.56,.09,.05,accent,0,-.18,.41);
  box(g,.20,.20,.05,accent,0,-.62,.41,0,0,Math.PI/4);
  box(g,.78,.13,.30,dark,0,-1.48,.10);
  sph(g,.30,accent,0,-1.48,.30,1,.55,.4);
  cyl(g,.16,.19,.34,skin,0,.40,0);
  var head=new THREE.Group();head.position.set(0,.92,0);g.add(head);
  sph(head,.42,skin,0,0,0,.92,1.05,.95);
  var hair=M(0x1a1226,.55);
  if(v.gear==='helmet'){
    sph(head,.50,M(0x312e81,.4,.35),0,.15,-.05,1.02,.88,1.02);
    sph(head,.43,M(0x0c1220,.15,.65),0,.0,.20,.95,.72,.72);
    box(head,.72,.07,.09,accent,0,.34,.34);
  }else if(v.gear==='hood'){
    sph(head,.50,outfit,0,.10,-.14,1.05,1.02,1.02);
    sph(head,.43,skin,0,-.02,.08,.9,1.02,.92);
    headset(head,.06,dark,accent);
    eyes(head,.04,.46,.15,.045,M(0x140f1e,.3));
    sph(head,.09,M(0x7c2d12,.5),0,-.22,.44,1.2,.5,.45);
  }else if(v.gear==='cap'){
    sph(head,.45,M(0x7f1d1d,.6),0,.22,-.03,1,.72,1);
    box(head,.62,.06,.42,M(0x991b1b,.6),0,.20,.48);
    box(head,.30,.20,.04,dark,-.17,.02,.42);box(head,.30,.20,.04,dark,.17,.02,.42);
    box(head,.56,.05,.04,accent,0,.02,.45);
    sph(head,.09,M(0x9a3412,.5),0,-.24,.40,1.2,.5,.45);
  }else if(v.gear==='robot'){
    box(head,.78,.72,.70,M(0xdbeafe,.3,.45),0,.02,0);
    box(head,.64,.44,.06,M(0x0a1428,.2,.5),0,.02,.37);
    sph(head,.075,accent,-.16,.08,.42,1,1.4,.5);sph(head,.075,accent,.16,.08,.42,1,1.4,.5);
    box(head,.22,.045,.03,accent,0,-.14,.42);
    limb(head,0,.38,0,.14,.72,0,.03,dark);sph(head,.075,accent,.16,.76,0);
    cyl(head,.13,.13,.12,accent,-.44,.02,0,0,0,Math.PI/2);cyl(head,.13,.13,.12,accent,.44,.02,0,0,0,Math.PI/2);
  }else if(v.gear==='beanie'){
    sph(head,.46,M(0x14532d,.7),0,.24,-.02,1,.75,1);
    cyl(head,.45,.46,.16,M(0x166534,.7),0,.14,0);
    sph(head,.11,white,0,.58,0);
    eyes(head,.0,.40,.15,.048,M(0x140f1e,.3));
    box(head,.16,.04,.03,hair,-.15,.13,.40,0,0,.15);box(head,.16,.04,.03,hair,.15,.13,.40,0,0,-.15);
    sph(head,.10,M(0xffffff,.4),0,-.23,.40,1.35,.6,.45);
  }else if(v.gear==='mohawk'){
    for(var i=0;i<5;i++)cone(head,.11,.52-i*.05,M(0xea580c,.55),0,.48+Math.sin(i/4*Math.PI)*.14,-.30+i*.15,-.25+i*.13,0,0);
    sph(head,.31,M(0x11111f,.6),0,-.24,.23,1.08,.78,.62);
    box(head,.46,.05,.04,accent,0,-.12,.43);
    eyes(head,.07,.40,.16,.045,M(0x140f1e,.3));
    box(head,.17,.045,.03,hair,-.16,.18,.40,0,0,.3);box(head,.17,.045,.03,hair,.16,.18,.40,0,0,-.3);
  }else if(v.gear==='bun'){
    sph(head,.46,M(0x3b1d0f,.55),0,.18,-.10,1,.85,1);
    sph(head,.20,M(0x3b1d0f,.55),0,.58,-.12);
    sph(head,.28,M(0x3b1d0f,.55),-.42,-.38,-.10,.55,1.45,.6);
    sph(head,.28,M(0x3b1d0f,.55),.42,-.38,-.10,.55,1.45,.6);
    headset(head,.05,dark,accent);
    eyes(head,.04,.40,.15,.052,M(0x20101a,.3));
    sph(head,.085,M(0xff8fb8,.5),-.24,-.12,.35,1,.7,.4);sph(head,.085,M(0xff8fb8,.5),.24,-.12,.35,1,.7,.4);
    sph(head,.095,M(0xc2185b,.45),0,-.23,.40,1.25,.55,.5);
  }else if(v.gear==='knight'){
    cyl(head,.44,.48,.78,M(0xb45309,.35,.75),0,.08,0);
    sph(head,.44,M(0xd97706,.35,.75),0,.46,0,1,.62,1);
    box(head,.58,.09,.06,M(0x111827,.4,.4),0,.10,.44);
    box(head,.07,.34,.06,M(0x111827,.4,.4),0,-.14,.45);
    for(var j=0;j<4;j++)box(head,.07,.42,.16,M(0xdc2626,.6),0,.72,-.30+j*.20,-.35+j*.22,0,0);
    sph(head,.07,accent,0,.34,.46);
  }else{ /* space */
    sph(head,.58,new THREE.MeshStandardMaterial({color:0xbfe9ff,roughness:.08,metalness:.1,transparent:true,opacity:.22}),0,.06,0);
    sph(head,.45,hair,0,.22,-.06,1,.78,1);
    eyes(head,.04,.40,.15,.046,M(0x140f1e,.3));
    sph(head,.09,M(0x9a3412,.5),0,-.22,.40,1.2,.5,.45);
    headset(head,.04,white,accent);
    var rimT=add(head,new THREE.TorusGeometry(.50,.055,12,40),white,0,-.42,0,Math.PI/2,0,0);
  }
  var reach=null,prop=null;
  if(v.pose==='pad'){
    limb(g,-.58,.02,0,-.96,-.55,.45,.19,outfit);limb(g,.58,.02,0,.96,-.55,.45,.19,outfit);
    limb(g,-.96,-.55,.45,-.44,-.84,1.02,.15,skin);limb(g,.96,-.55,.45,.44,-.84,1.02,.15,skin);
    hand(g,-.42,-.86,1.14,.68,skin,1.05);hand(g,.42,-.86,1.14,.68,skin,1.05);
  }else{
    limb(g,-.58,.02,0,-1.0,-.62,.30,.19,outfit);
    limb(g,-1.0,-.62,.30,-.80,-1.05,.78,.15,skin);
    hand(g,-.78,-1.08,.90,.7,skin,1.1);
    limb(g,.58,.02,0,1.02,-.26,.55,.20,outfit);
    limb(g,1.02,-.26,.55,.82,-.40,1.42,.16,outfit);
    cyl(g,.19,.21,.22,accent,.86,-.38,1.28,1.15,0,-.2);
    reach=hand(g,.80,-.36,1.84,1.24,skin,1.85);reach.rotation.set(-.25,-.15,.1);
  }
  prop=new THREE.Group();g.add(prop);
  if(v.prop==='controller'){prop.position.set(0,-.84,1.24);var pc=controller(prop,0,0,0,.95,dark,accent);pc.rotation.x=-.3;}
  else if(v.prop==='trophy'){prop.position.set(-1.32,.78,.35);
    cyl(prop,.30,.20,.52,M(0xfacc15,.25,.85,0x664d00),0,.18,0);
    add(prop,new THREE.TorusGeometry(.20,.045,10,24,Math.PI),M(0xfacc15,.25,.85),-.32,.22,0,0,0,Math.PI/2);
    add(prop,new THREE.TorusGeometry(.20,.045,10,24,Math.PI),M(0xfacc15,.25,.85),.32,.22,0,0,0,-Math.PI/2);
    cyl(prop,.07,.07,.30,M(0xfacc15,.25,.85),0,-.22,0);box(prop,.44,.10,.30,dark,0,-.42,0);
    sph(prop,.11,accent,0,.22,.30,1,1,.5);}
  else if(v.prop==='keyboard'){prop.position.set(0,-.92,1.18);prop.rotation.x=-.42;
    box(prop,1.35,.09,.48,dark,0,0,0);
    for(var r=0;r<3;r++)for(var c=0;c<9;c++)box(prop,.105,.045,.095,(r+c)%4?white:accent,-.56+c*.14,.07,-.14+r*.14);}
  else if(v.prop==='gem'){prop.position.set(-1.30,.85,.45);
    add(prop,new THREE.OctahedronGeometry(.40),M(0x38bdf8,.12,.2,0x0369a1),0,0,0).scale.y=1.45;
    add(prop,new THREE.OctahedronGeometry(.20),M(0xbae6fd,.1,.1,0x38bdf8),.42,-.42,.15).scale.y=1.4;}
  else if(v.prop==='ball'){prop.position.set(-1.28,-.55,.75);
    sph(prop,.42,white,0,0,0);
    sph(prop,.15,dark,0,.08,.36,1,1,.5);sph(prop,.12,dark,-.32,-.18,.24,1,1,.5);sph(prop,.12,dark,.32,-.18,.24,1,1,.5);sph(prop,.11,dark,0,.38,.16,1,.6,.6);}
  else if(v.prop==='wheel'){prop.position.set(0,-.80,1.20);prop.rotation.x=-.28;
    add(prop,new THREE.TorusGeometry(.52,.075,14,44),dark,0,0,0);
    box(prop,.98,.09,.07,dark,0,0,0);box(prop,.09,.62,.07,dark,0,-.18,0);
    cyl(prop,.15,.15,.12,accent,0,0,.04,Math.PI/2);}
  else if(v.prop==='phone'){prop.position.set(-1.30,.55,.55);prop.rotation.set(-.12,.35,.1);
    box(prop,.40,.74,.06,dark,0,0,0);box(prop,.34,.66,.02,M(0x35104a,.25,.2,0x86198f),0,0,.045);
    sph(prop,.06,accent,0,.22,.07,1,1,.5);box(prop,.20,.05,.02,white,0,-.16,.07);}
  else if(v.prop==='shield'){prop.position.set(-1.28,-.35,.65);prop.rotation.y=.35;
    var sh=sph(prop,.58,M(0xb45309,.3,.8),0,0,0,.82,1.12,.28);
    box(prop,.13,.95,.07,M(0xdc2626,.5,.2),0,0,.17);box(prop,.62,.13,.07,M(0xdc2626,.5,.2),0,.16,.17);
    sph(prop,.12,accent,0,.16,.24,1,1,.6);}
  else{prop.position.set(-1.32,.82,.30);
    sph(prop,.38,M(0x0ea5e9,.45,.15,0x075985),0,0,0);
    sph(prop,.13,M(0x4ade80,.6),-.14,.12,.30,1,.7,.5);sph(prop,.10,M(0x4ade80,.6),.18,-.14,.30,1,.7,.5);
    var pr=add(prop,new THREE.TorusGeometry(.58,.045,10,44),accent,0,0,0,1.25,0,-.35);}
  sph(g,.09,accent,1.38,1.02,.45);sph(g,.07,white,-1.48,-1.18,.55);sph(g,.06,accent,1.45,-1.30,.30);
  var shadow=add(g,new THREE.CircleGeometry(1.05,36),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.38}),0,-1.78,-.15,-Math.PI/2,0,0);
  shadow.scale.set(1.25,.55,1);
  return {group:g,animate:function(t){
    head.rotation.y=Math.sin(t*.8)*.16;head.rotation.z=Math.sin(t*1.05)*.04;
    if(reach){reach.position.z=1.84+Math.sin(t*1.55)*.13;reach.rotation.z=.1+Math.sin(t*1.55)*.06;}
    if(prop){if(prop.userData.by==null)prop.userData.by=prop.position.y;prop.position.y=prop.userData.by+Math.sin(t*1.6)*.07;prop.rotation.y=Math.sin(t*.95)*.28;}
  }};
}

/* shared overlay renderer for the 9 gaming card characters */
var gamingThumbs=[].slice.call(document.querySelectorAll('.gaming-thumb'));
var overlay=null,overlayScenes=[],pointerNX=0,pointerNY=0,overlayDirty=false;
if(gamingThumbs.length){
  try{
    var oc=document.createElement('canvas');oc.id='gaming3dOverlay';oc.setAttribute('aria-hidden','true');
    document.body.appendChild(oc);
    overlay=new THREE.WebGLRenderer({canvas:oc,alpha:true,antialias:true});
    overlay.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
    overlay.autoClear=false;
    document.documentElement.classList.add('tw3d');
    gamingThumbs.forEach(function(el,idx){
      var v=VARIANTS[(parseInt(el.getAttribute('data-variant'),10)-1+9)%9];
      var scene=new THREE.Scene();
      var camera=new THREE.PerspectiveCamera(34,1.6,.1,60);
      scene.add(new THREE.AmbientLight(0xffffff,.6));
      var key=new THREE.DirectionalLight(0xffffff,1.1);key.position.set(3,5,6);scene.add(key);
      var rim=new THREE.PointLight(v.accent,1.7,20);rim.position.set(-4,2,-2);scene.add(rim);
      var fill=new THREE.PointLight(0xffffff,.55,18);fill.position.set(3,-2,6);scene.add(fill);
      var n=90,pos=new Float32Array(n*3);
      for(var i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*10;pos[i*3+1]=(Math.random()-.5)*5.6;pos[i*3+2]=-2.5-Math.random()*3.5;}
      var pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
      var points=new THREE.Points(pg,new THREE.PointsMaterial({color:v.accent,size:.06,transparent:true,opacity:.9}));
      scene.add(points);
      var built=buildVariant(v);
      var root=new THREE.Group();root.add(built.group);scene.add(root);
      overlayScenes.push({el:el,scene:scene,camera:camera,root:root,built:built,points:points,phase:idx*1.37});
    });
    window.addEventListener('pointermove',function(e){
      pointerNX=(e.clientX/Math.max(innerWidth,1)-.5)*2;
      pointerNY=(e.clientY/Math.max(innerHeight,1)-.5)*2;
    },{passive:true});
  }catch(e){overlay=null;document.documentElement.classList.remove('tw3d');}
}
function sizeOverlay(){
  if(!overlay)return;
  overlay.setSize(innerWidth,innerHeight,false);
}
sizeOverlay();
window.addEventListener('resize',sizeOverlay);
function renderOverlay(t){
  if(!overlay)return;
  var any=false,i,st,r;
  for(i=0;i<overlayScenes.length;i++){r=overlayScenes[i].el.getBoundingClientRect();
    if(r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth&&r.width>40){any=true;break;}}
  if(!any&&!overlayDirty)return;
  overlay.setScissorTest(false);overlay.clear(true,true);
  overlayDirty=any;
  if(!any)return;
  overlay.setScissorTest(true);
  for(i=0;i<overlayScenes.length;i++){
    st=overlayScenes[i];r=st.el.getBoundingClientRect();
    if(r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth||r.width<=40)continue;
    var aspect=r.width/r.height;
    /* fit the WHOLE character (approx 3.3 wide x 3.9 tall incl. props) with margin */
    var tanV=Math.tan(17*Math.PI/180);
    var distH=(3.9/2)/tanV, distW=(3.35/2)/(tanV*aspect);
    var dist=Math.max(distH,distW)*1.10+1.1;
    st.camera.aspect=aspect;st.camera.position.set(0,.12,dist);st.camera.lookAt(0,.02,0);
    st.camera.updateProjectionMatrix();
    var lt=t+st.phase;
    st.root.rotation.y=(reduced?0:Math.sin(lt*.65)*.20)+pointerNX*.16;
    st.root.rotation.x=(reduced?0:Math.sin(lt*.8)*.04)+pointerNY*.05;
    st.root.position.z=reduced?0:Math.sin(lt*1.05)*.30; /* comes toward the viewer, still inside frame */
    st.root.position.y=reduced?0:Math.sin(lt*1.35)*.06;
    st.points.rotation.y=reduced?0:lt*.03;
    if(!reduced&&st.built.animate)st.built.animate(lt);
    overlay.setViewport(r.left,innerHeight-r.bottom,r.width,r.height);
    overlay.setScissor(r.left,innerHeight-r.bottom,r.width,r.height);
    overlay.clearDepth();
    overlay.render(st.scene,st.camera);
  }
  overlay.setScissorTest(false);
}

var clock=new THREE.Clock();
function loop(){
  requestAnimationFrame(loop);
  var t=reduced?0:clock.getElapsedTime();
  for(var i=0;i<scenes.length;i++){
    var st=scenes[i];if(!st.active)continue;
    st.rx+=(st.tx-st.rx)*.06;st.ry+=(st.ty-st.ry)*.06;
    var lt=t+st.phase;
    /* the model itself moves in 3D space: turns, tilts and comes toward the camera */
    st.root.rotation.y=st.ry+(reduced?0:Math.sin(lt*.65)*.20);
    st.root.rotation.x=st.rx+(reduced?0:Math.sin(lt*.8)*.045);
    st.root.position.z=reduced?0:Math.sin(lt*1.05)*.34;
    st.root.position.y=st.baseY+(reduced?0:Math.sin(lt*1.35)*.07);
    st.points.rotation.y=reduced?0:lt*.03;
    if(!reduced&&st.built.animate)st.built.animate(lt);
    st.renderer.render(st.scene,st.camera);
  }
  renderOverlay(t);
}
loop();
})();