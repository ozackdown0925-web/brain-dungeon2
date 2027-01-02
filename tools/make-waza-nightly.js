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
  if (APPLY && process.env.ONLY && name.indexOf(process.env.ONLY) !== 0) return;   // OK が出た物だけ入れる（ONLY=ap- など）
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


// 1-2 オートパリィ・暗黒剣・プロミネンス・魔炎連舞・メギドフレイムも OK が出て崖の部屋の試作に入れた（PR 103 ごろ。差しこみの中身はこのファイルの git の履歴にある）

// ================= 1/2 夕 剣術9 無双連斬（シート「技」10行目。数字は Claude の案） =================
// 1-2 保護者：残像を残しながら相手へ飛びこむ → ぶつかったら画面が暗転（相手だけシルエットで残す）→ 相手に何回も斬撃。演出のあいだは時間が止まる。
put("ms-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var MUSOU = { g: [60, 80, 100], name: \"無双連斬\", lap: 0.6, max: 3, cd: [20, 20, 20], fx: \"musou\", mv: 0, mp: 14, ps: 0.5, tg: \"enemy\", rg: 120 };   // 1/2 剣術9（毎晩の技）：最強の剣技\n" +
  "  var MUSOU_TOT = [72, 96, 120], MUSOU_N = [8, 11, 14], MUSOU_REACH = [130, 150, 170], MUSOU_GAP = 0.09, MUSOU_IN = 0.22;   // 合計ダメージ（倍率 3/4/5）・斬る回数・飛びこめる長さ・斬る間の秒・暗くなるまでの秒\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("ms-start", "    } else if (fx === \"spin\") {",
  "    } else if (fx === \"musou\") {   // 1/2 無双連斬：相手へ飛びこむ\n" +
  "      var mt = et0 && !inactive(et0) ? et0 : (typeof defaultEnemy === \"function\" ? defaultEnemy() : null);\n" +
  "      M = { k: \"musou\", tg: mt, max: 9, ph: \"dash\", left: MUSOU_REACH[L], wt: 0 };\n" +
  "    } else if (fx === \"spin\") {");

put("ms-move", "    } else if (M.k === \"spin\") {",
  "    } else if (M.k === \"musou\") {   // 1/2 無双連斬\n" +
  "      if (M.ph === \"dash\") { var mc3 = pcenter(), mvx3 = ca, mvy3 = sa, md3 = 999; if (M.tg && !inactive(M.tg)) { var tq3 = tcenter(M.tg); md3 = Math.sqrt((tq3.x - mc3.x) * (tq3.x - mc3.x) + (tq3.y - mc3.y) * (tq3.y - mc3.y)); if (md3 > 0.5) { mvx3 = (tq3.x - mc3.x) / md3; mvy3 = (tq3.y - mc3.y) / md3; } M.ang2 = Math.atan2(mvy3, mvx3); }\n" +
  "        M.wt += dt; if (M.wt >= 0.025) { M.wt = 0; ghost(0.3); }   // 残像\n" +
  "        if (md3 <= 20) { M.ph = \"cut\"; effects.push({ type: \"musou\", tg: M.tg, lv: L, n: MUSOU_N[L], dmg: Math.round(MUSOU_TOT[L] / MUSOU_N[L]), ang: M.ang2 != null ? M.ang2 : ang, done: 0, seed: Math.random() * 6.28, t: 0, max: MUSOU_IN + MUSOU_N[L] * MUSOU_GAP + 0.55 }); shake = Math.max(shake, 0.12); }\n" +
  "        else { var step3 = 380 * dt; M.left -= step3; if (M.left <= 0 || !moveBy(M, mvx3 * step3, mvy3 * step3)) M.max = M.t; } }   // とどかない・かべなら終わり\n" +
  "      else if (M.ph === \"cut\") { M.ph = \"pass\"; M.pl = 22; }\n" +
  "      else if (M.ph === \"pass\") { var a4 = M.ang2 != null ? M.ang2 : ang, pst = Math.min(M.pl, 4); M.pl -= pst; if (!moveBy(M, Math.cos(a4) * pst, Math.sin(a4) * pst)) M.pl = 0; ghost(0.2); if (M.pl <= 0) { M.ph = \"end\"; M.max = M.t + 0.12; } }   // 斬り終えたら相手のうしろへぬける\n" +
  "    } else if (M.k === \"spin\") {");

