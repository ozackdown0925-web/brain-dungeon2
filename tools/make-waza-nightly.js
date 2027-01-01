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


// 1/1 バーニングは OK が出て崖の部屋の試作に入れた（水流剣・もどるの直しと同じ PR。差しこみの中身はこのファイルの git の履歴にある）

// ================= 1/2 剣術6 暗黒剣（シート「技」7行目。数字は Claude の案） =================
// 剣をふると、黒い三日月の斬撃（ふちはむらさきの光）が前へコマ送りで進み、通った敵みんなに1回ずつ当たる（闇）。当たった所はむらさきの光が内へすいこまれる。
put("ak-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var ANKOKU = { g: [15, 25, 35], name: \"暗黒剣\", lap: 0.35, max: 3, cd: [8, 8, 8], fx: \"ankoku\", mv: 0, mp: 4, ps: 0.4, el: \"dark\" };   // 1/2 剣術6（毎晩の技）：前へ黒の斬撃\n" +
  "  var ANKOKU_DMG = [24, 36, 53], ANKOKU_LEN = [110, 140, 170], ANKOKU_W = [16, 20, 26], ANKOKU_SPD = 240;   // 倍率 1/1.5/2.2（シート）・進む長さ（1-2 保護者「もうちょっと飛んでも」）・三日月のはば（半分）・1秒に進むドット（1-2 保護者「カクついて見える」：風神剣と同じになめらかに進む）\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("ak-do", "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう",
  "    } else if (d.fx === \"ankoku\") {   // 1/2 暗黒剣：黒い三日月の斬撃が前へ進む\n" +
  "      startSwing(P, ang, 140, 0.22); effects.push({ type: \"akOn\", x: c.x, y: c.y + 6, lv: L, t: 0, max: 0.3 });\n" +
  "      effects.push({ type: \"ankoku\", x: c.x + Math.cos(ang) * 6, y: c.y + Math.sin(ang) * 6, ang: ang, lv: L, len: ANKOKU_LEN[L], w: ANKOKU_W[L], dmg: ANKOKU_DMG[L], d: 0, stop: -1, hit: [], t: 0, max: ANKOKU_LEN[L] / ANKOKU_SPD + 0.3 });\n" +
  "      effects.push({ type: \"akArc\", x: c.x, y: c.y, ang: ang, lv: L, t: 0, max: 0.18 });\n" +
  "      shake = Math.max(shake, 0.04 + L * 0.03);\n" +
  "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう");

put("ak-tick", "function fwallTick(dt) { fbombTick(); burnTick(dt);", "function fwallTick(dt) { fbombTick(); burnTick(dt); ankokuTick(); promTick(dt);");

put("ak-draw", "      } else if (e.type === \"fbomb\") {",
  "      } else if (e.type === \"ankoku\") {   // 1/2 暗黒剣\n        ankokuDraw(e);\n" +
  "      } else if (e.type === \"akArc\") {\n        akArcDraw(e, p);\n" +
  "      } else if (e.type === \"akOn\" || e.type === \"akHit\") {   // 1/2 暗黒剣：使ったとき・当たったとき\n        akRingDraw(e, p);\n" +
  "      } else if (e.type === \"prom\") {   // 1/2 プロミネンス\n        promDraw(e);\n" +
  "      } else if (e.type === \"brnMk\") {   // 1/2 やけどの印\n        brnMkDraw(e);\n" +
  "      } else if (e.type === \"fbomb\") {");

