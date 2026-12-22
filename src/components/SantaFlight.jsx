import { useEffect, useRef } from 'react';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const { sin, cos, PI } = Math;
const red = 0xce1024, gold = 0xffbc42, snow = 0xfff7e9, black = 0x22151c;
const vector = p => new T.Vector3(...p);

function group(parent, x=0, y=0, z=0) {
  const node = new T.Group();
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}

// Bake rigid parts into a single vertex-colored mesh per finish and joint.
function sculpt(parent) {
  const parts = new Map();
  function add(geometry, color, position, scale, rotation) {
    const finish = color === gold ? 'brass' : color === black ? 'gloss' : 'satin';
    if (!parts.has(finish)) parts.set(finish, []);
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute('uv');
    g.scale(...scale);
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rotation)));
    g.translate(...position);
    const colors = new Float32Array(g.attributes.position.count*3);
    const c = new T.Color(color);
    for(let i=0;i<colors.length;i+=3) c.toArray(colors,i);
    g.setAttribute('color',new T.BufferAttribute(colors,3));
    parts.get(finish).push(g);
  }
  const ball = (color,x,y,z,w,h=w,d=w,rz=0,ry=0) =>
    add(new T.SphereGeometry(1,w>.25?32:16,w>.25?20:10),color,[x,y,z],[w,h,d],[0,ry,rz]);
  const box = (color,pos,size,angle=0) =>
    add(new RoundedBoxGeometry(...size,2,.045),color,pos,[1,1,1],[0,0,angle]);
  function tube(color,r,points,end=r) {
    const curve = new T.CatmullRomCurve3(points.map(vector));
    const segments = points.length*5;
    const g = new T.TubeGeometry(curve,segments,1,12);
    const a = g.attributes.position;
    for(let i=0;i<=segments;i++) {
      const u=i/segments, p=curve.getPointAt(u);
      for(let j=0;j<=12;j++) {
        const k=i*13+j;
        const v=new T.Vector3().fromBufferAttribute(a,k).lerp(p,1-(r+(end-r)*u));
        a.setXYZ(k,v.x,v.y,v.z);
      }
    }
    g.computeVertexNormals();
    add(g,color,[0,0,0],[1,1,1],[]);
  }
  function bake() {
    for(const [finish,geos] of parts) {
      const material=new T.MeshStandardMaterial({
        vertexColors:true, roughness:finish==='satin'?.68:.25,
        metalness:finish==='brass'?.55:0
      });
      const mesh=new T.Mesh(mergeGeometries(geos),material);
      mesh.castShadow=mesh.receiveShadow=true;
      parent.add(mesh);
    }
    parts.clear();
  }
  return {ball,box,tube,add,bake};
}

