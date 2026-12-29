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

// ================= 12-30 剣術4 風神剣（パッシブ。シート「技」5行目。数字は Claude の案） =================
// 剣を持ち、HP が満タンのとき、ふつうの攻撃の斬撃が風の刃になって前へ飛ぶ（斬・風）。技では出ない。
// 試作では設定「風神剣」で なし/Lv1/Lv2/Lv3 をえらぶ（試しのページは Lv1 から）。HP を減らすボタンで「満タンでないと出ない」をたしかめる。
put("fz-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var FUJIN = FUJIN0, FUJIN_MUL = [0.5, 0.5, 0.5], FUJIN_LEN = [80, 120, 160], FZHIT = [];   // 12-30 風神剣（パッシブ）：-1＝なし。遠くへ飛んだ刃はふつうの攻撃の何倍か（近くはふつうの攻撃そのまま。12-30 保護者：遠くは威力を落とす・HP 90%以上かつ ため100%のときだけ・つらぬくのは Lv3 だけ）・飛ぶ長さ（ドット）\n" +
  "  var FWAVE = { g: [20, 30, 40], name: \"フレイムウェーブ\", lap: 0.6, max: 3, cd: [6, 6, 6], fx: \"fwave\", mv: 0, mp: 5, ps: 0.4, el: \"fire\", spell: true };   // 12-30 火の初級の術2つ目（毎晩の術）。前へまっすぐ走る炎の波・通った敵ぜんぶに当たる\n" +
  "  var FWAVE_DMG = [24, 24, 36], FWAVE_LEN = [120, 150, 150], FWAVE_HW = [10, 16, 16], FWAVE_SZ = [5, 6, 8];   // 倍率 1/1/1.5（シート）・走る長さ・はば（半分）・炎の大きさ（Lv で大きく＝12-29 の決まり）\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");
put("fz-lvl", "var FUJIN = FUJIN0", "var FUJIN = " + (APPLY ? "-1" : "0"));
put("fz-shoot", "      if (hit) { freeze = ATKLV >= 0 ? [2, 4, 4][ATKLV]",
  "      if (!melee0 && fzReady(lv)) { var fzd = Math.max(1, Math.round(s.dmg * ATKPOW * FUJIN_MUL[FUJIN])); arrows.push({ x: c.x + P.ax * 10, y: c.y + P.ay * 10, vx: P.ax * 230, vy: P.ay * 230, dist: 0, max: FUJIN_LEN[FUJIN], dmg: fzd, lv: lv, pierce: FUJIN === 2, hit: FZHIT.slice(), el: \"wind\", kind: \"slash\", fz: FUJIN + 1 }); } FZHIT = [];   // 12-30 風神剣：HP 満タンなら風の刃が飛ぶ（つらぬく）。近くで斬った敵には当てない＝近くも遠くも1回だけ\n" +
  "      if (hit) { freeze = ATKLV >= 0 ? [2, 4, 4][ATKLV]");
put("fz-melee", "if (hitTarget(t, Math.max(1, Math.round(s.dmg * ATKPOW)), lv, null, \"slash\", ang)) hit = true;",
  "var fzOn = !melee0 && fzReady(lv); if (fzOn) FZHIT.push(TARGETS.indexOf(t)); if (hitTarget(t, Math.max(1, Math.round(s.dmg * ATKPOW)), lv, fzOn ? \"wind\" : null, \"slash\", ang)) hit = true;   /* 12-30 風神剣：近くの斬撃も 斬＋風 */");
put("fz-kind", "a.fire || a.el ? \"magic\" : \"pierce\"", "a.kind || (a.fire || a.el ? \"magic\" : \"pierce\")");
put("fw-hitbox", "          if (Math.abs(a.x - tc.x) <= 7 && Math.abs(a.y - tc.y) <= 10) {",
  "          if (a.hw ? fwHit(a, tc) : Math.abs(a.x - tc.x) <= 7 && Math.abs(a.y - tc.y) <= 10) {");
put("fz-draw", "      if (ar.fj) {",
  "      if (ar.fz) { windBlade(ar.x, ar.y, an, ar.fz, ar.dist / ar.max); continue; }   // 12-30 風神剣：風の刃\n" +
  "      if (ar.fw) { flameWave(ar, an); continue; }   // 12-30 フレイムウェーブ：走る炎の波\n" +
  "      if (ar.fj) {");
put("fw-do", "    } else if (d.fx === \"fire\") {",
  "    } else if (d.fx === \"fwave\") {   // 12-30 フレイムウェーブ\n" +
  "      arrows.push({ x: c.x + P.ax * 10, y: c.y + P.ay * 10 + 4, vx: P.ax * 170, vy: P.ay * 170, dist: 0, max: FWAVE_LEN[L], dmg: FWAVE_DMG[L], lv: L, pierce: true, hit: [], fire: true, el: \"fire\", fw: L + 1, hw: FWAVE_HW[L] });\n" +
  "      shake = Math.max(shake, 0.06 + L * 0.04);\n" +
  "    } else if (d.fx === \"fire\") {");
