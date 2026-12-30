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
 /* Reveal — 背の高い画面（コレクション等）は対象外。201枚で約19000pxあり、
    閾値つきIOでは可視割合が届かず透明のまま残るバグ（2026-12-30修正 ultra2）。
    画面切替の入口アニメは既存の [data-view-part] 側が担う。 */
 var targets=document.querySelectorAll(".hero,.earn-card,.gacha-lineup,.event-gacha-panel");
 if("IntersectionObserver" in window&&!document.body.classList.contains("ultra-lite")){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("ultra-in");io.unobserve(e.target)}})},{threshold:0,rootMargin:"0px 0px -4% 0px"});
  targets.forEach(function(el,i){el.classList.add("ultra-reveal");el.style.transitionDelay=Math.min(i%6,5)*45+"ms";io.observe(el)});
  /* 安全網: メニュー切替で表示された画面内の reveal は必ず出す（透明残り防止） */
  document.querySelectorAll(".menu-tab").forEach(function(tab){tab.addEventListener("click",function(){
   setTimeout(function(){document.querySelectorAll(".ultra-reveal:not(.ultra-in)").forEach(function(el){
    if(!el.closest||!el.closest(".mode-hidden")){el.classList.add("ultra-in");io.unobserve(el)}
   })},60);
  })});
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

 /* ラグ修正 ultra5: 非表示タブでは全アニメ停止、リボンは画面外で停止 */
 document.addEventListener("visibilitychange",function(){document.body.classList.toggle("ultra-paused",document.hidden)});
 if("IntersectionObserver" in window){var ribbonEl=document.querySelector(".ultra-ribbon");if(ribbonEl){new IntersectionObserver(function(es){es.forEach(function(e){document.body.classList.toggle("ultra-offscreen",!e.isIntersecting)})}).observe(ribbonEl)}}
 /* 覚醒 (2026-12-30 ultra4, とうま指示)
    専用かけら50個/回、最大3回、各回ステータス+5%（累計+15%）、3回完了でコレクション枠金色。
    旧ultra3（30個・1回・+15%）で覚醒済み(true)のセーブは、+15%を維持して3回完了として移行。 */
 var AWAKEN_COST=50, AWAKEN_MAX=3, AWAKEN_STEP=0.05;
 function awakenState(){try{return (typeof state!=="undefined")?state:null}catch(e){return null}}
 function awakenSelectedId(){var s=document.getElementById("fighter-select");var st=awakenState();return (s&&s.value)||(st&&st.questFighter)||null}
 function awakenShards(id){var st=awakenState();return Math.max(0,Number(st&&st.shards&&st.shards[id])||0)}
 function awakenSpark(){var st=awakenState();return Math.max(0,Number(st&&st.sparkShards)||0)}
 function awakenLevel(id){var st=awakenState();var v=st&&st.awakened?st.awakened[String(id)]:0;if(v===true)return AWAKEN_MAX;var n=Math.floor(Number(v)||0);return Math.max(0,Math.min(AWAKEN_MAX,n))}
 var awakenGoldSig="";
 function awakenGold(){
  var cards=document.querySelectorAll("#collection-grid .item-card");
  var st=awakenState();var sig=cards.length+"|"+JSON.stringify(st&&st.awakened||{});
  if(sig===awakenGoldSig)return;awakenGoldSig=sig;
  cards.forEach(function(card){
   var max=awakenLevel(card.dataset.itemId)>=AWAKEN_MAX;
   card.classList.toggle("fully-awakened-card",max);
   card.classList.toggle("awaken-max-gold",max);
   var badge=card.querySelector(".collection-awakening");
   if(max&&!badge){badge=document.createElement("span");badge.className="collection-awakening";badge.textContent="👑 覚醒MAX";card.appendChild(badge)}
   if(!max&&badge)badge.remove();
  });
 }
 function awakenSync(){
  awakenGold();
  var btn=document.getElementById("awaken-button");if(!btn)return;
  var actions=btn.closest?btn.closest(".training-actions"):null;
  var line=document.getElementById("awaken-shard-line");
  if(!line&&actions){line=document.createElement("div");line.id="awaken-shard-line";line.className="awaken-shard-line";actions.after(line)}
  var id=awakenSelectedId();
  if(!id){btn.disabled=true;btn.textContent="✨ 覚醒";if(line){line.className="awaken-shard-line";line.innerHTML='<span class="awaken-shard-main">🧩 専用かけら 所持 0 / 覚醒に必要 '+AWAKEN_COST+' ・ 覚醒 0 / '+AWAKEN_MAX+' 回</span><span class="awaken-shard-sub">1回ごとにステータス+5%（最大+15%）・ ✨ きらめき欠片 所持 '+awakenSpark()+'（交換所用）</span>'}return}
  var have=awakenShards(id),lv=awakenLevel(id),max=lv>=AWAKEN_MAX,ready=!max&&have>=AWAKEN_COST;
  btn.disabled=!ready;
  btn.textContent=max?"👑 覚醒MAX（"+AWAKEN_MAX+" / "+AWAKEN_MAX+"）":"✨ 覚醒 "+lv+" → "+(lv+1)+"（🧩 "+have+" / "+AWAKEN_COST+"）";
  if(line){
   line.className="awaken-shard-line"+(max?" done":ready?" ready":"");
   line.innerHTML='<span class="awaken-shard-main">🧩 専用かけら 所持 '+have+' / 覚醒に必要 '+AWAKEN_COST+' ・ 覚醒 '+lv+' / '+AWAKEN_MAX+' 回（ステータス+'+(lv*5)+'%）'
    +(max?" ・ 👑 覚醒MAX！コレクションの枠が金色だよ":ready?" ・ 覚醒できるよ！（+5%）":"（あと "+(AWAKEN_COST-have)+" 個）")+'</span>'
    +'<span class="awaken-shard-sub">1回50個・最大3回・1回ごとにステータス+5%（最大+15%）・被り1回で専用かけら+10 ・ ✨ きらめき欠片 所持 '+awakenSpark()+'（交換所用）</span>';
  }
 }
 try{
  if(typeof pantsStats==="function"){
   var awakenOrigStats=pantsStats;
   pantsStats=function(item){var s=awakenOrigStats(item);var lv=item?awakenLevel(item.id):0;if(lv>0){var m=1+AWAKEN_STEP*lv;return{hp:s.hp*m,atk:s.atk*m,def:s.def*m}}return s};
  }
  if(typeof renderFighterProfile==="function"){
   var awakenOrigProfile=renderFighterProfile;
   renderFighterProfile=function(){awakenOrigProfile();awakenSync()};
  }
  if(typeof renderGrid==="function"){
   var awakenOrigGrid=renderGrid;
   renderGrid=function(){awakenOrigGrid();awakenGold()};
  }
 }catch(e){}
 var awakenBtn=document.getElementById("awaken-button");
 if(awakenBtn&&!awakenBtn.dataset.awakenBound){
  awakenBtn.dataset.awakenBound="1";
  awakenBtn.addEventListener("click",function(){
   var st=awakenState(),id=awakenSelectedId();if(!st||!id)return;
   var lv=awakenLevel(id);if(lv>=AWAKEN_MAX)return;
   if(awakenShards(id)<AWAKEN_COST){awakenSync();return}
   st.shards=st.shards||{};st.shards[id]=awakenShards(id)-AWAKEN_COST;
   st.awakened=st.awakened||{};st.awakened[String(id)]=lv+1;
   try{if(typeof save==="function")save()}catch(e){}
   try{if(typeof playSfx==="function")playSfx("jackpot")}catch(e){}
   try{if(typeof render==="function")render()}catch(e){}
   try{if(typeof renderFighterProfile==="function")renderFighterProfile()}catch(e){}
   try{if(typeof renderDungeonFighters==="function")renderDungeonFighters()}catch(e){}
   awakenSync();
   try{if(typeof showStackedToast==="function")showStackedToast('<span>✨</span><b>覚醒 '+(lv+1)+' / '+AWAKEN_MAX+'！</b><strong>ステータス+'+((lv+1)*5)+'% ・ 専用かけら残り '+awakenShards(id)+(lv+1>=AWAKEN_MAX?' ・ 👑 枠が金色になったよ':'')+'</strong><i>🧩</i>')}catch(e){}
  });
 }
 var awakenSelect=document.getElementById("fighter-select");
 if(awakenSelect)awakenSelect.addEventListener("change",function(){setTimeout(awakenSync,0)});
 document.querySelectorAll(".menu-tab").forEach(function(tab){tab.addEventListener("click",function(){setTimeout(awakenSync,80)})});
 awakenSync();setTimeout(awakenSync,600);setTimeout(awakenSync,1800);
});
})();
