// 訓練所（12-29 保護者の決定）：戦闘の操作の説明は訓練所で受ける。熟練度で技の Lv2 に届いたら訓練所に NEW が出て、
// 説明を受けるとその場で使えるようになる。受けた説明は訓練所の一覧からいつでも受けなおせる（0 の森の3回の戦いの説明もふくむ）。
// 訓練所が開くのは 1-1 の主をたおして戻ったとき（docs/story/talk-region1.md のフラグ4）。デバッグ用のセーブはいつでも。
// 戦いの中は、ダンジョンと同じく崖の部屋の試作を枠に入れ、つなぎ口 BD2T で教える（dungeon.js の teach と同じしくみ）。
var BD = window.BD || (window.BD = {});
BD.scenes = BD.scenes || {};
(function () {
  "use strict";
  // 技の Lv2 に届く熟練度（仮。決まったらここを直す）
  var LV2_RANK = 2;
  function reach2(s) { return s.party.some(function (c) { return (c.w || []).some(function (r) { return r >= LV2_RANK; }); }); }

  var LESSONS = [
    { id: "basic", name: "基本の戦い方", text: "攻撃・道具・技・先制・交代・仲間への指示", open: function (s) { return !!s.flags.zero; } },
    { id: "charge", name: "技のため", text: "技を Lv2 までためて出す", open: function (s) { return reach2(s) || s.mode === "debug"; } }
  ];
  function learned(s, id) { return !!(s.flags.learn && s.flags.learn[id]) || (id === "basic" && !!s.flags.zero); }
  function learn(s, id) { (s.flags.learn || (s.flags.learn = {}))[id] = true; }

  BD.Train = {
    // 村の一覧に出すか・NEW を出すか
    opened: function (s) { var st = s.dungeons["1-1"]; return !!(st && st.cleared) || s.mode === "debug"; },
    isNew: function (s) { return LESSONS.some(function (L) { return L.open(s) && !learned(s, L.id); }); },
    // 戦闘にわたす技の Lv の上限：技のためを受けるまでは Lv1 だけ（party.js が使う）
    lvMax: function (s, c) { return !learned(s, "charge") ? 1 : (c && (c.w || []).some(function (r) { return r >= 4; }) ? 3 : 2); }   // Lv3 は熟練度★4（仮）
  };

  BD.scenes.train = {
    enter: function (msg) {
      var s = BD.Save.get(), r = BD.root();
      var pic = BD.el("div", "pic"); pic.style.backgroundImage = "url(play/img/village.png)"; r.appendChild(pic);
      r.appendChild(BD.el("div", "tname glass", "<b>訓練所</b><span>フェルン村</span>"));
      var list = BD.el("div", "list"); r.appendChild(list);
      list.appendChild(BD.el("div", "lh", "訓練所"));
      LESSONS.forEach(function (L) {
        var ok = L.open(s), nw = ok && !learned(s, L.id);
        list.appendChild(BD.btn(L.name + (nw ? "<span class='new'>NEW</span>" : ""), function () { if (ok) BD.go("lesson", L.id); }, "it" + (ok ? "" : " off")));
      });
      list.appendChild(BD.el("div", "sp"));
      list.appendChild(BD.btn("村へ戻る", function () { BD.go("town"); }, "it"));
      BD.music("town");
      if (msg) BD.note(msg);
    }
  };

  // 説明の戦い。basic＝0 の森と同じ一本道で3回、charge＝試作の訓練場で技を Lv2 までためて出す
  var wrap = null, live = false;
  function close(msg) {
    live = false;
    if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
    wrap = null;
    BD.go("train", msg);
  }
  BD.scenes.lesson = {
    enter: function (id) {
      var s = BD.Save.get(), L = LESSONS.filter(function (x) { return x.id === id; })[0];
      if (!L) { BD.go("train"); return; }
      live = true;
      wrap = BD.el("div", "dwrap");
      var bar = BD.el("div", "dbar2");
      bar.appendChild(BD.btn("出る", function () { close(""); }, "small"));
      bar.appendChild(BD.el("b", "", "訓練所　" + L.name));
      wrap.appendChild(bar);
      var field = BD.el("div", "dfield2"); wrap.appendChild(field);
      document.body.appendChild(wrap);
      BD.music("forest");
      if (BD.EMBED) { field.innerHTML = "<a href='" + BD.EMBED + "'>崖の部屋の試作を開く</a>"; return; }
      var fr = document.createElement("iframe");
      fr.src = BD.Frame.SRC + "&stage=" + (id === "basic" ? "mist" : "forest");
      BD.Frame.fixText(fr); BD.Frame.sharpText(fr);
      field.appendChild(fr);
      fr.addEventListener("load", function () {
        var T = null; try { T = fr.contentWindow.BD2T; } catch (e) { T = null; }
        if (T && T.party && BD.Battle && BD.Battle.party) T.party(BD.Battle.party(s, { lvMax: id === "charge" ? 2 : 0 }));
      });
      BD.waitFor(new Promise(function (ok) { fr.addEventListener("load", function () { setTimeout(ok, 300); }); }));
      function done() { learn(s, id); BD.Save.write(); setTimeout(function () { if (live) close(L.name + "の訓練を終えた"); }, 3500); }
      if (id === "basic") BD.teachBasic(fr, function () { return live; }, done);
      else charge(fr, function () { return live; }, done);
    },
    leave: function () { live = false; if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap); wrap = null; }
  };

  // 技のため：試作の訓練場（まとが立っている部屋）に入り、技を選ぶ → 攻撃ボタンを長押しして Lv2 までためる → はなす
  function charge(fr, active, done) {
    fr.addEventListener("load", function () {
      var T = null, doc = null; try { T = fr.contentWindow.BD2T; doc = fr.contentDocument; } catch (e) { T = null; }
      if (!T || !T.on || !T.point) return;
      var tries = 0;
      (function go() {   // 訓練場に入る（試作の設定のボタンを外から押す。debug/train.html と同じ）
        var b = doc.querySelector('[data-trn="1"]');
        if (!b) { if (++tries < 40) setTimeout(go, 100); return; }
        b.click(); setTimeout(start, 600);
      })();
      var st = "";
      function show(k, text, pt) { st = k; T.say(text); T.point(pt || ""); }
      function firstSkill() {   // 技の札のうち、Lv2 まである最初の技（応急処置は Lv1 だけなのでのぞく）
        var L = doc.querySelectorAll("#npan [data-n^='s:'] .n");
        for (var j = 0; j < L.length; j++) if (L[j].textContent !== "応急処置") return L[j].textContent;
        return "";
      }
      function start() {
        if (!active()) return;
        if (T.freeze) T.freeze(true);
        show("c1", "技はためるほど強くなる。技ボタンを押す", "sk");
      }
      T.on(function (ev, v) {
        if (!active()) return;
        if (st === "c1" && ev === "skill-open") { st = "c2"; setTimeout(function () { if (st === "c2") show("c2", "技を選ぶ", "skill:" + firstSkill()); }, 60); return; }
        if (st === "c2" && ev === "skill-pick") { show("c3", "攻撃ボタンを長押しする。足もとの輪の色が変わったら Lv2", "lv:2"); return; }
        if (st === "c3" && ev === "skill-lv" && v >= 2) { show("c4", "はなすと Lv2 の技が出る", "lv:2"); return; }
        if ((st === "c3" || st === "c4") && ev === "skill") {
          if (v >= 2) { st = "end"; T.point(""); T.say("ためるほど技ゲージとSPを多く使う。これで技を Lv2 まで使える"); if (T.freeze) T.freeze(false); done(); }
          else show("c3", "Lv2 になるまで長押ししてから、はなす", "lv:2");
        }
      });
    });
  }
})();
