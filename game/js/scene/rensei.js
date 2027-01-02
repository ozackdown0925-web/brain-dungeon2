// 霧の神殿の錬成の間（01-02。決まりはメモ magic-gems の 01-02 の行・全体構成ドキュメント）
// ・魔宝石のかけらで、初級の魔宝石を作る（属性は作るときに選ぶ）。同じ属性の石は級に関係なく3つまで。
// ・石の熟練度もかけらで上げる（戦闘ではたまらない）。その級の熟練度が最大（2）になったら、かけらで上の級に上げられる。
//   中級へは錬成の間 Lv3、上級へは Lv5 から（企画用シートの施設の表）。上の級の石は下の級の術がぜんぶ使え、その級の1つ目から。
//   上級の熟練度 5→6（上級の2つ目）だけは特殊素材が要る（ボス・ネームドが落とす）＝まだ入れない。
// ・開くのは地方1 クリア（1-3 の幹部をたおす）のあと。デバッグ用のセーブではいつでも。
// かけらの数（作る・熟練度・級）はまだ決まっていない仮の数。
var BD = window.BD || (window.BD = {});
BD.Rensei = (function () {
  "use strict";
  var SHARD = "魔宝石のかけら";
  var COST = { make: 10, pr: 15, up: [0, 30, 60] };   // up[級]＝その級から上げるかけら（仮）
  var PR_MAX = 2, PER_ELEM = 3, UP_LV = [0, 3, 5];    // UP_LV[級]＝その級から上げられる錬成の間の Lv
  var RANKN = ["", "初級", "中級", "上級"];

  function gems() { return (BD.DATA && BD.DATA.magicGems) || []; }
  function gemOf(k) { var g = null; gems().forEach(function (x) { if (x.key === k) g = x; }); return g; }
  function single(el, rank) { var g = null; gems().forEach(function (x) { if (!g && x.rank === rank && x.elems.length === 1 && x.elems[0] === el) g = x; }); return g; }
  function lv(s) { return (s.flags && s.flags.renseiLv) || 1; }
  function opened(s) { return s.mode === "debug" || !!(s.dungeons["1-3"] && s.dungeons["1-3"].cleared); }
  function shards(s) { return s.items[SHARD] || 0; }
  function countElem(s, el) { return (s.stones || []).filter(function (st) { var g = gemOf(st.k); return g && g.elems.indexOf(el) >= 0; }).length; }
  // どの装備に入っているか（名前）
  function where(s, st) {
    var ref = "s" + st.id, w = "";
    s.party.forEach(function (c) { [0, 1, 2, 3].forEach(function (i) { var k = c.slot[i], it = k === null || k === undefined ? null : s.inv[k]; if (!w && it && (it.g || []).indexOf(ref) >= 0) w = c.name; }); });
    return w;
  }
  function spells(g, pr) {
    var out = [], seen = {};
    g.elems.forEach(function (el) {
      ((BD.DATA && BD.DATA.spells) || []).forEach(function (m) {
        if (m.elem !== el || m.rank > g.rank || seen[m.name]) return;
        seen[m.name] = 1; out.push({ m: m, ok: m.rank < g.rank || m.no <= pr });
      });
    });
    return out;
  }
  function spellHtml(list) {
    var h = "<div class='gsp'>";
    list.forEach(function (x) {
      h += "<div class='sp" + (x.ok ? " now" : "") + "'><b>" + x.m.name + "</b><span>" + (x.m.target || "") + "</span><em>" + (x.ok ? "使える" : "") + "</em><p>" + (x.m.text || "") + "</p></div>";
    });
    return h + "</div>";
  }
  function desc(name) { var t = ""; (BD.FIRST_GEMS || []).forEach(function (g) { if (g.n === name) t = g.t; }); return t; }

  function open(s, onClose) {
    var ov = BD.el("div", "ov"), box = BD.el("div", "box glass picker gems rensei"), tab = "make", pick = 0;
    ov.appendChild(box); BD.root().appendChild(ov);
    function close() { ov.parentNode.removeChild(ov); BD.Save.write(); if (onClose) onClose(); }
    function render() {
      box.innerHTML = "";
      var head = BD.el("div", "rhead", "<h2>錬成の間</h2><span class='rlv'>Lv " + lv(s) + "</span><span class='rsh'>" + SHARD + " " + shards(s) + "</span>");
      box.appendChild(head);
      var tabs = BD.el("div", "rtabs");
      [["make", "作る"], ["grow", "育てる"]].forEach(function (t) {
        tabs.appendChild(BD.btn(t[1], function () { tab = t[0]; pick = 0; render(); }, "chip" + (tab === t[0] ? " on" : "")));
      });
      box.appendChild(tabs);
      var row = BD.el("div", "grow"), ls = BD.el("div", "glist"), info = BD.el("div", "ginfo");
      row.appendChild(ls); row.appendChild(info); box.appendChild(row);
      var act = null;
      if (tab === "make") {
        var list = gems().filter(function (g) { return g.rank === 1 && g.elems.length === 1 && g.elems[0] !== "召喚"; });
        if (pick >= list.length) pick = 0;
        list.forEach(function (g, i) {
          var b = ls.appendChild(BD.btn("<i class='gem' style='background:" + g.col + "'></i>" + g.name + "<span>" + countElem(s, g.elems[0]) + " / " + PER_ELEM + "</span>", function () { pick = i; render(); }, "it" + (i === pick ? " on" : "")));
          b.classList.toggle("on", i === pick);
        });
        var g = list[pick];
        if (g) {
          var full = countElem(s, g.elems[0]) >= PER_ELEM, poor = shards(s) < COST.make;
          info.innerHTML = "<h3><i class='gem' style='background:" + g.col + "'></i>" + g.name + "<span>初級・" + g.elems[0] + "術</span></h3><p class='gt'>" + desc(g.name) + "</p>" + spellHtml(spells(g, 1));
          act = BD.btn(full ? g.elems[0] + "の魔宝石は" + PER_ELEM + "つまで" : "作る（かけら " + COST.make + "）", function () {
            if (full || poor) return;
            s.items[SHARD] -= COST.make; BD.State.addStone(s, g.key); BD.Save.write();
            BD.note(g.name + "を作った"); render();
          }, "go" + (full || poor ? " off" : ""));
        }
      } else {
        var st = s.stones || [];
        if (!st.length) info.innerHTML = "<p class='gt'>魔宝石を持っていない</p>";
        if (pick >= st.length) pick = 0;
        st.forEach(function (x, i) {
          var g0 = gemOf(x.k); if (!g0) return;
          var b = ls.appendChild(BD.btn("<i class='gem' style='background:" + g0.col + "'></i>" + g0.name + "<span>" + RANKN[g0.rank] + "・熟練度 " + x.pr + "</span>", function () { pick = i; render(); }, "it"));
          b.classList.toggle("on", i === pick);
        });
        var x = st[pick], g1 = x ? gemOf(x.k) : null;
        if (g1) {
          var w = where(s, x);
          info.innerHTML = "<h3><i class='gem' style='background:" + g1.col + "'></i>" + g1.name + "<span>" + RANKN[g1.rank] + "・熟練度 " + x.pr + (w ? "・" + w + "が装備" : "") + "</span></h3>" + spellHtml(spells(g1, x.pr));
          if (x.pr < PR_MAX) {
            var last = g1.rank === 3;   // 上級の2つ目は特殊素材（まだ入れない）
            var poor1 = shards(s) < COST.pr || last;
            act = BD.btn(last ? "熟練度を上げるには特別な素材が要る" : "熟練度を上げる（かけら " + COST.pr + "）", function () {
              if (poor1) return;
              s.items[SHARD] -= COST.pr; x.pr++; BD.Save.write(); BD.note(g1.name + "の熟練度が " + x.pr + " になった"); render();
            }, "go" + (poor1 ? " off" : ""));
          } else if (g1.rank < 3) {
            var nx = null; if (g1.elems.length === 1) nx = single(g1.elems[0], g1.rank + 1);
            var needLv = UP_LV[g1.rank], cost = COST.up[g1.rank], ok = nx && lv(s) >= needLv && shards(s) >= cost;
            act = BD.btn(!nx ? "これより上の級はない" : lv(s) < needLv ? RANKN[g1.rank + 1] + "へは錬成の間 Lv" + needLv + "から" : RANKN[g1.rank + 1] + "の" + nx.name + "に上げる（かけら " + cost + "）", function () {
              if (!ok) return;
              s.items[SHARD] -= cost; x.k = nx.key; x.pr = 1; BD.Save.write(); BD.note(g1.name + "が" + nx.name + "になった"); render();
            }, "go" + (ok ? "" : " off"));
          }
        }
      }
      if (act) box.appendChild(act);
      box.appendChild(BD.btn("とじる", close, "gray rclose"));
    }
    render();
  }
  return { open: open, opened: opened, SHARD: SHARD, COST: COST };
})();
