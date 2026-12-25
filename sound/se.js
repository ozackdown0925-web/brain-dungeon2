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
  // 12-26 音の組の切りかえ（聞き比べ用）："old"＝前作の音（se-map.js の SE_MAP）、"oto"＝OtoLogic の音（se-map-oto.js の SE_MAP_OTO）
  var SET_STORE = "bd2-se-set", set = "old";
  try { set = localStorage.getItem(SET_STORE) === "oto" ? "oto" : "old"; } catch (e) { /* そのまま */ }
  try { var qs = /[?&]se=(old|oto)/.exec(location.search); if (qs) set = qs[1]; } catch (e) { /* そのまま */ }
  function maps() { var m = []; if (set === "oto" && typeof SE_MAP_OTO !== "undefined") m.push(SE_MAP_OTO); if (typeof SE_MAP !== "undefined") m.push(SE_MAP); return m; }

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
    var seen = {}, M = maps()[0];
    if (!M) return;
    Object.keys(M).forEach(function (k) { var f = M[k]; if (f && !seen[f]) { seen[f] = 1; load(f)["catch"](function () { /* そのまま */ }); } });
  }

  // 場面の名前から音のファイルを探す。なければ「.」より前の名前でさがす
  // OtoLogic の組で表にない場面は、前作の組の音を鳴らす（入れかえのとちゅうでも音が消えないように）
  function fileOf(name) {
    var M = maps();
    for (var j = 0; j < M.length; j++) {
      var n = String(name);
      while (n) {
        if (Object.prototype.hasOwnProperty.call(M[j], n)) return M[j][n];
        var i = n.lastIndexOf(".");
        n = i > 0 ? n.slice(0, i) : "";
      }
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

  // 12-26 デバッグ部屋の音の確認用：ファイルを名前で直接鳴らす（場面の表を通さない。間引きもしない）
  function playFile(file) {
    if (!file) return;
    unlock();
    if (!ctx) return;
    load(file).then(function (buf) { var s = ctx.createBufferSource(); s.buffer = buf; s.connect(gain); s.start(0); }, function () { /* そのまま */ });
  }
  function setSet(v) { set = v === "oto" ? "oto" : "old"; try { localStorage.setItem(SET_STORE, set); } catch (e) { /* そのまま */ } if (ctx) preload(); }

  return { play: play, unlock: unlock, setOn: setOn, isOn: function () { return on; }, fileOf: fileOf, playFile: playFile, setSet: setSet, getSet: function () { return set; } };
})();
