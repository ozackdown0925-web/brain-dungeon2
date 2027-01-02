// デバッグ用のメニュー（R1-6。12-31）。デバッグ用のセーブのときだけ、村の一覧に「デバッグ」が出る。
// 保護者が確かめたい所へすぐ行けるように、レベル・熟練度・お金・道具・魔宝石・オーブ・進み（ダンジョンのクリア・訓練所）を変える。
// 前作の保護者のデバッグ用セーブ（12-26 決定：対戦用とデバッグ用を最初の画面で選ぶ）の考え方を、本体のセーブの形で作りなおしたもの。
var BD = window.BD || (window.BD = {});
BD.Debug = (function () {
  "use strict";
  var WNAME = ["剣術", "小剣術", "大剣術", "槍術", "斧術", "弓術", "拳術", "杖術"], MNAME = ["火術", "水術", "風術", "地術", "光術", "闇術"];
  var ITEMS = ["回復薬", "SP回復薬（名前は仮）", "復活薬（名前は仮）", "キャンプセット"];

  function open() {
    var s = BD.Save.get(), ci = 0;
    var ov = BD.el("div", "ov2"), box = BD.el("div", "box glass dbg-box");
    ov.appendChild(box); BD.root().appendChild(ov);
    function row(label, html) { return "<div class='dr'><span class='dl'>" + label + "</span>" + html + "</div>"; }
    function b(act, txt) { return "<button class='db' data-a='" + act + "'>" + txt + "</button>"; }
    function draw() {
      var c = s.party[ci];
      if (BD.Grow) BD.Grow.member(c);
      var h = "<h2>デバッグ</h2><div class='dtabs'>";
      s.party.forEach(function (p, i) { h += "<button class='db" + (i === ci ? " on" : "") + "' data-a='c" + i + "'>" + p.name + "</button>"; });
      h += "</div><div class='dscroll'>";
      h += row("レベル", b("lv-", "−") + "<b>" + c.lv + "</b>" + b("lv+", "＋") + b("lv10", "＋10"));
      h += row("武器の熟練度", WNAME.map(function (n, i) { return b("w" + i, n + " ★" + (c.w[i] || 0)); }).join(""));
      // 01-02 術の熟練度は魔宝石が持つことになったので、キャラの術の★は出さない（石の熟練度は錬成の間を作るときに）
      // h += row("術の熟練度", MNAME.map(function (n, i) { return b("m" + i, n + " ★" + (c.m[i] || 0)); }).join(""));
      h += row("お金", "<b>" + s.gold + "G</b>" + b("g", "＋1000G"));
      h += row("道具", ITEMS.map(function (n, i) { return b("i" + i, n.replace(/（.*/, "") + " " + (s.items[n] || 0)); }).join(""));
      h += row("魔宝石", b("gem1", "初級をそろえる") + b("gemall", "ぜんぶ") + b("gempr", "石の熟練度を上げる") + b("shard", "かけら ＋50") + b("rlv", "錬成の間 Lv" + ((s.flags && s.flags.renseiLv) || 1) + " → ＋1"));
      h += row("オーブ", b("orb", "金のオーブを足す") + "<span class='dn'>" + s.orbs.length + " / " + BD.State.ORB_MAX + "</span>");
      h += row("進み", b("open", "ダンジョンをぜんぶ開く") + b("clear", "ぜんぶクリア") + b("learn", "訓練所をぜんぶ受けた"));
      h += "</div>";
      box.innerHTML = h;
      box.appendChild(BD.btn("とじる", function () { BD.Save.write(); ov.parentNode.removeChild(ov); BD.go(BD.sceneName()); }, "gray"));
    }
    function setLv(c, lv) {   // レベルアップと同じ伸び（grow.js の HP・SP の曲線）
      BD.Grow.setLv(c, lv);
      c.exp = [0, BD.Grow.nextExp(c.lv)];
    }
    function rank(arr, pts, i) {   // ★を1つずつ上げる。9の次は0にもどる。今の合計もそのランクちょうどに
      arr[i] = ((arr[i] || 0) + 1) % 10;
      if (pts && BD.Grow) pts[i] = BD.Grow.total(arr[i]);
    }
    box.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-a]") : null;
      if (!t) return;
      var a = t.getAttribute("data-a"), c = s.party[ci], D = BD.DATA || {};
      if (/^c\d$/.test(a)) ci = +a[1];
      else if (a === "lv-") setLv(c, c.lv - 1);
      else if (a === "lv+") setLv(c, c.lv + 1);
      else if (a === "lv10") setLv(c, c.lv + 10);
      else if (/^w\d$/.test(a)) rank(c.w, c.wx, +a[1]);
      else if (/^m\d$/.test(a)) rank(c.m, c.mx, +a[1]);
      else if (a === "g") s.gold += 1000;
      else if (/^i\d$/.test(a)) { var n = ITEMS[+a[1]]; s.items[n] = (s.items[n] || 0) + 5; }
      else if (a === "shard") s.items["魔宝石のかけら"] = (s.items["魔宝石のかけら"] || 0) + 50;
      else if (a === "rlv") s.flags.renseiLv = Math.min(5, ((s.flags.renseiLv) || 1) + 1);
      else if (a === "gempr") (s.stones || []).forEach(function (st) { if (st.pr < 2) st.pr++; });
      else if (a === "gem1" || a === "gemall") (D.magicGems || []).forEach(function (g) { if (a === "gemall" || g.rank === 1) BD.State.addStone(s, g.key); });
      else if (a === "orb") { if (s.orbs.length < BD.State.ORB_MAX) s.orbs.push(BD.State.makeOrb([3, 3, 3, 3])); }
      else if (a === "open") {
        s.flags.zero = true; s.flags.home = true;
        (BD.DUNGEONS || []).forEach(function (d) { if (d.need) s.flags[d.need] = true; });
      }
      else if (a === "clear") (BD.DUNGEONS || []).forEach(function (d) { s.dungeons[d.id] = { floor: d.floors, cleared: true }; });
      else if (a === "learn") { s.flags.learn = s.flags.learn || {}; s.flags.learn.basic = true; s.flags.learn.charge = true; }
      BD.Save.write();
      draw();
    });
    draw();
  }
  return { open: open };
})();
