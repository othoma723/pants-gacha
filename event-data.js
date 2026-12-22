// 季節イベントガチャ設定（2週間周期で自動更新。管理: ~/workspace/pants-gacha-event/event-state.json）
window.PANTS_EVENT={
 id:'xmas-newyear-2026',
 name:'🎄 クリスマス＆年末年始イベントガチャ 🎍',
 start:'2026-12-22T00:00:00+09:00',
 end:'2027-01-04T23:59:59+09:00',
 pickup:['sr_event_reindeer_fluffy_shorts','sr_event_illumination_lights_shorts','sr_event_joya_bell_boxers','ur_event_holy_night_shorts','ur_event_newyear_sheep_boxers','lr_event_first_dream_golden_boxers'],
 // イベントガチャ排出率（%）: ピックアップ個別 / その他同レア合計
 rates:{LR:{pickupEach:1.5,other:0.5},UR:{pickupEach:5,other:4},SR:{pickupEach:8,other:10},R:{other:25},N:{other:25}}
};