put("ms-pause", "    if (megAct()) { updateEffects(); refreshSkillButtons(); return; }",
  "    if (megAct() || msAct()) { updateEffects(); refreshSkillButtons(); return; }   // 1-2 無双連斬の演出のあいだも時間が止まる");

put("ms-dim", "      megDim();   // 1-2", "      msDim(); megDim();   // 1-2");

put("ms-tick", "function fwallTick(dt) { fbombTick();", "function fwallTick(dt) { musouTick(); fbombTick();");

put("ms-fn", "  function bauraDraw(e) {",
  "  function msAct() { for (var i = 0; i < effects.length; i++) if (effects[i].type === \"musou\") return effects[i]; return null; }\n" +
  "  var MSC = document.createElement(\"canvas\"), MSX; MSC.width = 160; MSC.height = 160; MSX = MSC.getContext(\"2d\");\n" +
  "  function msSil(t, col) {   // 相手をひと色のシルエットで描く\n" +
  "    var rc = ctx, ox = Math.round(t.x) - 72, oy = Math.round(t.y) - 88; MSX.setTransform(1, 0, 0, 1, 0, 0); MSX.globalCompositeOperation = \"source-over\"; MSX.globalAlpha = 1; MSX.clearRect(0, 0, 160, 160); MSX.setTransform(1, 0, 0, 1, -ox, -oy);\n" +
  "    ctx = MSX; try { if (t.dummy) drawDummy(t); else drawEnemyBody(t, true); } finally { ctx = rc; }\n" +
  "    MSX.setTransform(1, 0, 0, 1, 0, 0); MSX.globalCompositeOperation = \"source-atop\"; MSX.fillStyle = col; MSX.fillRect(0, 0, 160, 160); MSX.globalCompositeOperation = \"source-over\";\n" +
  "    ctx.drawImage(MSC, ox, oy); }\n" +
  "  function msDim() { var e = msAct(); if (!e) return; var a = Math.min(1, e.t / MUSOU_IN), endT = MUSOU_IN + e.n * MUSOU_GAP + 0.25; if (e.t > endT) a = Math.max(0, 1 - (e.t - endT) / 0.3);   // まっ暗（使う人もかくれる）→ 相手だけシルエット\n" +
  "    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = \"#000000\"; ctx.fillRect(camX - 8, camY - 8, VW + 16, VH + 16); ctx.restore();\n" +
  "    if (e.tg && a > 0.5) msSil(e.tg, e.t > MUSOU_IN + e.n * MUSOU_GAP && e.t < endT ? \"#ffffff\" : \"#c8d0e0\"); }\n" +
  "  function musouTick() { effects.forEach(function (e) { if (e.type !== \"musou\" || !e.tg) return; while (e.done < e.n && e.t >= MUSOU_IN + e.done * MUSOU_GAP) { e.done++; var last = e.done === e.n;   // 1回ずつ斬る（最後は大きく）\n" +
  "    if (!inactive(e.tg)) hitTarget(e.tg, last ? e.dmg * 2 : e.dmg, e.lv, null, \"slash\", e.ang); if (last) shake = Math.max(shake, 0.3); } }); }\n" +
  "  function musouDraw(e) {   // 1-2 保護者：刃で切ったような斬撃＝両はしが細くまん中が太い三日月。1コマ目で走りぬけ→白い三日月→細くなって消える（コマ送り）。画面は光らせない\n" +
  "    if (!e.tg) return; var q0 = tcenter(e.tg), q = q0, i, k;\n" +
  "    if (!e.rs) { e.rs = []; var pa = -9; for (i = 0; i < e.n; i++) { var ra; do { ra = Math.random() * 3.1416; } while (i > 0 && (Math.abs(ra - pa) < 0.6 || Math.abs(ra - pa) > 2.54)); pa = ra; e.rs.push({ a: ra, dx: Math.round(Math.random() * 16 - 8), dy: Math.round(Math.random() * 12 - 8), sg: Math.random() < 0.5 ? 1 : -1, ln: Math.random() }); } }   // 1-2 保護者「回転して見える」→ 向き・位置・そりを1回ずつばらばらに（前とにた向きはさける）\n" +
  "    for (i = 0; i < e.n; i++) { q = { x: q0.x + e.rs[i].dx, y: q0.y + e.rs[i].dy }; var t0 = MUSOU_IN + i * MUSOU_GAP, p = (e.t - t0) / 0.2; if (p < 0 || p >= 1) continue; var last = i === e.n - 1, fr = Math.min(3, Math.floor(p * 4)), an = e.rs[i].a, ca = Math.cos(an), sa = Math.sin(an), nx = -sa, ny = ca, sg = e.rs[i].sg;\n" +
  "      var L2 = (last ? 56 : 28 + Math.round(e.rs[i].ln * 14)) + e.lv * 4, bow = (last ? 12 : 7) * sg, W0 = last ? 7 : 5, wk = [1, 1, 0.55, 0.25][fr], sweep = fr === 0 ? 0.55 : 1;   // 長さ・そり・太さ。コマごとに細くなる\n" +
  "      fxc.save(); fxc.globalAlpha = fr < 2 ? 1 : fr === 2 ? 0.75 : 0.45;\n" +
  "      for (k = -L2; k <= Math.round(L2 * (sweep * 2 - 1)); k += 0.5) { var u = k / L2, f2 = 1 - u * u, cx2 = q.x + ca * k + nx * bow * f2, cy2 = q.y + sa * k + ny * bow * f2, th = Math.max(1, Math.round(W0 * wk * f2)), m;\n" +
  "        for (m = 0; m < th; m += 0.5) { var off = m - th * (sg > 0 ? 1 : 0), ex = Math.round(cx2 + nx * off), ey = Math.round(cy2 + ny * off); fxc.fillStyle = th > 2 && (m < 1 || m >= th - 1) ? \"#8fc0ff\" : \"#ffffff\"; fxc.fillRect(ex, ey, 1, 1); } }   // ふちはうすい青、中は白\n" +
  "      if (fr <= 1) { fxc.fillStyle = \"#ffffff\"; for (k = 0; k < 4 + e.lv; k++) { var sp = 6 + ((k * 13 + i * 5) % 14) * (fr + 1) * 0.6, sa2 = an + (k % 2 ? 1.57 : -1.57) + ((k * 0.7) % 1.2) - 0.6; fxc.fillRect(Math.round(q.x + Math.cos(sa2) * sp), Math.round(q.y + Math.sin(sa2) * sp), k % 3 ? 1 : 2, 1); } }   // 切り口から飛ぶ火花\n" +
  "      fxc.restore(); }\n" +
  "    var endT = MUSOU_IN + e.n * MUSOU_GAP, ep = (e.t - endT) / 0.4; if (ep >= 0 && ep < 1) { var cl = Math.round((60 + e.lv * 10) * (1 - ep * 0.5)), cw = ep < 0.3 ? 3 : 1; fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = 1 - ep; fxc.fillStyle = \"#ffffff\"; fxc.fillRect(Math.round(q.x - cl), Math.round(q.y) - (cw >> 1), cl * 2, cw); fxc.fillRect(Math.round(q.x) - (cw >> 1), Math.round(q.y - cl * 0.7), cw, Math.round(cl * 1.4)); fxc.restore(); }   // 最後：十字の光\n" +
  "  }\n" +
  "  function bauraDraw(e) {");

