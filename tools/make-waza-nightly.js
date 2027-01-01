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
  "  var ANKOKU_DMG = [24, 36, 53], ANKOKU_LEN = [70, 90, 110], ANKOKU_W = [14, 18, 24], ANKOKU_STEP = 13;   // 倍率 1/1.5/2.2（シート）・進む長さ・三日月のはば（半分）・1コマ（0.05秒）で進むドット\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("ak-do", "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう",
  "    } else if (d.fx === \"ankoku\") {   // 1/2 暗黒剣：黒い三日月の斬撃が前へ進む\n" +
  "      startSwing(P, ang, 140, 0.22); effects.push({ type: \"akOn\", x: c.x, y: c.y + 6, lv: L, t: 0, max: 0.3 });\n" +
  "      effects.push({ type: \"ankoku\", x: c.x + Math.cos(ang) * 6, y: c.y + Math.sin(ang) * 6, ang: ang, lv: L, len: ANKOKU_LEN[L], w: ANKOKU_W[L], dmg: ANKOKU_DMG[L], d: 0, stop: -1, hit: [], t: 0, max: Math.ceil(ANKOKU_LEN[L] / ANKOKU_STEP) * 0.05 + 0.3 });\n" +
  "      shake = Math.max(shake, 0.04 + L * 0.03);\n" +
  "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう");

put("ak-tick", "function fwallTick(dt) { fbombTick(); burnTick(dt);", "function fwallTick(dt) { fbombTick(); burnTick(dt); ankokuTick(); promTick(dt);");

put("ak-draw", "      } else if (e.type === \"fbomb\") {",
  "      } else if (e.type === \"ankoku\") {   // 1/2 暗黒剣\n        ankokuDraw(e);\n" +
  "      } else if (e.type === \"akOn\" || e.type === \"akHit\") {   // 1/2 暗黒剣：使ったとき・当たったとき\n        akRingDraw(e, p);\n" +
  "      } else if (e.type === \"prom\") {   // 1/2 プロミネンス\n        promDraw(e);\n" +
  "      } else if (e.type === \"brnMk\") {   // 1/2 やけどの印\n        brnMkDraw(e);\n" +
  "      } else if (e.type === \"fbomb\") {");

