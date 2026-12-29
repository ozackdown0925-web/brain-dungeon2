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
  "  var FUJIN = FUJIN0, FUJIN_MUL = [1, 1, 1], FUJIN_LEN = [80, 120, 160], FZHIT = [];   // 12-30 風神剣（パッシブ）：-1＝なし。刃の威力（ふつうの攻撃そのまま。当たったとき 中くらいの距離は75%・遠くは50%＝12-30 保護者。12-30 保護者：遠くは威力を落とす・HP 90%以上かつ ため100%のときだけ・つらぬくのは Lv3 だけ）・飛ぶ長さ（ドット）\n" +
  "  var FWALL = { g: [20, 30, 40], name: \"フレイムウォール\", lap: 0.6, max: 3, cd: [8, 8, 8], fx: \"fwall\", mv: 0, mp: 5, ps: 0.4, el: \"fire\", spell: true };   // 12-30 保護者：フレイムウェーブをやめて、前作のフレイムウォール（その場に残る炎の壁。中にいる敵に何回も当たる）に\n" +
  "  var FWALL_TICK = [6, 6, 9], FWALL_DUR = [3, 4, 4], FWALL_LEN = [40, 56, 56], FWALL_SZ = [5, 6, 8], FWALL_DIST = 36;   // 0.5秒ごとのダメージ（倍率 0.25/0.25/0.375×6〜8回）・残る秒・壁の長さ・炎の大きさ（Lv で大きく）・前へ出す長さ\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");
put("fz-lvl", "var FUJIN = FUJIN0", "var FUJIN = " + (APPLY ? "-1" : "0"));
put("fz-shoot", "      if (hit) { freeze = ATKLV >= 0 ? [2, 4, 4][ATKLV]",
  "      if (!melee0 && fzReady(lv)) { var fzd = Math.max(1, Math.round(s.dmg * ATKPOW * FUJIN_MUL[FUJIN])); arrows.push({ x: c.x + P.ax * 10, y: c.y + P.ay * 10, vx: P.ax * 230, vy: P.ay * 230, dist: 0, max: FUJIN_LEN[FUJIN], dmg: fzd, lv: lv, pierce: FUJIN === 2, hit: FZHIT.slice(), el: \"wind\", kind: \"slash\", fz: FUJIN + 1 }); } FZHIT = [];   // 12-30 風神剣：HP 満タンなら風の刃が飛ぶ（つらぬく）。近くで斬った敵には当てない＝近くも遠くも1回だけ\n" +
  "      if (hit) { freeze = ATKLV >= 0 ? [2, 4, 4][ATKLV]");
put("fz-melee", "if (hitTarget(t, Math.max(1, Math.round(s.dmg * ATKPOW)), lv, null, \"slash\", ang)) hit = true;",
  "var fzOn = !melee0 && fzReady(lv); if (fzOn) FZHIT.push(TARGETS.indexOf(t)); if (hitTarget(t, Math.max(1, Math.round(s.dmg * ATKPOW)), lv, fzOn ? \"wind\" : null, \"slash\", ang)) hit = true;   /* 12-30 風神剣：近くの斬撃も 斬＋風 */");
put("fz-kind", "a.fire || a.el ? \"magic\" : \"pierce\"", "a.kind || (a.fire || a.el ? \"magic\" : \"pierce\")");
put("fz-draw", "      if (ar.fj) {",
  "      if (ar.fz) { windBlade(ar.x, ar.y, an, ar.fz, ar.dist / ar.max); continue; }   // 12-30 風神剣：風の刃\n" +
  "      if (ar.fj) {");
put("fw-do", "    } else if (d.fx === \"fire\") {",
  "    } else if (d.fx === \"fwall\") {   // 12-30 フレイムウォール：向いている方の少し先に、向きに直角な炎の壁を立てる\n" +
  "      var wx = c.x + P.ax * FWALL_DIST, wy = c.y + P.ay * FWALL_DIST + 4; effects.push({ type: \"fwall\", x: wx, y: wy, ang: Math.atan2(P.ay, P.ax), len: FWALL_LEN[L], lv: L, dmg: FWALL_TICK[L], tick: 0.1, t: 0, max: FWALL_DUR[L] });\n" +
  "      shake = Math.max(shake, 0.05 + L * 0.03);\n" +
  "    } else if (d.fx === \"fire\") {");
