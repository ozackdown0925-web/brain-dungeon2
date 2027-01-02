// 戦闘にわたすパーティ（R1-3 の1つ目。12-28）。いまの戦闘は崖の部屋の試作を枠で使っているので、
// 本体のセーブ（だれが・どの武器・どの魔宝石）を、試作のつなぎ口 BD2T.party(…) にわたす形にまとめる。
// 試作がこの形を受けとれるようになったら、付けた魔宝石の術が技のボタンに出る（12-27 保護者「ジェムをセットして魔法」）。
//
// わたす形（1人ずつ）：
//   { name, lv, hp: [今, 最大], sp: [今, 最大], hold: 0|1（いま持っている武器）,
//     weapons: [{ name, kind: "sword"|"bow"|"staff"|…, atk, matk }, …（武器1・武器2。ないときは null）],
//     spells: [{ name, elem: "火"…, rank: 1〜3, no: 1|2, target, text }, …（使える術だけ）],
//     lvMax: 1〜3（技をためられる Lv の上限。訓練所の「技のため」を受けるまでは1）,
//     bless: { patk, pdef, matk, mdef }（オーブの加護の %。ダンジョンの中だけ。01-02） }
// 術が使えるか（01-02 保護者。メモ magic-gems）：熟練度はキャラでなく魔宝石1つずつが持ち、かけらで上げる（戦闘ではたまらない）。
// 石の級より下の級の術はぜんぶ使え、その級の1つ目は付けたときから。2つ目はその石の熟練度が上がってから。
// 石は1つずつ s.stones（{ id, k, pr }）にあり、装備の g には "s"+id が入る。熟練度 pr を上げるのは錬成の間（かけら）
var BD = window.BD || (window.BD = {});
BD.Battle = BD.Battle || {};
(function () {
  "use strict";
  function byKey(list, k) { var o = {}; (list || []).forEach(function (x) { o[x[k]] = x; }); return o; }
  // opt.lvMax：技をためられる Lv の上限を決めて渡す（訓練所の説明の中だけ）。ふだんは訓練所で受けた説明で決まる（BD.Train.lvMax）
  BD.Battle.party = function (s, opt) {
    var D = BD.DATA || {}, W = byKey(D.weapons, "name"), G = byKey(D.magicGems, "key"), SP = D.spells || [];
    // opt.orb：ダンジョンに持って入ったオーブ。算数＝物攻・物防、国語＝魔攻・魔防の加護（%）を bless にのせる（試作の戦闘の数字に効かせるのは戦闘の担当）
    var bl = null, o = opt && opt.orb, B = BD.State && BD.State.BLESS;
    if (o && o.b && B) { var m = B[0].pct[o.b[0] || 0] || 0, j = B[1].pct[o.b[1] || 0] || 0; bl = { patk: m, pdef: m, matk: j, mdef: j }; }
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
        (it.g || []).forEach(function (ref) {
          var st = BD.State.stoneOf(s, ref), g = st ? G[st.k] : G[ref];
          if (!g) return;
          var pr = st ? st.pr : 9;   // その級で使える術の数＝石の熟練度。石でない魔宝石（武器に固定の石）は最大としてあつかう（01-02）
          g.elems.forEach(function (el) {
            SP.forEach(function (m) {
              if (m.elem !== el || m.rank > g.rank || seen[m.name]) return;
              if (m.rank === g.rank && m.no > pr) return;
              seen[m.name] = true;
              spells.push({ name: m.name, elem: m.elem, rank: m.rank, no: m.no, target: m.target, text: m.text });
            });
          });
        });
      });
      var lvMax = opt && opt.lvMax ? opt.lvMax : BD.Train ? BD.Train.lvMax(s, c) : 3;
      var out = { name: c.name, lv: c.lv, hp: c.hp.slice(), sp: c.mp.slice(), hold: c.hold || 0, weapons: weapons, spells: spells, lvMax: lvMax };
      if (bl) out.bless = bl;
      return out;
    });
  };
})();
