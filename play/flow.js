// つなげた試作（街 → 地図 → 神殿・ダンジョン → 街）で、ページのあいだで持ち回る仮の記録。
// iPadOS 16.7 の Safari で動くよう、新しい構文は使わない。
(function () {
  // 入口（../index.html）の合言葉を通っていなければ入口へ
  var GATE_HASH = "e095ae863f2bbfae496292bd0d8a271f740a69edf5331db1340cd13672803607";
  var g = null; try { g = localStorage.getItem("bd2-gate"); } catch (e) {}
  if (g !== GATE_HASH) { location.replace("../index.html"); return; }

  var KEY = "bd2-play";
  var ORB = {
    gold:   { name: "金のオーブ",   add: 2, col: "#f2c14e" },
    silver: { name: "銀のオーブ",   add: 1, col: "#d8dde8" },
    bronze: { name: "銅のオーブ",   add: 0, col: "#d08a52" }
  };
  function load() {
    var s = null; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!s) s = {};
    if (!s.orbs) s.orbs = [];          // ["gold","bronze",...]（ためておける）
    if (!s.orbs.length) s.orbs.push("bronze");   // 12-12 デバッグ：オーブが1つもなければ銅を1つ持たせる（神殿を通らずにダンジョンを試せる）
    if (s.gold == null) s.gold = 1250;
    if (s.talked == null) s.talked = false;
    if (s.cleared == null) s.cleared = false;
    if (s.region == null) s.region = 1;
    return s;
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  // 枠の中に入れた試作のボタンを、外から拾う（試作のファイルは直さずに、つなぐため）
  function hookFrame(frame, fn) {
    function tryHook() {
      var d = null; try { d = frame.contentDocument; } catch (e) {}
      if (!d || !d.body) return;
      d.addEventListener("click", function (ev) { fn(ev.target, d); }, true);
    }
    frame.addEventListener("load", tryHook);
  }
  // 枠の中の試作でも、iPad の Safari が横向きで文字を大きくしないようにする
  function fixFrame(frame) {
    frame.addEventListener("load", function () {
      var d = null; try { d = frame.contentDocument; } catch (e) {}
      if (!d || !d.head) return;
      var st = d.createElement("style"); st.textContent = "html{-webkit-text-size-adjust:100%;text-size-adjust:100%}"; d.head.appendChild(st);
    });
  }

  // 戦闘の試作は、ゲームの絵を 480 ドットの canvas に描いて拡大している。文字も同じ canvas に描くので、
  // 拡大されてぼやける。文字だけを、画面の細かさで描く重ねの canvas（#fxl。毎コマのはじめに消される）に描きなおす。
  // 試作のファイルは直さず、枠の外から差しかえる（12-11 ユーザー「戦闘中だけ文字がぼやける」）
  // 試作の文字の大きさ（480ドットの画面での px）を、読みやすい大きさにする
  function bigFont(font) {
    return font.replace(/(\d+(?:\.\d+)?)px/, function (a, n) {
      n = parseFloat(n);
      var r = /monospace/.test(font) && n <= 9 ? 1.65 : n <= 7 ? 1.4 : n <= 8 ? 1.3 : n <= 10 ? 1.25 : n <= 15 ? 1.15 : 1.1;
      return (Math.round(n * r * 2) / 2) + "px";
    });
  }

  function sharpText(frame) {
    frame.addEventListener("load", function () {
      var w = null, d = null; try { w = frame.contentWindow; d = frame.contentDocument; } catch (e) {}
      if (!w || !d) return;
      var tries = 0;
      (function hook() {
        var cv = d.getElementById("screen"), fl = d.getElementById("fxl");
        if (!cv || !fl) { if (++tries < 40) setTimeout(hook, 100); return; }
        var c = cv.getContext("2d"), f = fl.getContext("2d");
        if (!c.getTransform || c.__sharp) return;
        c.__sharp = true;
        var mt = c.measureText;
        // 文字を大きくする（ダメージの数字はとくに大きく）。枠の幅も合うように、はかるときも同じ大きさで
        c.measureText = function (t) {
          var o = c.font; c.font = bigFont(o);
          var r = mt.call(c, t); c.font = o; return r;
        };
        c.fillText = function (t, x, y, mw) {
          // 試作は「+EXP +G」の影を、まちがえてダメージ用の大きい字で1回描いている。大きくすると目立つので描かない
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

  window.BD = {
    ORB: ORB,
    load: load,
    save: save,
    hookFrame: hookFrame,
    fixFrame: fixFrame,
    sharpText: sharpText,
    go: function (page) { location.href = page; },
    // ファストトラベル（霧の神殿・鍛冶屋）で、どこから来たか（'town' か 'map'）を覚える
    setFrom: function (w) { try { sessionStorage.setItem("bd2-from", w); } catch (e) {} },
    from: function () { var w = null; try { w = sessionStorage.getItem("bd2-from"); } catch (e) {} return w === "map" ? "map" : "town"; },
    backPage: function () { return BD.from() === "map" ? "town.html?map=1" : "town.html?back=1"; },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
})();
