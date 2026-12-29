/* ULTRA UPDATE interactions — self-made principles. Light: rAF-throttled, IO reveal, no loops when hidden. */
(function(){
"use strict";
var lite=false;try{lite=localStorage.getItem("pantsUltraFx")==="lite"}catch(e){}
if(lite)document.body.classList.add("ultra-lite");
function ready(fn){if(document.readyState!=="loading")fn();else document.addEventListener("DOMContentLoaded",fn)}
ready(function(){
 /* Ribbon */
 var shell=document.querySelector(".app-shell"),nav=document.querySelector(".collection-training-nav");
 if(shell&&nav&&!document.querySelector(".ultra-ribbon")){
  var r=document.createElement("div");r.className="ultra-ribbon";r.setAttribute("aria-hidden","true");
  var t="✦ ULTRA UPDATE ✦ 明るく・ゴツく・ワクワク ✦ ストーリーはダンジョン ✦ QoLは育成 ✦ 恒常195点＋イベント6点 ";
  r.innerHTML='<span class="ultra-ribbon-track">'+t+t+"</span>";nav.after(r);
 }
 /* FX toggle (state component principle) */
 var btn=document.createElement("button");btn.type="button";btn.className="ultra-fx-toggle";
 function label(){btn.textContent=document.body.classList.contains("ultra-lite")?"✨ 演出 ONにする":"🌿 演出を軽くする";btn.setAttribute("aria-pressed",document.body.classList.contains("ultra-lite")?"true":"false")}
 label();btn.addEventListener("click",function(){document.body.classList.toggle("ultra-lite");try{localStorage.setItem("pantsUltraFx",document.body.classList.contains("ultra-lite")?"lite":"full")}catch(e){}label()});
 document.body.appendChild(btn);
 /* Reveal */
 var targets=document.querySelectorAll(".hero,.earn-card,.gacha-lineup,.event-gacha-panel,.dungeon-section,.collection-section,.town-section");
 if("IntersectionObserver" in window&&!document.body.classList.contains("ultra-lite")){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("ultra-in");io.unobserve(e.target)}})},{threshold:.08});
  targets.forEach(function(el,i){el.classList.add("ultra-reveal");el.style.transitionDelay=Math.min(i%6,5)*45+"ms";io.observe(el)});
 }
 /* Spotlight + hero tilt, pointer-fine only */
 if(window.matchMedia&&matchMedia("(pointer:fine)").matches){
  var spots=document.querySelectorAll(".hero,.earn-card");var ticking=false,last=null;
  spots.forEach(function(el){el.classList.add("ultra-spot")});
  document.addEventListener("pointermove",function(ev){last=ev;if(ticking||document.hidden)return;ticking=true;requestAnimationFrame(function(){ticking=false;if(!last)return;
   spots.forEach(function(el){var b=el.getBoundingClientRect();if(last.clientY<b.top-40||last.clientY>b.bottom+40)return;el.style.setProperty("--ux",((last.clientX-b.left)/b.width*100)+"%");el.style.setProperty("--uy",((last.clientY-b.top)/b.height*100)+"%")});
   var hp=document.getElementById("hero-pickup");if(hp){var hb=hp.getBoundingClientRect();if(last.clientY>hb.top&&last.clientY<hb.bottom){hp.style.setProperty("--ury",(((last.clientX-hb.left)/hb.width)-.5)*10+"deg");hp.style.setProperty("--urx",(.5-((last.clientY-hb.top)/hb.height))*8+"deg")}}
  })},{passive:true});
 }
 /* NumberFlow-style pop on stat change */
 ["coins","owned-count","login-streak"].forEach(function(id){var el=document.getElementById(id);if(!el||!("MutationObserver" in window))return;
  new MutationObserver(function(){el.classList.remove("ultra-num-pop");void el.offsetWidth;el.classList.add("ultra-num-pop")}).observe(el,{childList:true,characterData:true,subtree:true})});
});
})();