put("fw-tick", "for (i = effects.length - 1; i >= 0; i--) { effects[i].t += dt;", "fwallTick(dt); for (i = effects.length - 1; i >= 0; i--) { effects[i].t += dt;");
put("fz-range", "hitTarget(t, a.dmg, a.lv, a.el ||", "hitTarget(t, a.fz ? Math.max(1, Math.round(a.dmg * (a.dist < 50 ? 0.75 : 0.5))) : a.dmg, a.lv, a.el ||");   // 12-30 風神剣：飛んだ刃は 中くらい75%・遠く50%（近くは剣のふつうの攻撃で100%）
put("fw-draw", "      } else if (e.type === \"parring\") {",
  "      } else if (e.type === \"fwall\") {   // 12-30 フレイムウォール\n" +
  "        flameWall(e);\n" +
  "      } else if (e.type === \"parring\") {");
put("fz-fns", "  function dotDisk(x, y, r, w)",
  "  function fzReady(lv) { var C = CHARS[ctrl]; return FUJIN >= 0 && !!C && C.hp >= C.hpMax * 0.9 && (ATKLV === 2 || (ATKLV < 0 && lv === 2)); }   // 12-30 風神剣が出る条件：HP 90%以上・ため100%\n" +
  "  function windBlade(x, y, an, lv, p) {   // 12-30 風神剣の刃：進む向きにふくらんだ三日月（白・うす緑・緑の3段）＋うしろに風の筋\n" +
  "    var R = 10 + lv * 4, th = lv + 1, cx = Math.round(x), cy = Math.round(y), k, w, al = p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1, COL = [\"#3fa86a\", \"#9be8b0\", \"#ffffff\"];\n" +
  "    fxc.save(); fxc.globalAlpha = al;\n" +
  "    for (k = -14; k <= 14; k++) { var a2 = an + k / 14 * 1.1, tw = Math.max(1, Math.round(th * (1 - Math.abs(k) / 16))); for (w = 0; w < tw + 1; w++) { var rr = R - 6 - w; fxc.fillStyle = COL[w === 0 ? 2 : w === tw ? 0 : 1]; fxc.fillRect(Math.round(cx - Math.cos(an) * 6 + Math.cos(a2) * rr), Math.round(cy - Math.sin(an) * 6 + Math.sin(a2) * rr), 1, 1); } }\n" +
  "    fxc.fillStyle = \"#9be8b0\"; for (k = 0; k < 3; k++) { var off = (k - 1) * (R * 0.5), sl = 6 + lv * 2 + (k === 1 ? 4 : 0); for (w = 0; w < sl; w += 2) fxc.fillRect(Math.round(cx - Math.cos(an) * (8 + w) - Math.sin(an) * off), Math.round(cy - Math.sin(an) * (8 + w) + Math.cos(an) * off), 1, 1); }\n" +
  "    fxc.restore();\n" +
  "  }\n" +
  "  function fwallTick(dt) {   // 12-30 フレイムウォール：0.5秒ごとに、壁にふれている敵に火のダメージ（はじめの1回はすぐ）\n" +
  "    effects.forEach(function (e) { if (e.type !== \"fwall\") return; e.tick -= dt; if (e.tick > 0) return; e.tick = 0.5; var ux = Math.cos(e.ang), uy = Math.sin(e.ang);\n" +
  "      TARGETS.forEach(function (t) { if (inactive(t)) return; var q = tcenter(t), dx = q.x - e.x, dy = q.y - e.y, al = dx * ux + dy * uy, pr = -dx * uy + dy * ux; if (Math.abs(al) <= 12 && Math.abs(pr) <= e.len / 2 + 6) hitTarget(t, e.dmg, e.lv, \"fire\", \"magic\", e.ang); }); });\n" +
  "  }\n" +
  "  function flameWall(e) {   // 12-30 炎の壁：向きに直角な線の上に炎の舌がならび、ゆらめく（火炎の玉と同じ描き方）。出るときは下から立ちのぼり、消えるときは小さくなる\n" +
  "    var ux = Math.cos(e.ang), uy = Math.sin(e.ang), nx = -uy, ny = ux, R = FWALL_SZ[e.lv], n = Math.max(3, Math.round(e.len / (R * 1.3))), tq = Math.floor(performance.now() / 60), i, life = Math.min(1, e.t / 0.18, (e.max - e.t) / 0.4);\n" +
  "    fxc.save(); fxc.globalAlpha = 0.28 * life; fxc.fillStyle = \"#ff7a2a\"; for (i = 0; i <= n; i++) { var o0 = (i / n - 0.5) * e.len; dotDisk(e.x + nx * o0, e.y + ny * o0 + 2, Math.round(R * 0.9), 0); } fxc.restore();   /* 地面の照りかえし */\n" +
  "    var order = []; for (i = 0; i <= n; i++) order.push(i); order.sort(function (a, b) { return (ny * (a - b)); });   /* 奥から描く */\n" +
  "    order.forEach(function (k) { var off = (k / n - 0.5) * e.len, fl = 0.78 + 0.22 * Math.sin(k * 2.3 + tq * 0.8), edge = 1 - Math.abs(off) / (e.len * 0.9), rr = Math.max(1, Math.round(R * fl * (0.6 + 0.4 * edge) * life)); flameBall(e.x + nx * off, e.y + ny * off, 0, 1, rr, k * 31); });\n" +
  "    if (life > 0.5) { fxc.save(); for (i = 0; i < 6 + e.lv * 3; i++) { var ph = ((performance.now() / 900) + i * 0.137) % 1, o1 = (((i * 37) % 19) / 18 - 0.5) * e.len; fxc.globalAlpha = 1 - ph; fxc.fillStyle = i % 2 ? \"#ffd050\" : \"#ff8a2a\"; fxc.fillRect(Math.round(e.x + nx * o1 + Math.sin(i * 5 + ph * 6) * 2), Math.round(e.y + ny * o1 - R * 2 - ph * 16), 1, 1); } fxc.restore(); }   /* のぼる火の粉 */\n" +
  "  }\n" +
  "  function dotDisk(x, y, r, w)");
