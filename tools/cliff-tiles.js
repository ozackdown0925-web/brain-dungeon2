// 雪山の崖の部屋を「タイル＋重ねる層」で描いた絵を、今の絵と見比べる道具（12-15、道筋の表 B2 のしめくくり）
// 使い方: node tools/cliff-tiles.js [ステージ snowwall/plain] [画像を出すフォルダ]（12-16 平原も）
//   1) タイルだけ（重ねる層なし）の絵を16ドットのマスに切り、ドットまで同じマスをまとめて「ちがう絵が何枚あるか」を数える
//      （上の面・崖の面・床 に分けて数える。柱 o のマスは上に別の絵をのせるので数えない）
//   2) 今の描き方／タイル＋重ねる層 をならべた画像 cliff-tiles-snowwall.png を作る。Playwright を使う。
"use strict";
var fs = require("fs"), path = require("path"), os = require("os");
var STG = process.argv[2] || "snowwall";
var OUT = process.argv[3] || path.join(__dirname, "..", "tiles");
var html = fs.readFileSync(path.join(__dirname, "..", "prototype", "terrain", "terrain.html"), "utf8");
var hook = "window.__ct = function (m) { STAGE = \"" + STG + "\"; TERRAIN = \"mount3\"; PTILE = m; buildRoom(46); roomCv = null; var t0 = performance.now(); drawRoom(); return { img: roomCv.toDataURL(), map: MAP, ms: Math.round(performance.now() - t0) }; };\n  function drawRoom() {";
var tmp = path.join(os.tmpdir(), "cliff-tiles-src.html");
fs.writeFileSync(tmp, html.replace("  function drawRoom() {", hook));
(async function () {
  var b = await require("playwright").chromium.launch();
  var p = await b.newPage({ viewport: { width: 1200, height: 800 } });
  var errs = []; p.on("pageerror", function (e) { errs.push(e.message); });
  await p.goto("file://" + tmp); await p.waitForTimeout(1200);
  var R0 = await p.evaluate(function () { return window.__ct(0); });
  var R1 = await p.evaluate(function () { return window.__ct(1); });
  var R2 = await p.evaluate(function () { return window.__ct(2); });
  var res = await p.evaluate(function (a) {
    function load(u) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.src = u; }); }
    return Promise.all([load(a.i0), load(a.i1), load(a.i2)]).then(function (L) {
      var w = L[0].width, h = L[0].height, M = a.map, T = 16;
      function count(im) {
        var c2 = document.createElement("canvas"); c2.width = w; c2.height = h; var g2 = c2.getContext("2d"); g2.drawImage(im, 0, 0);
        var G = { top: {}, face: {}, floor: {}, low: {} }, N = { top: 0, face: 0, floor: 0, low: 0 };
        for (var r = 0; r < M.length; r++) for (var c = 0; c < M[0].length; c++) {
          var ch = M[r].charAt(c); if (ch === "o") continue;
          var kind = ch === "." ? "floor" : ch === "~" ? "low" : ((M[r + 1] && M[r + 1].charAt(c) !== "#") || (M[r + 2] && M[r + 2].charAt(c) !== "#") ? "face" : "top");
          var d = g2.getImageData(c * T, r * T, T, T).data, hh = 0; for (var i = 0; i < d.length; i++) hh = (hh * 31 + d[i]) >>> 0;
          G[kind][hh] = 1; N[kind]++;
        }
        return { top: Object.keys(G.top).length, face: Object.keys(G.face).length, floor: Object.keys(G.floor).length, low: Object.keys(G.low).length, n: N };
      }
      var u0 = count(L[0]), u2 = count(L[2]);
      var sx = 32, sy = 32, cw = 256, ch = 160, Z = 3, pad = 12, headH = 26;
      var W2 = Math.max(w * 2 + pad * 3, cw * Z * 2 + pad * 3), H2 = headH + h + pad * 2 + headH + ch * Z + pad;
      var cv = document.createElement("canvas"); cv.width = W2; cv.height = H2;
      var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.fillStyle = "#1b1d26"; g.fillRect(0, 0, W2, H2);
      g.font = "bold 16px sans-serif"; g.fillStyle = "#ffe08a";
      g.fillText("今の描き方（崖の絵は場所ごとに全部ちがう）", pad, 19); g.fillText("タイル＋重ねる層（崖も4マスでくり返す）", pad * 2 + w, 19);
      g.drawImage(L[0], pad, headH); g.drawImage(L[1], pad * 2 + w, headH);
      g.strokeStyle = "#ff5a5a"; g.lineWidth = 2; g.strokeRect(pad + sx, headH + sy, cw, ch); g.strokeRect(pad * 2 + w + sx, headH + sy, cw, ch);
      var y2 = headH + h + pad * 2;
      g.fillStyle = "#ffe08a"; g.fillText("今の描き方（赤わくを3倍）", pad, y2 + 18); g.fillText("タイル＋重ねる層（赤わくを3倍）", pad * 2 + cw * Z, y2 + 18);
      g.drawImage(L[0], sx, sy, cw, ch, pad, y2 + headH, cw * Z, ch * Z);
      g.drawImage(L[1], sx, sy, cw, ch, pad * 2 + cw * Z, y2 + headH, cw * Z, ch * Z);
      return { png: cv.toDataURL("image/png"), u0: u0, u2: u2 };
    });
  }, { i0: R0.img, i1: R1.img, i2: R2.img, map: R2.map });
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "cliff-tiles-" + STG + ".png"), Buffer.from(res.png.split(",")[1], "base64"));
  function line(nm, u) { return nm + ": 上の面 " + u.top + "/" + u.n.top + "・崖の面 " + u.face + "/" + u.n.face + "・床 " + u.floor + "/" + u.n.floor + (u.n.low ? "・下の段 " + u.low + "/" + u.n.low : "") + "（ちがう絵/マスの数）"; }
  console.log(line("今の描き方", res.u0));
  console.log(line("タイルだけ", res.u2));
  console.log("描く時間 ms: 今 " + R0.ms + " / タイル+層 " + R1.ms + " / タイルだけ " + R2.ms);
  if (errs.length) console.log("ページのエラー: " + errs.join(" / "));
  await b.close();
})();
