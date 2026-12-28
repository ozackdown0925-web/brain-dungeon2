// 森の1つの階（部屋のつながりと部屋の形）を作る道具（2026-12-18、エリア1「湖畔の森」1階）
// 使い方: node tools/forest-floor.js [試作のファイル] [mist]
//   mist をつけると「0 白霧の森」（12-28。一本道の5部屋・戦闘3回）を作り、MIST_FLOOR の印の間を書きかえる。
//   決まった種（たね）から、12部屋の形を作り、試作（prototype/terrain/terrain.html）の
//   「// FOREST_FLOOR ここから」〜「// FOREST_FLOOR ここまで」の間を書きかえる。
//   階の形は毎回同じ（決まり D3）。種を変えたいときは ROOMS の seed を変える。
// 地図の字: # = 森（木のかたまり）  . = 歩ける所  , = 土の道  T = 1本の木  w = 湖
// 木の上の1マスも通れない（試作の TREE_BLK = 2）ので、通れるかは その決まりで調べる。
"use strict";
var fs = require("fs"), path = require("path");
var MIST = process.argv.indexOf("mist") >= 0, ARGS = process.argv.slice(2).filter(function (a) { return a !== "mist"; });
var SRC = ARGS[0] || path.join(__dirname, "..", "prototype", "terrain", "terrain.html");
var COLS = 46, ROWS = 25;

// 5×4 のます目に部屋を置く。kind: start=入口 / chest=行き止まりの宝箱 / stone=導きの石 / lake=湖 / beyond=石の先 / road=ふつう
var ROOMS = [
  { id: "A", r: 3, c: 1, kind: "start", seed: 11 },
  { id: "B", r: 2, c: 1, kind: "road", seed: 22 },
  { id: "C", r: 2, c: 0, kind: "chest", seed: 33 },
  { id: "D", r: 2, c: 2, kind: "road", seed: 44 },
  { id: "E", r: 2, c: 3, kind: "road", seed: 55 },
  { id: "F", r: 3, c: 3, kind: "lake", seed: 66 },
  { id: "G", r: 1, c: 2, kind: "road", seed: 77 },
  { id: "H", r: 0, c: 2, kind: "road", seed: 88 },
  { id: "I", r: 0, c: 1, kind: "chest", seed: 99 },
  { id: "J", r: 1, c: 3, kind: "road", seed: 110 },
  { id: "K", r: 0, c: 3, kind: "stone", seed: 121 },
  { id: "L", r: 0, c: 4, kind: "beyond", seed: 132 }
];
// 3つ目＝土の道があるか（12-18 あなた：道で分かるつながりと、道がなくてもつながる部屋。宝箱の部屋は道なしで見つけにくく）
var EDGES = [["A", "B", 1], ["B", "C", 0], ["B", "D", 1], ["D", "E", 1], ["E", "F", 1], ["D", "G", 1], ["G", "H", 1], ["H", "I", 0], ["G", "J", 1], ["J", "K", 1], ["K", "L", 0], ["E", "J", 0]];

function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// 12-27 保護者案：0 白霧の森＝1階だけ・一本道の5部屋（はじまり→戦闘1 スライム1→戦闘2 スライム2→戦闘3 スライム3→森の出口）。
// kind: start=はじまり（下は森の外）/ battle=教える戦い（n＝スライムの数）/ exit=森の出口（上へぬけると霧の神殿）
if (MIST) {
  ROOMS = [
    { id: "A", r: 3, c: 1, kind: "start", seed: 201 },
    { id: "B", r: 2, c: 1, kind: "battle", n: 1, seed: 202 },
    { id: "C", r: 2, c: 2, kind: "battle", n: 2, seed: 203 },
    { id: "D", r: 1, c: 2, kind: "battle", n: 3, seed: 204 },
    { id: "E", r: 0, c: 2, kind: "exit", seed: 205 }
  ];
  EDGES = [["A", "B", 1], ["B", "C", 1], ["C", "D", 1], ["D", "E", 1]];
}
var byId = {}; ROOMS.forEach(function (R, i) { R.i = i; R.doors = {}; R.road = {}; byId[R.id] = R; });
EDGES.forEach(function (e) {
  var a = byId[e[0]], b = byId[e[1]];
  if (a.r === b.r) { var L = a.c < b.c ? a : b, Rr = a.c < b.c ? b : a; L.doors.r = Rr.i; Rr.doors.l = L.i; L.road.r = Rr.road.l = !!e[2]; }
  else { var U = a.r < b.r ? a : b, D = a.r < b.r ? b : a; U.doors.b = D.i; D.doors.t = U.i; U.road.b = D.road.t = !!e[2]; }
});
// 出入り口（となりの部屋と同じ位置）：上下は 列21〜24、左右は 行10〜13
var DOOR = { t: { c0: 21, c1: 24, r0: 0, r1: 3, in: [22, 4] }, b: { c0: 21, c1: 24, r0: 21, r1: 24, in: [22, 19] },
             l: { c0: 0, c1: 3, r0: 10, r1: 13, in: [4, 11] }, r: { c0: 42, c1: 45, r0: 10, r1: 13, in: [40, 11] } };