put("ms-draw", "      } else if (e.type === \"fbomb\") {",
  "      } else if (e.type === \"musou\") {   // 1/2 無双連斬\n        musouDraw(e);\n" +
  "      } else if (e.type === \"whealE\") {   // 1/2 ウォーターヒール\n        whealDraw(e, p);\n" +
  "      } else if (e.type === \"fbomb\") {");

// ================= 1/2 夕 水 初級 ウォーターヒール（シート「術」8行目。数字は Claude の案） =================
// 仲間1人を回復する水。水の絵は使わず、光でつくる：水の色の光のしずくが上から落ち → 足もとに波紋の輪が広がり、体のまわりに水の色の光がゆらめいてのぼる。
put("wh-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var WHEAL = { g: [20, 30, 40], name: \"ウォーターヒール\", lap: 0.8, max: 3, cd: [6, 6, 6], fx: \"heal\", wv: true, mv: 0, mp: 5, ps: 0.3, tg: \"ally\", el: \"water\", spell: true };   // 1/2 水の初級の術（毎晩の術）。fx は いやしの光 と同じ heal（相手のえらび方が同じ）で、wv＝水の回復\n" +
  "  var WHEAL_PCT = [0.25, 0.37, 0.55];   // 最大 HP の何割を回復（倍率 1/1.5/2.2）\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("wh-do", "    } else if (d.fx === \"heal\") {\n      healArea(P.sk0hc != null ? P.sk0hc : lowestHp(), lv, 0.35);",
  "    } else if (d.fx === \"heal\" && d.wv) {   // 1/2 ウォーターヒール：えらんだ1人だけ\n" +
  "      var whc = P.sk0hc != null ? P.sk0hc : lowestHp(); if (whc < 0 || CHARS[whc].down) whc = lowestHp();\n" +
  "      if (whc >= 0) { var WD = CHARS[whc], wv = Math.round(WD.hpMax * WHEAL_PCT[L]), wp = charPos(whc); WD.hp = Math.min(WD.hpMax, WD.hp + wv);   // 1-3 保護者：満タンでも回復の数字はいつもと同じだけ出す\n" +
  "       pops.push({ x: wp.x + 8, y: wp.y - 14, t: 0, val: \"+\" + wv, lv: 0, heal: true }); var wo = charObj(whc); if (wo) elHit(wo, \"mp\"); effects.push({ type: \"whealE\", ci: whc, lv: L, t: 0, max: 1.2 }); refreshCards(); }\n" +
  "    } else if (d.fx === \"heal\") {\n      healArea(P.sk0hc != null ? P.sk0hc : lowestHp(), lv, 0.35);");

