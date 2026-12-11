// 部屋の絵をタイル（16ドット角）に切り出す道具（道筋の表 B1、2026-12-11）
// 使い方: node tools/cut-tiles.js [ステージ] [画像を出すフォルダ]
//   ステージ: snowwall（雪山・まわりが壁、既定） / snow / mount / plain / sea
//   試作（prototype/terrain/terrain.html）で部屋の地形だけを描き、16ドットごとに切る。
//   となりのマス（上3・左右1・下1）の形が同じタイルを「同じ種類」として集め、
//   種類ごとに模様ちがいを並べたタイル一覧の画像（tiles-<ステージ>.png）と、
//   一覧のデータ（tiles-<ステージ>.json）を作る。Playwright を使う。
"use strict";
var fs = require("fs"), path = require("path");
var STAGE = process.argv[2] || "snowwall";
var OUT = process.argv[3] || path.join(__dirname, "..", "tiles");
var SRC = path.join(__dirname, "..", "prototype", "terrain", "terrain.html");
var MAXV = 4;   // 1つの種類で一覧に出す模様ちがいの数

var html = fs.readFileSync(SRC, "utf8");
// 試作の中から部屋の絵を取り出す入口をつける（ファイルは書きかえない。一時ファイルに）
var hook = "window.__cut = function (stg) { STAGE = stg; TERRAIN = \"mount3\"; buildRoom(46); roomCv = null; drawRoom(); return { img: roomCv.toDataURL(), map: MAP, T: T }; };\n  function drawRoom() {";
if (html.indexOf("  function drawRoom() {") < 0) throw new Error("drawRoom が見つからない");
var tmp = path.join(require("os").tmpdir(), "cut-tiles-src.html");
fs.writeFileSync(tmp, html.replace("  function drawRoom() {", hook));

// 種類のかぎ（タイルセットでよく使う「まわり8マス」の分け方。角は、となりの2辺が同じときだけ数える）
//   地図の「#」のうち、下が床になる2マス（雪山・まわりが壁では FH=32 ドット）は崖の面として描かれている。
//   T…… 高台の上の面：まわりの上の面の形
//   Fd… 崖の面：d=1 上の段 / d=2 下の段（下が床）、左右も同じ段の崖か
//   G…… 床：まわりの岩の形（かげ・ふちの重なり）
function at(M, r, c) { return (r < 0 || r >= M.length || c < 0 || c >= M[0].length) ? "#" : (M[r].charAt(c) === "o" ? "." : M[r].charAt(c)); }
function isRock(M, r, c) { return at(M, r, c) === "#"; }
function faceOf(M, r, c) { if (!isRock(M, r, c)) return 0; if (!isRock(M, r + 1, c)) return 2; if (!isRock(M, r + 2, c)) return 1; return 0; }
function isTop(M, r, c) { return isRock(M, r, c) && !faceOf(M, r, c); }
function blob(M, r, c, f) {
  var n = f(M, r - 1, c), e = f(M, r, c + 1), s = f(M, r + 1, c), w = f(M, r, c - 1);
  var ne = n && e && f(M, r - 1, c + 1), se = s && e && f(M, r + 1, c + 1), sw = s && w && f(M, r + 1, c - 1), nw = n && w && f(M, r - 1, c - 1);
  return [n, e, s, w, ne, se, sw, nw].map(function (x) { return x ? 1 : 0; }).join("");
}
function keyOf(M, r, c) {
  var d = faceOf(M, r, c);
  if (d) return "F" + d + (faceOf(M, r, c - 1) === d ? 1 : 0) + (faceOf(M, r, c + 1) === d ? 1 : 0);
  if (isRock(M, r, c)) return "T" + blob(M, r, c, isTop);
  return "G" + blob(M, r, c, isRock);
}
// 一覧の小さな図（3×3。まん中がこのタイル）
function figOf(M, r, c) {
  var s = [];
  for (var dr = -1; dr <= 1; dr++) { var line = ""; for (var dc = -1; dc <= 1; dc++) line += faceOf(M, r + dr, c + dc) ? "f" : isRock(M, r + dr, c + dc) ? "#" : "."; s.push(line); }
  return s.join("/");
}
function kindOf(key) {
  if (key.charAt(0) === "T") return key === "T11111111" ? "高台の上（まわりも上の面）" : "高台の上のはし・角";
  if (key.charAt(0) === "F") return key.charAt(1) === "1" ? "崖の面（上の段）" : "崖の面（下の段・床に接する）";
  return key === "G00000000" ? "床（まわりも床）" : "床（崖・岩のそば）";
}

