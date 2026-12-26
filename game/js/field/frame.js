// ダンジョンの中身（部屋・地形・戦闘）は、いまは崖の部屋の試作をそのまま枠（iframe）に入れて使う（12-24 ユーザー：
// 「前倒しして今の試作のレベルまで」）。地形・戦闘のファイルに分けて本体へ写すのは、そのあと少しずつ（判断 G1）。
// ここは play/flow.js（12-11〜12-18 の版）の hookFrame・fixFrame・sharpText と、play/dungeon.html の時計の読み取りを写したもの。
var BD = window.BD || (window.BD = {});
BD.Frame = (function () {
  "use strict";
  // 試作のいまの版（新しい版の名前にしたらここを直す）
  var SRC = "prototype/terrain/live/terrain-live-1211.html?v=1227u";

  function doc(frame) { var d = null; try { d = frame.contentDocument; } catch (e) { d = null; } return d; }

  // 枠の中の試作のボタンを、外から拾う（試作のファイルは直さずに、つなぐため）
  function hook(frame, fn) {
    frame.addEventListener("load", function () {
      var d = doc(frame);
      if (!d || !d.body) return;
      d.addEventListener("click", function (ev) {
        var t = ev.target, b = t && t.closest ? t.closest("[data-act]") : null;
        if (b) fn(b.getAttribute("data-act"));
      }, true);
    });
  }
  // iPad の Safari が横向きで文字を大きくしないようにする
  function fixText(frame) {
    frame.addEventListener("load", function () {
      var d = doc(frame);
      if (!d || !d.head) return;
      var st = d.createElement("style"); st.textContent = "html{-webkit-text-size-adjust:100%;text-size-adjust:100%}"; d.head.appendChild(st);
    });
  }
  // 試作は 480 ドットの canvas に文字も描くので、拡大するとぼやける。文字だけ画面の細かさの重ねの canvas（#fxl）に描きなおす（12-11）
  function bigFont(font) {
    return font.replace(/(\d+(?:\.\d+)?)px/, function (a, n) {
      n = parseFloat(n);
      var r = /monospace/.test(font) && n <= 9 ? 1.65 : n <= 7 ? 1.4 : n <= 8 ? 1.3 : n <= 10 ? 1.25 : n <= 15 ? 1.15 : 1.1;
      return (Math.round(n * r * 2) / 2) + "px";
    });
  }
  function sharpText(frame) {
    frame.addEventListener("load", function () {
      var d = doc(frame);
      if (!d) return;
      var tries = 0;
      (function go() {
        var cv = d.getElementById("screen"), fl = d.getElementById("fxl");
        if (!cv || !fl) { if (++tries < 40) setTimeout(go, 100); return; }
        var c = cv.getContext("2d"), f = fl.getContext("2d");
        if (!c.getTransform || c.__sharp) return;
        c.__sharp = true;
        var mt = c.measureText;
        c.measureText = function (t) { var o = c.font; c.font = bigFont(o); var r = mt.call(c, t); c.font = o; return r; };
        c.fillText = function (t, x, y, mw) {
          if (/EXP/.test(String(t)) && /monospace/.test(c.font)) return;
          var k = fl.width / cv.width, m = c.getTransform();
          f.save();
          f.setTransform(m.a * k, m.b * k, m.c * k, m.d * k, m.e * k, m.f * k);
          f.font = bigFont(c.font); f.fillStyle = c.fillStyle; f.textAlign = c.textAlign; f.textBaseline = c.textBaseline;
          f.globalAlpha = c.globalAlpha; f.globalCompositeOperation = "source-over";
          if (mw === undefined) f.fillText(t, x, y); else f.fillText(t, x, y, mw);
          f.restore();
        };
      })();
    });
  }
  // 試作の時計（「のこり 5:00」。メニュー中は止まる）が進んだ分を返す道具。読めないときは null（ふつうの時計を使う）
  function clock(frame) {
    var prev = null, tEl = null;
    return function () {
      var d = doc(frame), b = d && d.querySelector("#timer b");
      if (!b) return null;
      if (!tEl) {   // 試作の「のこり」の所に、本体ののこり時間を出す
        var st = d.createElement("style");
        st.textContent = "#timer b{display:none!important}#timer i{display:block;font-style:normal;font-size:20px;color:var(--fg);font-variant-numeric:tabular-nums}.ov #timer i{font-size:16px}";
        d.head.appendChild(st); tEl = d.createElement("i"); b.parentNode.appendChild(tEl);
      }
      var p = b.textContent.split(":"), v = (+p[0]) * 60 + (+p[1]), dv = 0;
      if (prev !== null) { dv = prev - v; if (dv < 0) dv += 300; if (dv >= 10) dv = 0; }
      prev = v;
      return { used: dv, show: function (txt, red) { tEl.textContent = txt; tEl.style.color = red ? "#ff7b7b" : ""; } };
    };
  }
  return { SRC: SRC, hook: hook, fixText: fixText, sharpText: sharpText, clock: clock };
})();