put("ak-fn", "  function bauraDraw(e) {",
  "  function akU(e) { return { x: Math.cos(e.ang), y: Math.sin(e.ang) }; }\n" +
  "  function ankokuTick() { effects.forEach(function (e) { if (e.type !== \"ankoku\") return;   // 1/2 暗黒剣：コマ送りで進み（なめらかにしない）、通った所の敵に1回ずつ\n" +
  "    var u = akU(e), fr = Math.floor(e.t / 0.05), dd = Math.min(e.len, fr * ANKOKU_STEP);\n" +
  "    if (e.stop < 0) { var hx = e.x + u.x * dd, hy = e.y + u.y * dd; if (solidTile(Math.floor(hx / T), Math.floor((hy + 4) / T))) e.stop = Math.max(0, dd - ANKOKU_STEP); }   // 岩・柱で止まる\n" +
  "    e.d = e.stop >= 0 ? Math.min(dd, e.stop) : dd; if (e.d >= e.len || e.stop >= 0) e.done = true;\n" +
  "    TARGETS.forEach(function (t, j) { if (inactive(t) || e.hit.indexOf(j) >= 0) return; var q = tcenter(t), rx = q.x - e.x, ry = q.y - e.y, al = rx * u.x + ry * u.y, pp = Math.abs(rx * u.y - ry * u.x); if (al < -6 || al > e.d + 8 || pp > e.w + 6) return;\n" +
  "      e.hit.push(j); if (hitTarget(t, e.dmg, e.lv, \"dark\", \"slash\", e.ang)) { effects.push({ type: \"akHit\", x: q.x, y: q.y, lv: e.lv, t: 0, max: 0.3, inw: true }); freeze = Math.max(freeze, 2 + e.lv * 2); } }); }); }\n" +
  "  function akCres(cx, cy, ang, R, th, a) {   // 三日月：外のふち＝うすむらさきの光、中＝こいむらさき、芯＝黒\n" +
  "    var COL = [\"#e0c8ff\", \"#9a5ae0\", \"#5a2a98\", \"#1c0c2c\"], k, w; fxc.save(); fxc.globalAlpha = a;\n" +
  "    for (k = -16; k <= 16; k++) { var a2 = ang + k / 16 * 1.2, tw = Math.max(1, Math.round(th * (1 - Math.abs(k) / 18))); for (w = tw; w >= 0; w--) { var rr = R - w; fxc.fillStyle = COL[w === 0 ? 0 : w === 1 ? 1 : w >= tw - 1 ? 3 : 2]; fxc.fillRect(Math.round(cx - Math.cos(ang) * R * 0.55 + Math.cos(a2) * rr), Math.round(cy - Math.sin(ang) * R * 0.55 + Math.sin(a2) * rr), 1, 1); } }\n" +
  "    fxc.restore(); }\n" +
  "  function ankokuDraw(e) {\n" +
  "    var u = akU(e), fr = Math.floor(e.t / 0.05), L = e.lv, th = 4 + L, endT = Math.ceil(e.len / ANKOKU_STEP) * 0.05, fa = e.done ? Math.max(0, 1 - Math.floor((e.t - endT) / 0.06) * 0.25) : 1, k;\n" +
  "    if (fa <= 0) return;\n" +
  "    for (k = 3; k >= 1; k--) { var bd = e.d - k * ANKOKU_STEP; if (bd < 0) continue; akCres(Math.round(e.x + u.x * bd), Math.round(e.y + u.y * bd), e.ang, e.w, Math.max(1, th - k - 1), (0.5 - k * 0.12) * fa); }   // うしろに残る影（コマごとの形）\n" +
  "    var cx = Math.round(e.x + u.x * e.d), cy = Math.round(e.y + u.y * e.d);\n" +
  "    akCres(cx, cy, e.ang, e.w, th, fa);\n" +
  "    if (L === 2) akCres(cx - Math.round(u.x * 7), cy - Math.round(u.y * 7), e.ang, e.w - 5, 2, 0.7 * fa);   // Lv3：内がわにもう1本\n" +
  "    fxc.save(); fxc.globalAlpha = fa; for (k = 0; k < 6 + L * 3; k++) { var s = (fr * 3 + k * 7) % 11, pa = e.ang + Math.PI + ((k * 41) % 13 - 6) * 0.12, pd = 4 + s * 2, px0 = Math.round(cx + Math.cos(pa) * pd + (k % 3 - 1) * e.w * 0.5 * -u.y), py0 = Math.round(cy + Math.sin(pa) * pd + (k % 3 - 1) * e.w * 0.5 * u.x); fxc.fillStyle = s < 4 ? \"#c8a0ff\" : s < 8 ? \"#6a3aa8\" : \"#2a1440\"; fxc.fillRect(px0, py0, 1, 1); }   // むらさきの粒がうしろへ散る\n" +
  "    fxc.restore(); }\n" +
  "  function akRingDraw(e, p) {   // 使ったとき：足もとから黒とむらさきの輪が広がる／当たったとき：むらさきの光が内へすいこまれて、最後に白い点\n" +
  "    var st = Math.min(3, Math.floor(p * 4)), i, r = e.inw ? Math.round((10 + e.lv * 3) * (1 - st / 4)) : Math.round(6 + st * (4 + e.lv)), n = Math.max(10, r * 5);\n" +
  "    fxc.save(); for (i = 0; i < n; i++) { var an = i / n * 6.2832; fxc.fillStyle = e.fire ? (i % 2 ? \"#ffb040\" : \"#fff0c0\") : i % 2 ? \"#9a5ae0\" : (e.inw ? \"#e0c8ff\" : \"#1c0c2c\");   /* プロミネンスは火の色 */ fxc.fillRect(Math.round(e.x + Math.cos(an) * r), Math.round(e.y + Math.sin(an) * r * (e.inw ? 1 : 0.5)), 1, 1); }\n" +
  "    if (e.inw && st === 3) { fxc.fillStyle = \"#ffffff\"; fxc.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 1, 3, 3); }\n" +
  "    fxc.restore(); }\n" +
  "  function bauraDraw(e) {");

