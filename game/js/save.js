// セーブ。iPad の中（localStorage）に置き、つながっていれば前作の GAS（スプレッドシートの「BD2セーブ」）にも送る（2027-01-01、R1-5）。
// 送るのは区切り（write）のたび。つながらないときは iPad の中だけで続け、次に送れたときに送る。
var BD = window.BD || (window.BD = {});
BD.Save = (function () {
  "use strict";
  // セーブは3つ（12-26 保護者：子ども・保護者それぞれ3つ。タイトルで選ぶ）。1つ目は前からの "bd2-save" のまま
  var slot = 1, data = null;
  try { slot = parseInt(localStorage.getItem("bd2-slot"), 10) || 1; } catch (e) { slot = 1; }
  function key(n) { return n === 1 ? "bd2-save" : "bd2-save-" + n; }
  var KEY = key(slot);
  function use(n) { slot = n; KEY = key(n); data = null; try { localStorage.setItem("bd2-slot", String(n)); } catch (e) { /* なし */ } }
  function raw(n) { try { return localStorage.getItem(key(n)); } catch (e) { return null; } }
  function parse(txt) { if (!txt) return null; try { return BD.State.upgrade(JSON.parse(txt)); } catch (e) { return null; } }
  // ほかのセーブの中身をのぞく（タイトルの一覧用。いまのセーブは変えない）
  function peek(n) { return parse(raw(n)); }

  function load() { data = parse(raw(slot)); return data; }
  function has() { return !!(data || load()); }
  function get() { return data || load(); }
  function start(mode) { data = BD.State.fresh(); data.mode = mode || "play"; write(); return data; }
  // 区切り（村にもどる・冒険を終える）で呼ぶ
  function write() {
    if (!data) return;
    data.saved = new Date().toISOString();
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* いっぱいのとき */ }
    dirty(slot);
  }
  function erase() { data = null; try { localStorage.removeItem(KEY); } catch (e) { /* なし */ } }

  // ---------- GAS との行き来 ----------
  // bd2-sync：{ player（つないだプレイヤー）, rev: {枠: GAS にある版}, dirty: {枠: まだ送っていない} }
  function meta() {
    var m = null; try { m = JSON.parse(localStorage.getItem("bd2-sync") || "null"); } catch (e) { m = null; }
    if (!m || typeof m !== "object") m = {};
    if (!m.rev) m.rev = {}; if (!m.dirty) m.dirty = {};
    return m;
  }
  function setMeta(m) { try { localStorage.setItem("bd2-sync", JSON.stringify(m)); } catch (e) { /* なし */ } }
  var timers = {}, busy = {}, again = {};
  function dirty(n) {
    var m = meta(); m.dirty[n] = (m.dirty[n] || 0) + 1; setMeta(m);
    if (!BD.Net || !BD.Net.ready()) return;
    clearTimeout(timers[n]);
    timers[n] = setTimeout(function () { push(n); }, 800);
  }
  function push(n) {
    if (!BD.Net || !BD.Net.ready()) return Promise.resolve(false);
    if (busy[n]) { again[n] = true; return busy[n]; }
    var txt = raw(n), m = meta(), mark = m.dirty[n] || 0;
    if (!txt || !mark) return Promise.resolve(true);
    busy[n] = BD.Net.call("bd2Save", { n: n, data: txt, base: m.rev[n] || 0 }).then(function (r) {
      busy[n] = null;
      if (r.conflict) return settle(n);
      var m2 = meta(); m2.rev[n] = r.rev;
      if ((m2.dirty[n] || 0) === mark) m2.dirty[n] = 0;   // 送っているあいだに書いたら、もう一度
      setMeta(m2);
      if (again[n] || m2.dirty[n]) { again[n] = false; return push(n); }
      return true;
    }, function () { busy[n] = null; again[n] = false; return false; });
    return busy[n];
  }
  // 別の端末が先に送っていた：新しいほうを残す
  function settle(n) {
    return BD.Net.call("bd2Slots", {}).then(function (r) {
      var sv = r.slots[n - 1], mine = peek(n), theirs = sv && sv.data ? parse(sv.data) : null;
      var m = meta();
      if (theirs && (!mine || String(theirs.saved || "") > String(mine.saved || ""))) { adopt(n, sv, m); setMeta(m); return true; }
      return BD.Net.call("bd2Save", { n: n, data: raw(n), force: true }).then(function (w) {
        var m2 = meta(); m2.rev[n] = w.rev; m2.dirty[n] = 0; setMeta(m2); return true;
      });
    }).catch(function () { return false; });
  }
  function adopt(n, sv, m) {
    try { localStorage.setItem(key(n), sv.data); } catch (e) { /* なし */ }
    m.rev[n] = sv.rev; m.dirty[n] = 0;
    if (n === slot) data = null;
  }
  // タイトルを開いたとき：GAS の3つの枠とそろえる。もどり値 Promise（つながったら true）
  function sync() {
    if (!BD.Net || !BD.Net.ready()) return Promise.resolve(false);
    return BD.Net.call("bd2Slots", {}).then(function (r) {
      var m = meta(), i;
      if (m.player && m.player !== r.player) {   // 別のプレイヤーの鍵になった：この端末のセーブは使わない
        for (i = 1; i <= 3; i++) { try { localStorage.removeItem(key(i)); } catch (e) { /* なし */ } }
        m = { rev: {}, dirty: {} }; data = null;
      }
      m.player = r.player;
      var todo = [];
      for (i = 1; i <= 3; i++) {
        var sv = r.slots[i - 1] || {}, has = !!raw(i);
        if (m.dirty[i] && has) todo.push(i);
        else if (sv.data && (sv.rev || 0) !== (m.rev[i] || 0)) adopt(i, sv, m);
        else if (sv.data && !has) adopt(i, sv, m);
        else if (!sv.data && has) { m.dirty[i] = 1; m.rev[i] = 0; todo.push(i); }
      }
      setMeta(m);
      return Promise.all(todo.map(push)).then(function () { return true; });
    }, function () { return false; });
  }
  function player() { return meta().player || ""; }

  return { load: load, has: has, get: get, start: start, write: write, erase: erase, use: use, peek: peek,
    slot: function () { return slot; }, N: 3, sync: sync, player: player, push: push };
})();
