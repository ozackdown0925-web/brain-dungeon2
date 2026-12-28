// 魔宝石の一覧（12-28。game/ui/menu.html の GEM のうち魔宝石＝c:"m" の行から作った。メニューのセーブはジェムをこの key で持つ）
// elems＝使える術の属性（召喚は「召喚」）、rank＝1 初級・2 中級・3 上級。名前と説明はメモ magic-gems・project-files items/magic-gems.md
var BD = window.BD || (window.BD = {}); BD.DATA = BD.DATA || {};
BD.DATA.magicGems = [
{
"key": "mfire",
"name": "ガーネット",
"col": "#ff6a3d",
"elems": [
"火"
],
"rank": 1
},
{
"key": "mg1",
"name": "スピネル",
"col": "#ff6a3d",
"elems": [
"火"
],
"rank": 2
},
{
"key": "mg2",
"name": "ルビー",
"col": "#ff6a3d",
"elems": [
"火"
],
"rank": 3
},
{
"key": "mwater",
"name": "アクアマリン",
"col": "#3d9bff",
"elems": [
"水"
],
"rank": 1
},
{
"key": "mg4",
"name": "タンザナイト",
"col": "#3d9bff",
"elems": [
"水"
],
"rank": 2
},
{
"key": "mg5",
"name": "サファイア",
"col": "#3d9bff",
"elems": [
"水"
],
"rank": 3
},
{
"key": "mwind",
"name": "ペリドット",
"col": "#4fd472",
"elems": [
"風"
],
"rank": 1
},
{
"key": "mg7",
"name": "トルマリン",
"col": "#4fd472",
"elems": [
"風"
],
"rank": 2
},
{
"key": "mg8",
"name": "エメラルド",
"col": "#4fd472",
"elems": [
"風"
],
"rank": 3
},
{
"key": "mearth",
"name": "シトリン",
"col": "#d89a3d",
"elems": [
"地"
],
"rank": 1
},
{
"key": "mg10",
"name": "トパーズ",
"col": "#d89a3d",
"elems": [
"地"
],
"rank": 2
},
{
"key": "mg11",
"name": "アンバー",
"col": "#d89a3d",
"elems": [
"地"
],
"rank": 3
},
{
"key": "mlight",
"name": "クォーツ",
"col": "#ffe066",
"elems": [
"光"
],
"rank": 1
},
{
"key": "mg13",
"name": "ムーンストーン",
"col": "#ffe066",
"elems": [
"光"
],
"rank": 2
},
{
"key": "mg14",
"name": "ダイヤモンド",
"col": "#ffe066",
"elems": [
"光"
],
"rank": 3
},
{
"key": "mg15",
"name": "アメジスト",
"col": "#9a5cd8",
"elems": [
"闇"
],
"rank": 1
},
{
"key": "mg16",
"name": "オニキス",
"col": "#9a5cd8",
"elems": [
"闇"
],
"rank": 2
},
{
"key": "mg17",
"name": "オブシディアン",
"col": "#9a5cd8",
"elems": [
"闇"
],
"rank": 3
},
{
"key": "mcarn",
"name": "カーネリアン",
"col": "#e8743a",
"elems": [
"火",
"光"
],
"rank": 1
},
{
"key": "mg19",
"name": "サンストーン",
"col": "#e8743a",
"elems": [
"火",
"光"
],
"rank": 2
},
{
"key": "mg20",
"name": "ソーダライト",
"col": "#4a5ad8",
"elems": [
"水",
"闇"
],
"rank": 1
},
{
"key": "mg21",
"name": "ラピスラズリ",
"col": "#4a5ad8",
"elems": [
"水",
"闇"
],
"rank": 2
},
{
"key": "mg22",
"name": "モスアゲート",
"col": "#9ab84a",
"elems": [
"風",
"地"
],
"rank": 1
},
{
"key": "mg23",
"name": "バイカラー",
"col": "#9ab84a",
"elems": [
"風",
"地"
],
"rank": 2
},
{
"key": "mg24",
"name": "レッドジャスパー",
"col": "#c8603a",
"elems": [
"火",
"地"
],
"rank": 1
},
{
"key": "mg25",
"name": "ファイアオパール",
"col": "#c8603a",
"elems": [
"火",
"地"
],
"rank": 2
},
{
"key": "mg26",
"name": "アマゾナイト",
"col": "#3dc8c0",
"elems": [
"水",
"風"
],
"rank": 1
},
{
"key": "mg27",
"name": "ラリマー",
"col": "#3dc8c0",
"elems": [
"水",
"風"
],
"rank": 2
},
{
"key": "mg28",
"name": "アレキサンドライト",
"col": "#c8f0e0",
"elems": [
"火",
"水",
"風",
"地",
"光",
"闇"
],
"rank": 3
},
{
"key": "mg29",
"name": "アズライト",
"col": "#3a5ad8",
"elems": [
"召喚"
],
"rank": 1
},
{
"key": "mg30",
"name": "マラカイト",
"col": "#2fa070",
"elems": [
"召喚"
],
"rank": 2
},
{
"key": "mg31",
"name": "スペクトロライト",
"col": "#9ab8e8",
"elems": [
"召喚"
],
"rank": 3
}
];
