// 部屋の形の決まりを自動でたしかめる道具（道筋の表 A2、2026-12-10）
// 使い方: node tools/check-room.js [試作のファイル] [画像を出すフォルダ]
//   試作（prototype/terrain/terrain.html）の部屋の地図（CLIFF・MOUNT）を読み、docs/terrain-rules.md の「3. 形の決まり」で調べる。
//   決まりやぶりを文字で出し、画像（地図＋赤い印）を作る。画像は Playwright（入っていれば）で作る。
// 地図の字: # = 岩・高台（通れない）  . = 歩ける所  ~ = 谷（歩けない・下へ落ちる）  o = 柱
"use strict";
var fs = require("fs"), path = require("path");
var SRC = process.argv[2] || path.join(__dirname, "..", "prototype", "terrain", "terrain.html");
var OUT = process.argv[3] || null;
var html = fs.readFileSync(SRC, "utf8");

function readMap(name) {
  var m = html.match(new RegExp("var " + name + " = \\[([\\s\\S]*?)\\];"));
  if (!m) throw new Error(name + " が見つからない");
  return m[1].match(/"([^"]*)"/g).map(function (s) { return s.slice(1, -1); });
}
// 試作と同じく、地面の中の穴はうめてから調べる（試作の fixPits と同じ）
function fixPits(M) {
  M = M.slice();
  for (var c = 0; c < M[0].length; c++) for (var r = 1; r < M.length; r++) {
    if (M[r].charAt(c) !== "~" || M[r - 1].charAt(c) === "~") continue;
    var top = M[r - 1].charAt(c), r2 = r; while (r2 < M.length && M[r2].charAt(c) === "~") r2++;
    if (r2 < M.length && M[r2].charAt(c) === ".") for (var q = r; q < r2; q++) M[q] = M[q].substr(0, c) + top + M[q].substr(c + 1);
  }
  return M;
}

// 決まり（docs/terrain-rules.md の 3）
// rock: 岩・高台の たての長さ（上の面1＋崖の面のマス数）とよこの長さの最低
// valley: 谷の決まりを調べるか（山）
var ROOMS = [
  { name: "CLIFF", label: "まわりが壁の部屋（雪山・前の部屋）", rockV: 3, rockH: 2, valley: false, fix: false },
  { name: "MOUNT", label: "山の崖道（山・雪山・平原・海辺の部屋）", rockV: 4, rockH: 2, valley: true, fix: true },
  { name: "MOUNT2", label: "山のとなりの部屋", rockV: 4, rockH: 2, valley: true, fix: true, optional: true }
];

function check(M, R) {
  var H = M.length, W = M[0].length, bad = [];
  function at(c, r) { return (r < 0 || r >= H || c < 0 || c >= W) ? null : M[r].charAt(c); }
  function add(c, r, rule) { bad.push({ c: c, r: r, rule: rule }); }
  var c, r, s;
  // 1. 岩・高台のたての長さ（下が歩ける所の岩だけ。画面の上のはしにつながる岩は、画面の外へ続くので数えない）
  for (c = 0; c < W; c++) for (r = 0; r < H; r++) {
    if (at(c, r) !== "#" || at(c, r - 1) === "#") continue;
    s = r; while (at(c, s) === "#") s++;
    var len = s - r;
    if (r > 0 && s < H && at(c, s) === "." && len < R.rockV) for (var k = r; k < s; k++) add(c, k, "岩のたて " + len + "マス（" + R.rockV + "以上）");
  }
  // 2. 岩・高台のよこの長さ（画面の左右のはしにつながる岩は数えない）
  for (r = 0; r < H; r++) for (c = 0; c < W; c++) {
    if (at(c, r) !== "#" || at(c - 1, r) === "#") continue;
    s = c; while (at(s, r) === "#") s++;
    var wl = s - c, open = at(c, r + 1) === "." || at(c, r - 1) === ".";
    if (c > 0 && s < W && open && wl < R.rockH) for (var k2 = c; k2 < s; k2++) add(k2, r, "岩のよこ " + wl + "マス（" + R.rockH + "以上）");
  }
  if (R.valley) {
    // 3. 地面の中の穴（上も下も地面・岩にはさまれた谷）
    for (c = 0; c < W; c++) for (r = 1; r < H; r++) {
      if (at(c, r) !== "~" || at(c, r - 1) === "~") continue;
      s = r; while (at(c, s) === "~") s++;
      if (s < H && at(c, s) === ".") for (var k3 = r; k3 < s; k3++) add(c, k3, "地面の中の穴");
    }
    // 4. 台地・岩の下の谷は 5マス以上（谷の下に また地面・岩があるとき。画面の下のはしまで続く谷はよい）
    for (c = 0; c < W; c++) for (r = 1; r < H; r++) {
      if (at(c, r) !== "~" || at(c, r - 1) === "~" || at(c, r - 1) === null) continue;
      s = r; while (at(c, s) === "~") s++;
      if (s < H && s - r < 5) for (var k4 = r; k4 < s; k4++) add(c, k4, "台地の下の谷 " + (s - r) + "マス（5以上）");
    }
    // 5. よこ1マスの谷（左右が地面・岩）
    for (r = 0; r < H; r++) for (c = 1; c < W - 1; c++) {
      if (at(c, r) === "~" && at(c - 1, r) !== "~" && at(c + 1, r) !== "~") add(c, r, "よこ1マスの谷");
    }
  }
  return bad;
}

