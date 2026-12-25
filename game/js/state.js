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
    { subj: "社会", eff: "経験値・熟練度", pct: [0, 5, 10, 15] }
  ];
  // オーブは1つずつ中身（加護）がちがう：{ c: "gold", b: [3,3,2,3] }。色＝4教科の合計で探索時間（数字は仮）
  function makeOrb(b) {
    var sum = b[0] + b[1] + b[2] + b[3];
    return { c: sum >= 10 ? "gold" : sum >= 6 ? "silver" : "bronze", b: b.slice(0, 4) };
  }
  var ORB_MAX = 5;     // ためておける数（ロードマップ R2-3。数は仮）

  function member(name, weapon) {
    return { name: name, lv: 1, exp: 0, hp: 100, hpMax: 100, sp: 30, spMax: 30, weapon: weapon };
  }
  function fresh() {
    return {
      ver: VER,
      made: new Date().toISOString(),
      party: [member("主人公", "sword"), member("仲間1", "bow"), member("仲間2", "staff")],   // 名前・武器は仮
      gold: 0,
      orbs: [],            // [{ c: "gold", b: [3,3,2,3] }, ...]
      items: {},           // { "回復薬": 3 }
      flags: {},           // ストーリーの区切り（R0 の中身を入れる）
      dungeons: {},        // { "0": { floor: 2, cleared: false } }
      runs: 0,             // 冒険に出た回数
      last: null           // 最後の冒険の結果（結果の画面で見せる）
    };
  }
  // 古い形のセーブを、いまの形に直す
  function upgrade(s) {
    if (!s || typeof s !== "object") return fresh();
    var f = fresh();
    for (var k in f) if (!(k in s)) s[k] = f[k];
    // 12-25 まえのセーブはオーブが色だけ（"gold"）だったので、加護つきの形に直す
    var OLD = { gold: [3, 3, 2, 3], silver: [2, 1, 2, 2], bronze: [1, 0, 1, 1] };
    s.orbs = s.orbs.map(function (o) { return typeof o === "string" ? { c: o, b: OLD[o] || [0, 0, 0, 0] } : o; });
    s.ver = VER;
    return s;
  }
  return { VER: VER, ORB: ORB, BLESS: BLESS, makeOrb: makeOrb, ORB_MAX: ORB_MAX, START_MIN: START_MIN, fresh: fresh, upgrade: upgrade };
})();
