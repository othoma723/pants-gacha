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

/* ===== appstore1: 保存保護・エラー/空状態・データ管理（2026-12-30） ===== */
(function(){
"use strict";
function $(s){return document.querySelector(s)}
function showError(msg){
  var el=document.getElementById("app-error"); if(!el)return;
  el.hidden=false;
  el.innerHTML="";
  var p=document.createElement("div"); p.textContent=msg; el.appendChild(p);
  var b=document.createElement("button"); b.type="button"; b.textContent="閉じる";
  b.addEventListener("click",function(){el.hidden=true}); el.appendChild(b);
}
function sanitize(){
  try{
    if(typeof state==="undefined"||!state||typeof state!=="object")return;
    if(!Number.isFinite(Number(state.coins)))state.coins=300; else state.coins=Math.max(0,Math.floor(Number(state.coins)));
    if(!state.owned||typeof state.owned!=="object"||Array.isArray(state.owned))state.owned={};
    if(!Array.isArray(state.acquisitionOrder))state.acquisitionOrder=Object.keys(state.owned);
    if(!state.shards||typeof state.shards!=="object"||Array.isArray(state.shards))state.shards={};
    if(!Number.isFinite(Number(state.sparkShards)))state.sparkShards=0;
    if(!Number.isFinite(Number(state.pityCount)))state.pityCount=0;
    if(state.questTeam&&!Array.isArray(state.questTeam))state.questTeam=[];
  }catch(e){}
}
sanitize();
try{if(typeof render==="function")render();}catch(e){}
window.addEventListener("pants-save-failed",function(){showError("⚠️ データを保存できなかったよ。端末の空き容量や、プライベートブラウズ設定を確認してね。今のプレイは続けられるけど、閉じると進み具合が残らない場合があるよ。")});
/* save() を保護: 容量不足・プライベートモードでも操作が止まらず、理由を表示する */
try{
  if(typeof save==="function"&&!save.__appstoreWrapped){
    var origSave=save;
    var wrapped=function(){
      try{ return origSave.apply(this,arguments); }
      catch(e){
        showError("⚠️ データを保存できなかったよ。端末の空き容量や、プライベートブラウズ設定を確認してね。今のプレイは続けられるけど、閉じると進み具合が残らない場合があるよ。");
        return undefined;
      }
    };
    wrapped.__appstoreWrapped=true;
    save=wrapped; window.save=wrapped;
  }
}catch(e){}
window.addEventListener("error",function(ev){
  if(ev&&ev.message&&!/ResizeObserver/.test(ev.message))
    showError("⚠️ 問題が起きたよ。再読み込みすると直る場合があるよ。データはこの端末に保存されているよ。");
});
window.addEventListener("unhandledrejection",function(){ /* 音声等の非致命的拒否は表示しない */ });
window.addEventListener("offline",function(){showError("📡 オフラインになったよ。ゲームは続けられるけど、最新データの読み込みは通信が戻ってからね。")});
window.addEventListener("online",function(){var el=document.getElementById("app-error");if(el)el.hidden=true});
try{
  if(sessionStorage.getItem("pantsSaveCorrupt")==="1"){
    sessionStorage.removeItem("pantsSaveCorrupt");
    setTimeout(function(){showError("⚠️ 保存データが壊れていたため、新しいデータで始めたよ。壊れたデータは念のため端末内に退避してあるよ。")},800);
  }
}catch(e){}
/* 空状態をデザインされたカードに（コレクション0枚など） */
function enhanceEmpty(){
  var grid=document.getElementById("collection-grid");
  if(grid&&!grid.querySelector(".item-card")&&!grid.querySelector(".app-empty-card")){
    var card=document.createElement("div"); card.className="app-empty-card";
    card.innerHTML='<span class="app-empty-icon" aria-hidden="true">🩲</span><span>まだここには何もないよ。<br>ガチャを引いて、運命の一枚と出会おう！</span>';
    var btn=document.createElement("button"); btn.type="button"; btn.textContent="ガチャへ行く";
    btn.addEventListener("click",function(){var n=document.getElementById("nav-gacha"); if(n)n.click();});
    card.appendChild(btn); grid.appendChild(card);
  }
  /* 大量画像は遅延読み込み */
  document.querySelectorAll("#collection-grid img:not([loading])").forEach(function(img){
    img.loading="lazy"; img.decoding="async";
  });
}
var emptyTimer=null;
function scheduleEmpty(){ if(emptyTimer)return; emptyTimer=setTimeout(function(){emptyTimer=null;enhanceEmpty();},250); }
try{
  var gridEl=document.getElementById("collection-grid");
  if(gridEl&&"MutationObserver" in window)new MutationObserver(scheduleEmpty).observe(gridEl,{childList:true});
}catch(e){}
/* 設定: データ管理（書き出し/読み込み）と保存先の明示 */
function exportSave(){
  try{
    var bundle={app:"pants-gacha",version:1,exportedAt:new Date().toISOString(),
      save:JSON.parse(localStorage.getItem("pantsGachaSave")||"{}"),
      town:JSON.parse(localStorage.getItem("pantsTownSave")||"null")};
    var blob=new Blob([JSON.stringify(bundle)],{type:"application/json"});
    var a=document.createElement("a"); a.href=URL.createObjectURL(blob);
    a.download="pants-gacha-save.json"; document.body.appendChild(a); a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
  }catch(e){ showError("⚠️ 書き出しに失敗したよ。もう一度試してね。"); }
}
function importSave(file){
  if(!file)return;
  var reader=new FileReader();
  reader.onload=function(){
    try{
      var parsed=JSON.parse(String(reader.result||""));
      var town=null;
      if(parsed&&parsed.app==="pants-gacha"&&parsed.save){town=parsed.town||null;parsed=parsed.save;}
      if(!parsed||typeof parsed!=="object"||Array.isArray(parsed)||!("owned" in parsed))throw new Error("shape");
      if(!window.confirm("今のデータを、読み込んだデータで上書きするよ。いい？"))return;
      try{var cur=localStorage.getItem("pantsGachaSave"); if(cur)localStorage.setItem("pantsGachaSaveBackup",cur);}catch(e){}
      localStorage.setItem("pantsGachaSave",JSON.stringify(parsed));
      if(town)localStorage.setItem("pantsTownSave",JSON.stringify(town));
      if(localStorage.getItem("pantsGachaSave")!==JSON.stringify(parsed))throw new Error("write");
      location.reload();
    }catch(e){ showError("⚠️ このファイルはパンツガチャのセーブデータとして読み込めなかったよ。今のデータはそのままだよ。"); }
  };
  reader.onerror=function(){showError("⚠️ ファイルを読み込めなかったよ。今のデータはそのままだよ。")};
  reader.readAsText(file);
}
function mountDataCard(){
  var settings=document.getElementById("settings");
  if(!settings||document.getElementById("app-data-card"))return;
  var card=document.createElement("section"); card.id="app-data-card"; card.className="app-data-card";
  card.innerHTML="<h3>💾 データ管理</h3><div>冒険データはこの端末の中だけに保存されるよ（アカウント登録なし・外部送信なし）。機種変更や念のためのバックアップに、セーブデータを書き出して保管できるよ。</div>";
  var row=document.createElement("div"); row.className="app-data-row";
  var exp=document.createElement("button"); exp.type="button"; exp.id="app-export-save"; exp.textContent="セーブを書き出す";
  exp.addEventListener("click",exportSave);
  var label=document.createElement("label"); label.htmlFor="app-import-save"; label.textContent="セーブを読み込む";
  var input=document.createElement("input"); input.type="file"; input.id="app-import-save"; input.accept="application/json,.json";
  input.addEventListener("change",function(){importSave(input.files&&input.files[0]); input.value="";});
  row.appendChild(exp); row.appendChild(label); row.appendChild(input);
  card.appendChild(row); settings.appendChild(card);
}
/* 読み込み完了: ローディングを閉じる */
function finishLoading(){
  window.__pantsReady=true;
  try{clearTimeout(window.__pantsLoadTimer);}catch(e){}
  var el=document.getElementById("app-loading");
  if(el){ el.classList.add("app-loading-done"); setTimeout(function(){el.remove();},450); }
  mountDataCard(); enhanceEmpty();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){requestAnimationFrame(finishLoading)});
else requestAnimationFrame(finishLoading);
window.PANTS_APPSTORE={showError:showError,sanitize:sanitize,exportSave:exportSave,importSave:importSave,version:"appstore1"};
})();

