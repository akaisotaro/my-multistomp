import * as T from '../vendor/three.module.min.js';
import { comparisonParts, stockParts } from './comparison-parts.js';
import { studio, instrument } from './model.js';


// Illustration in mm. The enclosure rim is z=0. Each layer travels along +Z.
function original(main, display, {Red, Base, Input, Output, Keys, Encoder}) {
  const group = new T.Group();
  const layers = [];
  function place(part,x,y,z,lift,angle=0,spread=0) {
    const layer = new T.Group();
    layer.position.set(x,y,z);
    layer.rotation.x=angle;
    part.rotation.x=Math.PI/2;
    part.scale.setScalar(1000);
    layer.add(part);
    group.add(layer);
    layers.push({layer,x,z,lift,spread});
    return layer;
  }
  // The standalone shell includes a screen. Keep only the removable LCD here.
  Red.getObjectByName('LCD-BassDrive')?.removeFromParent();
  place(Base,0,0,0,-153);
  // Match the stock jack tips at x = +/-43.43 mm.
  place(Output,-21.65,30.35,7.35,-106,0,-13);
  place(Input,23.35,32.7,7.35,-106,0,13);
  main.rotation.z=Math.PI;
  const mainLayer=place(main,0,24,28.5,-64);
  const frontZ=53, rearZ=12;
  place(display,0,36.5,35.2,frontZ-35.2);
  const keysLayer=place(Keys,0,-47,32,frontZ-32);
  // The foot switch is underneath the four direction keys.
  const foot=Keys.children[0].children.find(n=>n.name.startsWith('FOOT'));
  if(foot) {
    foot.position.z-=.029;
    foot.position.y-=.007;
  }
  const slope=-Math.PI/4;
  const depth=11/Math.sqrt(2);
  const encoder=place(Encoder,0,-depth,36-depth,rearZ-(36-depth),slope);
  const caps=new T.Group();
  const rubber=new T.MeshStandardMaterial({color:0x191a20,roughness:.52});
  const profile=[];
  for(let i=0;i<96;i++){
    const a=i*Math.PI/48,r=i%2?5.7:6;
    profile.push(new T.Vector2(r*Math.cos(a),r*Math.sin(a)));
  }
  const shape=new T.Shape(profile);
  const geometry=new T.ExtrudeGeometry(shape,{depth:9,bevelThickness:.25,bevelSize:.12,bevelSegments:2});
  const pos=geometry.attributes.position;
  for(let i=0;i<pos.count;i++){
    const k=1-pos.getZ(i)*.024;
    pos.setXY(i,pos.getX(i)*k,pos.getY(i)*k);
  }
  geometry.computeVertexNormals();
  for(const x of [-22.5,0,22.5]){
    const cap=new T.Mesh(geometry,rubber);
    cap.position.set(x,0,13);
    caps.add(cap);
  }
  caps.rotation.x=slope;
  caps.position.copy(encoder.position);
  group.add(caps);
  place(Red,0,0,0,105);
  return {group,arrange(t){
    // Magnify only the exploded stock board. Preserve assembly dimensions.
    mainLayer.scale.setScalar(1+.18*t);
    mainLayer.position.y=24-5*t;
    for(const {layer,x,z,lift,spread} of layers) {
      layer.position.x=x+spread*t;
      layer.position.z=z+lift*t;
    }
    encoder.rotation.x=slope*(1-t);
    encoder.position.y=T.MathUtils.lerp(-depth,10,t);
    if(foot) foot.position.y=(T.MathUtils.lerp(25,rearZ,t)-keysLayer.position.z)/1000;
    caps.position.z=36-depth+134*t;
  }};
}

async function mount(panel) {
  const host=panel.querySelector('.unit-view');
  const inputs=[...panel.querySelectorAll('input')];
  const rotation=inputs[1];
  let angle=0;
  const outputs=panel.querySelectorAll('output');
  const roll=Number(panel.dataset.roll ?? .24);
  const fixedZoom=panel.hasAttribute('data-fixed-zoom');
  let referenceT, referenceSize;
  const stock=panel.dataset.unit==='stock';
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  const [{main,display,ice},parts]=await Promise.all([comparisonParts(stock),stock && stockParts()]);
  const model=stock?original(main,display,parts):await instrument(ice,false);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,1,1500);
  studio(scene,true);
  scene.add(model.group);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  let frame=0, visible=false;
  function draw(){
    frame=0;
    if(!visible)return;
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    const t=inputs[0].valueAsNumber/100;
    model.arrange(t,false);
    const yaw=-.46-.58*t;
    if(fixedZoom && referenceT!==t){
      model.group.rotation.set(-.33+.19*t,yaw,roll,'ZXY');
      referenceSize=new T.Box3().setFromObject(model.group).getSize(new T.Vector3());
      referenceT=t;
    }
    model.group.rotation.set(-.33+.19*t,yaw+T.MathUtils.degToRad(rotation?.valueAsNumber ?? angle),roll,'ZXY');
    const bounds=new T.Box3().setFromObject(model.group);
    const size=fixedZoom?referenceSize:bounds.getSize(new T.Vector3());
    bounds.getCenter(camera.position);
    camera.position.z+=600;
    const half=(.54-(stock ? .022*t : 0))*Math.max(size.y,size.x*h/w);
    camera.top=half;
    camera.bottom=-half;
    camera.right=half*w/h;
    camera.left=-camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    renderer.render(scene,camera);
    if(!renderer.domElement.isConnected)host.replaceChildren(renderer.domElement);
  }
  function request(){if(visible&&!frame)frame=requestAnimationFrame(draw);}
  inputs.forEach((input,i)=>{
    input.value=input.defaultValue;
    input.disabled=false;
    input.oninput=()=>{
      outputs[i].value=input.value+(i?'°':'%');
      request();
    };
  });
  const reset=panel.querySelector('.unit-reset');
  reset.disabled=false;
  reset.onclick=()=>{
    angle=0;
    for(const input of inputs){
      input.value=input.defaultValue;
      input.oninput();
    }
  };
  let start;
  if(!rotation){
    host.tabIndex=0;
    host.setAttribute('role','group');
    const name = panel.getAttribute('aria-label') ?? panel.querySelector('h2').textContent;
    host.setAttribute('aria-label',name+'の3Dモデル。横ドラッグ、左右キーで回転。');

    host.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
      e.preventDefault();
      angle=e.key==='Home'?0:(angle+(e.key==='ArrowLeft'?-10:10))%360;
      request();
    };
    const hint=document.createElement('small');
    hint.textContent='横にドラッグ、またはスワイプして回転。';
    panel.querySelector('.unit-controls').append(hint);
  }
  host.onpointerdown=e=>{
    host.setPointerCapture(e.pointerId);
    start=[e.clientX,rotation?.valueAsNumber ?? angle];
  };
  host.onlostpointercapture=()=>{start=null;};
  host.onpointermove=e=>{
    if(!start)return;
    angle=start[1]+(e.clientX-start[0])*360/host.clientWidth;
    if(rotation){
      rotation.value=Math.round(angle);
      rotation.oninput();
    }else request();
  };
  new ResizeObserver(request).observe(host);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request();}).observe(host);
}

const lazy=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
    lazy.unobserve(entry.target);
    mount(entry.target).catch(()=>{
      const hint = entry.target.querySelector('.unit-controls small');
      if (hint) {
        hint.textContent += ' 静止画で表示しています。';
        hint.hidden = false;
      }
    });
  }
});
document.querySelectorAll('.compare').forEach(panel=>lazy.observe(panel));
