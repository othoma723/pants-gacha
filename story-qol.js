
(function(){
function st(){state.qolLocked||={};return state.qolLocked}
function toast(m){if(typeof showStackedToast==='function')showStackedToast('<span>✨</span><b>'+m+'</b>');else alert(m)}
function power(it){const s=pantsStats(it);return s.hp+s.atk*4+s.def*3+(ensurePantsGrowth(it.id).level||1)*10}
function owned(){return items.filter(it=>state.owned[it.id])}
function bulkLevel(scope){
 let targets=scope==='team'?(state.questTeam||[]).map(id=>items.find(x=>x.id===String(id))).filter(Boolean):owned();
 targets=targets.filter(it=>!state.qolLocked?.[it.id]);
 let ups=0,spent=0;
 for(let guard=0;guard<500;guard++){
  targets.sort((a,b)=>(ensurePantsGrowth(a.id).level||1)-(ensurePantsGrowth(b.id).level||1));
  const it=targets[0];if(!it)break;const g=ensurePantsGrowth(it.id),cost=questLevelCost(g.level||1);
  if((state.coins||0)<cost)break;state.coins-=cost;spent+=cost;g.level=(g.level||1)+1;g.xp=0;ups++;
 }
 save();render();if(window.pantsQuestReady){renderTrainingRoster();renderDungeonFighters()}
 toast(ups?`一括育成で${ups}レベルアップ！ 🪙${spent}使用`:'コインが足りないか、対象がいないよ');
}
function autoTeam(){
 const top=owned().sort((a,b)=>power(b)-power(a)).slice(0,5);
 if(!top.length)return toast('まずはガチャで集めよう');
 state.questTeam=top.map(x=>String(x.id));state.questFighter=state.questTeam[0];save();renderDungeonFighters();renderFighterChoices();
 toast('最強の5枚で自動編成したよ！');
}
function lockFavorites(){
 const favs=state.favorites||[];let n=0;
 (Array.isArray(favs)?favs:Object.keys(favs)).forEach(id=>{if(state.owned[id]){state.qolLocked[id]=true;n++}});
 save();toast(n?`お気に入り${n}枚を一括ロックしたよ🔒`:'お気に入りがまだないよ');
}
function unlockAll(){state.qolLocked={};save();toast('ロックを全部解除したよ')}
function renderQol(){
 const root=document.getElementById('qol-panel');if(!root)return;
 root.innerHTML=`<h3>🛠️ QoLセット</h3><p>一括育成・自動編成・お気に入り一括ロックで、育成をもっと快適に。</p>
 <div class="sq-row">
 <button class="sq-btn" id="qol-bulk-team">チーム一括育成</button>
 <button class="sq-btn" id="qol-bulk-all">全員一括育成</button>
 <button class="sq-btn sub" id="qol-auto-team">最強5枚で自動編成</button>
 <button class="sq-btn sub" id="qol-lock-fav">お気に入り一括ロック🔒</button>
 <button class="sq-btn sub" id="qol-unlock">ロック全解除</button></div>`;
 document.getElementById('qol-bulk-team').onclick=()=>bulkLevel('team');
 document.getElementById('qol-bulk-all').onclick=()=>bulkLevel('all');
 document.getElementById('qol-auto-team').onclick=autoTeam;
 document.getElementById('qol-lock-fav').onclick=lockFavorites;
 document.getElementById('qol-unlock').onclick=unlockAll;
}
function mount(){
 if(!document.getElementById('qol-panel')){
  const training=document.querySelector('.training-card');
  if(training){const sec=document.createElement('section');sec.id='qol-panel';sec.className='story-qol';training.append(sec)}
 }
 renderQol();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
window.PANTS_STORY_QOL={render:renderQol,bulkLevel,autoTeam,lockFavorites};
})();

/* NumberFlow原則: コイン数の変化をポップ表示 / dnd kit原則: チーム枠ドラッグ並び替え */
(function(){
 const coins=document.getElementById('coins');
 if(coins&&window.MutationObserver){let last=coins.textContent;new MutationObserver(()=>{if(coins.textContent!==last){last=coins.textContent;coins.classList.remove('sq-coin-pop');void coins.offsetWidth;coins.classList.add('sq-coin-pop');setTimeout(()=>coins.classList.remove('sq-coin-pop'),320)}}).observe(coins,{childList:true,characterData:true,subtree:true})}
 document.addEventListener('dragstart',e=>{const s=e.target.closest?.('.team-slot.filled');if(s){s.classList.add('sq-dragging');e.dataTransfer.setData('text/plain',s.dataset.teamRemove||'')}});
 document.addEventListener('dragend',e=>e.target.closest?.('.team-slot')?.classList.remove('sq-dragging'));
 document.addEventListener('dragover',e=>{if(e.target.closest?.('.team-slot.filled'))e.preventDefault()});
 document.addEventListener('drop',e=>{const target=e.target.closest?.('.team-slot.filled');if(!target)return;e.preventDefault();const from=e.dataTransfer.getData('text/plain'),to=target.dataset.teamRemove;if(!from||from===to||!Array.isArray(state.questTeam))return;const a=state.questTeam.map(String),i=a.indexOf(from),j=a.indexOf(to);if(i<0||j<0)return;a.splice(j,0,a.splice(i,1)[0]);state.questTeam=a;save();renderDungeonFighters();if(typeof showStackedToast==='function')showStackedToast('<span>🔀</span><b>チームの並びを変えたよ</b>')});
 const obs=new MutationObserver(()=>document.querySelectorAll('.team-slot.filled').forEach(s=>s.draggable=true));
 obs.observe(document.body,{childList:true,subtree:true});
})();
