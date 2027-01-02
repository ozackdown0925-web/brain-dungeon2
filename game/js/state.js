// セーブの中身（ゲームの状態）。1つのまとまり（JSON）にして、save.js が保存・読みこみをする。
// 形を変えたら VER を上げ、upgrade() に古い形を直す手順を足す（古いセーブをこわさないため）。
var BD = window.BD || (window.BD = {});
BD.State = (function () {
  "use strict";
  var VER = 1;
  var START_MIN = 5;   // 探索の基本の時間（分）。オーブで +2／+1／+0（11-01 決定）
  var ORB = {
    gold:   { name: "金のオーブ", add: 2, col: "#f2c14e" },
    silver: { name: "銀のオーブ", add: 1, col: "#d8dde8" },
    bronze: { name: "銅のオーブ", add: 0, col: "#d08a52" }
  };
  // オーブの加護（11-06 仮決定。メモ fog-temple）：光の祭壇の教科ごとの正解率で3段階（100%＝3・50%以上＝2・1問以上＝1・0＝なし）
  var BLESS = [
    { subj: "算数", eff: "物攻・物防", pct: [0, 3, 6, 10] },
    { subj: "国語", eff: "魔攻・魔防", pct: [0, 3, 6, 10] },
    { subj: "理科", eff: "ゴールド・素材・宝箱", pct: [0, 5, 10, 15] },
    { subj: "社会", eff: "経験値・武器の熟練度", pct: [0, 5, 10, 15] }   // 01-02 保護者：術の熟練度は石が持つので、社会の加護からはずす（かけらは素材＝理科）
  ];
  // オーブは1つずつ中身（加護）がちがう：{ c: "gold", b: [3,3,2,3] }。色＝4教科の合計で探索時間（数字は仮）
  function makeOrb(b) {
    var sum = b[0] + b[1] + b[2] + b[3];
    return { c: sum >= 10 ? "gold" : sum >= 6 ? "silver" : "bronze", b: b.slice(0, 4) };
  }
  var ORB_MAX = 5;     // ためておける数（ロードマップ R2-3。数は仮）

  // パーティ（メニュー game/ui/menu.html のキャラと同じ形。ステータス画面の試作 12-09 版の CH）。
  // 数字の決まり（レベルで上がる量・たたかう力の計算）は R3-1 で決める。いまは Lv1 の仮の数字
  // slot：[武器1, 武器2, 服, アクセ] は inv の何番目か（null＝なし）。inv の n は武器シートの名前か、メニューの防具・アクセの名前
  function member(name, col, hair, base, hp, sp, slot) {
    function ws() { return { atk: [0, 0], pas: [], A: [null, null, null], B: [null, null, null] }; }
    return { name: name, col: col, hair: hair, lv: 1, exp: [0, 100], hp: [hp, hp], mp: [sp, sp], def: [0, 0], base: base, hold: 0,
      eq: [["", []], ["", []], ["", []], ["", []]], pas: [], wp: [ws(), ws()],
      w: [0, 0, 0, 0, 0, 0, 0, 0], m: [0, 0, 0, 0, 0, 0], sk: [], sp: [], slot: slot };
  }
  function startInv() {
    return [{ n: "木刀", g: [] }, { n: "木の弓", g: [] }, { n: "旅人の服", g: [""] },
      { n: "木の杖", g: [""] }, { n: "木刀", g: [] }, { n: "旅人の服", g: [""] },
      { n: "木の弓", g: [] }, { n: "木の短剣", g: [] }, { n: "旅人の服", g: [""] }];
  }
  function fresh() {
    return {
      ver: VER,
      made: new Date().toISOString(),
      party: [member("アレン", "#b04a3a", "#d8a040", [9, 8, 4, 5], 64, 16, [0, 1, 2, null]),   // 名前はキャラクリ（R3）まで試作の名前
        member("ミラ", "#3a5ab0", "#704020", [4, 6, 10, 9], 52, 30, [3, 4, 5, null]),
        member("ソラ", "#3aa060", "#e0e0e0", [7, 7, 6, 6], 58, 20, [6, 7, 8, null])],
      inv: startInv(),     // 装備品（武器・防具・アクセ）1つずつ。g＝入っているジェム
      gold: 0,
      orbs: [],            // [{ c: "gold", b: [3,3,2,3] }, ...]
      items: {},           // { "回復薬": 3 }（魔宝石は入れない＝stones）
      stones: [],          // 魔宝石は1つずつ：{ id, k: 魔宝石の key（magic-gems.js）, pr: 熟練度 }。装備に入れた石は inv の g に "s"+id（01-02 保護者：熟練度は石1つずつ）
      stoneId: 0,
      flags: {},           // ストーリーの区切り（R0 の中身を入れる）
      dungeons: {},        // { "0": { floor: 2, cleared: false } }
      runs: 0,             // 冒険に出た回数
      last: null           // 最後の冒険の結果（結果の画面で見せる）
    };
  }
  // 魔宝石を1つ手に入れる（熟練度1＝その級の1つ目の術から。01-02）
  function addStone(s, k) {
    if (!s.stones) s.stones = [];
    s.stoneId = (s.stoneId || 0) + 1;
    var st = { id: s.stoneId, k: k, pr: 1 };
    s.stones.push(st);
    return st;
  }
  // 装備の g に入っている "s"+id の石（なければ null）
  function stoneOf(s, ref) {
    if (typeof ref !== "string" || ref.charAt(0) !== "s") return null;
    var id = +ref.slice(1);
    for (var i = 0; i < (s.stones || []).length; i++) if (s.stones[i].id === id) return s.stones[i];
    return null;
  }
  // 古い形のセーブを、いまの形に直す
  function upgrade(s) {
    if (!s || typeof s !== "object") return fresh();
    var f = fresh();
    for (var k in f) if (!(k in s)) s[k] = f[k];
    // 12-26 まえのセーブはパーティが仮の形だったので、メニューの形に作りなおす
    if (!s.party[0] || !s.party[0].slot) { s.party = f.party; s.inv = f.inv; }
    // 12-25 まえのセーブはオーブが色だけ（"gold"）だったので、加護つきの形に直す
    var OLD = { gold: [3, 3, 2, 3], silver: [2, 1, 2, 2], bronze: [1, 0, 1, 1] };
    s.orbs = s.orbs.map(function (o) { return typeof o === "string" ? { c: o, b: OLD[o] || [0, 0, 0, 0] } : o; });
    // 01-02 保護者：オーブは冒険を終えたときにへらす。入るときは「使用中」の印だけ。読みなおしたとき（途中で止まった）は印を外して残す
    s.orbs.forEach(function (o) { if (o && o.use) delete o.use; });
    // 01-02 魔宝石を1つずつのデータに：items の数と、装備に入った魔宝石の key を石に直す
    var MG = (BD.DATA && BD.DATA.magicGems) || [], byName = {}, byKey = {};
    MG.forEach(function (g) { byName[g.name] = g; byKey[g.key] = g; });
    Object.keys(s.items).forEach(function (n) {
      var g = byName[n]; if (!g) return;
      for (var i = 0; i < s.items[n]; i++) addStone(s, g.key);
      delete s.items[n];
    });
    s.inv.forEach(function (it) { it.g = (it.g || []).map(function (k) { return byKey[k] ? "s" + addStone(s, k).id : k; }); });
    s.ver = VER;
    return s;
  }
  return { VER: VER, ORB: ORB, BLESS: BLESS, makeOrb: makeOrb, addStone: addStone, stoneOf: stoneOf, ORB_MAX: ORB_MAX, START_MIN: START_MIN, fresh: fresh, upgrade: upgrade };
})();
