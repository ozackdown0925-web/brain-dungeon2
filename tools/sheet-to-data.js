// 企画用シートの書き出し（tools/sheet/*.json）を、ゲーム本体が読むデータ（game/data/*.js）に変える道具。
// 使い方：node tools/sheet-to-data.js
// - シートの書き出しは Claude が Google Sheets から読んで tools/sheet/ に置く（形は {sheet, read, values:[[見出し…],[行…]…]}）。
// - 列は「見出しの名前」でさがすので、シートに列を足したり並べかえたりしても壊れない。知らない列はそのまま残る（raw）。
// - 1列目が空の行（説明のメモ行）はとばす。
// - できたデータは手で直さない。直すときはシートを直して書き出しなおす。
var fs = require("fs");
var path = require("path");

var ROOT = path.join(__dirname, "..");
var SRC = path.join(__dirname, "sheet");
var OUT = path.join(ROOT, "game", "data");

function readSheet(file) {
  var j = JSON.parse(fs.readFileSync(path.join(SRC, file), "utf8"));
  var head = j.values[0], rows = [];
  for (var i = 1; i < j.values.length; i++) {
    var r = j.values[i];
    if (!r || !String(r[0] || "").trim()) continue;
    var o = {};
    for (var c = 0; c < head.length; c++) o[head[c]] = r[c] == null ? "" : String(r[c]).trim();
    rows.push(o);
  }
  return { sheet: j.sheet, read: j.read, rows: rows };
}

// 弱・耐・無 → 倍率（12-16 決定。属性：弱1.5・耐0.5・無0 ／ 状態異常：弱＝確率1.5倍・耐＝確率半分と時間半分・無＝かからない）
var MARK = { "弱": "weak", "耐": "resist", "無": "immune" };
var ELEM = { "斬": "slash", "打": "blunt", "刺": "pierce", "火": "fire", "水": "water", "風": "wind", "地": "earth", "光": "light", "闇": "dark" };
var AIL = { "毒": "poison", "麻痺": "paralyze", "おそくなる": "slow", "凍結": "freeze", "睡眠": "sleep", "止まる": "stop", "混乱": "confuse", "魅了": "charm", "技封じ": "seal", "即死": "death", "能力ダウン": "debuff" };
var RANK = { "ノーマル": "normal", "ネームド": "named", "ボス": "boss" };

function marks(row, table) {
  var o = {};
  for (var k in table) if (MARK[row[k]]) o[table[k]] = MARK[row[k]];
  return o;
}
function num(s) { var m = String(s || "").match(/[\d.]+/); return m ? parseFloat(m[0]) : null; }

function enemies() {
  var s = readSheet("enemies.json");
  return {
    from: s.sheet + "（" + s.read + " 読み）",
    list: s.rows.map(function (r) {
      return { name: r["敵"], rank: RANK[r["格"]] || "normal", elem: marks(r, ELEM), ail: marks(r, AIL), where: r["出る所"], note: r["メモ"] };
    })
  };
}

function enemySkills() {
  var s = readSheet("enemy-skills.json");
  return {
    from: s.sheet + "（" + s.read + " 読み）",
    list: s.rows.map(function (r) {
      var kind = r["物理／魔法"];
      return {
        user: r["敵（動きの型）"], name: r["技の名前"],
        kind: /魔法/.test(kind) ? "magic" : /物理/.test(kind) ? "phys" : "none",
        shape: r["形"], warn: num(r["予告（秒）"]), power: r["威力"], range: r["範囲"],
        effect: r["つく効果"], rate: num(r["確率"]), dim: /あり/.test(r["暗転"]), big: /大技/.test(r["暗転"]),
        dodge: r["よけ方"], from: r["出どころ"], note: r["メモ"]
      };
    })
  };
}

// 武器（武器種・開発Lv＝段・種類 基本/派生/伝説・物攻・魔攻・穴）
var WKIND = { "剣": "sword", "大剣": "great", "小剣": "dagger", "槍": "spear", "斧": "axe", "拳": "fist", "杖": "staff", "弓": "bow" };
var WTYPE = { "基本": "base", "派生": "variant", "伝説": "legend" };
function weapons() {
  var s = readSheet("weapons.json");
  return {
    from: s.sheet + "（" + s.read + " 読み）",
    list: s.rows.map(function (r) {
      return { name: r["武器"], kind: WKIND[r["武器種"]] || r["武器種"], kindName: r["武器種"], lv: num(r["開発Lv"]), type: WTYPE[r["種類"]] || "base",
        atk: num(r["物攻"]) || 0, matk: num(r["魔攻"]) || 0, slot: num(r["ふつうの穴"]) || 0, mslot: num(r["魔法の穴"]) || 0,
        trait: r["特徴"], get: r["手に入る所"], note: r["メモ"] };
    })
  };
}