put("wh-fn", "  function bauraDraw(e) {",
  "  function whealDraw(e, p) {   // 水の光：しずくが落ちる → 波紋 → 水の色の光の柱がのぼる（1-3 保護者「出ないことがある」→ 太く明るく・長く）\n" +
  "    var pp = charPos(e.ci), cx = pp.x + 8, fy = pp.y + 15, t = e.t, L = e.lv, i, k, fr = Math.floor(t / 0.05), N = 10 + L * 3;\n" +
  "    fxc.save(); fxc.globalCompositeOperation = \"lighter\";\n" +
  "    if (t < 0.35) { for (i = 0; i < N; i++) { var dx = ((i * 37) % 28) - 14, dl = (i % 4) * 0.05, q = Math.max(0, Math.min(1, (t - dl) / 0.2)); if (q <= 0 || q >= 1) continue; var dy = fy - 6 - (1 - q) * 70; fxc.globalAlpha = 1; fxc.fillStyle = \"#7ad8ff\"; fxc.fillRect(Math.round(cx + dx * (1 - q * 0.5)), Math.round(dy) - 5, 1, 5); fxc.fillStyle = \"#ffffff\"; fxc.fillRect(Math.round(cx + dx * (1 - q * 0.5)) - 1, Math.round(dy), 3, 2); } }   // 光のしずくが落ちる\n" +
  "    if (t >= 0.2) { var rp = (t - 0.2) / (e.max - 0.2), ca2 = rp < 0.6 ? 1 : 1 - (rp - 0.6) / 0.4;\n" +
  "      for (k = 0; k < 3; k++) { var rq = rp * 1.5 - k * 0.22; if (rq <= 0 || rq >= 1) continue; var rr = 5 + rq * (20 + L * 6), n = Math.round(rr * 7); fxc.globalAlpha = 1 - rq; for (i = 0; i < n; i++) { var an = i / n * 6.2832; fxc.fillStyle = (i + k) % 3 ? \"#5cc8ff\" : \"#ffffff\"; fxc.fillRect(Math.round(cx + Math.cos(an) * rr), Math.round(fy + Math.sin(an) * rr * 0.45), 2, 1); } }   // 足もとの波紋（太く）\n" +
  "      var ch = Math.round(30 + L * 8), cw = 7 + L; fxc.globalAlpha = 0.35 * ca2; fxc.fillStyle = \"#3aa0e8\"; fxc.fillRect(cx - cw, fy - ch, cw * 2 + 1, ch); fxc.globalAlpha = 0.45 * ca2; fxc.fillStyle = \"#a6e6ff\"; fxc.fillRect(cx - (cw >> 1), fy - ch, cw + 1, ch);   // 水の色の光の柱\n" +
  "      for (i = 0; i < 26 + L * 8; i++) { var h = (i * 11 + fr * 4) % (ch + 6), sx = Math.round(cx + Math.sin(i * 1.7 + t * 9) * (cw - 1)), sy = Math.round(fy - 2 - h); fxc.globalAlpha = ca2 * (1 - h / (ch + 6)); fxc.fillStyle = i % 3 ? \"#8fdcff\" : \"#ffffff\"; fxc.fillRect(sx, sy, i % 3 ? 1 : 2, 2); } }   // ゆらめいてのぼる光の粒\n" +
  "    fxc.restore(); }\n" +
  "  function bauraDraw(e) {");