put("ak-fn", "  function bauraDraw(e) {",
  "  function akU(e) { return { x: Math.cos(e.ang), y: Math.sin(e.ang) }; }\n" +
  "  function ankokuTick() { effects.forEach(function (e) { if (e.type !== \"ankoku\") return;   // 1/2 暗黒剣：まっすぐなめらかに進み、通った所の敵に1回ずつ\n" +
  "    var u = akU(e), dd = Math.min(e.len, e.t * ANKOKU_SPD);\n" +
  "    if (e.stop < 0) { var hx = e.x + u.x * dd, hy = e.y + u.y * dd; if (solidTile(Math.floor(hx / T), Math.floor((hy + 4) / T))) e.stop = Math.max(0, dd - 6); }   // 岩・柱で止まる\n" +
  "    e.d = e.stop >= 0 ? Math.min(dd, e.stop) : dd; if (!e.done && (e.d >= e.len || e.stop >= 0)) { e.done = true; e.tEnd = e.t; }\n" +
  "    TARGETS.forEach(function (t, j) { if (inactive(t) || e.hit.indexOf(j) >= 0) return; var q = tcenter(t), rx = q.x - e.x, ry = q.y - e.y, al = rx * u.x + ry * u.y, pp = Math.abs(rx * u.y - ry * u.x); if (al < -6 || al > e.d + 8 || pp > e.w + 6) return;\n" +
  "      e.hit.push(j); if (hitTarget(t, e.dmg, e.lv, \"dark\", \"slash\", e.ang)) { effects.push({ type: \"akHit\", x: q.x, y: q.y, lv: e.lv, ang: e.ang, t: 0, max: 0.32, inw: true }); freeze = Math.max(freeze, 3 + e.lv * 2); shake = Math.max(shake, 0.06 + e.lv * 0.03); } }); }); }\n" +
  "  function akCres(cx, cy, ang, R, th, a, lite) {   // 三日月（進む向きにふくらむ）：前のふち＝白→うすむらさき→むらさき→こいむらさき→うしろは黒。lite＝影用（むらさきだけ）\n" +
  "    var COL = lite ? [\"#9a5ae0\", \"#6a3aa8\", \"#3a1a60\"] : [\"#ffffff\", \"#e0c8ff\", \"#b07af0\", \"#7a3ac0\", \"#3a1a60\", \"#12061e\"], k, w, N = 20; cx = Math.round(cx); cy = Math.round(cy); fxc.save(); fxc.globalAlpha = a;\n" +
  "    for (k = -N; k <= N; k++) { var a2 = ang + k / N * 1.25, tw = Math.max(1, Math.round(th * (1 - Math.pow(Math.abs(k) / (N + 1), 1.6)))); for (w = 0; w <= tw; w++) { var rr = R - w; fxc.fillStyle = COL[Math.min(COL.length - 1, Math.floor(w / Math.max(1, tw) * (COL.length - 1) + (w === 0 ? 0 : 0.5)))]; fxc.fillRect(Math.round(cx - Math.cos(ang) * R * 0.6 + Math.cos(a2) * rr), Math.round(cy - Math.sin(ang) * R * 0.6 + Math.sin(a2) * rr), 1, 1); } }\n" +
  "    fxc.restore(); }\n" +
  "  function ankokuDraw(e) {\n" +
  "    var u = akU(e), L = e.lv, th = 6 + L * 2, fa = e.done ? Math.max(0, 1 - (e.t - e.tEnd) / 0.25) : 1, k, cx = e.x + u.x * e.d, cy = e.y + u.y * e.d;\n" +
  "    if (fa > 0) {\n" +
  "      for (k = 4; k >= 1; k--) { var bd = e.d - k * 7; if (bd < 0) continue; akCres(e.x + u.x * bd, e.y + u.y * bd, e.ang, e.w - k, Math.max(2, th - k), (0.55 - k * 0.11) * fa, true); }   // うしろに残るむらさきの影\n" +
  "      akCres(cx, cy, e.ang, e.w, th, fa, false);\n" +
  "      if (L >= 1) akCres(cx - u.x * 6, cy - u.y * 6, e.ang, e.w - 6, 2 + L, 0.8 * fa, false);   // Lv2 から：内がわにもう1本\n" +
  "      fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = 0.35 * fa; fxc.fillStyle = \"#7a3ac0\"; for (k = -e.w; k <= e.w; k += 2) { var gl = Math.round(10 + L * 4 - Math.abs(k) * 0.4); for (var g2 = 2; g2 < gl; g2 += 2) fxc.fillRect(Math.round(cx - u.x * g2 - u.y * k), Math.round(cy - u.y * g2 + u.x * k), 1, 1); } fxc.restore();   // うしろのむらさきの光の筋\n" +
  "    }\n" +
  "    fxc.save(); var pf = Math.floor(e.t / 0.03); for (k = 0; k < 10 + L * 6; k++) { var age = ((pf + k * 5) % 14) / 14, side = k % 2 ? 1 : -1, sx = e.x + u.x * (e.d - age * 24) - u.y * side * e.w * (0.75 + age * 0.5), sy = e.y + u.y * (e.d - age * 24) + u.x * side * e.w * (0.75 + age * 0.5); if (e.done) { sx += (sx - cx) * (e.t - e.tEnd) * 3; sy += (sy - cy) * (e.t - e.tEnd) * 3; } fxc.globalAlpha = (1 - age) * (e.done ? fa : 1); fxc.fillStyle = k % 3 === 0 ? \"#ffffff\" : k % 3 === 1 ? \"#c8a0ff\" : \"#5a2a98\"; fxc.fillRect(Math.round(sx), Math.round(sy), 1, 1); }   // 三日月の両はしから光の粒が散る（消えるときは外へはじける）\n" +
  "    fxc.restore(); }\n" +
  "  function akArcDraw(e, p) {   // 剣をふったところに、黒とむらさきの大きな弧がいっしゅん\n" +
  "    var R = 20 + e.lv * 4; fxc.save(); fxc.globalAlpha = 1 - p; for (var k = -16; k <= 16; k++) { var a2 = e.ang + k / 16 * 1.4, tw = Math.round(4 * (1 - Math.abs(k) / 17)) + 1; for (var w = 0; w < tw; w++) { fxc.fillStyle = w === 0 ? \"#e0c8ff\" : w === 1 ? \"#7a3ac0\" : \"#1c0c2c\"; fxc.fillRect(Math.round(e.x + Math.cos(a2) * (R - w)), Math.round(e.y + Math.sin(a2) * (R - w)), 1, 1); } } fxc.restore(); }\n" +
  "  function akRingDraw(e, p) {   // 使ったとき：足もとから黒とむらさきの輪が広がる／当たったとき：むらさきの光が内へすいこまれて、最後に白い点\n" +
  "    var st = Math.min(3, Math.floor(p * 4)), i, r = e.inw ? Math.round((10 + e.lv * 3) * (1 - st / 4)) : Math.round(6 + st * (4 + e.lv)), n = Math.max(10, r * 5);\n" +
  "    fxc.save(); for (i = 0; i < n; i++) { var an = i / n * 6.2832; fxc.fillStyle = e.fire ? (i % 2 ? \"#ffb040\" : \"#fff0c0\") : i % 2 ? \"#9a5ae0\" : (e.inw ? \"#e0c8ff\" : \"#1c0c2c\");   /* プロミネンスは火の色 */ fxc.fillRect(Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r * (e.inw ? 1 : 0.5)), 1, 1); }\n" +
  "    if (e.inw && st === 3) { fxc.fillStyle = \"#ffffff\"; fxc.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 1, 3, 3); }\n" +
  "    if (e.inw && e.ang != null && st < 2) { var sl2 = 12 + e.lv * 4, pa2 = e.ang + 1.2; for (i = -sl2; i <= sl2; i++) { fxc.fillStyle = Math.abs(i) < sl2 * 0.4 ? \"#ffffff\" : \"#b07af0\"; fxc.fillRect(Math.round(e.x + Math.cos(pa2) * i), Math.round(e.y + Math.sin(pa2) * i), 1, st === 0 ? 2 : 1); } }   // 当たった敵をななめに斬る光の線\n" +
  "    fxc.restore(); }\n" +
  "  function bauraDraw(e) {");