var results = ROOMS.filter(function (R) { return !R.optional || html.indexOf("var " + R.name + " = [") >= 0; }).map(function (R) {
  var M = readMap(R.name); if (R.fix) M = fixPits(M);
  var bad = check(M, R);
  var byRule = {};
  bad.forEach(function (b) { var k = b.rule.replace(/ \d+マス/, ""); (byRule[k] = byRule[k] || []).push("(" + b.c + "," + b.r + ")"); });
  console.log("■ " + R.label + "：" + (bad.length ? "決まりやぶり " + bad.length + "マス" : "ぜんぶ通った"));
  Object.keys(byRule).forEach(function (k) { console.log("  - " + k + "： " + byRule[k].length + "マス " + byRule[k].slice(0, 12).join(" ") + (byRule[k].length > 12 ? " …" : "")); });
  return { R: R, M: M, bad: bad };
});

if (OUT) {
  var pw; try { pw = require("playwright"); } catch (e) { console.log("（Playwright がないので画像は作らない）"); process.exit(0); }
  var page = '<!DOCTYPE html><html><body style="margin:0;background:#1a1420;font:14px sans-serif;color:#eee">' + results.map(function (x, i) {
    return '<div style="padding:8px 12px">' + x.R.label + '：' + (x.bad.length ? '<b style="color:#ff6a6a">決まりやぶり ' + x.bad.length + 'マス</b>' : '<b style="color:#7cf08a">ぜんぶ通った</b>') + '</div><canvas id="c' + i + '"></canvas>';
  }).join("") + '<script>var D=' + JSON.stringify(results.map(function (x) { return { M: x.M, bad: x.bad }; })) + ';' +
  'D.forEach(function(d,i){var T=20,cv=document.getElementById("c"+i),W=d.M[0].length,H=d.M.length;cv.width=W*T;cv.height=H*T;cv.style.margin="0 12px";var g=cv.getContext("2d");' +
  'var col={"#":"#8a6a3a",".":"#9cc070","~":"#3a5a8a","o":"#6a6a6a"};for(var r=0;r<H;r++)for(var c=0;c<W;c++){g.fillStyle=col[d.M[r].charAt(c)]||"#000";g.fillRect(c*T,r*T,T,T);g.strokeStyle="rgba(0,0,0,0.15)";g.strokeRect(c*T+.5,r*T+.5,T-1,T-1);}' +
  'd.bad.forEach(function(b){g.strokeStyle="#ff2a2a";g.lineWidth=3;g.strokeRect(b.c*T+2,b.r*T+2,T-4,T-4);});});</script></body></html>';
  (async function () {
    var b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 46 * 20 + 24, height: 400 }, deviceScaleFactor: 1 });
    await p.setContent(page); var file = path.join(OUT, "room-check.png");
    await p.screenshot({ path: file, fullPage: true }); await b.close(); console.log("画像: " + file);
  })();
}
