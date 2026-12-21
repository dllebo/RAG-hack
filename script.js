(() => {
"use strict";
const $=id=>document.getElementById(id);
const K={seeds:"gh21.seeds",notes:"gh21.notes",compact:"gh21.compact",motion:"gh21.motion",opacity:"gh21.opacity",position:"gh21.position"};
const read=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:v}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,String(v))}catch{}};
const clamp=(v,min,max)=>Math.min(Math.max(v,min),max);
const panel=$("panel"),toggle=$("hubToggle"),handle=$("dragHandle");
let seeds=Math.max(0,Number(read(K.seeds,0))||0),seconds=0,paused=false,lastTick=Date.now();
const time=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
function paint(){$("seedMetric").textContent=$("seedCount").textContent=seeds.toLocaleString("ru-RU");$("timer").textContent=time(seconds)}
function setSeeds(n){seeds=Math.max(0,n);save(K.seeds,seeds);paint()}
function show(open){panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Закрыть меню":"Открыть меню")}
toggle.addEventListener("click",()=>show(panel.hidden));$("closePanel").addEventListener("click",()=>show(false));
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(x=>x.classList.toggle("active",x.id==="view-"+b.dataset.tab))}));
$("quickAdd").addEventListener("click",()=>setSeeds(seeds+1));$("seedUp").addEventListener("click",()=>setSeeds(seeds+1));$("seedDown").addEventListener("click",()=>setSeeds(seeds-1));
$("resetTimer").addEventListener("click",()=>{seconds=0;paint()});
$("pauseTimer").addEventListener("click",e=>{paused=!paused;e.currentTarget.textContent=paused?"RESUME":"PAUSE";lastTick=Date.now()});
setInterval(()=>{const now=Date.now();if(!paused)seconds+=Math.max(0,Math.floor((now-lastTick)/1000));lastTick=now;paint()},500);
$("notes").value=read(K.notes,"");$("notes").addEventListener("input",()=>save(K.notes,$("notes").value));$("clearNotes").addEventListener("click",()=>{$("notes").value="";save(K.notes,"")});
$("compact").checked=read(K.compact,"false")==="true";$("motion").checked=read(K.motion,"false")==="true";$("opacity").value=read(K.opacity,"96");
function apply(){document.body.classList.toggle("compact",$("compact").checked);document.body.classList.toggle("reduce-motion",$("motion").checked);panel.style.backgroundColor="rgba(15,11,22,"+(Number($("opacity").value)/100)+")";save(K.compact,$("compact").checked);save(K.motion,$("motion").checked);save(K.opacity,$("opacity").value)}
["compact","motion","opacity"].forEach(id=>$(id).addEventListener("input",apply));apply();
let drag=null;
function restore(){try{const pos=JSON.parse(read(K.position,"null"));if(!pos)return;const r=panel.getBoundingClientRect();panel.style.left=clamp(pos.left,6,innerWidth-r.width-6)+"px";panel.style.top=clamp(pos.top,6,innerHeight-r.height-6)+"px";panel.style.right="auto";panel.style.bottom="auto"}catch{}}
handle.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;const r=panel.getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:r.left,top:r.top};handle.setPointerCapture(e.pointerId)});
handle.addEventListener("pointermove",e=>{if(!drag)return;const r=panel.getBoundingClientRect();panel.style.left=clamp(drag.left+e.clientX-drag.x,6,innerWidth-r.width-6)+"px";panel.style.top=clamp(drag.top+e.clientY-drag.y,6,innerHeight-r.height-6)+"px";panel.style.right="auto";panel.style.bottom="auto"});
function stop(){if(!drag)return;drag=null;const r=panel.getBoundingClientRect();save(K.position,JSON.stringify({left:Math.round(r.left),top:Math.round(r.top)}))}
handle.addEventListener("pointerup",stop);handle.addEventListener("pointercancel",stop);
$("resetAll").addEventListener("click",()=>{if(!confirm("Сбросить локальные данные и положение панели?"))return;Object.values(K).forEach(k=>{try{localStorage.removeItem(k)}catch{}});seeds=0;seconds=0;$("notes").value="";$("compact").checked=false;$("motion").checked=false;$("opacity").value=96;panel.style.left="18px";panel.style.top="auto";panel.style.right="auto";panel.style.bottom="76px";apply();paint()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden)show(false)});
window.addEventListener("resize",()=>{if(panel.hidden)return;const r=panel.getBoundingClientRect();panel.style.left=clamp(r.left,6,innerWidth-r.width-6)+"px";panel.style.top=clamp(r.top,6,innerHeight-r.height-6)+"px";panel.style.right="auto";panel.style.bottom="auto"});
requestAnimationFrame(restore);paint();
$("gameFrame").addEventListener("load",()=>{});
$("frameOverlay").classList.add("show");$("hideFrameNotice").addEventListener("click",()=> $("frameOverlay").classList.remove("show"));
})();