function solid(M, c, r) {   // 試作の solidTile と同じ（TREE_BLK = 2）
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return true;
  var ch = M[r][c]; if (ch === "#" || ch === "T" || ch === "w") return true;
  if (r + 1 < ROWS) { var d = M[r + 1][c]; if (d === "#" || d === "T") return true; }
  return false;
}
function flood(M, c0, r0) {
  var seen = {}, q = [[c0, r0]], n = 0; seen[c0 + "," + r0] = 1;
  while (q.length) { var p = q.shift(); n++; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var c = p[0] + d[0], r = p[1] + d[1], k = c + "," + r; if (!seen[k] && !solid(M, c, r)) { seen[k] = 1; q.push([c, r]); } }); }
  return { seen: seen, n: n };
}
function dist(M, c0, r0) {   // 歩いて何マスか
  var D = {}, q = [[c0, r0]]; D[c0 + "," + r0] = 0;
  while (q.length) { var p = q.shift(), d0 = D[p[0] + "," + p[1]]; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var c = p[0] + d[0], r = p[1] + d[1], k = c + "," + r; if (D[k] == null && !solid(M, c, r)) { D[k] = d0 + 1; q.push([c, r]); } }); }
  return D;
}

function makeRoom(R, tryN) {
  var rnd = rng(R.seed * 1000 + tryN), M = [], r, c, i;
  for (r = 0; r < ROWS; r++) { M.push([]); for (c = 0; c < COLS; c++) M[r].push("#"); }
  function carve(c, r, ch) { if (c < 1 || r < 1 || c > COLS - 2 || r > ROWS - 2) return; if (M[r][c] === "#" || ch === ",") M[r][c] = ch; }
  function blob(cx, cy, rx, ry, ch) {
    for (r = Math.floor(cy - ry - 2); r <= cy + ry + 2; r++) for (c = Math.floor(cx - rx - 2); c <= cx + rx + 2; c++) {
      var e = Math.pow((c - cx) / rx, 2) + Math.pow((r - cy) / ry, 2) + (rnd() - 0.5) * 0.35;
      if (e < 1) carve(c, r, ch);
    }
  }
  // 出入り口：外まで開ける（入口の部屋は下を森の外への道にする）
  var sides = Object.keys(R.doors); if (R.kind === "start") { sides.push("b"); R.road.b = true; }   // 入口の部屋の下は森の外への道
  if (R.kind === "exit") { sides.push("t"); R.road.t = true; }   // 12-28 0 の森の出口：上へぬける道
  var ports = [];
  sides.forEach(function (s) {
    var d = DOOR[s];
    for (r = d.r0; r <= d.r1; r++) for (c = d.c0; c <= d.c1; c++) M[r][c] = ".";
    ports.push({ s: s, c: d.in[0], r: d.in[1], road: !!R.road[s] });
    if (R.road[s]) {   // 道は出入り口のはしまで（となりの部屋の道とつながる）
      if (s === "t" || s === "b") for (r = d.r0; r <= d.r1; r++) { M[r][22] = ","; M[r][23] = ","; }
      else for (c = d.c0; c <= d.c1; c++) { M[11][c] = ","; M[12][c] = ","; }
    }
  });
  // ひろば（3〜5こ）
  var nb = R.kind === "lake" ? 2 : 4 + Math.floor(rnd() * 3), spots = [];   // ひろばは4〜6こ（歩ける所が部屋のおよそ半分になるように）
  for (i = 0; i < nb; i++) {
    var sx = 7 + Math.floor(rnd() * 32), sy = 5 + Math.floor(rnd() * 15), ok = spots.every(function (p) { return Math.abs(p[0] - sx) + Math.abs(p[1] - sy) > 10; });
    if (!ok) { i--; if (rnd() < 0.02) break; continue; }
    spots.push([sx, sy]); blob(sx, sy, 5 + rnd() * 5, 3.5 + rnd() * 3, ".");
  }
  if (R.kind === "lake") { spots.push([28, 13]); blob(28, 13, 11, 7, "."); }
  // 出入り口とひろばを道でつなぐ（くねくね。はば4、まん中は土の道）
  var pts = ports.map(function (p) { return [p.c, p.r]; }).concat(spots), con = [0], rest = [], links = [];
  for (i = 1; i < pts.length; i++) rest.push(i);
  while (rest.length) {
    var best = null;
    con.forEach(function (a) { rest.forEach(function (b) { var dd = Math.abs(pts[a][0] - pts[b][0]) + Math.abs(pts[a][1] - pts[b][1]); if (!best || dd < best[2]) best = [a, b, dd]; }); });
    links.push([best[0], best[1], rnd() * 6]);
    con.push(best[1]); rest.splice(rest.indexOf(best[1]), 1);
  }
  // 土の道をつける つながり：道のある出入り口どうしを結ぶ道すじ（1つだけなら、部屋のまん中に近いひろばまで）
  var roadIx = []; ports.forEach(function (p, k) { if (p.road) roadIx.push(k); });
  if (roadIx.length === 1 && spots.length) { var cen = 0; spots.forEach(function (q, k) { if (Math.abs(q[0] - 23) + Math.abs(q[1] - 12) < Math.abs(spots[cen][0] - 23) + Math.abs(spots[cen][1] - 12)) cen = k; }); roadIx.push(ports.length + cen); }
  var dirt = {};
  function treePath(a0, b0) { var prev = {}, q = [a0]; prev[a0] = -1; while (q.length) { var u = q.shift(); if (u === b0) break; links.forEach(function (L2) { var v = L2[0] === u ? L2[1] : L2[1] === u ? L2[0] : null; if (v != null && prev[v] == null) { prev[v] = u; q.push(v); } }); }
    for (var v2 = b0; prev[v2] !== -1 && prev[v2] != null; v2 = prev[v2]) { dirt[v2 + "-" + prev[v2]] = dirt[prev[v2] + "-" + v2] = 1; } }
  for (var ri = 0; ri < roadIx.length; ri++) for (var rj = ri + 1; rj < roadIx.length; rj++) treePath(roadIx[ri], roadIx[rj]);
  links.forEach(function (L3) {
    var A = pts[L3[0]], B = pts[L3[1]], wob = L3[2], isDirt = dirt[L3[0] + "-" + L3[1]];
    var steps = Math.abs(B[0] - A[0]) + Math.abs(B[1] - A[1]);
    for (var k = 0; k <= steps * 2; k++) {
      var f = k / (steps * 2 || 1), px = A[0] + (B[0] - A[0]) * f, py = A[1] + (B[1] - A[1]) * f + Math.sin(f * Math.PI * 2 + wob) * 1.5 * (1 - Math.abs(f * 2 - 1));
      for (var a = -2; a <= 2; a++) for (var b = -2; b <= 1; b++) carve(Math.round(px) + a, Math.round(py) + b, ".");
      if (isDirt) { carve(Math.round(px), Math.round(py), ","); carve(Math.round(px) + 1, Math.round(py), ","); }
    }
  });
  // 湖
  if (R.kind === "lake") {
    for (r = 0; r < ROWS; r++) for (c = 0; c < COLS; c++) {
      var e2 = Math.pow((c - 30) / 8, 2) + Math.pow((r - 14) / 4.6, 2) + (rnd() - 0.5) * 0.2;
      if (e2 < 1 && M[r][c] !== "#") M[r][c] = "w";
    }
  }
  // 細すぎる森（はば1マス）は歩ける所にする（木が1本だけ浮かないように）
  for (var pass = 0; pass < 3; pass++) for (r = 1; r < ROWS - 1; r++) for (c = 1; c < COLS - 1; c++) {
    if (M[r][c] !== "#") continue;
    var hz = M[r][c - 1] === "#" || M[r][c + 1] === "#", vt = M[r - 1][c] === "#" || M[r + 1][c] === "#";
    if (!hz || !vt) M[r][c] = M[r][c - 1] === "," || M[r][c + 1] === "," ? "," : ".";
  }
  // 1本の木：ひろばに少し（道・出入り口のそばはさける）
  for (r = 3; r < ROWS - 3; r++) for (c = 3; c < COLS - 3; c++) {
    if (M[r][c] !== "." || rnd() > 0.035) continue;
    var clear = true; for (var a2 = -2; a2 <= 2; a2++) for (var b2 = -2; b2 <= 2; b2++) if (M[r + a2][c + b2] !== ".") clear = false;
    // 12-25 出入り口から入ったときに立つ所（試作の FDOOR_IN）とその下2マスには置かない（木の葉の所は通れないので、入ったとたん動けなくなる）
    [[22, 3], [22, 20], [3, 11], [41, 11]].forEach(function (e) { if (c >= e[0] - 1 && c <= e[0] + 2 && r >= e[1] && r <= e[1] + 2) clear = false; });
    if (clear) M[r][c] = "T";
  }
  // たしかめ：どの出入り口からも、ほかの出入り口へ行ける
  var fl = flood(M, ports[0].c, ports[0].r);
  for (i = 0; i < ports.length; i++) if (!fl.seen[ports[i].c + "," + ports[i].r]) return null;
  if (fl.n < 420) return null;   // 歩ける所が少なすぎる部屋は作りなおす
  // 敵・宝箱・石・入口の場所
  var D0 = dist(M, ports[0].c, ports[0].r), cells = Object.keys(fl.seen).map(function (k) { return k.split(",").map(Number); });
  function farFromPorts(p) { return ports.every(function (q) { return Math.abs(q.c - p[0]) + Math.abs(q.r - p[1]) > 9; }); }
  function roomy(p) { for (var a3 = -1; a3 <= 1; a3++) for (var b3 = -1; b3 <= 1; b3++) if (solid(M, p[0] + a3, p[1] + b3)) return false; return true; }
  var info = { squads: [] };
  if (R.kind === "chest" || R.kind === "beyond") {   // 入口からいちばん遠い所に宝箱（宝箱のマスは通れない）
    var far = null; cells.forEach(function (p) { if (roomy(p) && (!far || D0[p.join(",")] > D0[far.join(",")])) far = p; });
    info.chest = far;
  }
  if (R.kind === "stone") {   // 石：まん中に近い広い所
    var mid = null; cells.forEach(function (p) { if (roomy(p) && farFromPorts(p) && (!mid || Math.abs(p[0] - 23) + Math.abs(p[1] - 12) < Math.abs(mid[0] - 23) + Math.abs(mid[1] - 12))) mid = p; });
    info.stone = mid;
  }
  if (R.kind === "battle") {   // 12-28 0 の森：部屋のまん中に近い広い所に、スライム n 体の組を1つ
    var bp = null; cells.forEach(function (p) { if (roomy(p) && farFromPorts(p) && (!bp || Math.abs(p[0] - 23) + Math.abs(p[1] - 12) < Math.abs(bp[0] - 23) + Math.abs(bp[1] - 12))) bp = p; });
    if (!bp) return null;
    info.squads.push([bp[0], bp[1], R.n]);
  }
  var nEn = MIST ? 0 : R.kind === "start" ? 1 : R.kind === "beyond" ? 3 : 2;
  for (var t = 0; t < 400 && info.squads.length < nEn; t++) {
    var p = cells[Math.floor(rnd() * cells.length)];
    if (!roomy(p) || !farFromPorts(p)) continue;
    if (info.chest && Math.abs(info.chest[0] - p[0]) + Math.abs(info.chest[1] - p[1]) < 6) continue;
    if (info.stone && Math.abs(info.stone[0] - p[0]) + Math.abs(info.stone[1] - p[1]) < 6) continue;
    if (!info.squads.every(function (q) { return Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) > 10; })) continue;
    info.squads.push([p[0], p[1], 1 + Math.floor(rnd() * 3)]);
  }
  info.map = M.map(function (row) { return row.join(""); });
  return info;
}

