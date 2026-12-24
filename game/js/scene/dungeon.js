// ダンジョンの1回分（オーブをえらぶ → 階 → 時間 → 導きの石 → 出る/続ける → 結果）。
// いまは流れだけの仮。部屋と戦闘は R1-2・R1-3 で試作から移してここに入れる。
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

  function begin(d, orb) {
    var s = BD.Save.get();
    var st = s.dungeons[d.id] || (s.dungeons[d.id] = { floor: 1, cleared: false });
    run = { d: d, orb: orb, floor: st.floor, start: st.floor, left: (BD.State.START_MIN + ORB[orb].add) * 60, stone: false, kills: 0, gold: 0, out: "" };
    s.runs++;
    BD.music(d.stage);
    draw();
    var last = Date.now();
    timer = setInterval(function () {
      var now = Date.now(); run.left -= (now - last) / 1000; last = now;
      var t = document.getElementById("dTime"); if (t) t.textContent = fmt(run.left);
      if (run.left <= 0) end("time");
    }, 250);
  }

  function draw() {
    var r = BD.root(); r.innerHTML = "";
    r.appendChild(BD.el("div", "dtop glass", "<b id='dTime'>" + fmt(run.left) + "</b>　" + run.d.name + "　" + run.floor + "階 / " + run.d.floors + "階"));
    r.appendChild(BD.el("div", "dfield", "<div>ここに崖の部屋（地形と戦闘）が入る<br><span class='sub'>R1-2・R1-3 で試作から移す</span></div>"));
    var bar = BD.el("div", "dbar");
    bar.appendChild(BD.btn("敵をたおした（仮）", function () { run.kills++; run.gold += 10; BD.note("敵をたおした　" + run.kills + "体"); }));
    if (!run.stone) bar.appendChild(BD.btn("導きの石にふれる", function () {
      run.stone = true;
      if (run.floor >= run.d.floors) { end("clear"); return; }
      draw(); BD.note("導きの石：次の階が開いた");
    }, "gold"));
    else bar.appendChild(BD.btn("次の階へ ▶", function () { run.floor++; run.stone = false; draw(); }, "gold"));
    bar.appendChild(BD.btn("出る（村へ）", function () { end("exit"); }, "gray"));
    r.appendChild(bar);
  }

  function end(why) {
    if (!run || run.out) return;
    clearInterval(timer); timer = 0;
    run.out = why;
    var s = BD.Save.get(), st = s.dungeons[run.d.id];
    var reach = run.stone ? Math.min(run.floor + 1, run.d.floors) : run.floor;   // 石にふれた階の次から始められる
    st.floor = Math.max(st.floor, reach);
    if (why === "clear") st.cleared = true;
    s.gold += run.gold;
    s.last = { dungeon: run.d.id, name: run.d.name, orb: run.orb, from: run.start, to: reach, why: why, kills: run.kills, gold: run.gold, at: new Date().toISOString() };
    BD.Save.write();
    run = null;
    BD.go("result");
  }

  BD.scenes.dungeon = {
    enter: function (d) { run = null; pickOrb(d); },
    leave: function () { if (timer) { clearInterval(timer); timer = 0; } }
  };

  BD.scenes.result = {
    enter: function () {
      var L = BD.Save.get().last, r = BD.root();
      var why = { time: "時間になった", exit: "自分で出た", clear: "いちばん奥まで行った" }[L.why] || "";
      var box = BD.el("div", "box glass",
        "<h2>冒険の結果</h2><p class='res'>" + L.name + "（" + ORB[L.orb].name + "）<br>" +
        L.from + "階 → " + L.to + "階　" + why + "<br>たおした敵 " + L.kills + "体　ゴールド +" + L.gold + "</p>");
      box.appendChild(BD.btn("エルム村へ", function () { BD.go("town"); }, "gold"));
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
