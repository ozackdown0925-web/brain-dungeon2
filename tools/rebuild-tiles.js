// タイルで組み直した部屋と、直接描いた部屋を見比べる道具（道筋の表 B2、2026-12-12）
// 使い方: node tools/rebuild-tiles.js [画像を出すフォルダ]
//   試作（prototype/terrain/terrain.html）の「地形をタイルで組む」（retile）を使い、
//   雪山・まわりが壁の部屋を 直接描いた絵／タイル（模様4こ・2こ・1こ）で描いて、
//   ならべた画像（rebuild-snowwall.png）と、ちがうドットの割合を出す。Playwright を使う。
"use strict";
var fs = require("fs"), path = require("path"), os = require("os");
var OUT = process.argv[2] || path.join(__dirname, "..", "tiles");
var SRC = path.join(__dirname, "..", "prototype", "terrain", "terrain.html");
var html = fs.readFileSync(SRC, "utf8");
var hook = "window.__rb = function (k) { STAGE = \"snowwall\"; TERRAIN = \"mount3\"; buildRoom(46); TILEV = k; roomCv = null; drawRoom(); return roomCv.toDataURL(); };\n  function drawRoom() {";
if (html.indexOf("  function drawRoom() {") < 0 || html.indexOf("function retile(") < 0) throw new Error("試作に drawRoom か retile がない");
var tmp = path.join(os.tmpdir(), "rebuild-tiles-src.html");
fs.writeFileSync(tmp, html.replace("  function drawRoom() {", hook));

(async function () {
  var b = await require("playwright").chromium.launch();
  var p = await b.newPage({ viewport: { width: 1200, height: 800 } });
  var errs = []; p.on("pageerror", function (e) { errs.push(e.message); });
  await p.goto("file://" + tmp); await p.waitForTimeout(1200);
  var imgs = {};
  for (var k of [0, 4, 2, 1]) imgs[k] = await p.evaluate(function (k) { return window.__rb(k); }, k);
  var r = await p.evaluate(function (imgs) {
    function load(u) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.src = u; }); }
    return Promise.all([0, 4, 2, 1].map(function (k) { return load(imgs[k]); })).then(function (L) {
      var w = L[0].width, h = L[0].height;
      function data(im) { var c = document.createElement("canvas"); c.width = w; c.height = h; var g = c.getContext("2d"); g.drawImage(im, 0, 0); return g.getImageData(0, 0, w, h).data; }
      var d0 = data(L[0]), diff = [];
      [1, 2, 3].forEach(function (i) { var d = data(L[i]), n = 0; for (var j = 0; j < d.length; j += 4) if (d[j] !== d0[j] || d[j + 1] !== d0[j + 1] || d[j + 2] !== d0[j + 2]) n++; diff.push(Math.round(n * 1000 / (w * h)) / 10); });
      // ならべた画像：上に全体（直接・模様4こ）、下に一部を3倍（直接・4こ・1こ）
      var sx = 176, sy = 112, cw = 224, ch = 144, Z = 3, pad = 12, headH = 26;
      var W2 = Math.max(w * 2 + pad * 3, cw * Z * 3 + pad * 4), H2 = headH + h + pad * 2 + headH + ch * Z + pad;
      var cv = document.createElement("canvas"); cv.width = W2; cv.height = H2;
      var g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
      g.fillStyle = "#1b1d26"; g.fillRect(0, 0, W2, H2);
      g.font = "bold 16px sans-serif"; g.fillStyle = "#ffe08a";
      g.fillText("直接描いた部屋", pad, 19); g.fillText("タイルを並べた部屋（模様4こ） ちがうドット " + diff[0] + "%", pad * 2 + w, 19);
      g.drawImage(L[0], pad, headH); g.drawImage(L[1], pad * 2 + w, headH);
      g.strokeStyle = "#ff5a5a"; g.lineWidth = 2; g.strokeRect(pad + sx, headH + sy, cw, ch); g.strokeRect(pad * 2 + w + sx, headH + sy, cw, ch);
      var y2 = headH + h + pad * 2;
      [["直接（赤わくを3倍）", 0], ["模様4こ", 1], ["模様1こ ちがうドット " + diff[2] + "%", 3]].forEach(function (q, i) {
        g.fillStyle = "#ffe08a"; g.fillText(q[0], pad + i * (cw * Z + pad), y2 + 18);
        g.drawImage(L[q[1]], sx, sy, cw, ch, pad + i * (cw * Z + pad), y2 + headH, cw * Z, ch * Z);
      });
      return { png: cv.toDataURL("image/png"), diff: diff };
    });
  }, imgs);
  fs.mkdirSync(OUT, { recursive: true });
  var out = path.join(OUT, "rebuild-snowwall.png");
  fs.writeFileSync(out, Buffer.from(r.png.split(",")[1], "base64"));
  console.log("ちがうドットの割合: 模様4こ " + r.diff[0] + "% / 模様2こ " + r.diff[1] + "% / 模様1こ " + r.diff[2] + "%");
  console.log("画像: " + out);
  if (errs.length) console.log("ページのエラー: " + errs.join(" / "));
  await b.close();
})();
