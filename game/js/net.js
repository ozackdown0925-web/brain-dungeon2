// 前作の GAS（データの窓口）とのやりとり（2027-01-01、ロードマップ R1-5。G2＝前作と同じスプレッドシート）。
// 前作 brain-dungeon の js/api.js の call を写して小さくした（POST は text/plain・中身は JSON・鍵はこのブラウザの中だけ）。
// URL と鍵はコードに書かない。この端末で入れたもの（bd2-gas-url・bd2-key）か、同じ端末で前作に入れたものを使う。
var BD = window.BD || (window.BD = {});
BD.Net = (function () {
  "use strict";
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function set(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { /* なし */ } }
  function url() { return get("bd2-gas-url") || get("bd-gas-url"); }
  function key() { return get("bd2-key") || get("bd-key-player"); }
  // claude.ai の試しのページではつながない（端末の中だけ）
  function ready() { return !BD.TRY && !!(url() && key()); }
  function fail(msg, kind) { var e = new Error(msg); e.kind = kind; return e; }

  function call(action, params, opt) {
    var body = {}, src = params || {};
    Object.keys(src).forEach(function (k) { body[k] = src[k]; });
    body.action = action; body.key = (opt && opt.key) || key();
    var u = (opt && opt.url) || url();
    if (!u) return Promise.reject(fail("no url", "server"));
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 30000) : 0;
    return fetch(u, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body),
      redirect: "follow",
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw fail("status " + res.status, "network");
      return res.json().catch(function () { throw fail("bad json", "network"); });
    }, function () {
      clearTimeout(timer);
      throw fail("network", "network");
    }).then(function (data) {
      if (!data || data.error) {
        var m = data && data.error ? String(data.error) : "empty";
        throw fail(m, m === "forbidden" ? "forbidden" : "server");
      }
      return data;
    });
  }
  // つなぎ先を入れる（タイトルの「つなぐ」から）。鍵が使えるか確かめてから覚える
  function connect(u, k) {
    return call("bd2Slots", {}, { url: u, key: k }).then(function (r) {
      set("bd2-gas-url", u); set("bd2-key", k);
      return r;
    });
  }
  return { ready: ready, call: call, connect: connect, hasUrl: function () { return !!url(); } };
})();
