// 戦闘にわたすパーティ（R1-3 の1つ目。12-28）。いまの戦闘は崖の部屋の試作を枠で使っているので、
// 本体のセーブ（だれが・どの武器・どの魔宝石）を、試作のつなぎ口 BD2T.party(…) にわたす形にまとめる。
// 試作がこの形を受けとれるようになったら、付けた魔宝石の術が技のボタンに出る（12-27 保護者「ジェムをセットして魔法」）。
//
// わたす形（1人ずつ）：
//   { name, lv, hp: [今, 最大], sp: [今, 最大], hold: 0|1（いま持っている武器）,
//     weapons: [{ name, kind: "sword"|"bow"|"staff"|…, atk, matk }, …（武器1・武器2。ないときは null）],
//     spells: [{ name, elem: "火"…, rank: 1〜3, no: 1|2, target, text }, …（使える術だけ）],
//     lvMax: 1〜3（技をためられる Lv の上限。訓練所の「技のため」を受けるまでは1） }
// 術が使えるか（メモ magic-gems・12-26 決定）：魔宝石の段（初級・中級・上級）の術だけ。その段の1つ目は付けたときから使える。
// 2つ目からは熟練度で開く（1属性6つを、熟練度 0・1・2・3・4・5 で順に。数は仮で R3-1 で決める）
var BD = window.BD || (window.BD = {});
BD.Battle = BD.Battle || {};
(function () {
  "use strict";
  var ELEMS = ["火", "水", "風", "地", "光", "闇"];   // メニューの熟練度 m[] の順（火術・水術・風術・地術・光術・闇術）
  function byKey(list, k) { var o = {}; (list || []).forEach(function (x) { o[x[k]] = x; }); return o; }
  // opt.lvMax：技をためられる Lv の上限を決めて渡す（訓練所の説明の中だけ）。ふだんは訓練所で受けた説明で決まる（BD.Train.lvMax）
  BD.Battle.party = function (s, opt) {
    var D = BD.DATA || {}, W = byKey(D.weapons, "name"), G = byKey(D.magicGems, "key"), SP = D.spells || [];
    return s.party.map(function (c) {
      function item(i) { var k = c.slot[i]; return k === null || k === undefined ? null : s.inv[k] || null; }
      var weapons = [0, 1].map(function (i) {
        var it = item(i), w = it && W[it.n];
        return w ? { name: w.name, kind: w.kind, atk: w.atk, matk: w.matk } : null;
      });
      var spells = [], seen = {};
      [0, 1, 2, 3].forEach(function (i) {
        var it = item(i);
        if (!it) return;
        (it.g || []).forEach(function (gk) {
          var g = G[gk];
          if (!g) return;
          g.elems.forEach(function (el) {
            var ei = ELEMS.indexOf(el), skill = ei >= 0 ? (c.m[ei] || 0) : 0;
            SP.forEach(function (m) {
              if (m.elem !== el || m.rank !== g.rank || seen[m.name]) return;
              var need = (m.rank - 1) * 2 + m.no - 1;
              if (m.no > 1 && skill < need) return;
              seen[m.name] = true;
              spells.push({ name: m.name, elem: m.elem, rank: m.rank, no: m.no, target: m.target, text: m.text });
            });
          });
        });
      });
      var lvMax = opt && opt.lvMax ? opt.lvMax : BD.Train ? BD.Train.lvMax(s, c) : 3;
      return { name: c.name, lv: c.lv, hp: c.hp.slice(), sp: c.mp.slice(), hold: c.hold || 0, weapons: weapons, spells: spells, lvMax: lvMax };
    });
  };
})();