// 技（系統・番号・種別 A=技 P=パッシブ。数字のつまっていない技は名前と説明だけ）
function lv3(s) { var a = String(s || "").split("/"); return a.length === 3 ? a.map(function (x) { return num(x); }) : null; }
function skills() {
  var s = readSheet("skills.json");
  return {
    from: s.sheet + "（" + s.read + " 読み）",
    list: s.rows.filter(function (r) { return r["名前"]; }).map(function (r) {
      return { line: r["系統"], no: num(r["番号"]), name: r["名前"], passive: r["種別"] === "P",
        phys: ELEM[r["物理属性"]] || "", elem: ELEM[r["魔法属性"]] || (r["魔法属性"] === "炎" ? "fire" : r["魔法属性"] === "無" ? "none" : ""),
        text: r["説明"], target: r["対象"],
        mult: [num(r["倍率 Lv1"]), num(r["倍率 Lv2"]), num(r["倍率 Lv3"])],
        effect: r["つく効果"], effectLv: r["効果 Lv1/Lv2/Lv3"], dim: num(r["暗転（止まる秒。見せ場＝技が終わるまで）"]),
        sp: num(r["消費MP（Lv1。Lv2・3は1.5・2倍）"]), gauge: lv3(r["ゲージ Lv1/Lv2/Lv3（へる量）"]),
        charge: num(r["ため時間（秒）"]), hits: lv3(r["回数 Lv1/Lv2/Lv3"]) };
    })
  };
}

// ダンジョン（番号・地方・拠点・名前・役割・地形・階の数・武器の段）。寄り道はオーブなし・時間なし（12-24 決定）
function dungeons() {
  var s = readSheet("dungeons.json");
  return {
    from: s.sheet + "（" + s.read + " 読み）",
    list: s.rows.map(function (r) {
      var name = r["名前（仮）"].replace(/（.*$/, "");
      var role = r["役割"];
      return { id: r["番号"], region: r["地方"].replace(/（.*$/, ""), town: r["拠点の街"].replace(/（.*$/, ""), name: name, role: role,
        side: role === "寄り道", boss: role === "幹部の根城", terrain: r["地形"], floors: num(String(r["階の数"]).split("〜").pop()) || 0,
        tier: r["武器の段"] };
    })
  };
}

// 術（属性ごとに初級・中級・上級を2つずつ。名前のない行は spells.json に入れていない）
var RANKNO = { "初級": 1, "中級": 2, "上級": 3 };
function spells() {
  var s = readSheet("spells.json"), cnt = {};
  return {
    from: s.sheet + "（" + s.read + " 読み）",
    list: s.rows.filter(function (r) { return r["魔法"]; }).map(function (r) {
      var k = r["属性"] + r["段階"]; cnt[k] = (cnt[k] || 0) + 1;
      return { name: r["魔法"], elem: r["属性"], rank: RANKNO[r["段階"]] || 0, rankName: r["段階"], no: cnt[k], text: r["説明"], target: r["対象"] };
    })
  };
}

var TABLES = { enemies: enemies, enemySkills: enemySkills, weapons: weapons, skills: skills, dungeons: dungeons, spells: spells };

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
Object.keys(TABLES).forEach(function (key) {
  var d = TABLES[key]();
  var file = key.replace(/[A-Z]/g, function (c) { return "-" + c.toLowerCase(); }) + ".js";
  var js = "// このファイルは tools/sheet-to-data.js が作った。手で直さない（シートを直して作りなおす）。\n" +
    "// もと：企画用シート「" + d.from + "」\n" +
    "var BD = window.BD || (window.BD = {}); BD.DATA = BD.DATA || {};\n" +
    "BD.DATA." + key + " = " + JSON.stringify(d.list, null, 1) + ";\n";
  fs.writeFileSync(path.join(OUT, file), js);
  console.log(file + "：" + d.list.length + " 行");
});
