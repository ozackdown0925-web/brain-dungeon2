// 平原の床を「タイル＋重ねる層」で描いた絵を、今の絵と見比べる道具（12-13、道筋の表 B2 のつづき）
// 使い方: node tools/plain-tiles.js [ステージ plain/snowwall/snow] [画像を出すフォルダ]
//   1) 層なし（タイルだけ）の絵で、同じかぎ（草と土の角4つ＋4マスごとの位置）のタイルがドット単位で同じかを調べる
//   2) 今の絵／タイル＋重ねる層 をならべた画像 plain-tiles.png を作る。Playwright を使う。
"use strict";
var fs = require("fs"), path = require("path"), os = require("os");
var STG = process.argv[2] || "plain";   // plain / snowwall / snow
var OUT = process.argv[3] || path.join(__dirname, "..", "tiles");
var html = fs.readFileSync(path.join(__dirname, "..", "prototype", "terrain", "terrain.html"), "utf8");
var hook = "window.__pt = function (m) { STAGE = \"" + STG + "\"; TERRAIN = \"mount3\"; PTILE = m; buildRoom(46); roomCv = null; drawRoom(); var ks = []; for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var ok = true; for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) { var q = MAP[r + a]; if (!q || q.charAt(c + b) !== \".\") ok = false; } ks.push(ok ? \"\" + (typeof TGC === \"undefined\" ? 0 : 0) : null); } return { img: roomCv.toDataURL(), map: MAP }; };\n  function drawRoom() {";
var tmp = path.join(os.tmpdir(), "plain-tiles-src.html");
fs.writeFileSync(tmp, html.replace("  function drawRoom() {", hook));
(async function () {
  var b = await require("playwright").chromium.launch();
  var p = await b.newPage({ viewport: { width: 1200, height: 800 } });
  var errs = []; p.on("pageerror", function (e) { errs.push(e.message); });
  await p.goto("file://" + tmp); await p.waitForTimeout(1200);
  var R0 = await p.evaluate(function () { return window.__pt(0); });
  var R1 = await p.evaluate(function () { return window.__pt(1); });
  var R2 = await p.evaluate(function () { return window.__pt(2); });
  var res = await p.evaluate(function (a) {
    function load(u) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.src = u; }); }
    return Promise.all([load(a.i0), load(a.i1), load(a.i2)]).then(function (L) {
      var w = L[0].width, h = L[0].height, M = a.map, T = 16;
      var c2 = document.createElement("canvas"); c2.width = w; c2.height = h; var g2 = c2.getContext("2d"); g2.drawImage(L[2], 0, 0);
      // タイルだけの絵で：ドットが同じタイルを、4マスごとの位置でまとめる（中身が同じなら、そのタイル1枚で何か所にも使える）
      var groups = {}, interior = 0;
      for (var r = 1; r < M.length - 1; r++) for (var c = 1; c < M[0].length - 1; c++) {
        var ok = true; for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) { var q = M[r + dr]; if (!q || q.charAt(c + dc) !== ".") ok = false; }
        if (!ok) continue; interior++;
        var d = g2.getImageData(c * T, r * T, T, T).data, hh = 0; for (var i = 0; i < d.length; i++) hh = (hh * 31 + d[i]) >>> 0;
        groups[hh] = (groups[hh] || 0) + 1;
      }
      var uniq = Object.keys(groups).length;
      var sx = 176, sy = 112, cw = 224, ch = 144, Z = 3, pad = 12, headH = 26;
      var W2 = Math.max(w * 2 + pad * 3, cw * Z * 2 + pad * 3), H2 = headH + h + pad * 2 + headH + ch * Z + pad;
      var cv = document.createElement("canvas"); cv.width = W2; cv.height = H2;
      var g = cv.getContext("2d"); g.imageSmoothingEnabled = false; g.fillStyle = "#1b1d26"; g.fillRect(0, 0, W2, H2);
      g.font = "bold 16px sans-serif"; g.fillStyle = "#ffe08a";
      g.fillText("今の描き方", pad, 19); g.fillText("タイル＋重ねる層", pad * 2 + w, 19);
      g.drawImage(L[0], pad, headH); g.drawImage(L[1], pad * 2 + w, headH);
      g.strokeStyle = "#ff5a5a"; g.lineWidth = 2; g.strokeRect(pad + sx, headH + sy, cw, ch); g.strokeRect(pad * 2 + w + sx, headH + sy, cw, ch);
      var y2 = headH + h + pad * 2;
      g.fillStyle = "#ffe08a"; g.fillText("今の描き方（赤わくを3倍）", pad, y2 + 18); g.fillText("タイル＋重ねる層（赤わくを3倍）", pad * 2 + cw * Z, y2 + 18);
      g.drawImage(L[0], sx, sy, cw, ch, pad, y2 + headH, cw * Z, ch * Z);
      g.drawImage(L[1], sx, sy, cw, ch, pad * 2 + cw * Z, y2 + headH, cw * Z, ch * Z);
      return { png: cv.toDataURL("image/png"), interior: interior, uniq: uniq };
    });
  }, { i0: R0.img, i1: R1.img, i2: R2.img, map: R2.map });
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "floor-tiles-" + STG + ".png"), Buffer.from(res.png.split(",")[1], "base64"));
  console.log("床のまん中のタイル " + res.interior + " こ → ちがう絵は " + res.uniq + " 枚（タイルだけの絵）");
  if (errs.length) console.log("ページのエラー: " + errs.join(" / "));
  await b.close();
})();