// ================= 1/2 火 上級 プロミネンス（シート「術」6行目。数字は Claude の案） =================
// 前の地面が光って輪がすぼまり → 光の柱（白い芯・黄・だいだい・赤のふち）が立ちのぼる。火の絵は使わず、光の帯の色を上へコマ送りでずらして見せる。範囲の敵に1回・確率でやけど。
put("pm-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var PROM = { g: [35, 45, 55], name: \"プロミネンス\", lap: 1.8, max: 3, cd: [14, 14, 14], fx: \"prom\", mv: 0, mp: 16, ps: 0.6, el: \"fire\", spell: true };   // 1/2 火の上級の術（毎晩の術）：前に巨大な火の柱\n" +
  "  var PROM_DMG = [53, 72, 96], PROM_R = [36, 42, 48], PROM_DIST = 56, PROM_HGT = [96, 116, 136], PROM_BRN = [0.3, 0.4, 0.5], PROM_HIT = 0.45, BRN_DUR = 6, BRN_GAP = 2, PROM_TEST = false;   // 倍率 2.2/3/4（シート）・範囲（大）・前へのきょり・柱の高さ・やけどの確率・柱が立つまでの秒。やけど＝2秒ごとに最大HPの3%（シート「状態異常」）を6秒\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("pm-do", "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう",
  "    } else if (d.fx === \"prom\") {   // 1/2 プロミネンス：前の地面から光の柱\n" +
  "      var pmx = Math.round(c.x + Math.cos(ang) * PROM_DIST), pmy = Math.round(c.y + 6 + Math.sin(ang) * PROM_DIST * 0.8);\n" +
  "      effects.push({ type: \"prom\", x: pmx, y: pmy, lv: L, r: PROM_R[L], hgt: PROM_HGT[L], dmg: PROM_DMG[L], ang: ang, t: 0, max: PROM_HIT + 1.0 + L * 0.15 });\n" +
  "      effects.push({ type: \"akOn\", x: c.x, y: c.y + 6, lv: L, t: 0, max: 0.3, fire: true });\n" +
  "    } else if (d.fx === \"burn\") {   // 1/1 バーニング：自分に炎をまとう");

put("pm-fn", "  function bauraDraw(e) {",
  "  function promTick(dt) {   // 1/2 プロミネンス：柱が立った瞬間に範囲の敵へ1回、確率でやけど。やけどは2秒ごと\n" +
  "    effects.forEach(function (e) { if (e.type !== \"prom\" || e.hit || e.t < PROM_HIT) return; e.hit = true; var any = false;\n" +
  "      TARGETS.forEach(function (t) { if (inactive(t)) return; var q = tcenter(t), dx = q.x - e.x, dy = (q.y - e.y) / 0.6; if (dx * dx + dy * dy > (e.r + 6) * (e.r + 6)) return;\n" +
  "        if (!hitTarget(t, e.dmg, e.lv, \"fire\", \"magic\", Math.atan2(dy, dx))) return; any = true;\n" +
  "        if (PROM_TEST || Math.random() < PROM_BRN[e.lv]) { if (!(t.brn > 0)) effects.push({ type: \"brnMk\", tg: t, t: 0, max: 60 }); t.brn = BRN_DUR; t.brnT = BRN_GAP; ekTxt(q.x, q.y - 26, \"やけど\", \"#ffa060\"); } });\n" +
  "      if (any) freeze = Math.max(freeze, 4 + e.lv * 3); shake = Math.max(shake, 0.18 + e.lv * 0.08); });\n" +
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
  "  function promDraw(e) {\n" +
  "    var t = e.t, L = e.lv, fr = Math.floor(t / 0.06), k, i;\n" +
  "    if (t < PROM_HIT) {   // ため：地面が光り、輪が外から中へすぼまり、光のひびがのびる\n" +
  "      var gp = Math.floor(t / PROM_HIT * 4) / 4; fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = 0.12 + gp * 0.3; fxc.fillStyle = \"#ff6a20\";\n" +
  "      for (i = -e.r; i <= e.r; i++) { var hw0 = Math.round(Math.sqrt(Math.max(0, e.r * e.r - i * i)) * 0.5); if (i % 2 === 0) fxc.fillRect(e.x + i, e.y - hw0, 1, hw0 * 2); } fxc.restore();\n" +
  "      for (k = 0; k < 3; k++) pmRing(e.x, e.y, e.r * (1 - ((Math.floor(t / 0.07) * 0.25 + k / 3) % 1)), k ? \"#ffb040\" : \"#fff0c0\", 0.9);\n" +
  "      fxc.save(); fxc.fillStyle = \"#fff0a0\"; for (k = 0; k < 6 + L * 2; k++) { var ca = k / (6 + L * 2) * 6.2832 + 0.3, cl = Math.round(e.r * gp); for (i = 0; i < cl; i += 2) fxc.fillRect(Math.round(e.x + Math.cos(ca) * i), Math.round(e.y + Math.sin(ca) * i * 0.5), 1, 1); } fxc.restore();\n" +
  "      return; }\n" +
  "    var q2 = (t - PROM_HIT) / (e.max - PROM_HIT), up = Math.min(1, Math.floor((t - PROM_HIT) / 0.04) / 3), wd = Math.round(e.r * 0.9 * (q2 < 0.6 ? 1 : Math.max(0, 1 - (q2 - 0.6) / 0.4))), hg = Math.round(e.hgt * up), fa = q2 < 0.8 ? 1 : 1 - (q2 - 0.8) / 0.2;\n" +
  "    if (q2 < 0.1) { fxc.save(); fxc.globalAlpha = (L === 2 ? 0.4 : 0.22) * (1 - q2 / 0.1); fxc.fillStyle = L === 2 ? \"#ffe0a0\" : \"#ffffff\"; fxc.fillRect(e.x - 900, e.y - 900, 1800, 1800); fxc.restore(); }   // 立った瞬間に画面が光る\n" +
  "    pmColumn(e.x, e.y, wd, hg, fr, 0.9 * fa);\n" +
  "    if (L === 2 && q2 > 0.08) { var sh = Math.round(e.hgt * 0.55 * Math.min(1, Math.floor((q2 - 0.08) * 20) / 3)); pmColumn(e.x - Math.round(e.r * 0.85), e.y + 2, Math.round(wd * 0.35), sh, fr + 2, 0.75 * fa); pmColumn(e.x + Math.round(e.r * 0.85), e.y + 2, Math.round(wd * 0.35), sh, fr + 4, 0.75 * fa); }   // Lv3：両わきにも細い柱\n" +
  "    for (k = 0; k < 2 + L; k++) { var rq = (Math.floor(q2 / 0.06) * 0.2 + k / (2 + L)) % 1; pmRing(e.x, e.y, e.r * (0.6 + rq * 0.9), k % 2 ? \"#ffb040\" : \"#ffffff\", (1 - rq) * fa); }   // 足もとの輪が外へ\n" +
  "    fxc.save(); fxc.globalCompositeOperation = \"lighter\"; fxc.globalAlpha = fa; for (k = 0; k < 10 + L * 6; k++) { var pyk = (fr * 7 + k * 23) % (hg + 24), pxk = ((k * 37) % (wd + 16)) - ((wd + 16) >> 1); fxc.fillStyle = k % 3 ? \"#ffd060\" : \"#ffffff\"; fxc.fillRect(e.x + pxk, e.y - pyk, 1, pyk % 3 ? 1 : 2); } fxc.restore();   // 光の粒がのぼる\n" +
  "  }\n" +
  "  function bauraDraw(e) {");

