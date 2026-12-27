// 曲（BGM）を鳴らすしくみ（2026-12-24）。前作 brain-dungeon の js/game/sound.js の BGM の部分をもとにした。
// 使い方：BGM.play("title")。曲は頭から最後までをくり返す。BGM.play("") で止める。
// 曲の割り当ては下の BGM_MAP。曲は保護者が Suno で作ったもの（sound/README.md）。
// 決まり（2026-12-24）：ダンジョンの中は同じ曲のまま。ボス・ネームド・幹部の戦いだけ、それぞれ別の曲に変わる。
var BGM_MAP = {
  "title":   "bgm_title.mp3",     // タイトル「旅立ちのうた」
  "general": "bgm_general.mp3",   // 幹部との戦い「解放への闘い」
  "boss":    "bgm_boss.mp3",      // ボス戦「強敵との闘い」
  "named":   "bgm_named.mp3",     // ネームドとの戦い「強襲」
  "forest":  "bgm_forest.mp3",    // 森のダンジョン「静かな森の中で」
  "cave":    "bgm_cave.mp3",      // 洞窟のダンジョン「暗穴の探索」
  "fort":    "bgm_fort.mp3",      // 砦のダンジョン「古の砦」
  "plain":   "bgm_plain.mp3",     // 平原のダンジョン「平野を行く」
  "town":    "bgm_town.mp3",      // 村「村の情景」
  "temple":  "bgm_temple.mp3",    // 霧の神殿「霧の神殿」
  "world":   "bgm_world.mp3",     // 地図「外の世界へ」
  "trial":   "bgm_trial.mp3"      // 光の祭壇で問題を解くあいだ「知恵の試練」
};
// 音楽の間（神殿の曲のギャラリー）に出す順と、曲名・流れる場面（2026-12-24）
var BGM_LIST = [
  { id: "title",   name: "旅立ちのうた",   where: "タイトル" },
  { id: "town",    name: "村の情景",       where: "村" },
  { id: "temple",  name: "霧の神殿",       where: "霧の神殿" },
  { id: "trial",   name: "知恵の試練",     where: "光の祭壇（問題を解くあいだ）" },
  { id: "world",   name: "外の世界へ",     where: "地図" },
  { id: "forest",  name: "静かな森の中で", where: "森のダンジョン" },
  { id: "cave",    name: "暗穴の探索",     where: "洞窟のダンジョン" },
  { id: "fort",    name: "古の砦",         where: "砦のダンジョン" },
  { id: "plain",   name: "平野を行く",     where: "平原のダンジョン" },
  { id: "named",   name: "強襲",           where: "ネームドとの戦い" },
  { id: "boss",    name: "強敵との闘い",   where: "ボスとの戦い" },
  { id: "general", name: "解放への闘い",   where: "幹部との戦い" }
];
var BGM = (function () {
  "use strict";
  var DIR = (function () {
    var s = document.currentScript, src = s && s.src ? s.src : "";
    return src ? src.replace(/[^\/]*$/, "") + "bgm/" : "sound/bgm/";
  })();
  var STORE = "bd2-bgm", VOL = 0.45;
  var ctx = null, gain = null, src = null, now = "", want = "", buffers = {}, loading = {};
  var on = true;
  try { on = localStorage.getItem(STORE) !== "off"; } catch (e) { /* そのまま */ }

  function unlock() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { ctx = null; return; }
      gain = ctx.createGain(); gain.gain.value = VOL; gain.connect(ctx.destination);
      try { var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) { /* そのまま */ }
    }
    if (ctx.state === "suspended" && ctx.resume) ctx.resume();
    if (want && !src) start(want);
  }
  ["pointerdown", "touchstart", "touchend", "click", "keydown"].forEach(function (ev) { document.addEventListener(ev, unlock, true); });
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) { if (ctx.suspend) ctx.suspend(); } else { if (ctx.resume) ctx.resume(); if (want && !src) start(want); }
  });

  // ページを離れるときは止める（iPad の Safari は前のページを覚えておくので、もどる・進むで曲が2重になることがある。12-26）
  window.addEventListener("pagehide", function () { stop(); if (ctx && ctx.suspend) ctx.suspend(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted && ctx) { if (ctx.resume) ctx.resume(); if (want && !src) start(want); } });

  function load(file) {
    if (buffers[file]) return Promise.resolve(buffers[file]);
    if (loading[file]) return loading[file];
    loading[file] = fetch(DIR + file).then(function (r) { if (!r.ok) throw new Error("no file"); return r.arrayBuffer(); })
      .then(function (data) { return new Promise(function (ok, ng) { ctx.decodeAudioData(data, ok, ng); }); })
      .then(function (buf) { buffers[file] = buf; return buf; }, function (e) { delete loading[file]; throw e; });
    return loading[file];
  }
  function stop() { if (src) { try { src.stop(0); } catch (e) { /* そのまま */ } src = null; } now = ""; }
  function start(name) {
    if (!ctx || !on) return;
    var file = BGM_MAP[name];
    if (!file) return;
    now = name;
    load(file).then(function (buf) {
      if (want !== name || src || !on || document.hidden) return;
      var s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(gain); s.start(0);
      src = s;
    }, function () { now = ""; });
  }
  function play(name) {
    want = name || "";
    if (want === now && src) return;
    stop();
    if (want) start(want);
  }
  // 場所を移るとき（12-27 保護者「まずちゃんと止めて、必要ならフェードアウト」）：ms かけて音を小さくしてから止める
  function fadeOut(ms, done) {
    want = "";
    if (!src || !ctx || !gain) { stop(); if (done) done(); return; }
    var t = ctx.currentTime;
    try { gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + ms / 1000); } catch (e) { /* そのまま */ }
    setTimeout(function () { stop(); if (gain) gain.gain.value = VOL; if (done) done(); }, ms);
  }
  // 曲を先に読みこむ（ロード画面のあいだに。読めたら ok、読めない・音なしでも ok）
  function preload(name) {
    var file = BGM_MAP[name];
    if (!file || !ctx || !on) return Promise.resolve();
    return load(file).then(function () {}, function () {});
  }
  function setOn(v) { on = !!v; try { localStorage.setItem(STORE, on ? "on" : "off"); } catch (e) { /* そのまま */ } if (on) { unlock(); if (want) start(want); } else stop(); }

  return { play: play, fadeOut: fadeOut, preload: preload, unlock: unlock, setOn: setOn, isOn: function () { return on; }, playing: function () { return src ? now : ""; } };
})();
