// ゲーム本体のはじまりと、場面の切りかえ。
// 場面（scene）は BD.scenes[名前] = { enter: function (arg) {…}, leave: function () {…} } の形で、scene/ のファイルが登録する。
// 1ページの中で場面を切りかえる（ページをまたがないので、セーブと曲がとぎれない）。
var BD = window.BD || (window.BD = {});
BD.scenes = BD.scenes || {};
(function () {
  "use strict";
  var cur = null, curName = "";
  var root = null;

  // 場面へ行く。arg は場面にわたす物（えらんだダンジョンなど）
  // 村・神殿・地図・ダンジョンのあいだを移るときは、曲を止めて（フェードアウト）→ Tips のロード画面 →
  // 次の場所の曲と中身の準備ができてから、ロード画面を消して曲を流す（12-27 保護者の案。前作 js/game/loading.js 10-18 の版の形）
  var PLACE = { town: 1, temple: 1, map: 1, dungeon: 1, lesson: 1 };
  var load = null;   // ロードのあいだ：{ music: 次の曲, waits: [準備の Promise], after: [ロードのあとにすること] }
  BD.go = function (name, arg) {
    var sc = BD.scenes[name];
    if (!sc) { console.log("場面がない：" + name); return; }
    if (cur && name !== curName && PLACE[name] && !load) { travel(name, arg); return; }
    enter(name, arg);
  };
  function enter(name, arg) {
    var sc = BD.scenes[name];
    if (cur && cur.leave) cur.leave();
    root.innerHTML = "";
    root.className = "scene scene-" + name;
    cur = sc; curName = name;
    sc.enter(arg);
    // デバッグ用のセーブで動いているときは、いつも右上に印を出す（12-26 保護者：今どちらで動いているか分かりにくい）
    var s = name !== "title" && BD.Save && BD.Save.has() ? BD.Save.get() : null;
    if (s && s.mode === "debug") root.appendChild(BD.el("div", "modebadge", "デバッグ用　セーブ" + BD.Save.slot()));
  }
  var MIN_MS = 1500, MAX_MS = 8000;
  function travel(name, arg) {
    load = { music: "", waits: [], after: [] };
    var scr = loadScreen(name, arg), t0 = Date.now();
    function fadeDone() {
      enter(name, arg);
      var all = Promise.all(load.waits.concat([window.BGM && BGM.preload ? BGM.preload(load.music) : Promise.resolve()]));
      var end = false;
      function finish() {
        if (end) return; end = true;
        var wait = Math.max(0, MIN_MS - (Date.now() - t0));
        setTimeout(function () {
          if (scr.parentNode) scr.parentNode.removeChild(scr);
          var l = load; load = null;
          if (l.music && window.BGM) BGM.play(l.music);
          l.after.forEach(function (f) { f(); });
        }, wait);
      }
      all.then(finish, finish);
      setTimeout(finish, MAX_MS);   // 読みこみが止まっても、ずっと待たない
    }
    if (window.BGM && BGM.fadeOut) BGM.fadeOut(400, fadeDone); else fadeDone();
  }
  // ロード画面（Tips つき。行き先の名前と、Tips を1つ）
  function loadScreen(name, arg) {
    var to = { town: "フェルン村", temple: "霧の神殿", map: "ウィロウデール" }[name] || (arg && (arg.name || (arg.d && arg.d.name))) || "";
    var tips = (BD.DATA && BD.DATA.tips) || [];
    var scr = BD.el("div", "loadscr"), inn = BD.el("div", "loadin");
    inn.appendChild(BD.el("h2", "", to));
    if (tips.length) {
      var tip = BD.el("div", "ltip");
      tip.appendChild(BD.el("b", "", "Tips"));
      tip.appendChild(BD.el("p", "", tips[Math.floor(Math.random() * tips.length)]));
      inn.appendChild(tip);
    }
    inn.appendChild(BD.el("div", "ldots", "<span></span><span></span><span></span>"));
    scr.appendChild(inn); document.body.appendChild(scr);
    fitOne(inn);
    return scr;
  }
  // ロードのあいだに場面が待ってほしい準備（ダンジョンの枠の読みこみなど）
  BD.waitFor = function (p) { if (load) load.waits.push(p); };
  // ロード画面が消えたあとにすること（村に着いたときの会話など）。ロードでないときは ms あとに
  BD.afterLoad = function (fn, ms) { if (load) load.after.push(fn); else setTimeout(fn, ms || 0); };
  BD.sceneName = function () { return curName; };
  BD.root = function () { return root; };

  // 小さな道具：要素を作る
  BD.el = function (tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  // ボタン（タップで fn）
  BD.btn = function (label, fn, cls) {
    var b = BD.el("div", "btn" + (cls ? " " + cls : ""), label);
    // 12-26 保護者：進む・決めるタップは「メニューを開く」の音、もどる・とじるタップは「メニューを閉じる」の音にそろえる
    var back = /もどる|戻る|帰る|とじる|閉じる|やめる|キャンセル|◀/.test(String(label).replace(/<[^>]*>/g, ""));
    b.addEventListener("click", function (ev) { ev.preventDefault(); if (window.SE && SE.play) SE.play(back ? "ui.back" : "ui.next"); fn(); });
    return b;
  };
  // 短い知らせ（2秒で消える）
  BD.note = function (text) {
    var n = BD.el("div", "note glass", text);
    document.body.appendChild(n);
    setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 2000);
  };
  // 曲（sound/bgm.js があれば）
  BD.music = function (id) { if (load) { load.music = id; return; } if (window.BGM && BGM.play) BGM.play(id); };

  // 画面の大きさ：横 820 × 縦 400 の板を、画面いっぱいに拡大する（試作の村・神殿と同じ大きさ）
  function fitOne(e) {
    var k = Math.min(window.innerWidth / 820, window.innerHeight / 400);
    e.style.transform = "translate(-50%,-50%) scale(" + k + ")";
  }
  function fit() {
    fitOne(root);
    var l = document.querySelector(".loadin"); if (l) fitOne(l);
  }

  window.addEventListener("load", function () {
    root = document.getElementById("stage");
    window.addEventListener("resize", fit); fit();
    BD.go("title");
  });
})();
