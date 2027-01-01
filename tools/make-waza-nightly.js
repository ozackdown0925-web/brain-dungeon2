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
  "  var BURN_DUR = [6, 8, 10], BURN_DMG = [4, 5, 7], BURN_R = [20, 22, 24], BURN_GAP = 1.0;   // まとう秒・1回のダメージ（1-1 保護者「ずっと当たると強すぎ」：まとっているあいだずっとふれて合計 24/40/70＝フレアボムくらいまで）・ふれる長さ（ドット）・同じ敵にまた当たるまでの秒\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("bn-do", "    } else if (d.fx === \"fire\") {",
  "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう\n" +
  "      var BC = CHARS[ctrl]; BC.burn = BURN_DUR[L]; BC.burnLv = L; BC.bh = {}; BC.bfx = 0; effects.push({ type: \"baura\", ci: ctrl, lv: L, t: 0, max: BURN_DUR[L] });\n" +
  "      var bc0 = pcenter(); effects.push({ type: \"burnOn\", x: bc0.x, y: bc0.y + 2, lv: L, t: 0, max: 0.5 });\n" +
  "      shake = Math.max(shake, 0.06 + L * 0.03);\n" +
  "    } else if (d.fx === \"fire\") {");

put("bn-tick", "  function fwallTick(dt) { fbombTick();",
  "  function bauraDraw(e) {   // 1-1 保護者「ドットなのになめらかすぎる」：火の筋がらせんの形のまま、コマ送り（0.14秒ごと。1-1 保護者「半分くらいのスピードで」）で立ちのぼる。位置は1ドットにそろえる\n" +
  "    var m = null, pl = partyList(), i, k; for (i = 0; i < pl.length; i++) if (pl[i].ci === e.ci) m = pl[i]; if (!m) return;\n" +
  "    var L = e.lv, K = [3, 4, 5][L], fr = Math.floor(e.t / 0.14), cx = m.x + 8, by = m.y + 16, R = 9 + L * 2, H = 26 + L * 5, COL = [\"#fff0a0\", \"#ffd040\", \"#ffa020\", \"#ff7010\", \"#e84010\", \"#b82008\"], fa = Math.min(1, (e.max - e.t) / 0.4, e.t / 0.15);\n" +
  "    fxc.save();\n" +
  "    for (k = 0; k < K; k++) {\n" +
  "      var st = (fr + Math.round(k * 7 / K)) % 7, hq = st / 6 * 1.3, a0 = k / K * 6.2832 + fr * 0.22, lastX = null, lastY = null;\n" +
  "      for (var s2 = 0; s2 <= 26; s2++) { var q = hq - s2 * 0.02; if (q < 0 || q > 1) continue; var an = a0 + q * 2.2, sn = Math.sin(an), x = Math.round(cx + Math.cos(an) * R * (1 - q * 0.3)), y = Math.round(by - q * H + sn * R * 0.4); if (x === lastX && y === lastY) continue; lastX = x; lastY = y; fxc.globalAlpha = (sn < 0 ? 0.45 : 1) * fa; fxc.fillStyle = COL[Math.min(COL.length - 1, Math.floor(s2 / 4.5))]; fxc.fillRect(x, y, s2 < 18 ? 2 : 1, s2 < 5 ? 2 : 1); }\n" +
  "    }\n" +
  "    fxc.restore();\n" +
  "  }\n" +
  "  function burnTick(dt) {   // 1/1 バーニング：まとっている人のまわりの敵に当てる＋光の粒\n" +
  "    partyList().forEach(function (m) { var C = CHARS[m.ci]; if (!(C.burn > 0)) return; C.burn -= dt; var L = C.burnLv || 0, cx = m.x + 8, cy = m.y + 8, k;\n" +
  "      for (k in C.bh) if (C.bh[k] > 0) C.bh[k] -= dt;\n" +
  "      C.bfx = (C.bfx || 0) + dt; if (C.bfx >= 0.08) { C.bfx = 0;   /* 1-1 保護者：円柱のまわりを火の筋がななめに立ちのぼる */ if (Math.random() < 0.35) effects.push({ type: \"burnRing\", x: cx, y: cy + 7, r: 9 + L * 2, t: 0, max: 0.3 }); }\n" +
  "      TARGETS.forEach(function (t, j) { if (inactive(t) || (C.bh[j] || 0) > 0) return; var q = tcenter(t), dx = q.x - cx, dy = (q.y - cy) / 0.8; if (dx * dx + dy * dy > BURN_R[L] * BURN_R[L]) return; C.bh[j] = BURN_GAP; HITBY = m.me ? -1 : m.ci; if (hitTarget(t, BURN_DMG[L], L, \"fire\", \"magic\", Math.atan2(dy, dx))) effects.push({ type: \"burnHit\", x: (q.x + cx) / 2, y: (q.y + cy) / 2, lv: L, t: 0, max: 0.3 }); HITBY = -1; });\n" +
  "      if (C.burn <= 0) C.burn = 0; });\n" +
  "  }\n" +
  "  function fwallTick(dt) { fbombTick(); burnTick(dt);");

put("bn-draw", "      } else if (e.type === \"parring\") {",
  "      } else if (e.type === \"baura\") {   // 1-1 バーニング：円柱のまわりを、ななめ（らせん）に立ちのぼる火の筋。頭は黄、うしろはだいだい→赤。うしろ側はうすく\n" +
  "        if (CHARS[e.ci] && CHARS[e.ci].burn > 0) bauraDraw(e);\n" +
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
