// 更新もれ・先祖返りの見まわり（2027-01-01〜。PRと更新もれの管理役が使う。docs/sync-watch.md）
// 使い方: node tools/check-sync.js          … リポジトリの中だけを見る
//         node tools/check-sync.js --prs 30 … 最近マージした PR 30 こ分の「足した行」が今の main に残っているかも見る（gh が要る）
// 見ること:
//  1. 崖の部屋の試作 terrain.html と、音の入った写し live/terrain-live-1211.html の中身が（音の行をのぞいて）そろっているか
//  2. もう使わない古い試作のページ（NfDwRabFRoGL4RFPWn1ZBr）を指している所がないか
//  3. play/dungeon.html と本体の frame.js が読む live のファイルがあるか
//  4. （--prs）マージした PR の直しが、あとの直しで消えていないか（先祖返り）
"use strict";
var fs = require("fs");
var path = require("path");
var cp = require("child_process");

var ROOT = path.join(__dirname, "..");
var problems = 0, notes = 0;
function bad(msg) { problems++; console.log("✗ " + msg); }
function note(msg) { notes++; console.log("△ " + msg); }
function ok(msg) { console.log("✓ " + msg); }
function read(p) { return fs.readFileSync(path.join(ROOT, p), "utf8"); }

// 音の呼び出し sfx(...) sfx2(...) stageBgm() などを、かっこの対応を見て取りのぞく
var SOUND_CALL = /\b(sfx2?|stageBgm|fightBgm|BGM\.[a-zA-Z]+|SE\.[a-zA-Z]+)\s*\(/g;
function stripSound(s) {
  var out = "", i = 0, m;
  SOUND_CALL.lastIndex = 0;
  while ((m = SOUND_CALL.exec(s))) {
    var j = m.index + m[0].length, depth = 1, q = null;
    while (j < s.length && depth > 0) {
      var c = s[j];
      if (q) { if (c === "\\") j++; else if (c === q) q = null; }
      else if (c === '"' || c === "'") q = c;
      else if (c === "(") depth++;
      else if (c === ")") depth--;
      j++;
    }
    if (s[j] === ";") j++;
    out += s.slice(i, m.index);
    i = j; SOUND_CALL.lastIndex = j;
  }
  return out + s.slice(i);
}
function norm(s) {
  s = stripSound(s).replace(/if\s*\((?:[^()]|\([^()]*\))*\)\s*(?=[;}]|$)/g, "");   // 音だけを鳴らしていた if (…) の残り
  return s.replace(/\/\/.*$/, "").replace(/\?v=[\w.-]+/g, "").replace(/[\s{};]/g, "");   // ?v= の数字は版を上げるたびに変わるので見ない
}
function isSoundLine(s) { return /sound\/|SE\.|BGM|bgm|sfx|効果音|曲/.test(s); }

