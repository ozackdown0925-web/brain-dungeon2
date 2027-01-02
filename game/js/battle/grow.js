// レベル・経験値・熟練度（R3-1。12-29）
// 決まり（12-29 保護者。全体構成ドキュメント・企画用シート「技」74〜76行）：
//  - レベルアップも熟練度アップも、ダンジョンを出たときにまとめて判定する（時間切れ・全滅で出たときも）
//  - 熟練度は1回のダンジョンで上がるのは1段まで。ランクが上がるほど要る量がふえる。こえた分は次に持ちこす
//  - 戦闘で使った武器には全部、持っているだけの2つ目の武器には半分たまる
//  - ステータス画面には「次のランクまで」と「今の合計」の両方を出す
// 数（経験値の表・熟練度の量・レベルアップで上がる HP/SP）は仮。バランス担当が決めなおす。
//
// ダンジョンの中では、戦闘が終わるたびに add(run, 戦闘の中身) でためておき、出たときに apply(セーブ, run) で判定する。
// 戦闘の中身は試作の出来事 battle-end の2つ目の値：{ ex, g, kill: {名前: 数}, use: [[武器の種類…]×3], el: [[属性…]×3] }
var BD = window.BD || (window.BD = {});
BD.Grow = (function () {
  "use strict";
  var KINDS = ["sword", "dagger", "great", "spear", "axe", "bow", "fist", "staff"];   // メニューの w[] の順（剣術・小剣術・大剣術・槍術・斧術・弓術・拳術・杖術）
  var WNAME = ["剣術", "小剣術", "大剣術", "槍術", "斧術", "弓術", "拳術", "杖術"];
  var ELEMS = ["火", "水", "風", "地", "光", "闇"];                                  // m[] の順
  var MNAME = ["火術", "水術", "風術", "地術", "光術", "闇術"];
  var RANK_MAX = 9;
  var USE_PT = 10, HOLD_PT = 5;   // 1回の戦闘でたまる量（仮）。持っているだけの2つ目の武器は半分

  // ランク r から r+1 へ上がるのに要る量（仮：20・35・50…と15ずつふえる）
  function cost(r) { return 20 + 15 * r; }
  // ランク r になるまでの合計
  function total(r) { var t = 0; for (var i = 0; i < r; i++) t += cost(i); return t; }
  // HP・SP の伸び（12-31 保護者「FF式の伸びに直す」→「抑える」。ダメージは9999まで・FF式（12-30）に合わせる）。
  // レベルだけなら Lv60（魔王のころ）で HP 2000＋体力×250（アレン約4000）・SP 130＋知力×27、Lv99 でその 1.75倍（アレン約7000）。
  // そこから実・装備・覚醒の石盤で 9999・999 まで。Lv60 までは曲線、そのあとはまっすぐ。数は仮（バランス担当が決めなおす）
  var HP1 = { "アレン": 64, "ミラ": 52, "ソラ": 58 }, SP1 = { "アレン": 16, "ミラ": 30, "ソラ": 20 };
  function curve(a, b, lv) {
    if (lv <= 60) return Math.round(a + (b - a) * Math.pow(Math.max(0, lv - 1) / 59, 1.7));
    return Math.round(b + b * 0.75 * (lv - 60) / 39);
  }
  function hpAt(c, lv) { var a = c.hp1 || HP1[c.name] || 60; return Math.min(9999, curve(a, 2000 + (c.base ? c.base[1] : 7) * 250, lv)); }
  function spAt(c, lv) { var a = c.sp1 || SP1[c.name] || 20; return Math.min(999, curve(a, 130 + (c.base ? c.base[3] : 6) * 27, lv)); }
  // レベルを変える：上乗せ（実・装備で足した分）はそのまま残す
  function setLv(c, lv) {
    lv = Math.max(1, Math.min(99, lv));
    var addH = c.hp[1] - hpAt(c, c.lv), addS = c.mp[1] - spAt(c, c.lv);
    c.lv = lv;
    c.hp[1] = Math.min(9999, hpAt(c, lv) + Math.max(0, addH)); c.mp[1] = Math.min(999, spAt(c, lv) + Math.max(0, addS));
    c.hp[0] = c.hp[1]; c.mp[0] = c.mp[1];
  }
  // 次のレベルまでの経験値（仮。Lv1→2 は 100）
  function nextExp(lv) { return Math.round(60 * Math.pow(lv, 1.6) + 40); }

  function member(c) {   // 古いセーブには点の合計がないので足す
    if (!c.wx) c.wx = c.w.map(function (r) { return total(r || 0); });
    if (!c.mx) c.mx = c.m.map(function (r) { return total(r || 0); });
    if (!c.exp) c.exp = [0, nextExp(c.lv || 1)];
    return c;
  }

  // 戦闘1回ぶんをためる。party は本体のセーブの s.party（だれがどの武器を持っているか）
  function add(run, b, s) {
    if (!run || !b) return;
    var g = run.grow || (run.grow = { ex: 0, g: 0, kill: {}, w: [{}, {}, {}], m: [{}, {}, {}], n: 0 });
    g.n++;
    g.ex += b.ex || 0; g.g += b.g || 0;
    for (var k in (b.kill || {})) g.kill[k] = (g.kill[k] || 0) + b.kill[k];
    var party = BD.Battle && BD.Battle.party ? BD.Battle.party(s) : [];
    for (var i = 0; i < 3; i++) {
      var used = (b.use && b.use[i]) || [], P = party[i], w = g.w[i];
      used.forEach(function (kd) { w[kd] = (w[kd] || 0) + USE_PT; });
      (P && P.weapons || []).forEach(function (wp) {   // 持っているが、この戦闘で使わなかった武器は半分
        if (wp && used.indexOf(wp.kind) < 0) w[wp.kind] = (w[wp.kind] || 0) + HOLD_PT;
      });
      // 術の熟練度は戦闘ではたまらない（01-02 保護者：熟練度は魔宝石1つずつが持ち、かけらで上げる）。術の Lv は使った回数で、技の Lv といっしょに入れる
    }
  }

  // オーブの加護の割合（0.15 なら 15%）。j：0 算数・1 国語・2 理科・3 社会
  function bless(run, j) {
    var o = run && run.orb, B = BD.State && BD.State.BLESS[j];
    if (!o || !o.b || !B) return 0;
    return (B.pct[o.b[j] || 0] || 0) / 100;
  }
  // ダンジョンを出たとき：経験値・お金・熟練度をセーブに入れて、上がった物の一覧を返す（結果の画面で見せる）
  function apply(s, run) {
    var g = run && run.grow, out = [];
    if (!g) return out;
    // オーブの加護（fog-temple・state.js の BLESS）：理科＝ゴールド、社会＝経験値と武器の熟練度。1回だけかける（01-02）
    if (!g.blessed) {
      g.blessed = true;
      var sci = bless(run, 2), soc = bless(run, 3);
      g.g = Math.round(g.g * (1 + sci)); g.ex = Math.round(g.ex * (1 + soc));
      g.w.forEach(function (w) { for (var k in w) w[k] = Math.round(w[k] * (1 + soc)); });
    }
    s.gold += g.g;
    s.party.forEach(function (c, i) {
      member(c);
      var line = { name: c.name, lv: [c.lv, c.lv], up: [] };
      // 経験値はダンジョンにいた3人とも同じだけ（仮）
      c.exp[0] += g.ex;
      var lv0 = c.lv, lv1 = c.lv;
      while (c.exp[0] >= c.exp[1] && lv1 < 99) { c.exp[0] -= c.exp[1]; lv1++; c.exp[1] = nextExp(lv1); }
      if (lv1 > lv0) setLv(c, lv1);
      c.hp[0] = c.hp[1]; c.mp[0] = c.mp[1];
      line.lv[1] = c.lv;
      function skill(arr, pts, idx, name) {
        if (!pts) return;
        var x = (idx === "w" ? c.wx : c.mx), r = arr;
        x[name] += pts;
        var can = r[name] < RANK_MAX && x[name] >= total(r[name] + 1);
        if (can) { r[name]++; line.up.push((idx === "w" ? WNAME : MNAME)[name] + " ★" + r[name]); }   // 1回で1段まで。こえた分は x に残る＝持ちこし
      }
      for (var kd in g.w[i]) { var wi = KINDS.indexOf(kd); if (wi >= 0) skill(c.w, g.w[i][kd], "w", wi); }
      if (line.lv[1] > line.lv[0] || line.up.length) out.push(line);
    });
    return out;
  }

  // ステータス画面用：今のランク・今の合計・次のランクまで
  function info(c, which, idx) {
    member(c);
    var r = (which === "w" ? c.w : c.m)[idx] || 0, x = (which === "w" ? c.wx : c.mx)[idx] || 0;
    return { rank: r, pts: x, next: r >= RANK_MAX ? 0 : Math.max(0, total(r + 1) - x) };
  }

  return { add: add, apply: apply, bless: bless, info: info, member: member, nextExp: nextExp, total: total, setLv: setLv, hpAt: hpAt, spAt: spAt, KINDS: KINDS, ELEMS: ELEMS };
})();
