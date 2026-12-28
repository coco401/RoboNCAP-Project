(()=>{
const el=document.getElementById("gsn");
const strip=el.querySelector('.gsn-scroll');
function centerClaim(){
 strip.scrollLeft=(strip.scrollWidth-strip.clientWidth)/2;
}
centerClaim();
if('ResizeObserver' in window)new ResizeObserver(centerClaim).observe(strip);
const sections=el.querySelectorAll(".gsn-details details");
const nodes=el.querySelectorAll("[data-branch]");
function refresh(){nodes.forEach(n=>{const open=el.querySelector("#gsn-G"+n.dataset.branch).open;n.classList.toggle("active",open);n.setAttribute("aria-expanded",String(open));});}
sections.forEach(d=>d.addEventListener("toggle",refresh));
nodes.forEach(n=>{
 const target=el.querySelector("#gsn-G"+n.dataset.branch);
 n.setAttribute("aria-controls",target.id);
 function show(){sections.forEach(d=>d.open=d===target);refresh();target.querySelector("summary").focus({preventScroll:true});target.scrollIntoView({block:"nearest",behavior:"instant"});}
 n.addEventListener("click",show);n.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show();}});
});refresh();
})();
(function(){
const panel=document.getElementById('gsn');
function reveal(){if(!/^#gsn(?:-G[1-4])?$/.test(location.hash))return;
panel.open=true;
const dest=document.getElementById(location.hash.slice(1));dest.open=true;
requestAnimationFrame(()=>dest.scrollIntoView({block:'start',behavior:'instant'}));}
window.addEventListener('hashchange',reveal);window.addEventListener('load',reveal);reveal();
})();
