
(function(){
const CHAPTERS=[
['第1章 始まりの森','パンツ王国の朝。洗濯物の森で、伝説の一枚が目を覚ました。精霊たちは言う。「王国のゴムが、ゆるみ始めている」と。','forest'],
['第2章 星降る遺跡','星の糸で縫われた遺跡。守護者は、空から落ちたボタンの秘密を守っていた。','stars'],
['第3章 お菓子の洞窟','甘い香りの洞窟で、ゼリーたちは王国のおやつを独り占めしていた。','candy'],
['第4章 雲上回廊','風の回廊を越えると、空の洗濯物が虹色に揺れていた。','cloud'],
['第5章 虹糸の庭園','虹の糸が花を咲かせる庭。グランドフルールは王国いちばんの仕立て屋だった。','garden'],
['第6章 星冠の天空神殿','天空神殿の玉座に、アストレアが静かに座っていた。王冠の星が一つ、欠けている。','sky'],
['第7章 深海の珊瑚神殿','深海では珊瑚が歌い、アビサルドラゴンが星の欠片を抱えて眠っていた。','deepsea'],
['第8章 紅蓮のマグマ火山','火山の熱で糸がほどけかける。ヴァルカヌスの炎は、鍛冶と破壊の両方だった。','volcano'],
['第9章 氷晶の凍てつく氷河','最後の欠片は氷宮の奥。オーロラの下で、王国のゴムは再びきゅっと締まった。','glacier']];
function st(){state.storyMode||={read:{},cleared:{},pending:null};state.qolLocked||={};return state.storyMode}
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
function chapterUnlocked(i){return i===0||st().cleared[i-1]||((state.dungeonProgress||{})[CHAPTERS[i-1][2]]?.cleared>=3)}
function renderStory(){
 const root=document.getElementById('story-panel');if(root){const s=st();
 root.innerHTML=`<h3>📖 ストーリーモード</h3><p>パンツ王国の物語を章ごとに進めよう。読んで、バトルして、初回クリアでコインGET！</p>
 <div class="sq-grid">${CHAPTERS.map((c,i)=>`<article class="sq-card ${chapterUnlocked(i)?'':'locked'}"><small>${s.cleared[i]?'🏆 クリア済み':chapterUnlocked(i)?'▶ 挑戦できる':'🔒 前の章をクリア'}</small><b>${c[0]}</b><div class="sq-row"><button class="sq-btn sub" data-story-read="${i}" ${chapterUnlocked(i)?'':'disabled'}>読む</button><button class="sq-btn" data-story-battle="${i}" ${chapterUnlocked(i)?'':'disabled'}>バトル</button></div></article>`).join('')}</div>
 <div class="sq-reader" id="story-reader">章を選んで「読む」を押してね。</div>`;
 root.querySelectorAll('[data-story-read]').forEach(b=>b.onclick=()=>{const i=+b.dataset.storyRead;s.read[i]=true;save();document.getElementById('story-reader').textContent=CHAPTERS[i][0]+'\n\n'+CHAPTERS[i][1]+'\n\n準備ができたら「バトル」へ！';playSfx&&playSfx('flip')});
 root.querySelectorAll('[data-story-battle]').forEach(b=>b.onclick=()=>{const i=+b.dataset.storyBattle;s.pending=i;save();
   const area=document.getElementById('dungeon-area'),floor=document.getElementById('dungeon-floor');
   if(area)area.value=CHAPTERS[i][2];if(floor)floor.value=String(Math.min(3,(((state.dungeonProgress||{})[CHAPTERS[i][2]]?.cleared)||0)+1));
   document.getElementById('dungeon-mode')?.scrollIntoView({behavior:'smooth'});
   if(typeof startQuestBattle==='function')startQuestBattle();
   try{if(typeof battle==='undefined'||!battle){s.pending=null;save();}}catch(e){s.pending=null;save();}});
 }
 renderQol();
}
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
const origFinish=window.finishQuestBattle;
if(typeof finishQuestBattle==='function'&&!finishQuestBattle.__storyWrapped){
 const wrapped=function(won){const s=st(),pending=s.pending;const r=origFinish.apply(this,arguments);
  if(won&&pending!=null&&!s.cleared[pending]){s.cleared[pending]=true;const reward=200+pending*100;state.coins=(state.coins||0)+reward;toast(`ストーリー初回クリア！ 🪙+${reward}`)}
  if(pending!=null)s.pending=null;save();renderStory();return r};
 wrapped.__storyWrapped=true;window.finishQuestBattle=wrapped;
}
function mount(){
 if(!document.getElementById('story-panel')){
  const battle=document.querySelector('.battle-card');
  if(battle){const sec=document.createElement('section');sec.id='story-panel';sec.className='story-qol';battle.prepend(sec)}
 }
 if(!document.getElementById('qol-panel')){
  const training=document.querySelector('.training-card');
  if(training){const sec=document.createElement('section');sec.id='qol-panel';sec.className='story-qol';training.append(sec)}
 }
 renderStory();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
window.PANTS_STORY_QOL={render:renderStory,chapters:CHAPTERS,bulkLevel,autoTeam,lockFavorites};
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
