// 季節イベントガチャ設定（2週間周期で自動更新。管理: ~/workspace/pants-gacha-event/event-state.json）
// 画像はとうまがGeminiで作ってGoogle Driveのpantsフォルダに追加したものを、イベントごとに6点ずつ使う。
// events配列に現在+過去の全イベントを保持。終了したイベントは「過去のイベントガチャ」から当時のピックアップ率で引ける。恒常ガチャには追加されない。
window.PANTS_EVENTS=[
{
 id:'xmas-newyear-2026',
 name:'🎄 クリスマス＆年末年始イベントガチャ 🎍',
 start:'2026-12-22T00:00:00+09:00',
 end:'2027-01-04T23:59:59+09:00',
 pickup:['sr_event_reindeer_fluffy_shorts','sr_event_illumination_lights_shorts','sr_event_joya_bell_boxers','ur_event_holy_night_shorts','ur_event_newyear_sheep_boxers','lr_event_first_dream_golden_boxers'],
 rates:{LR:{pickupEach:1.5,other:0.5},UR:{pickupEach:5,other:4},SR:{pickupEach:8,other:10},R:{other:25},N:{other:25}}
}
];
window.PANTS_EVENT=window.PANTS_EVENTS[window.PANTS_EVENTS.length-1];
