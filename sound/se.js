// 効果音を鳴らすしくみ（2026-12-24）。前作 brain-dungeon の js/game/sound.js（Web Audio・iPad で鳴らす準備）をもとに、
// 効果音だけを取り出して、場面の名前 → 音のファイルを se-map.js の表で引くようにした。
// 使い方：SE.play("hit.fire")。表に hit.fire がなければ hit の音を鳴らす。
// iPadOS 16 の Safari で動くように、新しい書き方は使わない。
var SE = (function () {
  "use strict";
  var DIR = (function () {
    var s = document.currentScript;
    var src = s && s.src ? s.src : "";
    return src ? src.replace(/[^\/]*$/, "") + "se/" : "sound/se/";
  })();
  var STORE = "bd2-se";
  var VOL = 0.7;
  var GAP = 0.05;   // 同じ音を続けて鳴らすときは、この秒数より間をあける（たくさん当たったときにうるさくならないように）

  var ctx = null, gain = null, buffers = {}, loading = {}, last = {};
  var on = true;
  try { on = localStorage.getItem(STORE) !== "off"; } catch (e) { /* そのまま */ }

  // はじめて画面にさわったときに鳴らす準備をする（iPad は、さわるまで音を出せない）
  function unlock() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { ctx = null; return; }
      gain = ctx.createGain(); gain.gain.value = VOL; gain.connect(ctx.destination);
      try { var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) { /* そのまま */ }
      preload();
    }
    if (ctx.state === "suspended" && ctx.resume) ctx.resume();
  }
  ["pointerdown", "touchstart", "touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, unlock, true); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) { if (ctx.suspend) ctx.suspend(); } else if (ctx.resume) ctx.resume();
  });

  function load(file) {
    if (buffers[file]) return Promise.resolve(buffers[file]);
    if (loading[file]) return loading[file];
    loading[file] = fetch(DIR + file).then(function (r) {
      if (!r.ok) throw new Error("no file");
      return r.arrayBuffer();
    }).then(function (data) {
      return new Promise(function (ok, ng) { ctx.decodeAudioData(data, ok, ng); });   // 古い Safari でも動く形
    }).then(function (buf) { buffers[file] = buf; return buf; }, function (e) { delete loading[file]; throw e; });
    return loading[file];
  }
  // 表にある音を先に読んでおく（はじめの1回目が遅れないように）
  function preload() {
    if (typeof SE_MAP === "undefined") return;
    var seen = {};
    Object.keys(SE_MAP).forEach(function (k) { var f = SE_MAP[k]; if (f && !seen[f]) { seen[f] = 1; load(f)["catch"](function () { /* そのまま */ }); } });
  }

  // 場面の名前から音のファイルを探す。なければ「.」より前の名前でさがす
  function fileOf(name) {
    if (typeof SE_MAP === "undefined") return "";
    var n = String(name);
    while (n) {
      if (Object.prototype.hasOwnProperty.call(SE_MAP, n)) return SE_MAP[n];
      var i = n.lastIndexOf(".");
      n = i > 0 ? n.slice(0, i) : "";
    }
    return "";
  }

  function play(name) {
    if (!on || !ctx) return;
    var file = fileOf(name);
    if (!file) return;
    var now = ctx.currentTime;
    if (last[file] != null && now - last[file] < GAP) return;
    last[file] = now;
    load(file).then(function (buf) {
      var s = ctx.createBufferSource(); s.buffer = buf; s.connect(gain); s.start(0);
    }, function () { /* 鳴らせなければ、そのまま */ });
  }

  function setOn(v) { on = !!v; try { localStorage.setItem(STORE, on ? "on" : "off"); } catch (e) { /* そのまま */ } if (on) unlock(); }

  return { play: play, unlock: unlock, setOn: setOn, isOn: function () { return on; }, fileOf: fileOf };
})();