function sleigh(root) {
  const body=group(root,-3,0);
  const {ball,box,tube,add,bake}=sculpt(body);
  const lip=[[-1.75,.91],[-1.38,.96],[-.42,.33],[.67,.24],[1.48,.68],[1.65,.64]];
  const panel=new T.Shape(lip.map(([x,y])=>new T.Vector2(x,y)));
  panel.bezierCurveTo(1.42,.3,1.52,-.45,.95,-.53);
  panel.lineTo(-1.08,-.53);
  panel.quadraticCurveTo(-1.45,-.48,-1.75,.91);
  box(0x821022,[0,-.31,0],[2.55,.44,1.45]);
  box(red,[1.32,.02,0],[.22,1,1.45],-.32);
  for(const s of [-1,1]) {
    const z=s*.74;
    add(new T.ExtrudeGeometry(panel,{depth:.09,bevelThickness:.04,bevelSize:.04,bevelSegments:3}),
      red,[0,0,z-.045],[1,1,1],[]);
    tube(gold,.066,lip.map(p=>[...p,z]));
    ball(gold,-1.76,.92,z,.115);
    ball(gold,1.65,.64,z,.1);
    tube(gold,.055,[[-1.7,-.91,z],[-1.3,-1,z],[1.27,-1,z],[1.93,-.65,z],[1.96,-.32,z],[1.72,-.28,z],[1.73,-.46,z]]);
    for(const x of [-.92,.88]) {
      tube(gold,.069,[[x,-.51,z],[x*.85,-.75,z],[x*1.22,-1,z]]);
    }
    tube(gold,.025,[[-1.49,.5,z*1.13],[-1.06,-.22,z*1.13],[.89,-.29,z*1.13],[1.35,.21,z*1.13]]);
    for(const x of [-.67,0,.67]) for(let i=0;i<3;i++)
      ball(gold,x,-.014,z*1.13,.023,.15,.024,i*PI/3);
  }
  tube(gold,.065,[[1.54,.59,-.74],[1.55,.59,.74]]);
  // Ribbon-wrapped parcels
  for(const [x,y,z,c] of [[-1.18,1,-.31,red],[-1.09,.92,.3,0x008479],[-1.02,1.43,-.12,0x3b629e]]) {
    box(c,[x,y,z],[.62,.51,.54]);
    box(gold,[x,y,z],[.11,.53,.56]);
    box(gold,[x,y,z],[.64,.53,.09]);
    for(const s of [-1,1]) tube(gold,.028,[[x,y+.26,z],[x+s*.18,y+.39,z],[x+s*.17,y+.27,z],[x,y+.27,z]]);
  }
  ball(red,.17,.56,0,.76,.91,.65);
  ball(black,.17,.46,0,.78,.16,.67);
  box(gold,[.62,.46,.54],[.26,.19,.07]);
  tube(red,.21,[[.47,.98,-.32],[.86,.73,-.41],[1.18,.89,-.29]]);
  ball(snow,1.12,.86,-.29,.21);
  ball(0x114539,1.32,.96,-.28,.21);
  bake();

  const head=group(body,.18,1.67,.09);
  head.rotation.y=.6;
  const face=sculpt(head);
  face.ball(0xffaa79,0,0,0,.605,.62,.56);
  face.ball(snow,0,-.41,.23,.63,.52,.47);
  for(let i=-4;i<=4;i++) {
    const a=i*.38;
    face.ball(snow,.52*sin(a),-.58+.38*(1-cos(a)),.25+.22*cos(a),.18,.36,.21);
  }
  face.ball(0x591e20,0,-.39,.707,.14,.113,.035);
  for(const s of [-1,1]) {
    face.ball(0xf88869,s*.32,-.07,.445,.19,.13,.09);
    face.ball(black,s*.218,.085,.518,.056,.082,.039);
    face.ball(snow,s*.208,.11,.555,.015);
    face.ball(snow,s*.23,.22,.51,.13,.044,.046,-s*.19);
    face.ball(snow,s*.18,-.24,.703,.235,.117,.105,-s*.31);
    face.ball(snow,s*.535,.01,.17,.12,.29,.18);
  }
  face.ball(0xff8969,0,-.09,.595,.157,.123,.14);
  face.tube(red,.56,[[0,.36,0],[-.09,.67,0],[-.39,.92,0],[-.79,.85,0],[-.96,.53,.04]],.045);
  for(let i=0;i<28;i++) {
    const a=i*PI/14;
    face.ball(snow,.55*cos(a),.357+.05*cos(a),.52*sin(a),.128,.147,.135);
  }
  face.ball(snow,-.96,.49,.04,.19);
  face.bake();
  const arm=group(body,-.22,.96,.53);
  const wave=sculpt(arm);
  wave.tube(red,.222,[[0,0,0],[-.48,.04,.24],[-.76,.49,.32]],.174);
  wave.ball(snow,-.74,.5,.32,.215,.139,.21,.49);
  wave.ball(0x125548,-.85,.71,.32,.165,.225,.14,.39);
  wave.ball(0x125548,-.691,.69,.34,.084,.136,.09,-.38);
  wave.bake();
  return t=>{
    body.position.y=.087*sin(t*3);
    body.rotation.z=.038*cos(t*3);
    head.rotation.y=.56+.25*cos(t*1.6);
    head.rotation.z=.075*sin(t*3);
    arm.rotation.z=.25*sin(t*6);
  };
}
function reindeer(root,index) {
  const deer=group(root,.42+index*3.13,0,index?.24:-.22);
  const fur=index?0xaf572a:0x874223, cream=0xffdfa6, hoof=0x321f20;
  const {ball,tube,bake}=sculpt(deer);
  ball(fur,0,0,0,.904,.45,.388);
  ball(cream,.02,-.153,0,.71,.32,.32);
  ball(fur,-.59,.025,0,.41,.44,.38);
  ball(cream,-.987,.2,0,.24,.112,.11,-.55);
  ball(fur,.536,.16,0,.445,.55,.411,-.36);
  tube(cream,.352,[[.602,.12,0],[.81,.58,0],[.97,.96,0]],.233);
  tube(red,.363,[[.727,.38,0],[.794,.527,0]],.333);
  for(let i=0;i<9;i++) {
    const a=i*PI*2/9;
    ball(gold,.768+.312*cos(a),.441-.129*cos(a),.33*sin(a),.058);
  }
  bake();
  const head=group(deer,.98,.98);
  const h=sculpt(head);
  h.ball(fur,.05,.036,0,.388,.371,.316);
  h.ball(cream,.368,-.088,0,.323,.204,.233);
  h.ball(fur,.307,.011,0,.253,.173,.209);
  h.ball(index?0xff1026:black,.636,-.035,0,.131,.115,.162);
  h.ball(snow,.686,.025,.113,.028);
  for(const s of [-1,1]) {
    h.ball(fur,-.235,.217,s*.306,.27,.116,.11,-.47,s*.48);
    h.ball(cream,-.215,.237,s*.38,.19,.072,.066,-.47,s*.48);
    h.ball(black,.209,.094,s*.259,.071,.097,.052);
    h.ball(snow,.232,.13,s*.302,.019);
    const horn=0xd89f62;
    h.tube(horn,.068,[[-.09,.31,s*.148],[-.14,.599,s*.308],[-.446,.869,s*.47],[-.512,1.139,s*.51]],.012);
    h.tube(horn,.052,[[-.184,.645,s*.34],[.063,.791,s*.388],[.102,.997,s*.416]],.007);
    h.tube(horn,.047,[[-.394,.81,s*.44],[-.66,.856,s*.473],[-.773,1.018,s*.49]],.006);
    h.tube(horn,.042,[[-.339,.773,s*.416],[-.245,.985,s*.46],[-.25,1.125,s*.478]],.006);
  }
  h.bake();
  if(index) {
    const light=new T.PointLight(0xff1c05,.36,1.2);
    light.position.set(.8,-.034,.11);
    head.add(light);
  }
  const legs=[];
  for(const side of [-1,1]) for(const front of [-1,1]) {
    const hip=group(deer,front*.565,-.112,side*.224);
    const upper=sculpt(hip);
    upper.ball(fur,0,-.107,0,.204,.329,.164);
    upper.tube(fur,.151,[[0,-.21,0],[.065,-.54,0]],.077);
    upper.ball(fur,.065,-.54,0,.082);
    upper.bake();
    const knee=group(hip,.065,-.54);
    const lower=sculpt(knee);
    lower.tube(fur,.079,[[0,0,0],[-.043,-.281,0],[0,-.529,0]],.051);
    lower.ball(cream,-.013,-.473,0,.072,.08,.072);
    lower.ball(hoof,.021,-.569,0,.094,.112,.081,.34);
    lower.bake();
    legs.push({hip,knee,side,front});
  }
  return t=>{
    const stride=t*6.4+index*1.1;
    deer.position.y=.065+index*.21+.136*sin(stride);
    deer.rotation.z=.067*cos(stride);
    head.rotation.z=.069*sin(stride-.55);
    head.rotation.y=-.28+.17*sin(t*2+index);
    for(const {hip,knee,side,front} of legs) {
      const a=stride+side*.49;
      hip.rotation.z=front*(.57+.69*cos(a))+.16;
      knee.rotation.z=front===1?-.69+.669*cos(a-.75):-.58+.48*sin(a);
    }
  };
}