/* ===== appstore1 続き: 誤操作防止・初回導線・検索・支援技術 ===== */
(function(){
"use strict";
function showError(msg){ if(window.PANTS_APPSTORE)window.PANTS_APPSTORE.showError(msg); }
try{
  if(window.__pantsSaveFailed||sessionStorage.getItem("pantsSaveFailed")==="1"){
    sessionStorage.removeItem("pantsSaveFailed");
    setTimeout(function(){showError("⚠️ データを保存できなかったよ。端末の空き容量やプライベートブラウズ設定を確認してね。")},900);
  }
}catch(e){}
/* コイン不足alertを、入手先つき案内に置き換える */
try{
  var origAlert=window.alert;
  window.alert=function(msg){
    if(String(msg||"").indexOf("コインが足りません")>=0){
      showError("🪙 コインが足りないよ。ミニゲームやダンジョン、デイリー報酬で集められるよ。");
      return;
    }
    return origAlert.apply(window,arguments);
  };
}catch(e){}
/* 現在タブを支援技術へ */
function syncAriaCurrent(){
  document.querySelectorAll(".menu-tab").forEach(function(tab){
    if(tab.classList.contains("active"))tab.setAttribute("aria-current","page");
    else tab.removeAttribute("aria-current");
  });
}
document.querySelectorAll(".menu-tab").forEach(function(tab){tab.addEventListener("click",function(){setTimeout(syncAriaCurrent,60)})});
setTimeout(syncAriaCurrent,300);
/* トーストを読み上げ対象に */
function liveToasts(){
  document.querySelectorAll(".stacked-toast,.toast,#toast-container").forEach(function(el){
    if(!el.getAttribute("aria-live")){el.setAttribute("aria-live","polite");el.setAttribute("role","status");}
  });
}
/* コレクション検索＋カードのキーボード操作 */
function enhanceCollection(){
  liveToasts();
  var tools=document.querySelector(".collection-tools");
  if(tools&&!document.getElementById("app-collection-search")){
    var input=document.createElement("input");
    input.id="app-collection-search"; input.className="app-search"; input.type="search";
    input.placeholder="🔍 名前で探す（例：さくら、星、猫）"; input.setAttribute("aria-label","コレクションを名前で検索");
    input.addEventListener("input",applySearch);
    tools.appendChild(input);
  }
  document.querySelectorAll("#collection-grid .item-card").forEach(function(card){
    if(card.dataset.appEnhanced)return; card.dataset.appEnhanced="1";
    card.tabIndex=0;
    var name=(card.querySelector(".item-name,.card-name,h3,h4")||{}).textContent||"パンツ";
    card.setAttribute("aria-label",name.trim()+" の詳細を開く");
    card.addEventListener("keydown",function(ev){
      if(ev.target===card&&(ev.key==="Enter"||ev.key===" ")){ev.preventDefault();card.click();}
    });
  });
  applySearch();
}
function applySearch(){
  var input=document.getElementById("app-collection-search"); if(!input)return;
  var q=input.value.trim().toLowerCase(); if(!q)return;
  document.querySelectorAll("#collection-grid .item-card").forEach(function(card){
    card.style.display=card.textContent.toLowerCase().indexOf(q)>=0?"":"none";
  });
}
var collTimer=null;
try{
  var grid=document.getElementById("collection-grid");
  if(grid&&"MutationObserver" in window)new MutationObserver(function(){
    if(collTimer)return; collTimer=setTimeout(function(){collTimer=null;enhanceCollection();},300);
  }).observe(grid,{childList:true});
}catch(e){}
/* 初回3ステップガイド（所持0のときだけ・閉じたら再表示しない） */
function mountGuide(){
  try{
    if(localStorage.getItem("pantsGuideDone")==="1")return;
    if(typeof state!=="undefined"&&state.owned&&Object.keys(state.owned).length>0)return;
  }catch(e){}
  if(document.getElementById("app-guide"))return;
  var hero=document.querySelector(".hero"); if(!hero)return;
  var g=document.createElement("section"); g.id="app-guide"; g.className="app-guide";
  g.innerHTML="<h3>🌸 はじめかた（3ステップ）</h3><ol><li>ガチャを1回引いて、最初の一枚を迎えよう</li><li>育成でレベルを上げよう</li><li>ダンジョンに挑んでコインと経験値を集めよう</li></ol>";
  var row=document.createElement("div"); row.className="app-guide-row";
  [["① ガチャへ","nav-gacha"],["② 育成へ","nav-training"],["③ ダンジョンへ","nav-dungeon"]].forEach(function(pair){
    var b=document.createElement("button"); b.type="button"; b.textContent=pair[0];
    b.addEventListener("click",function(){var n=document.getElementById(pair[1]); if(n)n.click();});
    row.appendChild(b);
  });
  var close=document.createElement("button"); close.type="button"; close.className="sub"; close.textContent="分かった、閉じる";
  close.addEventListener("click",function(){try{localStorage.setItem("pantsGuideDone","1")}catch(e){} g.remove();});
  row.appendChild(close); g.appendChild(row); hero.after(g);
}
/* QoL一括育成・自動編成・ロック解除に確認を挟む（無確認消費の防止） */
var qolBypass=false;
function bulkPreview(scope){
  try{
    var targets=scope==="team"?(state.questTeam||[]).map(function(id){return items.find(function(x){return x.id===String(id)})}).filter(Boolean)
      :items.filter(function(it){return state.owned[it.id]});
    targets=targets.filter(function(it){return !(state.qolLocked&&state.qolLocked[it.id])});
    var levels={}; targets.forEach(function(it){levels[it.id]=(ensurePantsGrowth(it.id).level||1)});
    var coins=state.coins||0,ups=0,spent=0;
    for(var guard=0;guard<500;guard++){
      targets.sort(function(a,b){return levels[a.id]-levels[b.id]});
      var it=targets[0]; if(!it)break;
      var cost=questLevelCost(levels[it.id]); if(coins<cost)break;
      coins-=cost; spent+=cost; levels[it.id]++; ups++;
    }
    return {targets:targets.length,ups:ups,spent:spent,after:coins};
  }catch(e){ return null; }
}
document.addEventListener("click",function(ev){
  if(qolBypass)return;
  var btn=ev.target.closest&&ev.target.closest("#qol-bulk-team,#qol-bulk-all,#qol-auto-team,#qol-unlock");
  if(!btn)return;
  var msg=null;
  if(btn.id==="qol-bulk-team"||btn.id==="qol-bulk-all"){
    var p=bulkPreview(btn.id==="qol-bulk-team"?"team":"all");
    if(p&&p.ups>0)msg="一括育成するよ。\n対象 "+p.targets+"枚・合計+"+p.ups+"レベル\n消費 🪙"+p.spent+"（実行後の残り 🪙"+p.after+"）\n\n実行していい？";
    else if(p)msg="今は育成できる対象がいないか、コインが足りないよ。";
  }else if(btn.id==="qol-auto-team")msg="今のチームを、最強の5枚で上書きするよ。いい？";
  else if(btn.id==="qol-unlock")msg="ロックを全部解除するよ。いい？";
  if(!msg)return;
  ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
  if(window.confirm(msg)){
    qolBypass=true;
    try{btn.click();}finally{setTimeout(function(){qolBypass=false},0);}
  }
},true);
/* ストーリー: チーム未編成なら開始せず案内、本文へスクロール */
document.addEventListener("click",function(ev){
  var battle=ev.target.closest&&ev.target.closest("[data-story-battle]");
  if(battle){
    var hasTeam=false;
    try{hasTeam=!!(state.questTeam&&state.questTeam.filter(function(id){return state.owned[id]}).length)}catch(e){}
    if(!hasTeam){
      ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
      showError("⚔️ まずはチームを編成してね。ガチャで集めて、育成・ダンジョン画面でメンバーを選ぼう。");
      return;
    }
  }
  var read=ev.target.closest&&ev.target.closest("[data-story-read]");
  if(read)setTimeout(function(){
    var reader=document.getElementById("story-reader");
    if(reader){reader.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"center"}); reader.tabIndex=-1; reader.focus({preventScroll:true});}
  },80);
},true);
/* リセット範囲を説明どおりに: タウンも消し、音設定は保持、初期コイン統一 */
try{
  if(typeof executeReset==="function"&&!executeReset.__appstoreWrapped){
    var origReset=executeReset;
    var wrappedReset=function(){
      var keep={};
      try{keep={soundEnabled:state.soundEnabled,bgmEnabled:state.bgmEnabled,bgmVolume:state.bgmVolume};}catch(e){}
      var r=origReset.apply(this,arguments);
      try{
        localStorage.removeItem("pantsTownSave");
        if(keep.soundEnabled!==undefined)state.soundEnabled=keep.soundEnabled;
        if(keep.bgmEnabled!==undefined)state.bgmEnabled=keep.bgmEnabled;
        if(keep.bgmVolume!==undefined)state.bgmVolume=keep.bgmVolume;
        state.coins=300; delete state.millionCoinsGranted;
        if(typeof save==="function")save();
        if(typeof render==="function")render();
        if(window.PANTS_STORY_QOL&&window.PANTS_STORY_QOL.render)window.PANTS_STORY_QOL.render();
      }catch(e){}
      return r;
    };
    wrappedReset.__appstoreWrapped=true;
    executeReset=wrappedReset; window.executeReset=wrappedReset;
  }
}catch(e){}
function init(){mountGuide();enhanceCollection();liveToasts();syncAriaCurrent();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(init,400)});
else setTimeout(init,400);
})();