// ================= 1/2 火 上級 プロミネンス（シート「術」6行目。数字は Claude の案） =================
// 前の地面が光って輪がすぼまり → 光の柱（白い芯・黄・だいだい・赤のふち）が立ちのぼる。火の絵は使わず、光の帯の色を上へコマ送りでずらして見せる。範囲の敵に1回・確率でやけど。
put("pm-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var PROM = { g: [35, 45, 55], name: \"プロミネンス\", lap: 1.8, max: 3, cd: [14, 14, 14], fx: \"prom\", mv: 0, mp: 16, ps: 0.6, el: \"fire\", spell: true };   // 1/2 火の上級の術（毎晩の術）：前に巨大な火の柱\n" +
  "  var PROM_DMG = [53, 72, 96], PROM_N = [4, 5, 6], PROM_GAP = 24, PROM_R = [18, 20, 22], PROM_HGT = [70, 82, 96], PROM_BRN = [0.3, 0.4, 0.5], PROM_HIT = 0.3, PROM_IV = 0.1, BRN_DUR = 6, BRN_GAP = 2, PROM_TEST = false;   // 1-2 保護者「前作のように直線上に火柱が立っていく・前作より派手に」：倍率 2.2/3/4（1体に1回）・柱の数・柱のあいだ・1本の範囲・柱の高さ（最後の1本は大きい）・やけどの確率・光の線が走る秒・柱の間の秒。やけど＝2秒ごとに最大HPの3%（シート「状態異常」）を6秒\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("pm-do", "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう",
  "    } else if (d.fx === \"prom\") {   // 1/2 プロミネンス：前の地面から光の柱\n" +
  "      var pts = [], ux0 = Math.cos(ang), uy0 = Math.sin(ang); for (var pi0 = 0; pi0 < PROM_N[L]; pi0++) { var ppx = Math.round(c.x + ux0 * (22 + PROM_GAP * pi0)), ppy = Math.round(c.y + 6 + uy0 * (22 + PROM_GAP * pi0)); if (solidTile(Math.floor(ppx / T), Math.floor((ppy - 2) / T))) break; pts.push({ x: ppx, y: ppy, big: pi0 === PROM_N[L] - 1 }); }   // 前へ一直線に柱の場所（岩・柱の所で止まる）\n" +
  "      effects.push({ type: \"prom\", x0: c.x, y0: c.y + 6, pts: pts, lv: L, dmg: PROM_DMG[L], ang: ang, hitS: [], done: 0, t: 0, max: PROM_HIT + PROM_N[L] * PROM_IV + 0.9 });\n" +
  "      effects.push({ type: \"akOn\", x: c.x, y: c.y + 6, lv: L, t: 0, max: 0.3, fire: true });\n" +
  "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう");

