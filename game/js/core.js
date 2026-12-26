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
  BD.go = function (name, arg) {
    var sc = BD.scenes[name];
    if (!sc) { console.log("場面がない：" + name); return; }
    if (cur && cur.leave) cur.leave();
    root.innerHTML = "";
    root.className = "scene scene-" + name;
    cur = sc; curName = name;
    sc.enter(arg);
    // デバッグ用のセーブで動いているときは、いつも右上に印を出す（12-26 保護者：今どちらで動いているか分かりにくい）
    var s = name !== "title" && BD.Save && BD.Save.has() ? BD.Save.get() : null;
    if (s && s.mode === "debug") root.appendChild(BD.el("div", "modebadge", "デバッグ用　セーブ" + BD.Save.slot()));
  };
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
  BD.music = function (id) { if (window.BGM && BGM.play) BGM.play(id); };

  // 画面の大きさ：横 820 × 縦 400 の板を、画面いっぱいに拡大する（試作の村・神殿と同じ大きさ）
  function fit() {
    var k = Math.min(window.innerWidth / 820, window.innerHeight / 400);
    root.style.transform = "translate(-50%,-50%) scale(" + k + ")";
  }

  window.addEventListener("load", function () {
    root = document.getElementById("stage");
    window.addEventListener("resize", fit); fit();
    BD.go("title");
  });
})();
