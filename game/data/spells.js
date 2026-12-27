// このファイルは tools/sheet-to-data.js が作った。手で直さない（シートを直して作りなおす）。
// もと：企画用シート「術（2026-12-26 読み）」
var BD = window.BD || (window.BD = {}); BD.DATA = BD.DATA || {};
BD.DATA.spells = [
 {
  "name": "ファイア",
  "elem": "火",
  "rank": 1,
  "rankName": "初級",
  "no": 1,
  "text": "火の玉を飛ばす",
  "target": "敵1体"
 },
 {
  "name": "フレイムウェーブ",
  "elem": "火",
  "rank": 1,
  "rankName": "初級",
  "no": 2,
  "text": "直線上を走る炎の波",
  "target": "前方"
 },
 {
  "name": "フレアボム",
  "elem": "火",
  "rank": 2,
  "rankName": "中級",
  "no": 1,
  "text": "敵の周りに爆発を起こす",
  "target": "敵1体"
 },
 {
  "name": "バーニング",
  "elem": "火",
  "rank": 2,
  "rankName": "中級",
  "no": 2,
  "text": "炎をまとって触れたものにダメージ",
  "target": "自分"
 },
 {
  "name": "プロミネンス",
  "elem": "火",
  "rank": 3,
  "rankName": "上級",
  "no": 1,
  "text": "巨大に火の柱をおこす",
  "target": "前方"
 },
 {
  "name": "メギドフレイム",
  "elem": "火",
  "rank": 3,
  "rankName": "上級",
  "no": 2,
  "text": "全てを焼きつくす炎",
  "target": "敵全体"
 },
 {
  "name": "ウォーターヒール",
  "elem": "水",
  "rank": 1,
  "rankName": "初級",
  "no": 1,
  "text": "仲間1人を回復する水",
  "target": "味方1人"
 },
 {
  "name": "ブリザード",
  "elem": "水",
  "rank": 1,
  "rankName": "初級",
  "no": 2,
  "text": "氷の刃を飛ばす",
  "target": ""
 },
 {
  "name": "ヒールミスト",
  "elem": "水",
  "rank": 2,
  "rankName": "中級",
  "no": 1,
  "text": "自身の周りを徐々に回復する",
  "target": ""
 },
 {
  "name": "タイダルウェーブ",
  "elem": "水",
  "rank": 2,
  "rankName": "中級",
  "no": 2,
  "text": "大津波を起こす",
  "target": ""
 },
 {
  "name": "ダイヤモンドダスト",
  "elem": "水",
  "rank": 3,
  "rankName": "上級",
  "no": 1,
  "text": "全てを凍らす吹雪",
  "target": ""
 },
 {
  "name": "リヴァイヴ",
  "elem": "水",
  "rank": 3,
  "rankName": "上級",
  "no": 2,
  "text": "全員に一定時間復活の効果",
  "target": ""
 },
 {
  "name": "エアロ",
  "elem": "風",
  "rank": 1,
  "rankName": "初級",
  "no": 1,
  "text": "風の刃を飛ばす",
  "target": ""
 },
 {
  "name": "ヒールウィンド",
  "elem": "風",
  "rank": 1,
  "rankName": "初級",
  "no": 2,
  "text": "全員を回復する風",
  "target": ""
 },
 {
  "name": "テイルウィンド",
  "elem": "風",
  "rank": 2,
  "rankName": "中級",
  "no": 1,
  "text": "全員に回避を付与する",
  "target": ""
 },
 {
  "name": "トルネード",
  "elem": "風",
  "rank": 2,
  "rankName": "中級",
  "no": 2,
  "text": "大きな竜巻を発生させる",
  "target": ""
 },
 {
  "name": "テンペスト",
  "elem": "風",
  "rank": 3,
  "rankName": "上級",
  "no": 1,
  "text": "荒れ狂う暴風雨",
  "target": ""
 },
 {
  "name": "ストーン",
  "elem": "地",
  "rank": 1,
  "rankName": "初級",
  "no": 1,
  "text": "岩石を飛ばす",
  "target": ""
 },
 {
  "name": "ストーンアーマー",
  "elem": "地",
  "rank": 2,
  "rankName": "中級",
  "no": 1,
  "text": "全員の体を岩のように固くする",
  "target": ""
 },
 {
  "name": "サンドブラスト",
  "elem": "地",
  "rank": 2,
  "rankName": "中級",
  "no": 2,
  "text": "砂嵐を起こし敵の命中率を下げる",
  "target": ""
 },
 {
  "name": "クエイク",
  "elem": "地",
  "rank": 3,
  "rankName": "上級",
  "no": 1,
  "text": "大きな地震を引き起こす",
  "target": ""
 },
 {
  "name": "メテオ",
  "elem": "地",
  "rank": 3,
  "rankName": "上級",
  "no": 2,
  "text": "隕石を降らせる",
  "target": ""
 },
 {
  "name": "バニッシュ",
  "elem": "光",
  "rank": 1,
  "rankName": "初級",
  "no": 1,
  "text": "聖なる光の柱",
  "target": ""
 },
 {
  "name": "キュアー",
  "elem": "光",
  "rank": 2,
  "rankName": "中級",
  "no": 1,
  "text": "状態異常を治す",
  "target": ""
 },
 {
  "name": "ダーク",
  "elem": "闇",
  "rank": 1,
  "rankName": "初級",
  "no": 1,
  "text": "",
  "target": ""
 },
 {
  "name": "ポイズン",
  "elem": "闇",
  "rank": 1,
  "rankName": "初級",
  "no": 2,
  "text": "",
  "target": ""
 },
 {
  "name": "ドレイン",
  "elem": "闇",
  "rank": 2,
  "rankName": "中級",
  "no": 1,
  "text": "",
  "target": ""
 },
 {
  "name": "リヴァイアサン",
  "elem": "召",
  "rank": 2,
  "rankName": "中級",
  "no": 1,
  "text": "",
  "target": ""
 },
 {
  "name": "フェニックス",
  "elem": "召",
  "rank": 2,
  "rankName": "中級",
  "no": 2,
  "text": "",
  "target": ""
 }
];