put("pm-fn", "  function bauraDraw(e) {",
  "  function promTick(dt) {   // 1/2 プロミネンス：柱が立った瞬間に範囲の敵へ1回、確率でやけど。やけどは2秒ごと\n" +
  "    effects.forEach(function (e) { if (e.type !== \"prom\") return; while (e.done < e.pts.length && e.t >= PROM_HIT + e.done * PROM_IV) { var pt = e.pts[e.done], rr = PROM_R[e.lv] * (pt.big ? 1.4 : 1), any = false; e.done++;\n" +
  "      TARGETS.forEach(function (t, j) { if (inactive(t) || e.hitS.indexOf(j) >= 0) return; var q = tcenter(t), dx = q.x - pt.x, dy = (q.y + 6 - pt.y) / 0.6; if (dx * dx + dy * dy > (rr + 8) * (rr + 8)) return; e.hitS.push(j);   // 1体に1回（いちばんはじめに届いた柱で）\n" +
  "        if (!hitTarget(t, e.dmg, e.lv, \"fire\", \"magic\", e.ang)) return; any = true;\n" +
  "        if (PROM_TEST || Math.random() < PROM_BRN[e.lv]) { if (!(t.brn > 0)) effects.push({ type: \"brnMk\", tg: t, t: 0, max: 60 }); t.brn = BRN_DUR; t.brnT = BRN_GAP; ekTxt(q.x, q.y - 26, \"やけど\", \"#ffa060\"); } });\n" +
  "      if (any) freeze = Math.max(freeze, 3 + e.lv * 2); shake = Math.max(shake, pt.big ? 0.2 + e.lv * 0.08 : 0.08 + e.lv * 0.03); } });\n" +
  "    TARGETS.forEach(function (t) { if (!(t.brn > 0)) return; if (inactive(t)) { t.brn = 0; return; } t.brn -= dt; t.brnT -= dt;\n" +
  "      if (t.brnT <= 0 && t.brn > -0.05) { t.brnT = BRN_GAP; hitTarget(t, Math.max(1, Math.round((t.dummy ? 100 : t.max) * 0.03)), 0, null, \"magic\", null); }   // 訓練場の像は最大HPを100とみなす\n" +
  "      if (t.brn <= 0) t.brn = 0; }); }\n" +
  "  function brnMkDraw(e) { var t = e.tg; if (!(t.brn > 0)) { e.t = e.max; return; } var q = tcenter(t), fr = Math.floor(e.t / 0.12), k;   // やけど：頭の上に小さな光がコマ送りでのぼる\n" +
  "    fxc.save(); for (k = 0; k < 3; k++) { var s = (fr + k * 2) % 6; fxc.fillStyle = s < 2 ? \"#fff0a0\" : s < 4 ? \"#ff9a30\" : \"#c83010\"; fxc.fillRect(Math.round(q.x - 5 + k * 5), Math.round(q.y - 14 - s * 2), 1, s < 2 ? 2 : 1); } fxc.restore(); }\n" +
  "  function pmRing(x, y, r, col, a) { if (r < 1) return; var n = Math.max(12, Math.round(r * 6)), i; fxc.save(); fxc.globalAlpha = a; fxc.fillStyle = col; for (i = 0; i < n; i++) { var an = i / n * 6.2832; fxc.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * 0.5), 1, 1); } fxc.restore(); }   // 地面の輪（たての半分）\n" +
  "  function pmColumn(x, y, wd, hg, fr, a) {   // 光の柱：まん中が白く、外ほど 黄→だいだい→赤。6ドットごとの帯の明るさがコマごとに上へずれる（色まわし）\n" +
  "    var PAL = [[\"#ffffff\", \"#fff2a0\", \"#ffb040\", \"#e85018\"], [\"#fff8d8\", \"#ffd860\", \"#ff8a28\", \"#b83010\"]], yy, xx;\n" +
  "    if (wd < 1 || hg < 1) return; fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = a;\n" +
  "    for (yy = 0; yy < hg; yy++) { var band = Math.floor((yy + fr * 4) / 6) % 2, top = yy > hg - 8 ? (yy - (hg - 8)) / 8 : 0, hw = Math.max(1, Math.round(wd / 2 * (1 - top * 0.6) + ((yy + fr * 3) % 10 < 5 ? 0 : 1)));\n" +
  "      for (xx = -hw; xx <= hw; xx++) { var q = Math.abs(xx) / hw; fxc.fillStyle = PAL[band][q < 0.25 ? 0 : q < 0.5 ? 1 : q < 0.8 ? 2 : 3]; fxc.fillRect(x + xx, y - yy, 1, 1); } }\n" +
  "    fxc.restore(); }\n" +
  "  function promDraw(e) {   // 1-2：まず地面に光の線が前へ走り、その上に光の柱が手前から順にふき上がる。最後の1本は大きい（Lv3 は画面が光る）\n" +
  "    var t = e.t, L = e.lv, fr = Math.floor(t / 0.06), k, i, n = e.pts.length; if (!n) return;\n" +
  "    var last = e.pts[n - 1], lp = Math.min(1, Math.floor(t / PROM_HIT * 5) / 5), lx = e.x0 + (last.x - e.x0) * lp, ly = e.y0 + (last.y - e.y0) * lp, lfa = Math.max(0, 1 - Math.max(0, t - (PROM_HIT + n * PROM_IV)) / 0.4);\n" +
  "    fxc.save(); fxc.globalCompositeOperation = \"lighter\"; var ll = Math.round(Math.sqrt((lx - e.x0) * (lx - e.x0) + (ly - e.y0) * (ly - e.y0))), ux = Math.cos(e.ang), uy = Math.sin(e.ang);\n" +
  "    for (i = 0; i < ll; i++) { var jg = ((i * 7 + fr) % 5) - 2, gx = Math.round(e.x0 + ux * i - uy * jg * 0.6), gy = Math.round(e.y0 + uy * i + ux * jg * 0.6); fxc.globalAlpha = lfa * (i > ll - 6 ? 1 : 0.7); fxc.fillStyle = i > ll - 6 ? \"#ffffff\" : (i + fr) % 3 ? \"#ffb040\" : \"#fff0a0\"; fxc.fillRect(gx, gy, 1, 1); if (i % 3 === 0) { fxc.globalAlpha = 0.25 * lfa; fxc.fillStyle = \"#ff6a20\"; fxc.fillRect(gx - 1, gy - 1, 3, 3); } }   // 地面を走る光のひび\n" +
  "    fxc.restore();\n" +
  "    for (k = 0; k < n; k++) { var pt = e.pts[k], t0 = PROM_HIT + k * PROM_IV, life = pt.big ? 0.8 : 0.6, r = PROM_R[L] * (pt.big ? 1.4 : 1), hgt = Math.round(PROM_HGT[L] * (pt.big ? 1.45 : 1) * (0.85 + k * 0.05));\n" +
  "      if (t < t0 - 0.12) continue;\n" +
  "      if (t < t0) { var gq = (t - (t0 - 0.12)) / 0.12; pmRing(pt.x, pt.y, r * (1.2 - gq * 0.8), \"#fff0c0\", 0.9); pmRing(pt.x, pt.y, r * 0.5, \"#ff8a28\", gq); continue; }   // 立つ前：輪がすぼまる\n" +
  "      var q = (t - t0) / life; if (q >= 1) continue;\n" +
  "      var up = Math.min(1, (t - t0) / 0.06), wd = Math.round(r * 1.15 * (q < 0.55 ? 1 : Math.max(0, 1 - (q - 0.55) / 0.45))), hg = Math.round(hgt * up * (q < 0.7 ? 1 : 1 - (q - 0.7) / 0.6)), fa = q < 0.75 ? 1 : 1 - (q - 0.75) / 0.25;\n" +
  "      if (q < 0.12) { fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = 0.6 * (1 - q / 0.12); fxc.fillStyle = \"#ffffff\"; for (i = -r - 4; i <= r + 4; i++) { var hw1 = Math.round(Math.sqrt(Math.max(0, (r + 4) * (r + 4) - i * i)) * 0.55); fxc.fillRect(pt.x + i, pt.y - hw1, 1, hw1 * 2); } fxc.restore(); }   // 立った瞬間の白い光\n" +
  "      if (pt.big && q < 0.1) { fxc.save(); fxc.globalAlpha = (L === 2 ? 0.45 : 0.25) * (1 - q / 0.1); fxc.fillStyle = L === 2 ? \"#ffe0a0\" : \"#ffffff\"; fxc.fillRect(pt.x - 900, pt.y - 900, 1800, 1800); fxc.restore(); }   // 最後の1本：画面が光る\n" +
  "      pmColumn(pt.x, pt.y, wd, hg, fr + k * 2, 0.92 * fa);\n" +
  "      if (q < 0.5) { fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = 1 - q * 2; fxc.fillStyle = \"#fff8d8\"; var fw2 = Math.round(wd * (1.2 + q * 2)); for (i = -fw2; i <= fw2; i++) if ((i + fr) % 2 === 0) fxc.fillRect(pt.x + i, pt.y - hg - 1 - Math.round(Math.abs(i) * 0.3), 1, 1); fxc.restore(); }   // 柱のてっぺんが横に開く\n" +
  "      for (i = 0; i < (pt.big ? 3 : 2); i++) { var rq = (q * 1.6 + i * 0.3) % 1; pmRing(pt.x, pt.y, r * (0.7 + rq * 1.1), i % 2 ? \"#ffb040\" : \"#ffffff\", (1 - rq) * fa); }   // 足もとの輪が外へ\n" +
  "    } }\n" +
  "  function bauraDraw(e) {");

put("pm-tint", "d.fx === \"burn\") return [\"255,170,110\", \"150,50,20\"];",
  "d.fx === \"burn\" || d.fx === \"prom\") return [\"255,170,110\", \"150,50,20\"];\n    if (d.fx === \"ankoku\") return [\"200,160,255\", \"50,20,80\"];   // 1/2 暗黒剣：闇の色");

