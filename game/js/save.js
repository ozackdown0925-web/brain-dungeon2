// セーブ。いまは iPad の中（localStorage）だけ。1月17日（ロードマップ R1-5）に前作の GAS へも送る形にする。
var BD = window.BD || (window.BD = {});
BD.Save = (function () {
  "use strict";
  // セーブは3つ（12-26 保護者：子ども・保護者それぞれ3つ。タイトルで選ぶ）。1つ目は前からの "bd2-save" のまま
  var slot = 1, data = null;
  try { slot = parseInt(localStorage.getItem("bd2-slot"), 10) || 1; } catch (e) { slot = 1; }
  function key(n) { return n === 1 ? "bd2-save" : "bd2-save-" + n; }
  var KEY = key(slot);
  function use(n) { slot = n; KEY = key(n); data = null; try { localStorage.setItem("bd2-slot", String(n)); } catch (e) { /* なし */ } }
  // ほかのセーブの中身をのぞく（タイトルの一覧用。いまのセーブは変えない）
  function peek(n) {
    var raw = null; try { raw = localStorage.getItem(key(n)); } catch (e) { raw = null; }
    if (!raw) return null;
    try { return BD.State.upgrade(JSON.parse(raw)); } catch (e) { return null; }
  }

  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { /* 読めないときは新しく */ }
    var s = null;
    if (raw) { try { s = JSON.parse(raw); } catch (e) { s = null; } }
    data = s ? BD.State.upgrade(s) : null;
    return data;
  }
  function has() { return !!(data || load()); }
  function get() { return data || load(); }
  function start(mode) { data = BD.State.fresh(); data.mode = mode || "play"; write(); return data; }
  // 区切り（村にもどる・冒険を終える）で呼ぶ
  function write() {
    if (!data) return;
    data.saved = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* いっぱいのとき */ }
  }
  function erase() { data = null; try { localStorage.removeItem(KEY); } catch (e) { /* なし */ } }
  return { load: load, has: has, get: get, start: start, write: write, erase: erase, use: use, peek: peek, slot: function () { return slot; }, N: 3 };
})();