put("wh-tint", "    if (d.fx === \"heal\") return [\"150,240,180\", \"30,120,70\"];",
  "    if (d.fx === \"heal\" && d.wv) return [\"160,220,255\", \"30,80,150\"];   // 1/2 ウォーターヒール：水の色\n    if (d.fx === \"heal\") return [\"150,240,180\", \"30,120,70\"];");

put("ms-marks", "    if (!dark) drawBodyMarks();", "    if (!dark && !msAct()) drawBodyMarks();   // 1-2 無双連斬の暗転では頭の印も出さない");
put("ms-marks2", "&& !dark && !megAct()) { drawCtrlMark", "&& !dark && !megAct() && !msAct()) { drawCtrlMark");
put("ms-marks3", "    drawAim();\n    drawHealMark();\n    drawSkillRing();\n    drawCasting();\n", "    if (!msAct()) { drawAim(); drawHealMark(); drawSkillRing(); drawCasting(); }   // 1-2 無双連斬の暗転では ねらいの印・ための輪も出さない\n");
put("ms-fxonly", "  function drawEffects() {\n    var c = pcenter(), i, k;\n", "  function drawEffects() {\n    var c = pcenter(), i, k;\n    var msE = msAct(); if (msE) { ringQ = []; musouDraw(msE); return; }   // 1-2 無双連斬の暗転のあいだは斬撃だけ（輪や仲間の印は出さない）\n");
// 1-3 仲間に命じた技のあとのワープの直し（PR 110 と同じ。main に入ったらこの2つは消す）
if (!APPLY) put("aw-1", "    if (P.fx == null) P.fx = P.x; if (P.fy == null) P.fy = P.y; if (P.lift == null)", "    if (!a.mot || P.fx == null) P.fx = P.x; if (!a.mot || P.fy == null) P.fy = P.y; if (P.lift == null)");
if (!APPLY) put("aw-2", "      for (k = 0; k < RUN_KEYS.length; k++) { a[RUN_KEYS[k]] = P[RUN_KEYS[k]]; P[RUN_KEYS[k]] = sv[RUN_KEYS[k]]; }", "      for (k = 0; k < RUN_KEYS.length; k++) { a[RUN_KEYS[k]] = P[RUN_KEYS[k]]; P[RUN_KEYS[k]] = sv[RUN_KEYS[k]]; }\n      if (!a.mot) { a.fx = 0; a.fy = 0; }   // 1-3 仲間の fx・fy は歩くときの端数なので、技の動きが終わったら 0 に");
// 1-3 保護者「それでお願いします」：走りぬける技（居合斬り・水流剣・無双連斬）が終わって敵の体と重なっていたら、走ってきた向きのまま向こうへぬける。向こうがかべなら手前へ。少しずつすべらせる（ワープしない）
put("do-fn", "  function bauraDraw(e) {",
  "  function ovFoe(x, y) { for (var i = 0; i < TARGETS.length; i++) { var t = TARGETS[i]; if (inactive(t)) continue; var q = tcenter(t); if (Math.abs(q.x - x - 8) < 13 && Math.abs(q.y - y - 8) < 13) return true; } return false; }\n" +
  "  function dashOutTo(a) {   // 重なっていなければ null。向こう→手前の順に、かべでなく重ならない所をさがす\n" +
  "    if (!ovFoe(P.x, P.y)) return null; var ca = Math.cos(a), sa = Math.sin(a), sg, k;\n" +
  "    for (sg = 1; sg >= -1; sg -= 2) for (k = 1; k <= 40; k++) { var nx = Math.round(P.x + ca * k * sg), ny = Math.round(P.y + sa * k * sg); if (blocked(nx, ny)) break; if (!ovFoe(nx, ny)) return { x: nx, y: ny }; }\n" +
  "    return null; }\n" +
  "  function bauraDraw(e) {");
