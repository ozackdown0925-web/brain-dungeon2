// セーブ。いまは iPad の中（localStorage）だけ。1月17日（ロードマップ R1-5）に前作の GAS へも送る形にする。
var BD = window.BD || (window.BD = {});
BD.Save = (function () {
  "use strict";
  var KEY = "bd2-save";
  var data = null;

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
  function start() { data = BD.State.fresh(); write(); return data; }
  // 区切り（村にもどる・冒険を終える）で呼ぶ
  function write() {
    if (!data) return;
    data.saved = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* いっぱいのとき */ }
  }
  function erase() { data = null; try { localStorage.removeItem(KEY); } catch (e) { /* なし */ } }
  return { load: load, has: has, get: get, start: start, write: write, erase: erase };
})();