// 訓練場で最初にえらんである形（OK が出たら、本番のセットはそのとき決める）
if (!APPLY) put("ak-sets", "    swordA: [SUIRYU, IAI, SKILLS.sword[3]]", "    swordA: [MAEN, ANKOKU, SUIRYU]");
if (!APPLY) put("pm-sets", "    staffA: [BURN, FBOMB, FIREJ], staffB: [FWALL, HEAL, AID]", "    staffA: [MEGIDO, PROM, BURN], staffB: [FBOMB, FIREJ, FWALL]");
if (!APPLY) put("pm-ui", "<button data-fzhp=\"1\">操作キャラの HP を半分に</button>",
  "<button data-fzhp=\"1\">操作キャラの HP を半分に</button> プロミネンスのやけど：<button data-pbt=\"1\">確率を100%に</button>");
if (!APPLY) put("pm-bind", "  function fzMark() {",
  "  setTimeout(function () { bindAll(\"button[data-pbt]\", function () { PROM_TEST = !PROM_TEST; this.className = PROM_TEST ? \"on\" : \"\"; this.blur(); }); }, 0);   // 1/2 やけどの試し\n" +
  "  function fzMark() {");


// ================= 1/2 朝 剣術8 魔炎連舞（シート「技」9行目。数字は Claude の案） =================
// 1-2 保護者「連続斬りの最後の斬撃（回転斬り）を炎に変えて、交互にくり返す。Lv1 は3回・Lv3 は5回」：回る向きを右・左と交互にかえて、炎の回転斬りを 3/4/5 回。まわりの敵に1回ずつ（火）。
put("mn-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var MAEN = { g: [20, 30, 40], name: \"魔炎連舞\", lap: 0.45, max: 3, cd: [10, 10, 10], fx: \"maen\", mv: 0, mp: 6, ps: 0.5, el: \"fire\" };   // 1/2 剣術8（毎晩の技）：炎の回転斬りをくり返す\n" +
  "  var MAEN_N = [3, 4, 5], MAEN_DMG = [10, 11, 12], MAEN_GAP = 0.3, MAEN_SPD = 90;   // 回る回数（1-2 保護者）・1回のダメージ（倍率 0.4/0.45/0.5＝合計 1.2/1.8/2.5）・1回の間（連続斬りの回転斬りと同じ 0.3 秒）\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("mn-start", "    } else if (fx === \"spin\") {",
  "    } else if (fx === \"maen\") {   // 1/2 魔炎連舞\n" +
  "      M = { k: \"maen\", n: MAEN_N[L], i: 0, next: 0.04, max: 0.04 + MAEN_N[L] * MAEN_GAP + 0.15 };\n" +
  "    } else if (fx === \"spin\") {");

put("mn-move", "    } else if (M.k === \"spin\") {",
  "    } else if (M.k === \"maen\") {   // 1/2 魔炎連舞：連続斬りの最後の回転斬りを炎にして、右まわり・左まわりと交互に\n" +
  "      if (M.spin0 != null && M.t - M.spin0 < MAEN_GAP) { M.wt = (M.wt || 0) + dt; if (M.wt >= 0.03) { M.wt = 0; ghost(0.34 + L * 0.04, \"fire\"); } var fi = Math.floor((M.t - M.spin0) / 0.075) % 4; M.face = FACES[M.dir > 0 ? fi : (4 - fi) % 4]; }\n" +
  "      if (M.i < M.n && M.t >= M.next) { M.i++; M.next += MAEN_GAP; var last3 = M.i === M.n; M.dir = M.i % 2 ? 1 : -1;\n" +
  "        M.spin0 = M.t; c = pcenter(); ghost(0.2);\n" +
  "        startSwing(P, ang, 360 * M.dir, MAEN_GAP, 1);\n" +
  "        effects.push({ type: \"slash\", x: c.x, y: c.y, ang: ang, r: 36 + (last3 ? 4 : 0), arc: 360, t: 0, max: 0.32, lv: 2, wide: true, fire: true, rev: M.dir < 0 });\n" +
  "        var mhit = false; TARGETS.forEach(function (t) { if (inactive(t)) return; var q = tcenter(t), dx = q.x - c.x, dy = q.y - c.y; if (dx * dx + dy * dy > 44 * 44) return; if (hitTarget(t, MAEN_DMG[L], L, \"fire\", \"slash\", Math.atan2(dy, dx))) { mhit = true; effects.push({ type: \"mnHit\", x: q.x, y: q.y, lv: L, t: 0, max: 0.4 }); } });\n" +
  "        if (mhit) freeze = last3 ? STOPS[2] : 2; P.leanX = 0; P.leanY = 0;\n" +
  "        if (last3) { shake = 0.2; effects.push({ type: \"flash\", t: 0, max: 0.25, lv: 2 }); } else shake = Math.max(shake, 0.06); }\n" +
  "      if (M.t < 0.04 + M.n * MAEN_GAP) { var mc2 = pcenter(), mb = null, mbd = 90 * 90; TARGETS.forEach(function (t) { if (inactive(t)) return; var q = tcenter(t), qx = q.x - mc2.x, qy = q.y - mc2.y, qd = qx * qx + qy * qy; if (qd < mbd) { mbd = qd; mb = q; } });   // 1-2 保護者：水流剣のように敵の方へすいつく（近い敵のまん中まで。いなければ前へ）\n" +
  "        if (!mb || mbd > 14 * 14) { var mvx = ca, mvy = sa; if (mb) { var ml = Math.sqrt(mbd) || 1; mvx = (mb.x - mc2.x) / ml; mvy = (mb.y - mc2.y) / ml; } moveBy(M, mvx * MAEN_SPD * dt, mvy * MAEN_SPD * dt); } }\n" +
  "    } else if (M.k === \"spin\") {");