put("do-mot", "    if (M.t >= M.max) { P.mot = null; P.lift = 0; P.leanX = 0; P.leanY = 0; P.busy = 0.12;",
  "    if (M.t >= M.max && !M.sld && (M.k === \"iai\" || M.k === \"suiryu\" || M.k === \"musou\")) { M.sld = true; M.sl = dashOutTo(M.k === \"suiryu\" && M.sd != null ? M.sd : M.k === \"musou\" && M.ang2 != null ? M.ang2 : ang); }   // 1-3 走りぬけたあと敵と重なっていたら\n" +
  "    if (M.sl) { var sdx = M.sl.x - P.x, sdy = M.sl.y - P.y, sdl = Math.sqrt(sdx * sdx + sdy * sdy); if (sdl <= 4) { P.x = M.sl.x; P.y = M.sl.y; M.sl = null; } else { P.x = Math.round(P.x + sdx / sdl * 4); P.y = Math.round(P.y + sdy / sdl * 4); M.max = M.t + dt; } P.fx = P.x; P.fy = P.y; }   // 1コマ4ドットずつすべる\n" +
  "    if (M.t >= M.max) { P.mot = null; P.lift = 0; P.leanX = 0; P.leanY = 0; P.busy = 0.12;");
if (!APPLY) put("ms-sets", "    swordA: [MAEN, ANKOKU, SUIRYU]", "    swordA: [MUSOU, MAEN, ANKOKU]");
if (!APPLY) put("wh-sets", "staffB: [BURN, HEAL, AID]", "staffB: [WHEAL, BURN, HEAL]");

if (APPLY) { fs.writeFileSync(APPLY, out); console.log(APPLY + " に差しこんだ"); }
else { fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out); console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）"); }