(async function () {
  var chromium = require("playwright").chromium;
  var b = await chromium.launch();
  var p = await b.newPage({ viewport: { width: 1200, height: 800 } });
  var errs = []; p.on("pageerror", function (e) { errs.push(e.message); });
  await p.goto("file://" + tmp); await p.waitForTimeout(1200);
  var room = await p.evaluate(function (stg) { return window.__cut(stg); }, STAGE);
  var M = room.map, T = room.T, R = M.length, C = M[0].length;
  var keys = [];
  for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) keys.push({ r: r, c: c, key: keyOf(M, r, c), fig: figOf(M, r, c) });
  // 画面の中で切り、同じ種類ごとに集める（模様が同じものは1つにまとめる）
  var res = await p.evaluate(function (a) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () {
        var cv = document.createElement("canvas"); cv.width = im.width; cv.height = im.height;
        var g = cv.getContext("2d"); g.drawImage(im, 0, 0);
        var groups = {}, order = [], T = a.T;
        a.keys.forEach(function (k) {
          var d = g.getImageData(k.c * T, k.r * T, T, T).data, h = 0;
          for (var i = 0; i < d.length; i++) h = (h * 31 + d[i]) >>> 0;
          if (!groups[k.key]) { groups[k.key] = { key: k.key, fig: k.fig, n: 0, vars: {}, list: [] }; order.push(k.key); }
          var G = groups[k.key]; G.n++;
          if (!G.vars[h]) { G.vars[h] = 1; G.list.push([k.r, k.c]); }
        });
        ok({ groups: order.map(function (o) { var G = groups[o]; return { key: G.key, fig: G.fig, n: G.n, uniq: G.list.length, at: G.list }; }) });
      };
      im.src = a.img;
    });
  }, { img: room.img, keys: keys, T: T });
  var groups = res.groups.map(function (G) { G.kind = kindOf(G.key); return G; });
  var KINDS = ["高台の上（まわりも上の面）", "高台の上のはし・角", "崖の面（上の段）", "崖の面（下の段・床に接する）", "床（まわりも床）", "床（崖・岩のそば）"];
  groups.sort(function (a, b) { return KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || b.n - a.n; });

  // タイル一覧の画像：種類ごとに1行（まわりの形の小さな図＋模様ちがいを MAXV こまで、4倍で）
  var sheet = await p.evaluate(function (a) {
    return new Promise(function (ok) {
      var im = new Image();
      im.onload = function () {
        var T = a.T, Z = 3, cell = T * Z + 6, perRow = 4, colW = 70 + perRow * cell + 16, rows = [], lastKind = null;
        a.groups.forEach(function (G) { if (G.kind !== lastKind) { rows.push({ head: G.kind }); lastKind = G.kind; } rows.push({ g: G }); });
        var nCol = 2, perCol = Math.ceil(rows.length / nCol), rowH = cell + 4, headH = 22;
        var colsH = [];
        for (var ci = 0; ci < nCol; ci++) { var hh = 0; rows.slice(ci * perCol, (ci + 1) * perCol).forEach(function (q) { hh += q.head ? headH : rowH; }); colsH.push(hh); }
        var Wd = nCol * colW + 20, Hd = 86 + Math.max.apply(null, colsH) + 10;
        var cv = document.createElement("canvas"); cv.width = Wd; cv.height = Hd;
        var g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
        g.fillStyle = "#1b1d26"; g.fillRect(0, 0, Wd, Hd);
        g.fillStyle = "#ffe08a"; g.font = "bold 18px sans-serif"; g.fillText(a.title, 12, 26);
        g.fillStyle = "#c8cede"; g.font = "12px sans-serif"; a.sub.split("\n").forEach(function (l, i) { g.fillText(l, 12, 46 + i * 16); });
        var CH = { "#": "#e8eef8", "f": "#7a6a9a", ".": "#6a7488" };
        for (var ci2 = 0; ci2 < nCol; ci2++) {
          var x0 = 10 + ci2 * colW, y = 82;
          rows.slice(ci2 * perCol, (ci2 + 1) * perCol).forEach(function (q) {
            if (q.head) { g.fillStyle = "#ffe08a"; g.font = "bold 13px sans-serif"; g.fillText(q.head, x0, y + 15); y += headH; return; }
            var G = q.g, lines = G.fig.split("/");
            // まわりの形（3×3、まん中がこのタイル）
            for (var rr = 0; rr < 3; rr++) for (var cc = 0; cc < 3; cc++) {
              g.fillStyle = CH[lines[rr].charAt(cc)] || "#000"; g.fillRect(x0 + cc * 9, y + 6 + rr * 9, 8, 8);
            }
            g.strokeStyle = "#ffffff"; g.lineWidth = 1; g.strokeRect(x0 + 9 - 0.5, y + 6 + 9 - 0.5, 9, 9);
            g.fillStyle = "#9aa3b5"; g.font = "11px sans-serif"; g.fillText(G.n + "か所", x0 + 30, y + 16); g.fillText("模様" + G.uniq, x0 + 30, y + 30);
            G.at.slice(0, perRow).forEach(function (rc, i) {
              g.drawImage(im, rc[1] * T, rc[0] * T, T, T, x0 + 70 + i * cell, y, T * Z, T * Z);
            });
            y += rowH;
          });
        }
        ok(cv.toDataURL("image/png"));
      };
      im.src = a.img;
    });
  }, { img: room.img, groups: groups, T: T, title: "タイル一覧（" + STAGE + "・16ドット角・3倍）", sub: "部屋 " + C + "×" + R + " マス → " + groups.length + " 種類（まわりの8マスの形で分けた）。\n左の小さな図＝まわりの形（白わく＝このタイル、白＝高台の上、むらさき＝崖の面、灰＝床）。\n右＝模様ちがい（最大" + MAXV + "こ）" });

  fs.mkdirSync(OUT, { recursive: true });
  var png = path.join(OUT, "tiles-" + STAGE + ".png");
  fs.writeFileSync(png, Buffer.from(sheet.split(",")[1], "base64"));
  fs.writeFileSync(path.join(OUT, "tiles-" + STAGE + ".json"), JSON.stringify({ stage: STAGE, tile: T, cols: C, rows: R, map: M, groups: groups.map(function (G) { return { kind: G.kind, key: G.key, count: G.n, patterns: G.uniq, at: G.at }; }) }, null, 1));
  var room0 = path.join(OUT, "room-" + STAGE + ".png");
  fs.writeFileSync(room0, Buffer.from(room.img.split(",")[1], "base64"));
  var byKind = {};
  groups.forEach(function (G) { byKind[G.kind] = (byKind[G.kind] || 0) + 1; });
  console.log("部屋 " + C + "×" + R + " = " + (C * R) + " マス → " + groups.length + " 種類");
  Object.keys(byKind).forEach(function (k) { console.log("  " + k + ": " + byKind[k] + " 種類"); });
  var tot = 0; groups.forEach(function (G) { tot += G.uniq; });
  console.log("模様のちがうタイル: " + tot + " こ");
  console.log("画像: " + png);
  if (errs.length) console.log("ページのエラー: " + errs.join(" / "));
  await b.close();
})();