var out = ROOMS.map(function (R) {
  for (var n = 0; n < 200; n++) { var m = makeRoom(R, n); if (m) { m.tries = n; return m; } }
  throw new Error("部屋 " + R.id + " が作れない");
});
var VNAME = MIST ? "MIST_FLOOR" : "FOREST_FLOOR";
var js = "  var " + VNAME + " = {   // " + (MIST ? "0 白霧の森（一本道の5部屋。" : "湖畔の森 1階（") + "tools/forest-floor.js で作った。手で直さない）\n    start: 0,\n    rooms: [\n" +
  ROOMS.map(function (R, i) {
    var o = out[i];
    return "      { id: \"" + R.id + "\", r: " + R.r + ", c: " + R.c + ", kind: \"" + R.kind + "\", doors: " + JSON.stringify(R.doors) +
      ", squads: " + JSON.stringify(o.squads) + (o.chest ? ", chest: " + JSON.stringify(o.chest) : "") + (o.stone ? ", stone: " + JSON.stringify(o.stone) : "") +
      ",\n        map: [\n" + o.map.map(function (s) { return "          \"" + s + "\""; }).join(",\n") + "\n        ] }";
  }).join(",\n") + "\n    ]\n  };\n";
var html = fs.readFileSync(SRC, "utf8"), A0 = "  // " + VNAME + " ここから\n", B0 = "  // " + VNAME + " ここまで\n";
var i0 = html.indexOf(A0), i1 = html.indexOf(B0);
if (i0 < 0 || i1 < 0) throw new Error("試作に " + VNAME + " の印がない");
html = html.slice(0, i0 + A0.length) + js + html.slice(i1);
fs.writeFileSync(SRC, html);
ROOMS.forEach(function (R, i) { console.log(R.id + " (" + R.kind + ") 作りなおし " + out[i].tries + " 回、敵 " + out[i].squads.length); });
