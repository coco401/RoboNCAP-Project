(()=>{
 const root=document.querySelector('#hand'), get=q=>root.querySelector(q), all=q=>[...root.querySelectorAll(q)];
 const cases={
  bowl:['Spatial',0,20,0,60,'手伸到黑碗上方，可以看到碗沿在指缝里露出多少。切到腕部相机，可以看到夹爪接近前的视野。','The hand reaches over the black bowl. See how much of the rim shows between the fingers. Switch to the wrist camera for the view before the gripper descends.'],
  soup:['Object',0,17,0,67,'手横在汤罐上方。从腕部相机看，手指遮住了罐口的一部分。','The hand lies across the soup can. In the wrist camera the fingers cover part of the lid.'],
  stove:['Goal',7,41,12,102,'手掌停在炉面上方，机械臂伸向旋钮。近景可以看指尖和炉面外圈的相对位置。','The hand stays over the burner while the arm reaches for the knob. The detail view shows the fingertips against the outer ring.'],
  drawer:['10',3,68,0,162,'这里沿用原 π0.5 轨迹展示外观。上方 Validation 中的抽屉专项单独模拟手的受力，手腕向外移了 15 毫米。','This view replays the original π0.5 trajectory. The separate physics check above in Validation shifts the wrist outwards by 15 mm.']
 };
 const film=get('.rh-film'),still=get('.rh-still'),full=get('.rh-full'),box=get('.rh-viewport');
 const pair=(z,e)=>'<span lang="zh">'+z+'</span><span lang="en">'+e+'</span>';
 let key='bowl',view='main';
 function show(){
  const [suite,num,t,a,b,z,e]=cases[key],hasWrist=['soup','bowl'].includes(key),p=(root.dataset.base||'static/hand/')+key;
  if(!hasWrist&&view==='wrist')view='detail';
  get('[data-rh-view=wrist]').hidden=!hasWrist;
  all('[data-rh-task]').forEach(x=>x.setAttribute('aria-pressed',String(key===x.dataset.rhTask)));
  all('[data-rh-view]').forEach(x=>x.setAttribute('aria-pressed',String(view===x.dataset.rhView)));
  const moving=view==='replay',url=moving?p+'.mp4':p+'-'+view+'.jpg';
  box.classList.toggle('is-playing',moving);
  get('#rh-id').textContent='LIBERO-'+suite+' · '+num;
  get('.rh-caption').innerHTML=pair(z,e);
  get('.rh-when').innerHTML=moving?pair('第 '+a+'–'+b+' 步 · 20 Hz','Steps '+a+'–'+b+' · 20 Hz'):pair('第 '+t+' 步','Step '+t);
  film.pause();film.hidden=!moving;still.hidden=moving;
  full.href=url;
  full.innerHTML=(moving?pair('视频','Video'):pair('原图','Full size'))+' ↗';
  if(moving){
   film.poster=p+'-main.jpg';film.src=url;film.play().catch(()=>{});
  } else {still.src=url;still.alt='LIBERO-'+suite+' · RoboNCAP Hand R01.2 · '+view;}
 }
 all('[data-rh-task]').forEach(el=>el.onclick=()=>{key=el.dataset.rhTask;show()});
 all('[data-rh-view]').forEach(el=>el.onclick=()=>{view=el.dataset.rhView;show()});
 const setRig=()=>{
  const page=document.documentElement.getAttribute('data-lang')==='zh'?'index':'en';
  document.querySelectorAll('a[data-rig]').forEach(a=>a.setAttribute('href','static/hand/rig/'+page+'.html'));
 };
 setRig();
 new MutationObserver(setRig).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang']});
 const proof=document.querySelector('.rh-proof');
 if(proof){
 proof.addEventListener('play',()=>film.pause());
 film.addEventListener('play',()=>proof.pause());
 new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)proof.pause()}).observe(proof);
 }
 new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)film.pause()}).observe(box);
 if(location.hash==='#hand-drawer')key='drawer';
 show();
 if(!root.dataset.base&&location.hash==='#hand')window.addEventListener('load',()=>requestAnimationFrame(()=>root.scrollIntoView({block:'start',behavior:'instant'})));
})();