put("pm-tint", "d.fx === \"burn\") return [\"255,170,110\", \"150,50,20\"];",
  "d.fx === \"burn\" || d.fx === \"prom\") return [\"255,170,110\", \"150,50,20\"];\n    if (d.fx === \"ankoku\") return [\"200,160,255\", \"50,20,80\"];   // 1/2 暗黒剣：闇の色");

// 訓練場で最初にえらんである形（OK が出たら、本番のセットはそのとき決める）
if (!APPLY) put("ak-sets", "    swordA: [SUIRYU, IAI, SKILLS.sword[3]]", "    swordA: [ANKOKU, SUIRYU, IAI]");
if (!APPLY) put("pm-sets", "    staffA: [BURN, FBOMB, FIREJ], staffB: [FWALL, HEAL, AID]", "    staffA: [PROM, BURN, FBOMB], staffB: [FIREJ, FWALL, HEAL]");
if (!APPLY) put("pm-ui", "<button data-fzhp=\"1\">操作キャラの HP を半分に</button>",
  "<button data-fzhp=\"1\">操作キャラの HP を半分に</button> プロミネンスのやけど：<button data-pbt=\"1\">確率を100%に</button>");
if (!APPLY) put("pm-bind", "  function fzMark() {",
  "  setTimeout(function () { bindAll(\"button[data-pbt]\", function () { PROM_TEST = !PROM_TEST; this.className = PROM_TEST ? \"on\" : \"\"; this.blur(); }); }, 0);   // 1/2 やけどの試し\n" +
  "  function fzMark() {");


if (APPLY) { fs.writeFileSync(APPLY, out); console.log(APPLY + " に差しこんだ"); }
else { fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out); console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）"); }