put("fz-fns", "  function dotDisk(x, y, r, w)",
  "  function fzReady(lv) { var C = CHARS[ctrl]; return FUJIN >= 0 && !!C && C.hp >= C.hpMax * 0.9 && (ATKLV === 2 || (ATKLV < 0 && lv === 2)); }   // 12-30 風神剣が出る条件：HP 90%以上・ため100%\n" +
  "  function fwHit(a, tc) { var l = Math.sqrt(a.vx * a.vx + a.vy * a.vy) || 1, ux = a.vx / l, uy = a.vy / l, dx = tc.x - a.x, dy = tc.y - a.y, al = dx * ux + dy * uy, pr = -dx * uy + dy * ux; return al <= 8 && al >= -14 && Math.abs(pr) <= a.hw + 6; }   // 12-30 炎の波の当たり（前のふち〜少しうしろ・はばの中）\n" +
  "  function windBlade(x, y, an, lv, p) {   // 12-30 風神剣の刃：進む向きにふくらんだ三日月（白・うす緑・緑の3段）＋うしろに風の筋\n" +
  "    var R = 10 + lv * 4, th = lv + 1, cx = Math.round(x), cy = Math.round(y), k, w, al = p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1, COL = [\"#3fa86a\", \"#9be8b0\", \"#ffffff\"];\n" +
  "    fxc.save(); fxc.globalAlpha = al;\n" +
  "    for (k = -14; k <= 14; k++) { var a2 = an + k / 14 * 1.1, tw = Math.max(1, Math.round(th * (1 - Math.abs(k) / 16))); for (w = 0; w < tw + 1; w++) { var rr = R - 6 - w; fxc.fillStyle = COL[w === 0 ? 2 : w === tw ? 0 : 1]; fxc.fillRect(Math.round(cx - Math.cos(an) * 6 + Math.cos(a2) * rr), Math.round(cy - Math.sin(an) * 6 + Math.sin(a2) * rr), 1, 1); } }\n" +
  "    fxc.fillStyle = \"#9be8b0\"; for (k = 0; k < 3; k++) { var off = (k - 1) * (R * 0.5), sl = 6 + lv * 2 + (k === 1 ? 4 : 0); for (w = 0; w < sl; w += 2) fxc.fillRect(Math.round(cx - Math.cos(an) * (8 + w) - Math.sin(an) * off), Math.round(cy - Math.sin(an) * (8 + w) + Math.cos(an) * off), 1, 1); }\n" +
  "    fxc.restore();\n" +
  "  }\n" +
  "  function flameWave(a, an) {   // 12-30 フレイムウェーブ：前のふちに炎の舌が横にならび、うしろに燃えのこりが少し続いて消えていく（火炎の玉と同じ描き方）\n" +
  "    var ux = Math.cos(an), uy = Math.sin(an), nx = -uy, ny = ux, R = FWAVE_SZ[a.fw - 1], nAc = a.fw === 1 ? 3 : 5, tq = Math.floor(performance.now() / 60), i, j, p = a.dist / a.max;\n" +
  "    for (j = 3; j >= 0; j--) {   // うしろ（j が大きい）から描く\n" +
  "      var back = j * (R * 1.6), sz = j === 0 ? 1 : 1 - j * 0.22; if (back > a.dist) continue;\n" +
  "      for (i = 0; i < nAc; i++) { var off = (nAc === 1 ? 0 : (i / (nAc - 1) - 0.5) * 2) * a.hw, fl = 0.75 + 0.25 * Math.sin(i * 2.1 + j * 1.7 + tq * 0.9), rr = Math.max(1, Math.round(R * sz * fl * (1 - Math.abs(off) / (a.hw * 2.6)) * (p > 0.8 ? 1 - (p - 0.8) / 0.2 * 0.6 : 1)));\n" +
  "        flameBall(a.x - ux * back + nx * off, a.y - uy * back + ny * off, 0, 1, rr, i * 30 + j * 7); }\n" +
  "    }\n" +
  "  }\n" +
  "  function dotDisk(x, y, r, w)");
put("fw-sets", "staffA: [FIREJ, HEAL, null]", "staffA: [FWAVE, FIREJ, HEAL]");
put("fw-tint", "    if (d.fx === \"fire\" || d.fx === \"fireJ\") return", "    if (d.fx === \"fire\" || d.fx === \"fireJ\" || d.fx === \"fwave\") return");
put("fz-ui", "        <br><button data-lvt=\"1\">",
  "        <br>風神剣（剣術4・パッシブ。HP 90%以上でため100%の攻撃のとき、風の刃が飛ぶ）：<button data-fzj=\"-1\">なし</button><button data-fzj=\"0\">Lv1</button><button data-fzj=\"1\">Lv2</button><button data-fzj=\"2\">Lv3</button> <button data-fzhp=\"1\">操作キャラの HP を半分に</button>\n" +
  "        <br><button data-lvt=\"1\">");
put("fz-bind", "  function bindAll(sel, fn) {",
  "  function fzMark() { var bs = document.querySelectorAll(\"button[data-fzj]\"); for (var i = 0; i < bs.length; i++) bs[i].className = +bs[i].getAttribute(\"data-fzj\") === FUJIN ? \"on\" : \"\"; }\n" +
  "  setTimeout(function () { fzMark(); bindAll(\"button[data-fzj]\", function () { FUJIN = +this.getAttribute(\"data-fzj\"); fzMark(); this.blur(); }); bindAll(\"button[data-fzhp]\", function () { var C3 = CHARS[ctrl]; C3.hp = Math.ceil(C3.hpMax / 2); refreshCards(); this.blur(); }); }, 0);   // 12-30 風神剣の切りかえ\n" +
  "  function bindAll(sel, fn) {");

if (APPLY) { fs.writeFileSync(APPLY, out); console.log(APPLY + " に差しこんだ"); }
else { fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out); console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）"); }
