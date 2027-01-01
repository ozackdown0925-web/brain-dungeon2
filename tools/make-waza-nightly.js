// 毎晩の技と術の試し（docs/skills-nightly.md）
// main の prototype/terrain/terrain.html（崖の部屋の試作）に、まだ保護者の OK が出ていない技・術を足して
// prototype/battle/waza-nightly.html（開いたらすぐ訓練場）を作る。
// OK が出た物は、同じ差しこみを terrain.html と live 写しに入れる（この表の該当の行をそのまま使う）。
// 使い方: node tools/make-waza-nightly.js
var fs = require("fs"), path = require("path");
var root = path.join(__dirname, "..");
// OK が出たら: node tools/make-waza-nightly.js --apply prototype/terrain/terrain.html （live 写しも同じ）＝試しの形をつけずに、そのファイルに差しこむ
var AP = process.argv.indexOf("--apply"), APPLY = AP >= 0 ? path.join(root, process.argv[AP + 1]) : null;
var src = fs.readFileSync(APPLY || path.join(root, "prototype/terrain/terrain.html"), "utf8");
var out = src;
function put(name, find, repl) {
  var n = out.split(find).length - 1;
  if (n !== 1) throw new Error(name + ": 差しこむ所が " + n + " か所（1か所のはず）: " + find.slice(0, 60));
  out = out.replace(find, function () { return repl; });
}
// ---- 試しのページの形 ----
if (!APPLY) put("title", "<title>崖の部屋の試作</title>", "<title>技と術の試作（訓練場）</title>");
if (!APPLY) put("train", "var TRAIN_START = false;", "var TRAIN_START = true;");
if (!APPLY) out = out.replace(/<meta name="claude:search" content="[^"]*">/, '<meta name="claude:search" content="ドット絵のアクションRPGの訓練場。こわれない像を相手に、剣や杖の技と術を出して動きと見た目をたしかめる画面。毎晩1つずつ足していく新しい技と術の試し。">');

// ---- まだ OK が出ていない技・術の差しこみ（毎晩ここに足す。OK が出たら --apply で terrain.html と live 写しに入れて、ここから消す） ----
// 12-29 居合斬り・ファイアは OK が出て崖の部屋の試作に入った（このファイルの git の履歴に差しこみの中身がある）
// 12-31 風神剣・フレイムウォール・水流剣・フレアボムも OK が出て崖の部屋の試作に入った（PR 94。差しこみの中身はこのファイルの git の履歴にある）


