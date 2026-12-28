// ダンジョンの1回分（階 → 時間 → 導きの石 → 出る/続ける → 結果）。オーブと助っ人は地図の詳細ウィンドウ（map.js）で選ぶ。
// 部屋と戦闘は、いまは崖の部屋の試作をそのまま枠に入れている（field/frame.js）。ファイルに分けて写すのは R1-2・R1-3。
var BD = window.BD || (window.BD = {});
BD.scenes = BD.scenes || {};
(function () {
  "use strict";
  var ORB = BD.State.ORB;
  var run = null, timer = 0;

  // 主・幹部の階（12-27 保護者、docs/decisions.md）：本道と幹部の根城のいちばん奥の階は「セーブポイントの部屋 → ボスの部屋」だけの階。
  // 前の階の導きの石で開き、入るのにオーブを1つ使う。時間は進まない。クリアするまでは、何度出てもこの階（セーブポイント）から始まる。
  // クリアしたあとは、この階は出てこない（ふつうの階の最後から）。中ボスの階はふつうの階のまま。
  function bossFloor(d) { return !d.zero && !d.side && (d.role === "本道" || d.boss) ? d.floors : 0; }
  BD.bossFloor = bossFloor;
  // 入るときの階（クリアしたあとはボスの階をとばす）
  function startFloor(d, st) { var bf = bossFloor(d); return bf && st.cleared ? Math.min(st.floor, bf - 1) : st.floor; }
  BD.startFloor = startFloor;

  function fmt(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2); }

  // ダンジョンに入る。中身は崖の部屋の試作をそのまま枠に入れる（field/frame.js）。上の帯に名前・オーブ・のこり時間・出る
  var wrap = null;
  function begin(d, orb, helper) {
    var s = BD.Save.get();
    var st = s.dungeons[d.id] || (s.dungeons[d.id] = { floor: 1, cleared: false });
    var zero = !!d.zero && !s.flags.zero;   // 0：オーブなし・時間なし・出られない（クリアするまで）
    var fl = startFloor(d, st), boss = !!bossFloor(d) && fl === bossFloor(d);
    var free = zero || !orb || boss;         // 寄り道もオーブなし・時間なし（出るのは自由）。ボスの階も時間は進まない
    if (boss) st.camp = true;               // セーブポイントに着いた（クリアするまでここから）
    run = { d: d, orb: orb, helper: helper || "", zero: zero, free: free, boss: boss, floor: fl, start: fl, total: free ? 1e9 : (BD.State.START_MIN + ORB[orb.c].add) * 60, used: 0, stone: false, kills: 0, gold: 0, out: "" };
    s.runs++; BD.Save.write();
    BD.music(d.stage === "mist" ? "forest" : d.stage);

    wrap = BD.el("div", "dwrap");
    var bar = BD.el("div", "dbar2");
    if (!zero) bar.appendChild(BD.btn("出る", askOut, "small"));
    bar.appendChild(BD.el("b", "", d.name + "　<span id='dFloor'>" + run.floor + "</span>階"));
    if (zero) bar.appendChild(BD.el("span", "sub", "霧に巻かれた。奥へ進むしかない"));
    else if (boss) {
      bar.appendChild(BD.el("span", "sub", "セーブポイント"));
      if (s.items["キャンプセット"] > 0) {   // セーブポイントでキャンプセットを使うと HP と SP がもどる
        var camp = BD.btn("キャンプセット ×" + s.items["キャンプセット"], function () {
          if (!(s.items["キャンプセット"] > 0)) return;
          s.items["キャンプセット"]--;
          s.party.forEach(function (c) { c.hp[0] = c.hp[1]; c.mp[0] = c.mp[1]; });
          BD.Save.write(); BD.note("HPとSPがもどった");
          if (s.items["キャンプセット"] > 0) camp.innerHTML = "キャンプセット ×" + s.items["キャンプセット"]; else camp.parentNode.removeChild(camp);
        }, "small");
        bar.appendChild(camp);
      }
    }
    else if (!orb) bar.appendChild(BD.el("span", "sub", "霧が薄い"));
    else bar.appendChild(BD.el("span", "sub", "<i class='dot' style='background:" + ORB[orb.c].col + "'></i>" + ORB[orb.c].name + "（" + BD.State.START_MIN + "分＋" + ORB[orb.c].add + "分）"));
    bar.appendChild(BD.el("span", "sp"));
    if (BD.EMBED) bar.appendChild(BD.btn("導きの石", function () { stoneOut(); }, "small"));
    if (!free) bar.appendChild(BD.el("b", "", "<span id='dTime'>" + fmt(run.total) + "</span>"));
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
      if (zero) teach(fr);
      // 本体のパーティ（武器・付けた魔宝石の術）を戦闘の試作にわたす（R1-3。試作が BD2T.party を持っている版のときだけ）
      fr.addEventListener("load", function () {
        var T = null; try { T = fr.contentWindow.BD2T; } catch (e) { T = null; }
        if (T && T.party && BD.Battle && BD.Battle.party) T.party(BD.Battle.party(BD.Save.get()));
      });
      BD.waitFor(new Promise(function (ok) { fr.addEventListener("load", function () { setTimeout(ok, 300); }); }));   // 枠の試作が読めるまでロード画面
      var clk = BD.Frame.clock(fr);
      tick = function () { var c = clk(); if (c) { run.used += c.used; run.show = c.show; } };
    }
    timer = setInterval(function () {
      if (!run || run.out) return;
      tick();
      var left = run.total - run.used, t = document.getElementById("dTime");
      if (t) { t.textContent = fmt(left); t.style.color = left <= 30 ? "#ff7b7b" : ""; }
      if (run.free) return;
      if (run.show) run.show(fmt(left), left <= 30);
      if (left <= 0) end("time");
    }, 250);
  }

  // 0 白霧の森の教える戦い3回（12-27 保護者の案）。戦いは枠の試作の中なので、試作のつなぎ口 window.BD2T（PR 55）を使う。
  // 1回目＝ため攻撃と技、2回目＝道具と仲間への指示。出口の部屋をぬける（mist-exit）と霧の神殿へ。文の形は PR 55 の試作のためしの文から
  // 12-28 保護者「教えているあいだは右のボタンだけ押させ、ほかは押せないように」「技ゲージの説明が抜けていた」：
  // 文を出しているあいだは、十字キー・メニュー・A/B と、いま教えていないボタンを押せなくする（枠の中に CSS を足す）。
  // キャラを自動で動かすのは試作の側にたのんでいる（BD2T.auto があれば使う）
  var TEACH = {
    a: ["攻撃ボタンを長押しして力をため、はなすと強い攻撃が出る", "atk", ["atk"]],
    g: ["右のステータスの縦の棒が技ゲージ。たまると技が使え、技を出すとその分へる", "c0", ["atk"]],
    s: ["技ボタンで技を選び、攻撃ボタンの長押しで出す", "sk", ["nSk", "atk", "sk0", "sk1", "sk2"]],
    i: ["道具ボタンで道具を使う", "it", ["nIt"]],
    o: ["技ボタンの上の名前で仲間を選び、技を指示する", "sk", ["nSk", "atk", "sk0", "sk1", "sk2", "c1", "c2"]]
  };
  var LOCK_CSS = "body.bd2lock #dpad,body.bd2lock #menuBtn,body.bd2lock #swap,body.bd2lock #app button.bd2off,body.bd2lock .card.bd2off{pointer-events:none!important;opacity:.4}";
  function teach(fr) {
    fr.addEventListener("load", function () {
      var T = null, doc = null; try { T = fr.contentWindow.BD2T; doc = fr.contentDocument; } catch (e) { T = null; }
      if (!T || !T.on) return;   // 試作がつなぎ口を持っていない版のときは、これまでどおり導きの石で神殿へ
      var css = doc.createElement("style"); css.textContent = LOCK_CSS; doc.head.appendChild(css);
      function lock(ok) {
        var on = !!ok;
        doc.body.className = doc.body.className.replace(/\s*bd2lock/g, "") + (on ? " bd2lock" : "");
        var els = doc.querySelectorAll("#atk,.nb,.sk,.card");
        for (var i = 0; i < els.length; i++) {
          var off = on && ok.indexOf(els[i].id) < 0;
          els[i].className = els[i].className.replace(/\s*bd2off/g, "") + (off ? " bd2off" : "");
        }
        if (T.auto) T.auto(on);
      }
      T.reset();
      var st = "";
      function show(k) { st = k; T.say(TEACH[k][0]); T.point(TEACH[k][1]); lock(TEACH[k][2]); }
      function done() { st = ""; T.clear(); lock(null); }
      T.on(function (ev, v) {
        if (!run || !run.zero) return;
        if (ev === "battle-start" && v === 1) show("a");
        else if (ev === "attack" && st === "a" && v >= 1) { show("g"); setTimeout(function () { if (st === "g") show("s"); }, 4000); }
        else if (ev === "skill" && st === "s") done();
        else if (ev === "battle-start" && v === 2) show("i");
        else if (ev === "item" && st === "i") show("o");
        else if (ev === "order" && st === "o") done();
        else if (ev === "battle-start" && v >= 3) done();
        else if (ev === "battle-end") done();
        else if (ev === "mist-exit") { done(); run.floor = run.d.floors; setTimeout(stoneOut, 1200); }   // 出口の部屋を上へぬけた（試作の 0 白霧の森、12-28）→ 霧の神殿へ
      });
    });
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
      run = null; BD.go("temple", "zero");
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
    if (run.stone && run.floor >= run.d.floors) { st.cleared = true; st.camp = false; }   // いちばん奥（ボスの階ならボスをたおした）
    reach = startFloor(run.d, st);
    s.gold += run.gold;
    s.last = { dungeon: run.d.id, name: run.d.name, orb: run.orb ? run.orb.c : "", from: run.start, to: reach, camp: !!st.camp && !st.cleared, why: why, stone: run.stone, kills: run.kills, gold: run.gold, at: new Date().toISOString() };
    BD.Save.write();
    run = null;
    BD.go("result");
  }

  BD.scenes.dungeon = {
    // arg：0 のはじまりはダンジョンそのもの。ふつうは地図の詳細ウィンドウから { d, orb（持ち物の何番目）, helper }
    enter: function (arg) {
      run = null;
      if (arg.side) begin(arg.d, null);
      else if (arg.d) {
        var s = BD.Save.get(), o = s.orbs[arg.orb];
        if (!o) { BD.go("map"); return; }
        s.orbs.splice(arg.orb, 1); BD.Save.write();   // オーブは入るときに1つ使う（11-01 決定）
        begin(arg.d, o, arg.helper);   // o＝{ c: 色, b: 4教科の加護 }。加護は戦闘を本体に移したら効かせる
      } else begin(arg, null);
    },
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
        "<h2>冒険の結果</h2><p class='res'>" + L.name + (ORB[L.orb] ? "（" + ORB[L.orb].name + "）" : "") + "<br>" +
        L.from + "階から　" + why + "<br>次は " + (L.camp ? "セーブポイントから" : L.to + "階から") + "</p>");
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
      h += "<p>敵 " + (D.enemies || []).length + "　敵の技 " + (D.enemySkills || []).length + "　武器 " + (D.weapons || []).length + "　技 " + (D.skills || []).length + "　ダンジョン " + (D.dungeons || []).length + "</p><table>";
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
