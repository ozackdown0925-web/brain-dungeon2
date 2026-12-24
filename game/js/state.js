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
      orbs: [],            // ["gold","bronze",...]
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
    s.ver = VER;
    return s;
  }
  return { VER: VER, ORB: ORB, ORB_MAX: ORB_MAX, START_MIN: START_MIN, fresh: fresh, upgrade: upgrade };
})();