function team(scene) {
  const root=group(scene);
  const animate=[sleigh(root),reindeer(root,0),reindeer(root,1)];
  const [sled,first,lead]=root.children;
  const reins=[];
  for(const s of [-1,1]) {
    for(const [from,to] of [[sled,first],[first,lead]]) {
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(33*3),3));
      const line=new T.Line(geometry,new T.LineBasicMaterial({color:0xffb856}));
      line.frustumCulled=false;
      root.add(line);
      reins.push(()=>{
        const a=vector(from===sled?[1.32,.96,-.28]:[.76,.43,s*.34]).applyMatrix4(from.matrix);
        const b=vector([.76,.43,s*.34]).applyMatrix4(to.matrix);
        const points=geometry.attributes.position;
        for(let i=0;i<=32;i++) {
          const u=i/32, p=a.clone().lerp(b,u);
          points.setXYZ(i,p.x,p.y-.29*sin(PI*u),p.z+s*.28*sin(PI*u));
        }
        points.needsUpdate=true;
      });
    }
  }
  return (t,aspect)=>{
    animate.forEach(move=>move(t));
    for(const node of [sled,first,lead]) node.updateMatrix();
    reins.forEach(update=>update());
    const u=t/6.4;
    const enter=Math.max(0,1-u/.32)**3, leave=Math.max(0,(u-.68)/.32)**3;
    root.rotation.y=-.89+.99*u;
    root.rotation.z=.044+.027*sin(3*t);
    const fit=Math.min(.92,aspect/1.77);
    root.position.set((leave-enter)*(6*aspect+5*fit)+fit*(1.55*(u-.5)-.31),fit*.13*sin(2*t)+leave*3,0);
    root.scale.setScalar(fit*(1-.43*enter-.22*leave));
  };
}