put("fw-sets", "staffA: [FIREJ, HEAL, null]", "staffA: [FWALL, FIREJ, HEAL]");
put("fw-tint", "    if (d.fx === \"fire\" || d.fx === \"fireJ\") return", "    if (d.fx === \"fire\" || d.fx === \"fireJ\" || d.fx === \"fwall\") return");
put("fz-ui", "        <br><button data-lvt=\"1\">",
  "        <br>風神剣（剣術4・パッシブ。HP 90%以上でため100%の攻撃のとき、風の刃が飛ぶ）：<button data-fzj=\"-1\">なし</button><button data-fzj=\"0\">Lv1</button><button data-fzj=\"1\">Lv2</button><button data-fzj=\"2\">Lv3</button> <button data-fzhp=\"1\">操作キャラの HP を半分に</button>\n" +
  "        <br><button data-lvt=\"1\">");
put("fz-bind", "  function bindAll(sel, fn) {",
  "  function fzMark() { var bs = document.querySelectorAll(\"button[data-fzj]\"); for (var i = 0; i < bs.length; i++) bs[i].className = +bs[i].getAttribute(\"data-fzj\") === FUJIN ? \"on\" : \"\"; }\n" +
  "  setTimeout(function () { fzMark(); bindAll(\"button[data-fzj]\", function () { FUJIN = +this.getAttribute(\"data-fzj\"); fzMark(); this.blur(); }); bindAll(\"button[data-fzhp]\", function () { var C3 = CHARS[ctrl]; C3.hp = Math.ceil(C3.hpMax / 2); refreshCards(); this.blur(); }); }, 0);   // 12-30 風神剣の切りかえ\n" +
  "  function bindAll(sel, fn) {");

if (APPLY) { fs.writeFileSync(APPLY, out); console.log(APPLY + " に差しこんだ"); }
else { fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out); console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）"); }
