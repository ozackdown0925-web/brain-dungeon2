// このファイルは tools/sheet-to-data.js が作った。手で直さない（シートを直して作りなおす）。
// もと：企画用シート「敵（2026-12-24 読み）」
var BD = window.BD || (window.BD = {}); BD.DATA = BD.DATA || {};
BD.DATA.enemies = [
 {
  "name": "ゴブリン（剣士）",
  "rank": "normal",
  "elem": {},
  "ail": {},
  "where": "",
  "note": "案(12-16)。例。空欄はぜんぶふつう"
 },
 {
  "name": "骸骨",
  "rank": "normal",
  "elem": {
   "blunt": "weak",
   "pierce": "resist",
   "light": "weak",
   "dark": "resist"
  },
  "ail": {
   "poison": "immune",
   "sleep": "immune"
  },
  "where": "",
  "note": ""
 },
 {
  "name": "スライム",
  "rank": "normal",
  "elem": {
   "slash": "weak",
   "blunt": "resist",
   "fire": "weak",
   "water": "resist"
  },
  "ail": {},
  "where": "0 霧の森・1-1 1〜4階",
  "note": ""
 },
 {
  "name": "毒ガエル",
  "rank": "normal",
  "elem": {
   "wind": "weak"
  },
  "ail": {
   "poison": "immune"
  },
  "where": "",
  "note": ""
 },
 {
  "name": "キノコ",
  "rank": "normal",
  "elem": {
   "fire": "weak",
   "earth": "resist"
  },
  "ail": {
   "poison": "immune",
   "sleep": "weak"
  },
  "where": "",
  "note": ""
 },
 {
  "name": "火トカゲ",
  "rank": "normal",
  "elem": {
   "fire": "immune",
   "water": "weak"
  },
  "ail": {
   "freeze": "weak"
  },
  "where": "",
  "note": "案。凍結に弱い例"
 },
 {
  "name": "雪男",
  "rank": "normal",
  "elem": {
   "fire": "weak",
   "water": "resist"
  },
  "ail": {
   "freeze": "immune"
  },
  "where": "",
  "note": "案"
 },
 {
  "name": "霊",
  "rank": "normal",
  "elem": {
   "slash": "resist",
   "blunt": "resist",
   "pierce": "resist",
   "light": "weak",
   "dark": "immune"
  },
  "ail": {
   "poison": "immune",
   "paralyze": "immune",
   "sleep": "immune",
   "death": "immune"
  },
  "where": "",
  "note": "案。体がないので物理がぜんぶ効きにくい例"
 },
 {
  "name": "ゴーレム",
  "rank": "normal",
  "elem": {
   "slash": "resist",
   "blunt": "weak",
   "pierce": "resist",
   "wind": "weak",
   "earth": "resist"
  },
  "ail": {
   "poison": "immune",
   "sleep": "immune",
   "confuse": "immune",
   "charm": "immune",
   "death": "immune"
  },
  "where": "",
  "note": "案。心のない敵は混乱・魅了も効かない例"
 },
 {
  "name": "ヌシ大スライム",
  "rank": "named",
  "elem": {
   "slash": "weak",
   "blunt": "resist",
   "fire": "weak",
   "water": "resist"
  },
  "ail": {
   "paralyze": "resist",
   "freeze": "resist",
   "sleep": "resist",
   "confuse": "resist",
   "charm": "immune",
   "death": "immune"
  },
  "where": "0 霧の森 3階（小さな主）",
  "note": "案。試作の崖の部屋のヌシ。12-21：0 霧の森の3階の主にする案。強さは0用に下げる"
 },
 {
  "name": "ドラグニウス",
  "rank": "boss",
  "elem": {
   "pierce": "resist",
   "fire": "immune",
   "water": "weak"
  },
  "ail": {
   "poison": "resist",
   "paralyze": "resist",
   "freeze": "weak",
   "sleep": "immune",
   "stop": "resist",
   "confuse": "immune",
   "charm": "immune",
   "seal": "resist",
   "death": "immune"
  },
  "where": "地方4",
  "note": "案。幹部の例。火の竜なのに凍結に弱い＝ねらいどころ"
 },
 {
  "name": "コボルト（剣士）",
  "rank": "normal",
  "elem": {
   "pierce": "weak"
  },
  "ail": {
   "confuse": "weak"
  },
  "where": "1-1 2階〜",
  "note": "案(12-22)。前衛。剣士と弓兵は同じ体で持たせる物だけ変える。のちの地方では服の色ちがいで使い回す"
 },
 {
  "name": "コボルト（弓兵）",
  "rank": "normal",
  "elem": {
   "slash": "weak"
  },
  "ail": {
   "sleep": "weak"
  },
  "where": "1-1 2階〜",
  "note": "案(12-22)。後衛。コボルト（剣士）と同じ体"
 },
 {
  "name": "大ガエル",
  "rank": "normal",
  "elem": {
   "water": "resist",
   "wind": "weak"
  },
  "ail": {
   "freeze": "weak"
  },
  "where": "0 霧の森・1-1 1階〜",
  "note": "案(12-22)。舌で引きよせる。1-3 の毒ガエルはこの色ちがい（氷ガエルなども）"
 },
 {
  "name": "大ガ",
  "rank": "normal",
  "elem": {
   "fire": "weak",
   "earth": "resist"
  },
  "ail": {
   "sleep": "immune"
  },
  "where": "1-1 3階〜",
  "note": "案(12-22)。飛ぶ。りんぷんで眠らせる（自分は眠らない）。毒ガ・火の粉のガに色ちがい"
 },
 {
  "name": "森オオカミ",
  "rank": "normal",
  "elem": {
   "fire": "weak",
   "earth": "resist"
  },
  "ail": {
   "slow": "weak"
  },
  "where": "1-1 3階〜",
  "note": "案(12-22)。すばやい。群れでまわりこむ。おそくなるに弱い＝足を止めればこわくない。雪オオカミ・炎の犬に色ちがい（12-22 ユーザー：亀より狼）"
 },
 {
  "name": "オークの荒くれ",
  "rank": "named",
  "elem": {
   "blunt": "resist",
   "pierce": "weak",
   "dark": "resist"
  },
  "ail": {
   "poison": "resist",
   "paralyze": "resist",
   "sleep": "resist",
   "stop": "resist",
   "confuse": "weak",
   "charm": "immune",
   "death": "immune",
   "debuff": "resist"
  },
  "where": "1-1 4階〜（鍵つきの箱の部屋の手前）",
  "note": "案(12-22)。大きめのオーク。来たときは勝てない強さ（Lv＋5くらい）。コボルト2体をつれる。にげきれば先の鍵つきの箱へ。1-2 ではふつうのオークとして小さく・色ちがいで使い回す"
 },
 {
  "name": "コボルトの隊長",
  "rank": "boss",
  "elem": {
   "pierce": "weak",
   "light": "weak",
   "dark": "resist"
  },
  "ail": {
   "poison": "resist",
   "paralyze": "resist",
   "freeze": "resist",
   "sleep": "resist",
   "stop": "resist",
   "confuse": "weak",
   "charm": "immune",
   "seal": "resist",
   "death": "immune",
   "debuff": "resist"
  },
  "where": "1-1 5階（中ボス）",
  "note": "案(12-22)。中ボスはコボルトの強めのチーム（ユーザー案）：隊長＋盾持ち＋術師＋弓兵。隊長はコボルトの体を大きく・色ちがい。混乱すると号令をまちがえる＝ねらいどころ"
 },
 {
  "name": "グリズリー",
  "rank": "boss",
  "elem": {
   "blunt": "resist",
   "pierce": "weak",
   "fire": "weak",
   "earth": "resist"
  },
  "ail": {
   "poison": "resist",
   "paralyze": "resist",
   "slow": "resist",
   "freeze": "resist",
   "sleep": "weak",
   "stop": "resist",
   "confuse": "immune",
   "charm": "immune",
   "seal": "resist",
   "death": "immune",
   "debuff": "resist"
  },
  "where": "1-1 8階（主）",
  "note": "案(12-22)。霧に狂った森のヌシ。立った姿（12-22 ユーザー）。眠りに弱い＝ねらいどころ"
 },
 {
  "name": "コボルト（盾持ち）",
  "rank": "normal",
  "elem": {
   "slash": "resist",
   "blunt": "weak"
  },
  "ail": {
   "confuse": "weak"
  },
  "where": "1-1 5階（中ボスのチーム）・6階〜",
  "note": "案(12-22)。前衛。正面からの攻撃を盾でふせぐ＝横か後ろから。コボルトと同じ体"
 },
 {
  "name": "コボルト（術師）",
  "rank": "normal",
  "elem": {
   "slash": "weak",
   "pierce": "weak",
   "fire": "resist"
  },
  "ail": {
   "seal": "weak"
  },
  "where": "1-1 5階（中ボスのチーム）・6階〜",
  "note": "案(12-22)。後衛。火の玉と仲間の回復。技封じに弱い。コボルトと同じ体（杖）"
 }
];