// ================= 1/1 剣術7 オートパリィ（パッシブ。シート「技」8行目。数字は Claude の案） =================
// 剣を持っているとき、攻撃を受けると一定の確率で自動でパリィ（受け止め方はパリィと同じ。大技・範囲は半減）。1回出たら2秒は出ない。
put("ap-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var AUTOP = 0, AUTOP_P = [0.1, 0.15, 0.2], AUTOP_CD = 2, AP_TEST = false;   // 1/1 オートパリィ（パッシブ）：-1＝なし。受けたときの確率 10/15/20%・1回出たら次まで2秒（数字は Claude の案）。AP_TEST＝試しで100%\n" +
  "  function apRoll(C) { var w = C.wpns ? C.wpns[C.w || 0] : \"\"; if (AUTOP < 0 || w !== \"sword\" || (C.apcd || 0) > 0) return false; if (!(AP_TEST || Math.random() < AUTOP_P[AUTOP])) return false; C.apcd = AUTOP_CD; return true; }\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("ap-hurt", "    if (Cp.parry > 0) {   // 12-19 パリィ：1回受け止めたら解除",
  "    if (!(Cp.parry > 0) && apRoll(Cp)) Cp.parry = 0.01;   // 1/1 オートパリィ：パリィと同じに受け止める\n" +
  "    if (Cp.parry > 0) {   // 12-19 パリィ：1回受け止めたら解除");

put("ap-cd", "CHARS.forEach(function (C) { if (C.parry > 0)",
  "CHARS.forEach(function (C) { if (C.apcd > 0) C.apcd = Math.max(0, C.apcd - dt); });   /* 1/1 オートパリィの待ち */ " +
  "CHARS.forEach(function (C) { if (C.parry > 0)");

put("ap-ui", "<button data-fzhp=\"1\">操作キャラの HP を半分に</button>",
  "<button data-fzhp=\"1\">操作キャラの HP を半分に</button>" +
  "        <br>オートパリィ（剣術7・パッシブ。剣を持っていると、攻撃を受けたとき一定の確率で自動でパリィ）：<button data-apj=\"-1\">なし</button><button data-apj=\"0\">Lv1</button><button data-apj=\"1\">Lv2</button><button data-apj=\"2\">Lv3</button> <button data-apt=\"1\">確率を100%に</button> <button data-aph=\"1\">ためしに攻撃を受ける</button>\n" +
  "");

put("ap-bind", "  function fzMark() {",
  "  function apMark() { var bs = document.querySelectorAll(\"button[data-apj]\"), i; for (i = 0; i < bs.length; i++) bs[i].className = +bs[i].getAttribute(\"data-apj\") === AUTOP ? \"on\" : \"\"; var bt = document.querySelector(\"button[data-apt]\"); if (bt) bt.className = AP_TEST ? \"on\" : \"\"; }\n" +
  "  setTimeout(function () { apMark(); bindAll(\"button[data-apj]\", function () { AUTOP = +this.getAttribute(\"data-apj\"); apMark(); this.blur(); }); bindAll(\"button[data-apt]\", function () { AP_TEST = !AP_TEST; apMark(); this.blur(); }); bindAll(\"button[data-aph]\", function () { hurt({ me: true, ci: ctrl, x: P.x, y: P.y }, 10, false, false); this.blur(); }); }, 0);   // 1/1 オートパリィの設定\n" +
  "  function fzMark() {");


// ================= 1/1 火 中級 バーニング（シート「術」5行目。数字は Claude の案） =================
// 自分に炎をまとう。まとっているあいだ、体にふれた敵に火のダメージ（同じ敵には1秒に1回）。見た目は火の絵を使わず、光の粒と足もとの輪で。
put("bn-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var BURN = { g: [25, 35, 45], name: \"バーニング\", lap: 0.8, max: 3, cd: [12, 12, 12], fx: \"burn\", mv: 0, mp: 8, ps: 0.4, tg: \"self\", el: \"fire\", spell: true };   // 1/1 火の中級の術（毎晩の術）：炎をまとってふれた敵にダメージ（12-27 保護者「触れたときにダメージ」）\n" +
  "  var BURN_DUR = [6, 8, 10], BURN_DMG = [14, 24, 36], BURN_R = [20, 22, 24], BURN_GAP = 1.0;   // まとう秒・1回のダメージ（倍率 0.6/1/1.5）・ふれる長さ（ドット）・同じ敵にまた当たるまでの秒\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("bn-do", "    } else if (d.fx === \"fire\") {",
  "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう\n" +
  "      var BC = CHARS[ctrl]; BC.burn = BURN_DUR[L]; BC.burnLv = L; BC.bh = {}; BC.bfx = 0;\n" +
  "      var bc0 = pcenter(); effects.push({ type: \"burnOn\", x: bc0.x, y: bc0.y + 2, lv: L, t: 0, max: 0.5 });\n" +
  "      shake = Math.max(shake, 0.06 + L * 0.03);\n" +
  "    } else if (d.fx === \"fire\") {");

put("bn-tick", "  function fwallTick(dt) { fbombTick();",
  "  function bstreakDraw(e, p) {   // 1-1 火の筋：円柱の面を、ななめ上へのびていく線（頭は黄→だいだい→赤の尾）\n" +
  "    var m = null, pl = partyList(), i; for (i = 0; i < pl.length; i++) if (pl[i].ci === e.ci) m = pl[i]; if (!m) return;\n" +
  "    var cx = m.x + 8, by = m.y + 16, N = 14, COL = [\"#fff0a0\", \"#ffd040\", \"#ffa020\", \"#ff7010\", \"#e84010\", \"#b82008\", \"#801204\"], pts = [];\n" +
  "    for (i = 0; i < N; i++) { var q = p * 1.15 - i * 0.03; if (q < 0 || q > 1) continue; var an = e.a0 + q * 1.3, sn = Math.sin(an); pts.push({ x: cx + Math.cos(an) * e.R * (1 - q * 0.3), y: by - q * e.h + sn * e.R * 0.4, b: sn < 0, i: i }); }\n" +
  "    fxc.save();\n" +
  "    for (i = pts.length - 1; i > 0; i--) { var a = pts[i - 1], b = pts[i], ci = Math.min(COL.length - 1, Math.floor(a.i * COL.length / N)), dx = b.x - a.x, dy = b.y - a.y, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 2)), k;\n" +
  "      fxc.globalAlpha = (a.b ? 0.45 : 1) * Math.min(1, (1 - p) * 2.5); fxc.fillStyle = COL[ci];\n" +
  "      for (k = 0; k <= n; k++) { var w = a.i < 3 ? 1.5 : 1; fxc.fillRect(Math.round((a.x + dx * k / n) * 2) / 2, Math.round((a.y + dy * k / n) * 2) / 2, w, w); } }\n" +
  "    fxc.restore();\n" +
  "  }\n" +
  "  function burnTick(dt) {   // 1/1 バーニング：まとっている人のまわりの敵に当てる＋光の粒\n" +
  "    partyList().forEach(function (m) { var C = CHARS[m.ci]; if (!(C.burn > 0)) return; C.burn -= dt; var L = C.burnLv || 0, cx = m.x + 8, cy = m.y + 8, k;\n" +
  "      for (k in C.bh) if (C.bh[k] > 0) C.bh[k] -= dt;\n" +
  "      C.bfx = (C.bfx || 0) + dt; if (C.bfx >= [0.08, 0.06, 0.045][L]) { C.bfx = 0; effects.push({ type: \"bstreak\", ci: m.ci, a0: Math.random() * 6.283, R: 9 + L * 2 + Math.random() * 2, h: 26 + L * 5 + Math.random() * 6, t: 0, max: 0.55 + Math.random() * 0.15, lv: L });   /* 1-1 保護者：円柱のまわりを火の筋がななめに立ちのぼる */ if (Math.random() < 0.35) effects.push({ type: \"burnRing\", x: cx, y: cy + 7, r: 9 + L * 2, t: 0, max: 0.3 }); }\n" +
  "      TARGETS.forEach(function (t, j) { if (inactive(t) || (C.bh[j] || 0) > 0) return; var q = tcenter(t), dx = q.x - cx, dy = (q.y - cy) / 0.8; if (dx * dx + dy * dy > BURN_R[L] * BURN_R[L]) return; C.bh[j] = BURN_GAP; HITBY = m.me ? -1 : m.ci; if (hitTarget(t, BURN_DMG[L], L, \"fire\", \"magic\", Math.atan2(dy, dx))) effects.push({ type: \"burnHit\", x: (q.x + cx) / 2, y: (q.y + cy) / 2, lv: L, t: 0, max: 0.3 }); HITBY = -1; });\n" +
  "      if (C.burn <= 0) C.burn = 0; });\n" +
  "  }\n" +
  "  function fwallTick(dt) { fbombTick(); burnTick(dt);");

put("bn-draw", "      } else if (e.type === \"parring\") {",
  "      } else if (e.type === \"bstreak\") {   // 1-1 バーニング：円柱のまわりを、ななめ（らせん）に立ちのぼる火の筋。頭は黄、うしろはだいだい→赤。うしろ側はうすく\n" +
  "        bstreakDraw(e, p);\n" +
  "      } else if (e.type === \"ember\") {   // 1/1 バーニング：上へのぼる光の粒（白→黄→だいだい→赤）\n" +
  "        var ey = e.y - p * (18 + e.lv * 6), ex = e.x + e.vx * p + Math.sin(e.t * 18 + e.x) * 1.2; fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = 1 - p * 0.7; fxc.fillStyle = p < 0.2 ? \"#ffffff\" : p < 0.45 ? \"#ffe070\" : p < 0.75 ? \"#ff9a3a\" : \"#e0442a\"; var es = p < 0.55 ? 2 : 1; fxc.fillRect(Math.round(ex), Math.round(ey), es, es); fxc.restore();\n" +
  "      } else if (e.type === \"burnRing\") {   // 足もとの熱の輪\n" +
  "        fbRing(e.x, e.y, e.r + p * 4, p < 0.4 ? \"#ffa030\" : \"#e0401a\", 0.8 * (1 - p)); fbRing(e.x, e.y, e.r - 2 + p * 3, \"#ff6a10\", 0.4 * (1 - p));\n" +
  "      } else if (e.type === \"burnOn\") {   // まとう瞬間：足もとから輪が広がり、光がはじける\n" +
  "        fbFlash(e.x, e.y, 12 + e.lv * 3, Math.min(0.99, p * 1.4), e.lv === 2); fbRing(e.x, e.y + 6, (10 + e.lv * 3) * (0.4 + p), \"#ffffff\", 1 - p);\n" +
  "      } else if (e.type === \"burnHit\") {   // ふれた敵に当たったときの小さな光\n" +
  "        fbFlash(e.x, e.y, 7 + e.lv * 2, Math.min(0.99, p), false);\n" +
  "      } else if (e.type === \"parring\") {");

put("bn-sets", "staffA: [FBOMB, FWALL, FIREJ], staffB: [HEAL, AID, null]", "staffA: [BURN, FBOMB, FIREJ], staffB: [FWALL, HEAL, AID]");
put("bn-tint", "|| d.fx === \"fbomb\") return", "|| d.fx === \"fbomb\" || d.fx === \"burn\") return");

if (APPLY) { fs.writeFileSync(APPLY, out); console.log(APPLY + " に差しこんだ"); }
else { fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out); console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）"); }
