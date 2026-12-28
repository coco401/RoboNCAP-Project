'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)],cfg=window.definition;
const select=(query,button)=>all(query).forEach(b=>b.classList.toggle('on',b===button));
let active='rig';
document.querySelector('header a[href*="#hand"]').addEventListener('click', () => {
 try { localStorage.setItem('roboncap-lang', document.documentElement.lang.slice(0,2)); } catch {}
});
function studio(){
 const T=THREE, C=$('#canvas .model-stage'), renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});C.appendChild(renderer.domElement);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-150,150,150,-150,.1,1700);
 const V=a=>new T.Vector3(...a),Q=(axis,ang)=>new T.Quaternion().setFromAxisAngle(V(axis),ang*Math.PI/180);
 const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
 const root=new T.Group();scene.add(root);
 const B=cfg.pivots.map((v,i)=>{let b=new T.Bone(); b.name=cfg.names[i];b.position.copy(V(v));if(i)b.position.sub(V(cfg.pivots[cfg.parents[i]]));return b});
 B.forEach((b,i)=>(i?B[cfg.parents[i]]:root).add(b));root.updateMatrixWorld(true);
 const skel=new T.Skeleton(B),helper=new T.SkeletonHelper(B[0]);helper.material.depthTest=false;helper.renderOrder=2;helper.visible=false;scene.add(helper);
 const dots=B.map(b=>{const d=new T.Mesh(new T.SphereGeometry(1.6,10,8),new T.MeshBasicMaterial({color:0xffcf62,depthTest:false}));d.renderOrder=3;d.visible=false;b.add(d);return d});
 const bytes=Uint8Array.from(atob(window.handData),s=>s.charCodeAt(0));window.handData='';
 const l=new DataView(bytes.buffer).getUint32(12,true),g=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+l)));
 const attr=id=>{const a=g.accessors[id],view=g.bufferViews[a.bufferView],count={VEC4:4,VEC3:3,SCALAR:1}[a.type],kind={5126:Float32Array,5125:Uint32Array,5121:Uint8Array}[a.componentType];return new T.BufferAttribute(new kind(bytes.buffer,28+l+view.byteOffset,a.count*count),count)};
 const models=g.meshes[0].primitives.map((pr,i)=>{
   const geo=new T.BufferGeometry();
   Object.entries({POSITION:'position',NORMAL:'normal',COLOR_0:'color',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'}).forEach(([k,n])=>geo.setAttribute(n,attr(pr.attributes[k])));
   geo.setIndex(attr(pr.indices));geo.scale(1000,1000,1000);
   const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:i?.36:.68,metalness:0});
   const m=new T.SkinnedMesh(geo,mat);m.frustumCulled=false;root.add(m);m.bind(skel);return m;
 });
 const key=(p,c,a)=>{const l=new T.DirectionalLight(c,a); l.position.copy(V(p));camera.add(l);camera.add(l.target)};
 key([-2.6,3.1,4.2],0xfff6f0,1.96);key([2,-.2,2],0xe2f0ff,.68);key([4,2,-2],0xffe7d8,1.45);scene.add(camera);scene.add(new T.HemisphereLight(0xfafaff,0xffe6d9,1.04));
 let focus=null,q=cfg.poses.open.slice(),az=16,el=6,zoom=1,playing=false,start=0,tween=null,dirty=true;
 const axes=cfg.axes;
 function pose(){
  B[1].quaternion.copy(Q(Z,q[1]).multiply(Q(X,-q[0])));
  for(let i=0;i<5;i++){
   const [a,b,c,s]=q.slice(2+4*i,6+4*i), [x,y,z]=axes[i];
   B[2+3*i].quaternion.copy(i===4?Q(Y,s).multiply(Q(Z,a)).multiply(Q(y,q[22])):Q(z,s).multiply(Q(x,-a)));
   B[3+3*i].quaternion.copy(Q(x,-b));B[4+3*i].quaternion.copy(Q(x,-c));
  }
  dirty=true
 }
 function resize(){
  if(!C.clientWidth)return;
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(C.clientWidth,C.clientHeight);
  const r=C.clientWidth/C.clientHeight,h=Math.max(151,116/r);
  Object.assign(camera,{left:-h*r,right:h*r,top:h,bottom:-h});dirty=true;
 }
 window.addEventListener('resize',resize);
 if (window.ResizeObserver) new ResizeObserver(resize).observe(C);
 function draw(){
  const a=az*Math.PI/180,e=el*Math.PI/180,center=V(focus||[13,52,-12]);
  camera.position.copy(V([Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)])).multiplyScalar(480).add(center);camera.lookAt(center);
  camera.zoom=zoom;camera.updateProjectionMatrix();renderer.render(scene,camera);dirty=false;
 }
 const play=$('#play'),setPlay=v=>{playing=v;play.textContent=v?'Ⅱ　Pause':'▶　Play motion';tween=null};
 const ctrl=[];
 function slider(id,title,min,max,read,write,suffix='°'){
   const row=document.createElement('label');row.className='slider';row.innerHTML='<span>'+title+'</span><input type="range" min="'+min+'" max="'+max+'" aria-label="'+title+'"><output></output>';$(id).append(row);
   const input=row.querySelector('input'),out=row.querySelector('output');
   input.oninput=()=>{setPlay(false);select('[data-pose]',null);write(+input.value);pose();sync()};
   ctrl.push(()=>{const a=Math.round(read());input.value=a;out.textContent=a+suffix});
 }
 const maxima=[54,56,54,49,45];
 [4,3,2,1,0].forEach(i=>{
  const j=2+i*4,off=i===4?j+3:j,arr=cfg.poses[i===4?'pinch':'grip'];
  slider('#sliders',['Little','Ring','Middle','Index','Thumb'][i],0,100,()=>100*q[off]/maxima[i],v=>{for(let k=j;k<j+(i===4?5:4);k++)q[k]=arr[k]*v/100},'%');
 });
 slider('#wrist','Flexion',-24,24,()=>q[0],v=>q[0]=v);slider('#wrist','Deviation',-12,12,()=>q[1],v=>q[1]=v);
 const fixed=ctrl.length;
 function fine(){
   ctrl.length=fixed;$('#fine').innerHTML='';
   const i=+$('#digit').value;
   (i===4?['CMC','MCP','IP','Oppose','Rotation']:['MCP','PIP','DIP','Spread']).forEach((label,k)=>{
    let j=2+4*i+k;slider('#fine',label,k===3&&i!==4?-9:0,(i===4?[11,25,30,45,12]:[62,i===2?68:76,44,9])[k],()=>q[j],v=>q[j]=v)
   });sync()
 }
 function sync(){ctrl.forEach(f=>f())}
 $('#digit').onchange=fine;fine();
 const view=a=>{focus=null;az=a;el=5;zoom=1;dirty=true};
 all('[data-detail]').forEach(b=>b.onclick=()=>{
    setPlay(false);select('[data-pose]',null);
    const side=b.dataset.detail==='side';
    focus=side?[52,67,-24]:[3.1,130,-19];
    q=cfg.poses[side?'pinch':'grip'].map((a,i)=>side?(i<18?0:a*.48):a*.34);
    az=side?11.31:165.43;el=side?7.82:3.05;zoom=side?3.4:2.78;
    pose();sync();
 });
 const reset=()=>{setPlay(false);q=cfg.poses.open.slice();view(16);pose();sync();select('[data-pose]',$('[data-pose="open"]'));helper.visible=false;dots.forEach(d=>d.visible=false);$('#bones').classList.remove('active');$('#wire').classList.remove('active');models.forEach(m=>m.material.wireframe=false)};
 $('#reset').onclick=reset;all('[data-angle]').forEach(b=>b.onclick=()=>{view(+b.dataset.angle);if(playing)setPlay(false)});
 $('#wire').onclick=e=>{const a=e.target.classList.toggle('active');models.forEach(m=>m.material.wireframe=a);dirty=true};
 $('#bones').onclick=e=>{const a=e.target.classList.toggle('active');helper.visible=a;dots.forEach(d=>d.visible=a);dirty=true};
 all('[data-pose]').forEach(b=>b.onclick=()=>{setPlay(false);select('[data-pose]',b);focus=null;const name=b.dataset.pose;
   tween={from:q.slice(),to:cfg.poses[name],a:az,b:az+((({open:6,rest:-40,pinch:-97,grip:-154,point:-24})[name]-az)%360+540)%360-180,t:performance.now()};zoom=1;el=7;dirty=true});
 play.onclick=()=>{setPlay(!playing);if(playing){focus=null;start=performance.now();zoom=1;el=6;select('[data-pose]',null)}};
 const canvas=renderer.domElement;let pt=null;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pt=[e.clientX,e.clientY];if(playing)setPlay(false)};
 canvas.onpointermove=e=>{if(!pt)return;az-=(e.clientX-pt[0])*.45;el=Math.max(-84,Math.min(84,el+(e.clientY-pt[1])*.4));pt=[e.clientX,e.clientY];dirty=true};
 canvas.onpointerup=canvas.onpointercancel=()=>pt=null;canvas.ondblclick=()=>view(9);
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.55,Math.min(3.8,zoom*Math.exp(-e.deltaY*.001)));dirty=true};
 const keys=[[0,'open',8],[1.6,'rest',-32],[3,'pinch',-98],[4,'pinch',-115],[5.4,'open',-165],[6.8,'grip',-196],[7.65,'grip',-209],[9,'point',-247],[10,'point',-292],[11.2,'rest',-330],[12.5,'open',-352]];
 function mix(a,b,x,y,t){const h=(1-Math.cos(Math.PI*t))/2;q=a.map((v,i)=>v+(b[i]-v)*h);az=x+h*(y-x);pose();sync()}
 function frame(t){
  requestAnimationFrame(frame);if(active!=='rig')return;
  if(playing){
   let sec=(t-start)/1000%12.5,i=1;while(keys[i][0]<sec)i++;
   const [a,m,x]=keys[i-1],[b,n,y]=keys[i];mix(cfg.poses[m],cfg.poses[n],x,y,(sec-a)/(b-a))
  }else if(tween){let v=Math.min(1,Math.max(0,(t-tween.t)/720));mix(tween.from,tween.to,tween.a,tween.b,v);if(v===1)tween=null}
  if(dirty)draw()
 }
 resize();reset();requestAnimationFrame(frame)
}
try {
 studio();
} catch (err) {
 console.error(err);
 const box = document.getElementById('canvas');
 const preview = document.createElement('img');
 preview.src = '../bowl-main.jpg';
 preview.alt = 'RoboNCAP Hand R01.2';
 preview.className = 'still-preview';
 const note = document.createElement('div');
 note.className = 'hint';
 note.textContent = document.documentElement.lang === 'en'
  ? 'Static preview. Use a WebGL 2 browser for 3D controls.'
  : '当前为静态预览。请用支持 WebGL 2 的浏览器操控手模。';
 box.replaceChildren(preview, note);
 document.querySelector('#rig .panel').hidden = true;
 document.querySelector('#rig .rig').style.gridTemplateColumns = '1fr';
}