put("mn-fire", "      if (e.water) { var wb = 1.6",
  "      if (e.fire) { var fb = 1.6 * (0.5 + 0.5 * Math.sin(an * 9 - e.t * 60)); if (dep < fb && q > 0.15) continue; var fr2 = dep / Math.max(1, wq); c3 = fr2 < 0.25 ? CW : fr2 < 0.5 ? [255, 232, 120] : fr2 < 0.78 ? [255, 150, 50] : [220, 70, 20]; if (((x * 7 + y * 13 + Math.floor(e.t * 40)) % 19) === 0) c3 = CW; } else   /* 1-2 魔炎連舞：炎の斬撃（外は白→黄→だいだい→赤。ふちがゆらぐ） */\n" +
  "      if (e.water) { var wb = 1.6");

put("mn-tint", "d.fx === \"burn\" || d.fx === \"prom\") return [\"255,170,110\", \"150,50,20\"];", "d.fx === \"burn\" || d.fx === \"prom\" || d.fx === \"maen\" || d.fx === \"megido\") return [\"255,170,110\", \"150,50,20\"];");

// ================= 1/2 朝 火 上級 メギドフレイム（シート「術」7行目。数字は Claude の案） =================
// 1-2 保護者：使う人と敵のほかは消えて画面がまっ暗に → 暗い所が円になってまん中へちぢんでいき、そのあいだに画面じゅうで爆発と火柱がいくつも起こる → ちぢみきったところで敵みんなに1回。
put("mg-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var MEGIDO = { g: [50, 60, 70], name: \"メギドフレイム\", lap: 2.2, max: 3, cd: [20, 20, 20], fx: \"megido\", mv: 0, mp: 20, ps: 0.8, el: \"fire\", spell: true };   // 1/2 火の上級の術（毎晩の術）：敵全体\n" +
  "  var MEGIDO_DMG = [53, 72, 96], MEG_IN = 0.2, MEG_HOLD = 0.5, MEG_END = 2.0, MEG_N = [18, 24, 30];   // 倍率 2.2/3/4（シート）・暗くなる秒・まっ暗のまま・円がちぢみきる秒（ここで当たる）・爆発と火柱の数\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("mg-do", "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう",
  "    } else if (d.fx === \"megido\") {   // 1/2 メギドフレイム\n" +
  "      var mev = [], mi; for (mi = 0; mi < MEG_N[L]; mi++) mev.push({ x: Math.round(camX + 24 + Math.random() * (VW - 48)), y: Math.round(camY + 30 + Math.random() * (VH - 50)), t0: MEG_HOLD + 0.05 + mi / MEG_N[L] * (MEG_END - MEG_HOLD - 0.15), k: mi % 2 });   // 画面じゅうの爆発（k=0）と火柱（k=1）\n" +
  "      effects.push({ type: \"megido\", x: c.x, y: c.y + 4, ci: ctrl, lv: L, dmg: MEGIDO_DMG[L], ev: mev, hit: false, t: 0, max: MEG_END + 0.45 });\n" +
  "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう");

put("mg-tick", "function fwallTick(dt) { fbombTick(); burnTick(dt);", "function fwallTick(dt) { fbombTick(); burnTick(dt); megidoTick();");

put("mg-dim", "      drawActors();\n      if (dimRun) {",
  "      drawActors();\n      megDim();   // 1-2 メギドフレイム：使う人と敵のほかは暗く、暗い所が円になってちぢむ\n      if (dimRun) {");