export default function SantaFlight() {
  const ref=useRef(null);
  useEffect(()=>{
    const canvas=ref.current;
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
    if(!context) return;
    const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene();
    const camera=new T.PerspectiveCamera(34,1,.1,60);
    const key=new T.DirectionalLight(0xffe1bc,2.4);
    key.position.set(5,9,6);
    key.castShadow=true;
    Object.assign(key.shadow.camera,{left:-7,right:7,top:6,bottom:-6});
    key.shadow.mapSize.set(1024,1024);
    key.shadow.normalBias=.022;
    const rim=new T.DirectionalLight(0xffe2ad,3.6);
    rim.position.set(-3,4,-4);
    scene.add(key,rim,new T.HemisphereLight(0xd6ecff,0xad98c8,1.55));
    const move=team(scene);
    function resize() {
      const w=canvas.clientWidth,h=canvas.clientHeight;
      renderer.setSize(w,h,false);
      camera.aspect=w/h;
      camera.updateProjectionMatrix();
    }
    resize();
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);
    const start=performance.now();
    renderer.setAnimationLoop(()=>{
      const t=(performance.now()-start)/1000;
      camera.position.set(0,2.5-.34*t,14.3-2.46*sin(t*PI/6.4));
      camera.lookAt(0,.28*Math.min(1,camera.aspect/1.57),0);
      move(t,camera.aspect);
      renderer.render(scene,camera);
    });
    return ()=>{
      observer.disconnect();
      renderer.setAnimationLoop(null);
      scene.traverse(node=>{
        node.geometry?.dispose();
        node.material?.dispose();
      });
      key.shadow.dispose();
      renderer.dispose();
    };
  },[]);
  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-20 h-full w-full" role="img" aria-label="Santa waving from a flying sleigh pulled by two galloping reindeer" />;
}


