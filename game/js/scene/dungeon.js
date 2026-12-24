// ダンジョンの1回分（オーブをえらぶ → 階 → 時間 → 導きの石 → 出る/続ける → 結果）。
// 部屋と戦闘は、いまは崖の部屋の試作をそのまま枠に入れている（field/frame.js）。ファイルに分けて写すのは R1-2・R1-3。
var BD = window.BD || (window.BD = {});
BD.scenes = BD.scenes || {};
(function () {
  "use strict";
  var ORB = BD.State.ORB;
  var run = null, timer = 0;

  function fmt(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2); }

  // オーブをえらぶ（入るときに1つ使う。11-01 決定）
  function pickOrb(d) {
    var s = BD.Save.get(), r = BD.root();
    var box = BD.el("div", "box glass", "<h2>" + d.name + "</h2><p>使うオーブをえらぶ（探索 " + BD.State.START_MIN + "分＋オーブの分）</p>");
    if (!s.orbs.length) {
      box.appendChild(BD.el("p", "", "オーブがありません。霧の神殿の光の祭壇で手に入れてください。"));
      box.appendChild(BD.btn("霧の神殿へ", function () { BD.go("temple"); }));
    }
    var seen = {};
    s.orbs.forEach(function (o, i) {
      if (seen[o]) return; seen[o] = true;
      box.appendChild(BD.btn(ORB[o].name + "（" + (BD.State.START_MIN + ORB[o].add) + "分）", function () {
        s.orbs.splice(i, 1); BD.Save.write();
        begin(d, o);
      }));
    });
    box.appendChild(BD.btn("◀ 地図に戻る", function () { BD.go("map"); }, "gray"));
    r.appendChild(box);
  }

  // ダンジョンに入る。中身は崖の部屋の試作をそのまま枠に入れる（field/frame.js）。上の帯に名前・オーブ・のこり時間・出る
  var wrap = null;
  function begin(d, orb) {
    var s = BD.Save.get();
    var st = s.dungeons[d.id] || (s.dungeons[d.id] = { floor: 1, cleared: false });
    var zero = !!d.zero && !s.flags.zero;   // 0：オーブなし・時間なし・出られない（クリアするまで）
    run = { d: d, orb: orb, zero: zero, floor: st.floor, start: st.floor, total: zero ? 1e9 : (BD.State.START_MIN + ORB[orb].add) * 60, used: 0, stone: false, kills: 0, gold: 0, out: "" };
    s.runs++; BD.Save.write();
    BD.music(d.stage);

    wrap = BD.el("div", "dwrap");
    var bar = BD.el("div", "dbar2");
    if (!zero) bar.appendChild(BD.btn("出る", askOut, "small"));
    bar.appendChild(BD.el("b", "", d.name + "　<span id='dFloor'>" + run.floor + "</span>階"));
    if (zero) bar.appendChild(BD.el("span", "sub", "霧に巻かれた。奥へ進むしかない（クリアするまで出られない）"));
    else bar.appendChild(BD.el("span", "sub", "<i class='dot' style='background:" + ORB[orb].col + "'></i>" + ORB[orb].name + "（" + BD.State.START_MIN + "分＋" + ORB[orb].add + "分）"));
    bar.appendChild(BD.el("span", "sp"));
    if (BD.EMBED) bar.appendChild(BD.btn("導きの石にふれた（試し）", function () { stoneOut(); }, "small"));
    if (!zero) bar.appendChild(BD.el("b", "", "<span id='dTime'>" + fmt(run.total) + "</span>"));
    wrap.appendChild(bar);
    var field = BD.el("div", "dfield2");
    wrap.appendChild(field);
    document.body.appendChild(wrap);

    var tick = null;
    if (BD.EMBED) {
      // claude.ai の試しのページ：試作は別のページなので、中のボタンは拾えない。時間は本物の時計で数える
      field.innerHTML = "<a href='" + BD.EMBED + "'>崖の部屋の試作を開く</a>";
      if (window.claude && claude.use) claude.use("embed").then(function (em) {
        if (em && em.render) em.render(field, { server: "Artifacts", tool: "render_artifact", input: { slug: BD.EMBED } });
      });
      var last = Date.now();
      tick = function () { var n = Date.now(); run.used += (n - last) / 1000; last = n; };
    } else {
      var fr = document.createElement("iframe");
      fr.src = BD.Frame.SRC + "&stage=" + d.stage;
      BD.Frame.fixText(fr); BD.Frame.sharpText(fr);
      BD.Frame.hook(fr, function (act) {
        if (act === "stoneout") { setTimeout(stoneOut, 300); }   // 導きの石から出た
        if (act === "stonego") { run.stone = true; }                                                  // 石にふれて探索を続ける
        if (act === "runok" && !run.zero) { setTimeout(function () { end("exit"); }, 300); }                       // メニューの「出る」
      });
      field.appendChild(fr);
      var clk = BD.Frame.clock(fr);
      tick = function () { var c = clk(); if (c) { run.used += c.used; run.show = c.show; } };
    }
    timer = setInterval(function () {
      if (!run || run.out) return;
      tick();
      var left = run.total - run.used, t = document.getElementById("dTime");
      if (t) { t.textContent = fmt(left); t.style.color = left <= 30 ? "#ff7b7b" : ""; }
      if (run.zero) return;
      if (run.show) run.show(fmt(left), left <= 30);
      if (left <= 0) end("time");
    }, 250);
  }

  // 導きの石から出る。0 は次の階へ続けて進み、いちばん奥で霧の神殿へ（試作は1つの階しかないので、同じ部屋を読みなおす）
  function stoneOut() {
    if (!run || run.out) return;
    run.stone = true;
    if (!run.zero) { end("stone"); return; }
    var s = BD.Save.get();
    if (run.floor >= run.d.floors) {
      clearInterval(timer); timer = 0; run.out = "stone";
      s.dungeons[run.d.id] = { floor: run.d.floors, cleared: true }; s.flags.zero = true; BD.Save.write();
      run = null; BD.go("temple", "zero"); BD.note("白霧の森の奥に、神殿があった");
      return;
    }
    run.floor++; run.stone = false; s.dungeons[run.d.id].floor = run.floor; BD.Save.write();
    document.getElementById("dFloor").textContent = run.floor;
    var fr = wrap.querySelector("iframe"); if (fr) fr.src = fr.src;
    BD.note(run.d.name + "　" + run.floor + "階");
  }

  function askOut() {
    var ov = BD.el("div", "ov2");
    var box = BD.el("div", "box glass", "<h2>ダンジョンから出ますか？</h2><p>オーブはもどりません。</p>");
    box.appendChild(BD.btn("出る", function () { end("exit"); }, "gold"));
    box.appendChild(BD.btn("続ける", function () { wrap.removeChild(ov); }, "gray"));
    ov.appendChild(box); wrap.appendChild(ov);
  }

  function end(why) {
    if (!run || run.out) return;
    clearInterval(timer); timer = 0;
    run.out = why;
    var s = BD.Save.get(), st = s.dungeons[run.d.id];
    var reach = run.stone ? Math.min(run.floor + 1, run.d.floors) : run.floor;   // 石にふれた階の次から始められる
    st.floor = Math.max(st.floor, reach);
    if (run.stone && run.floor >= run.d.floors) st.cleared = true;
    s.gold += run.gold;
    s.last = { dungeon: run.d.id, name: run.d.name, orb: run.orb, from: run.start, to: reach, why: why, stone: run.stone, kills: run.kills, gold: run.gold, at: new Date().toISOString() };
    BD.Save.write();
    run = null;
    BD.go("result");
  }

  BD.scenes.dungeon = {
    enter: function (d) { run = null; if (d.zero && !BD.Save.get().flags.zero) begin(d, null); else pickOrb(d); },
    leave: function () {
      if (timer) { clearInterval(timer); timer = 0; }
      if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      wrap = null;
    }
  };

  BD.scenes.result = {
    enter: function () {
      var L = BD.Save.get().last, r = BD.root();
      var why = { time: "時間になった", exit: "自分で出た", stone: "導きの石から出た" }[L.why] || "";
      if (L.stone && L.why !== "stone") why += "（導きの石にはふれた）";
      var box = BD.el("div", "box glass",
        "<h2>冒険の結果</h2><p class='res'>" + L.name + "（" + ORB[L.orb].name + "）<br>" +
        L.from + "階から　" + why + "<br>次は " + L.to + "階から</p><p class='sub'>手に入れた物・経験値は、戦闘を本体に移したら出す（R1-3）</p>");
      box.appendChild(BD.btn("フェルン村へ", function () { BD.go("town"); }, "gold"));
      r.appendChild(box);
    }
  };

  // 作り手用：シートから作ったデータを見る（変換がうまくいったかのたしかめ）
  BD.scenes.data = {
    enter: function () {
      var r = BD.root(), D = BD.DATA || {};
      var box = BD.el("div", "box glass scroll");
      var h = "<h2>データ（企画用シートから）</h2>";
      h += "<p>敵 " + (D.enemies || []).length + "　敵の技 " + (D.enemySkills || []).length + "</p><table>";
      (D.enemies || []).forEach(function (e) {
        var sk = (D.enemySkills || []).filter(function (k) { return k.user.indexOf(e.name.replace(/（.*/, "")) === 0; });
        h += "<tr><td>" + e.name + "</td><td>" + e.rank + "</td><td>" + (e.where || "") + "</td><td>" + sk.map(function (k) { return k.name; }).join("・") + "</td></tr>";
      });
      box.innerHTML = h + "</table>";
      box.appendChild(BD.btn("◀ もどる", function () { BD.go("title"); }, "gray"));
      r.appendChild(box);
    }
  };
})();