// 1. terrain.html と live
(function () {
  var T = "prototype/terrain/terrain.html", L = "prototype/terrain/live/terrain-live-1211.html";
  var t = read(T).split("\n"), l = read(L).split("\n");
  var ls = {}, ts = {};
  l.forEach(function (x) { ls[norm(x)] = 1; });
  t.forEach(function (x) { ts[norm(x)] = 1; });
  var missL = [], missT = [];
  t.forEach(function (x, i) { var n = norm(x); if (n && !ls[n]) missL.push(i + 1); });
  var skip = 0;   // 曲の関数（function fightBgm など）の中は音だけの行
  l.forEach(function (x, i) {
    if (!skip && /function\s+\w*(Bgm|bgm|Sound|sound|sfx)\w*\s*\(/.test(x)) skip = 1e-9;
    if (skip) { skip += (x.match(/\{/g) || []).length - (x.match(/\}/g) || []).length; if (skip <= 1e-9) skip = 0; return; }
    var n = norm(x); if (n && !ts[n] && !isSoundLine(x)) missT.push(i + 1);
  });
  if (!missL.length && !missT.length) ok("terrain.html と音の入った live の写しは、音の行のほかはそろっている");
  if (missL.length) bad("terrain.html の直しが live の写しに入っていない行が " + missL.length + " か所（terrain.html の " + missL.slice(0, 8).join("・") + " 行目など）。ダンジョンの枠（play・本体）は live を読むので、そちらでは直っていない");
  if (missT.length) bad("live の写しにだけある行が " + missT.length + " か所（live の " + missT.slice(0, 8).join("・") + " 行目など）。terrain.html が古い版で上書きされた（先祖返り）かもしれない");
})();

// 2. 古いページ
(function () {
  var OLD = ["NfDwRabFRoGL4RFPWn1ZBr", "af66260e"];
  var hits = [];
  (function walk(d) {
    fs.readdirSync(path.join(ROOT, d)).forEach(function (f) {
      if (f === ".git" || f === "node_modules") return;
      var p = d ? d + "/" + f : f, st = fs.statSync(path.join(ROOT, p));
      if (st.isDirectory()) return walk(p);
      if (!/\.(html|js|md|json|txt)$/.test(f) || st.size > 3e6) return;
      if (p === "tools/check-sync.js" || p === "docs/sync-watch.md") return;
      var s = fs.readFileSync(path.join(ROOT, p), "utf8");
      OLD.forEach(function (o) { if (s.indexOf(o) >= 0) hits.push(p); });
    });
  })("");
  if (hits.length) bad("もう使わない古い試作のページを指している: " + hits.join("・"));
  else ok("古い試作のページ（NfDw…）を指している所はない");
})();

// 3. 枠が読むファイル
(function () {
  [["play/dungeon.html", /src="\.\.\/(prototype\/terrain\/live\/[^"?]+)/], ["game/js/field/frame.js", /"(prototype\/terrain\/live\/[^"?]+)/]].forEach(function (a) {
    if (!fs.existsSync(path.join(ROOT, a[0]))) return note(a[0] + " がない");
    var m = read(a[0]).match(a[1]);
    if (!m) return note(a[0] + " の中に live のファイル名が見つからない");
    if (fs.existsSync(path.join(ROOT, m[1]))) ok(a[0] + " → " + m[1]);
    else bad(a[0] + " が読む " + m[1] + " がない");
  });
})();

// 4. マージした PR の直しが残っているか
(function () {
  var k = process.argv.indexOf("--prs");
  if (k < 0) return;
  var n = parseInt(process.argv[k + 1], 10) || 20;
  function gh(p) { return JSON.parse(cp.execFileSync("gh", ["api", p], { encoding: "utf8", maxBuffer: 64 << 20 })); }
  var repo = "ozackdown0925-web/brain-dungeon2";
  var prs = gh("repos/" + repo + "/pulls?state=closed&per_page=100&sort=updated&direction=desc").filter(function (p) { return p.merged_at; });
  prs.sort(function (a, b) { return a.merged_at < b.merged_at ? 1 : -1; });
  prs.slice(0, n).forEach(function (p) {
    var files = gh("repos/" + repo + "/pulls/" + p.number + "/files?per_page=100");
    var total = 0, gone = 0, where = {};
    files.forEach(function (f) {
      if (!f.patch || f.status === "removed" || !/\.(html|js|css)$/.test(f.filename)) return;
      var now = fs.existsSync(path.join(ROOT, f.filename)) ? read(f.filename) : "";
      var set = {}; now.split("\n").forEach(function (x) { set[norm(x)] = 1; });
      f.patch.split("\n").forEach(function (x) {
        if (x[0] !== "+" || x.slice(0, 3) === "+++") return;
        var s = norm(x.slice(1));
        if (s.length < 30) return;
        total++;
        if (!set[s]) { gone++; where[f.filename] = (where[f.filename] || 0) + 1; }
      });
    });
    if (!total) return;
    var r = gone / total;
    var line = "PR " + p.number + "（" + p.merged_at.slice(0, 10) + "）" + p.title.slice(0, 40) + "：足した " + total + " 行のうち " + gone + " 行が今はない";
    if (r >= 0.5 && gone >= 5) bad(line + " → " + Object.keys(where).join("・") + "（先祖返りかも。あとで書きかえただけのこともある）");
    else if (r >= 0.25 && gone >= 5) note(line);
  });
  ok("マージした PR " + Math.min(n, prs.length) + " こを見た");
})();

console.log("\n見つけた問題 " + problems + " こ・気になる所 " + notes + " こ");
process.exit(problems ? 1 : 0);