put("mg-fn", "  function bauraDraw(e) {",
  "  function megAct() { for (var i = 0; i < effects.length; i++) if (effects[i].type === \"megido\" && effects[i].t < MEG_END + 0.1) return effects[i]; return null; }\n" +
  "  function megDim() { var e = megAct(); if (!e) return; var t = e.t, R0 = Math.ceil(Math.sqrt(VW * VW + VH * VH) / 2) + 4, r = t < MEG_HOLD ? R0 : Math.round(R0 * Math.pow(1 - (t - MEG_HOLD) / (MEG_END - MEG_HOLD), 1.4)), a = t < MEG_IN ? t / MEG_IN : 1, cx = Math.round(camX + VW / 2), cy = Math.round(camY + VH / 2), yy;\n" +
  "    if (t >= MEG_HOLD) { ctx.save(); ctx.globalAlpha = 0.32; ctx.fillStyle = \"#a01808\"; ctx.fillRect(camX - 8, camY - 8, VW + 16, VH + 16); ctx.restore(); }   // 1-2 保護者：ちぢむあいだ、もとの画面は赤っぽく\n" +
  "    if (r <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = \"#000000\";\n" +
  "    for (yy = -r; yy <= r; yy += 2) { var hw = Math.round(Math.sqrt(Math.max(0, r * r - yy * yy))); ctx.fillRect(cx - hw, cy + yy, hw * 2, 2); }   // まっ黒の円（2ドットの段で、ちぢむ）\n" +
  "    ctx.restore(); TARGETS.forEach(drawEnemy);   // 敵と使う人だけ上に描きなおす\n" +
  "    if (e.ci === ctrl) drawPlayer(); else allies.forEach(function (al) { if (al.ci === e.ci) drawAlly(al); }); }\n" +
  "  function megidoTick() { effects.forEach(function (e) { if (e.type !== \"megido\" || e.hit || e.t < MEG_END) return; e.hit = true; var any = false;   // ちぢみきったところで敵みんなに1回\n" +
  "    TARGETS.forEach(function (t) { if (inactive(t)) return; var q = tcenter(t); if (hitTarget(t, e.dmg, e.lv, \"fire\", \"magic\", 0)) { any = true; effects.push({ type: \"megHit\", x: q.x, y: q.y, lv: e.lv, t: 0, max: 0.45 }); } });\n" +
  "    freeze = Math.max(freeze, any ? 4 + e.lv * 3 : 0); shake = Math.max(shake, 0.25 + e.lv * 0.08); }); }\n" +
  "  function megRing(x, y, r, col, a, th) { if (r < 1) return; var n = Math.round(r * 6.3), i, w; fxc.save(); fxc.globalAlpha = a; fxc.fillStyle = col; for (i = 0; i < n; i++) { var an = i / n * 6.2832; for (w = 0; w < th; w++) fxc.fillRect(Math.round(x + Math.cos(an) * (r - w)), Math.round(y + Math.sin(an) * (r - w) * 0.78), 1, 1); } fxc.restore(); }\n" +
  "  function megDisk(x, y, r, col, a) { if (r < 1) return; fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = a; fxc.fillStyle = col; for (var i = -r; i <= r; i++) { var hw = Math.round(Math.sqrt(Math.max(0, r * r - i * i))); fxc.fillRect(Math.round(x) - hw, Math.round(y) + i, hw * 2, 1); } fxc.restore(); }\n" +
  "  function megBoom(x, y, q, L) {   // 爆発：白い芯→黄→だいだいの光の玉がふくらみ、輪が2重に広がる\n" +
  "    var R = 16 + L * 4, rr = Math.round(R * (0.4 + Math.min(1, q * 2.5) * 0.6)), fa = q < 0.5 ? 1 : 1 - (q - 0.5) / 0.5;\n" +
  "    megDisk(x, y, rr, \"#ff7a2a\", 0.55 * fa); megDisk(x, y, Math.round(rr * 0.65), \"#ffd860\", 0.8 * fa); if (q < 0.4) megDisk(x, y, Math.round(rr * 0.35), \"#ffffff\", 1 - q * 2.5);\n" +
  "    megRing(x, y, R * (0.6 + q * 1.4), \"#ffffff\", fa, 1); megRing(x, y, R * (0.4 + q * 1.0), \"#ffb040\", fa, 1); }\n" +
  "  function megPillar(x, y, q, L, fr) {   // 火柱：高い光の柱がさっと立ち、おわりは上からうすくなって消える（白→黄→だいだい→赤のふち）\n" +
  "    var HG = 130 + L * 24, hg = Math.round(HG * Math.min(1, q * 5)), wd = Math.max(1, Math.round((6 + L * 2) * (q < 0.5 ? 1 : 1 - (q - 0.5) * 0.9) + (fr % 2))), fa = q < 0.45 ? 1 : Math.max(0, 1 - (q - 0.45) / 0.55), COL = [\"#ffffff\", \"#fff0a0\", \"#ffb040\", \"#e85018\"], xx, sg;\n" +
  "    fxc.save(); fxc.globalCompositeOperation = \"lighter\";\n" +
  "    for (sg = 0; sg < 6; sg++) { var y0 = Math.round(hg * sg / 6), y1 = Math.round(hg * (sg + 1) / 6); fxc.globalAlpha = fa * Math.max(0, 1 - sg / 6 * (0.35 + q)); for (xx = -wd; xx <= wd; xx++) { var qq = Math.abs(xx) / wd; fxc.fillStyle = COL[qq < 0.3 ? 0 : qq < 0.6 ? 1 : qq < 0.85 ? 2 : 3]; fxc.fillRect(x + xx, y - y1, 1, y1 - y0); } }   // 上ほどうすく、時間がたつほど上から消える\n" +
  "    fxc.restore(); megRing(x, y, (7 + L * 2) * (0.6 + q), \"#ffb040\", fa, 1); }\n" +
  "  function megidoDraw(e) {\n" +
  "    var t = e.t, L = e.lv, i, k, fr = Math.floor(t / 0.05);\n" +
  "    if (t < MEG_HOLD) {   // まっ暗のあいだ：光の線が外から使う人へあつまる\n" +
  "      var gq = t / MEG_HOLD, NL = 8 + L * 4; fxc.save(); fxc.globalCompositeOperation = \"lighter\";\n" +
  "      for (k = 0; k < NL; k++) { var an = k / NL * 6.2832 + 0.2, d0 = 110 * (1 - gq), ln = 14 + L * 4; for (i = 0; i < ln; i += 2) { var dd = d0 + i; fxc.globalAlpha = 1 - i / ln; fxc.fillStyle = i < 4 ? \"#ffffff\" : \"#ffb040\"; fxc.fillRect(Math.round(e.x + Math.cos(an) * dd), Math.round(e.y + Math.sin(an) * dd * 0.78), 1, 1); } }\n" +
  "      fxc.restore(); megDisk(e.x, e.y, Math.round(2 + gq * (4 + L * 2)), \"#fff0c0\", gq); }\n" +
  "    if (t >= MEG_HOLD && t < MEG_END + 0.3) {   // 1-2 保護者：もとの形の火の円（熱い光の波）も、ちぢむあいだに使う人から広がる\n" +
  "      var wr = (t - MEG_HOLD) * 200, wf = t < MEG_END ? 1 : 1 - (t - MEG_END) / 0.3, ry = Math.round(wr * 0.78);\n" +
  "      fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = 0.16 * wf; for (i = -ry; i <= ry; i += 3) { var hw2 = Math.round(Math.sqrt(Math.max(0, ry * ry - i * i)) / 0.78); fxc.fillStyle = ((i + fr) / 3) % 2 ? \"#ff6a20\" : \"#ffb040\"; fxc.fillRect(Math.round(e.x) - hw2, Math.round(e.y + i - (fr % 3)), hw2 * 2, 1); } fxc.restore();   // 波の内がわの横すじの光\n" +
  "      megRing(e.x, e.y, wr, \"#ffffff\", wf, 2); megRing(e.x, e.y, wr - 2, \"#ffe080\", wf, 2); megRing(e.x, e.y, wr - 4, \"#ff8a28\", 0.8 * wf, 2); megRing(e.x, e.y, wr - 7, \"#c83010\", 0.6 * wf, 1);\n" +
  "      if (L >= 1) megRing(e.x, e.y, Math.max(0, wr - 40), \"#fff0c0\", 0.7 * wf, 1); if (L === 2) megRing(e.x, e.y, Math.max(0, wr - 80), \"#ffffff\", 0.6 * wf, 2); }\n" +
  "    e.ev.forEach(function (v) { var q = (t - v.t0) / (v.k ? 0.7 : 0.45); if (q < 0 || q >= 1) return; if (v.k) megPillar(v.x, v.y, q, L, fr); else megBoom(v.x, v.y, q, L); });   // 画面じゅうの爆発と火柱\n" +
  "    if (t >= MEG_END) { var eq = (t - MEG_END) / (e.max - MEG_END); if (eq < 0.35) { fxc.save(); fxc.globalAlpha = (L === 2 ? 0.7 : 0.5) * (1 - eq / 0.35); fxc.fillStyle = \"#ffffff\"; fxc.fillRect(e.x - 900, e.y - 900, 1800, 1800); fxc.restore(); } }   // ちぢみきったら画面が白く光る\n" +
  "  }\n" +
  "  function megHitDraw(e, p) {   // 当たった敵：白く光ってはじけ、光の輪が2重に広がり、上へ光のすじ\n" +
  "    var R = 10 + e.lv * 3; if (p < 0.35) megDisk(e.x, e.y, Math.round(R * (0.5 + p)), \"#ffffff\", 1 - p / 0.35);\n" +
  "    fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = 1 - p; fxc.fillStyle = \"#ffd060\"; var ln = Math.round(20 + e.lv * 8 - p * 10); fxc.fillRect(Math.round(e.x) - 1, Math.round(e.y - ln), 3, ln); fxc.fillStyle = \"#ffffff\"; fxc.fillRect(Math.round(e.x), Math.round(e.y - ln - 4), 1, ln + 4); fxc.restore();\n" +
  "    megRing(e.x, e.y + 4, R * (0.6 + p * 1.6), \"#ffffff\", 1 - p, 1); megRing(e.x, e.y + 4, R * (0.4 + p * 1.2), \"#ff8a28\", 1 - p, 1); }\n" +
  "  function bauraDraw(e) {");

