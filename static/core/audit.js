(()=>{
const grid=document.querySelector('.hero-mosaic');
const clips=Array.from(grid.querySelectorAll('video'));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let visible=false;
function playCover(){
 for(const v of clips){
   if(visible && !document.hidden && !reduce.matches)v.play().catch(()=>{});
   else v.pause();
 }
}
for(const v of clips.filter(v=>v.dataset.start)){
 const rewind=()=>{v.currentTime=Number(v.dataset.in)};
 v.addEventListener('timeupdate',()=>{if(v.currentTime>=Number(v.dataset.out))rewind()});
 v.addEventListener('ended',()=>{rewind();playCover()});
}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;playCover()}).observe(grid);
document.addEventListener('visibilitychange',playCover);
reduce.addEventListener('change',playCover);
const pair=Array.from(document.querySelectorAll('.audit-clip video'));
document.querySelectorAll('[data-pair-play]').forEach(btn=>btn.onclick=()=>{
 pair.forEach(v=>v.pause());
 if(btn.dataset.pairPlay==='stop')return;
 pair.forEach(v=>{v.currentTime=Number(btn.dataset.pairPlay);v.play().catch(()=>{})});
});
new IntersectionObserver(([x])=>{if(!x.isIntersecting)pair.forEach(v=>v.pause())}).observe(document.querySelector('.demo-block'));
function openMini(){if(location.hash==='#mini-validation')document.querySelector('#mini-validation').open=true}
window.addEventListener('hashchange',openMini);openMini();
})();