put("mg-marks", "&& !dark) { drawCtrlMark();", "&& !dark && !megAct()) { drawCtrlMark();");   // まっ暗のあいだは仲間の印も出さない
put("mg-draw", "      } else if (e.type === \"fbomb\") {",
  "      } else if (e.type === \"megido\") {   // 1/2 メギドフレイム\n        megidoDraw(e);\n" +
  "      } else if (e.type === \"megHit\") {\n        megHitDraw(e, p);\n" +
  "      } else if (e.type === \"fbomb\") {");

// 1-2 保護者：メギドフレイムは演出が終わるまで時間を止める／魔炎連舞は斬撃を少しすかし、残像を水流剣のように赤く、当たった敵から円が広がる
put("mg-pause", "    markSeen();\n    if (dark && dark.show)",
  "    markSeen();\n    if (megAct()) { updateEffects(); refreshSkillButtons(); return; }   // 1-2 保護者：メギドフレイムの演出が終わるまでは時間が止まる\n    if (dark && dark.show)");
put("mn-alpha", "    var a = p < 0.55 ? 1 : p < 0.85 ? 0.7 : 0.35;\n",
  "    var a = p < 0.55 ? 1 : p < 0.85 ? 0.7 : 0.35; if (e.fire) a *= 0.7;   // 1-2 保護者：魔炎連舞の斬撃は少しすかす\n");
put("mn-ghost", "      var g = ghosts[k]; if (g.tint === \"water\") { waterGhost(g, big); continue; }",
  "      var g = ghosts[k]; if (g.tint === \"water\" || g.tint === \"fire\") { waterGhost(g, big); continue; }");
put("mn-gcol", "    var bands = [\"#e8fbff\", \"#a6e6ff\", \"#5cbcf4\", \"#3a8ee6\", \"#2a62c8\"];",
  "    var bands = g.tint === \"fire\" ? [\"#fff0c0\", \"#ffc060\", \"#ff7a2a\", \"#e04018\", \"#a02008\"] : [\"#e8fbff\", \"#a6e6ff\", \"#5cbcf4\", \"#3a8ee6\", \"#2a62c8\"];   // 1-2 魔炎連舞は赤い残像");
put("mn-hitfx", "  function bauraDraw(e) {",
  "  function mnHitDraw(e, p) {   // 1-2 魔炎連舞：当たった敵から炎の色の円が2重に広がる\n" +
  "    var k, i; fxc.save(); for (k = 0; k < 2; k++) { var q = Math.max(0, p - k * 0.2) / (1 - k * 0.2); if (q <= 0 || q >= 1) continue; var rr = (6 + e.lv * 2) + q * (18 + e.lv * 6), n = Math.round(rr * 6); fxc.globalAlpha = 1 - q;\n" +
  "      for (i = 0; i < n; i++) { var an = i / n * 6.2832; fxc.fillStyle = k ? \"#ff7a2a\" : (i % 3 ? \"#ffd060\" : \"#ffffff\"); fxc.fillRect(Math.round(e.x + Math.cos(an) * rr), Math.round(e.y + 4 + Math.sin(an) * rr * 0.78), 1, 1); } }\n" +
  "    fxc.restore(); }\n" +
  "  function bauraDraw(e) {");
put("mn-hitdraw", "      } else if (e.type === \"fbomb\") {",
  "      } else if (e.type === \"mnHit\") {   // 1-2 魔炎連舞が当たった所\n        mnHitDraw(e, p);\n" +
  "      } else if (e.type === \"fbomb\") {");

// 本番の技のセット（1-2 保護者 OK のとき。Claude の案）：剣 A＝魔炎連舞・暗黒剣・水流剣／B＝居合斬り・パリィ・応急処置、杖 A＝メギドフレイム・プロミネンス・フレアボム／B＝バーニング・いやしの光・応急処置
if (APPLY) put("ok-sets-sw", "    swordA: [SUIRYU, IAI, SKILLS.sword[3]], swordB: [SKILLS.sword[5], SKILLS.sword[1], AID],", "    swordA: [MAEN, ANKOKU, SUIRYU], swordB: [IAI, SKILLS.sword[5], AID],   /* 1-2 魔炎連舞・暗黒剣を足したので、連続斬り・旋風撃をはずした */");
if (APPLY) put("ok-sets-st", "    staffA: [BURN, FBOMB, FIREJ], staffB: [FWALL, HEAL, AID]", "    staffA: [MEGIDO, PROM, FBOMB], staffB: [BURN, HEAL, AID]   /* 1-2 メギドフレイム・プロミネンスを足したので、ファイア・フレイムウォールをはずした */");

if (APPLY) { fs.writeFileSync(APPLY, out); console.log(APPLY + " に差しこんだ"); }
else { fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out); console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）"); }
