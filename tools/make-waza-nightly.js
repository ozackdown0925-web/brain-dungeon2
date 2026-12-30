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
  "  var FWALL_TICK = [4, 6, 8], FWALL_DUR = [3, 4, 5], FWALL_SPAN = [90, 180, 360], FWALL_R = [64, 80, 96], FWALL_SZ = [5, 6, 7];   // 12-30 保護者：円状に。Lv1 90度・Lv2 半円・Lv3 まわり全部。何回も当たるので1回はファイア（24/36/53）より小さく：0.25秒ごと 4/6/8（12-30 保護者：火のところだけ当たる・間をみじかく・1体あたりファイアの6割くらい）・残る秒 3/4/5・円の半径（自分から広がる）・炎の大きさ\n" +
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
  "    } else if (d.fx === \"fwall\") {   // 12-30 フレイムウォール：自分のまわりに円の炎の壁を立てる\n" +
  "      var wq = pcenter(); effects.push({ type: \"fwall\", x: wq.x, y: wq.y + 4, ang: Math.atan2(P.ay, P.ax), span: FWALL_SPAN[L] * Math.PI / 180, r: FWALL_R[L], lv: L, dmg: FWALL_TICK[L], tick: 0.1, t: 0, max: FWALL_DUR[L] });   // 自分を中心に、向いている方へ円の炎（Lv3 はまわり全部）\n" +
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
  "  function fwR(e) { var q = Math.min(1, e.t / (e.max * 0.85)); return 10 + (e.r - 10) * (1 - (1 - q) * (1 - q) * 0.6 - 0.4 * (1 - q)); }   // 12-30 保護者：残っているあいだずっと、ゆっくり外へ広がる。円の中にいる敵はぜんぶ当たる\n" +
  "  function fwallTick(dt) {   // 12-30 フレイムウォール：0.5秒ごとに、壁にふれている敵に火のダメージ（はじめの1回はすぐ）\n" +
  "    effects.forEach(function (e) { if (e.type !== \"fwall\") return; e.tick -= dt; if (e.tick > 0) return; e.tick = 0.25; var ux = Math.cos(e.ang), uy = Math.sin(e.ang);\n" +
  "      TARGETS.forEach(function (t) { if (inactive(t)) return; var q = tcenter(t), dx = q.x - e.x, dy = (q.y - e.y) / 0.78, d = Math.sqrt(dx * dx + dy * dy), da = Math.abs(Math.atan2(dy, dx) - e.ang); if (da > Math.PI) da = Math.PI * 2 - da; if (Math.abs(d - fwR(e)) <= 12 && (e.span >= 6.2 || da <= e.span / 2 + 0.15)) hitTarget(t, e.dmg, e.lv, \"fire\", \"magic\", Math.atan2(dy, dx)); }); });\n" +
  "  }\n" +
  "  function flameWall(e) {   // 12-30 炎の壁（円）：円の上に炎の舌がならび、ゆらめく（火炎の玉と同じ描き方）。出るときは下から立ちのぼり、消えるときは小さくなる\n" +
  "    var R = FWALL_SZ[e.lv], er = fwR(e), arcL = er * e.span, n = Math.max(3, Math.round(arcL / (R * 1.25))), full = e.span >= 6.2, tq = Math.floor(performance.now() / 60), i, life = Math.min(1, e.t / 0.18, (e.max - e.t) / 0.4), pts = [];\n" +
  "    for (i = 0; i < (full ? n : n + 1); i++) { var aa = full ? e.ang + i / n * Math.PI * 2 : e.ang - e.span / 2 + i / n * e.span; pts.push({ x: e.x + Math.cos(aa) * er, y: e.y + Math.sin(aa) * er * 0.78, k: i, edge: full ? 1 : Math.min(1, Math.min(i, n - i) / 1.5 + 0.4) }); }\n" +
  "    fxc.save(); fxc.globalAlpha = 0.18 * life; fxc.fillStyle = \"#ff7a2a\"; for (var gy = -er; gy <= er; gy += 2) for (var gx = -er; gx <= er; gx += 2) { if ((gx + gy) % 4) continue; var gd = Math.sqrt(gx * gx + gy * gy), ga = Math.abs(Math.atan2(gy, gx) - e.ang); if (ga > Math.PI) ga = Math.PI * 2 - ga; if (gd <= er && (full || ga <= e.span / 2)) fxc.fillRect(Math.round(e.x + gx), Math.round(e.y + gy * 0.78), 2, 2); } fxc.globalAlpha = 0.25 * life; pts.forEach(function (q) { dotDisk(q.x, q.y + 2, Math.round(R * 0.9), 0); }); fxc.restore();   /* 中の地面が焼けて光る（ここにいると当たる）＋ふちの照りかえし */\n" +
  "    pts.sort(function (a, b) { return a.y - b.y; });   /* 奥から描く */\n" +
  "    pts.forEach(function (q) { var fl = 0.78 + 0.22 * Math.sin(q.k * 2.3 + tq * 0.8), rr = Math.max(1, Math.round(R * fl * q.edge * life)); flameBall(q.x, q.y, 0, 1, rr, q.k * 31); });\n" +
  "    if (life > 0.5) { fxc.save(); for (i = 0; i < 6 + e.lv * 4; i++) { var ph = ((performance.now() / 900) + i * 0.137) % 1, q1 = pts[(i * 7) % pts.length]; fxc.globalAlpha = 1 - ph; fxc.fillStyle = i % 2 ? \"#ffd050\" : \"#ff8a2a\"; fxc.fillRect(Math.round(q1.x + Math.sin(i * 5 + ph * 6) * 2), Math.round(q1.y - R * 2 - ph * 16), 1, 1); } fxc.restore(); }   /* のぼる火の粉 */\n" +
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

// ================= 12-31 剣術5 水流剣（シート「技」6行目。数字は Claude の案） =================
// 前へ、水が流れるように左右へゆれながら（S字に）すべり、ゆれの向きが変わるたびにひと振り（水の斬撃）。うしろに水の帯と水しぶき。
// Lv で振る回数が 2/3/4 回にふえる（合計の倍率 1/1.5/2.2）。連続斬りとちがい、その場ではなく前へ進みながら斬る。
put("sr-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var SUIRYU = { g: [15, 25, 35], name: \"水流剣\", lap: 0.35, max: 3, cd: [8, 8, 8], fx: \"suiryu\", mv: 0, mp: 4, ps: 0.4, el: \"water\" };   // 12-31 剣術5（毎晩の技）\n" +
  "  var SUIRYU_N = [2, 3, 4], SUIRYU_DMG = [12, 12, 13], SUIRYU_STEP = [16, 16, 16];   // 振る回数・1回のダメージ（倍率 0.5/0.5/0.55＝合計 1/1.5/2.2）・1回ですべる長さ（ドット）\n" +
  "  var FBOMB = { g: [30, 40, 50], name: \"フレアボム\", lap: 1.0, max: 3, cd: [10, 10, 10], fx: \"fbomb\", mv: 0, mp: 9, ps: 0.5, tg: \"enemy\", el: \"fire\", spell: true };   // 12-31 火の中級の術（毎晩の術）。敵のまわりに爆発がつづき、最後にまん中で大きな爆発\n" +
  "  var FBOMB_DMG = [36, 53, 72], FBOMB_R = [30, 36, 42], FBOMB_N = [3, 4, 5];   // 倍率 1.5/2.2/3（シート）・まん中の爆発の範囲（中）・まわりの小さな爆発の数（Lv で大きく＝12-29 の決まり）\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");
put("sr-sets", "swordA: [IAI, SKILLS.sword[3], SKILLS.sword[5]]", "swordA: [SUIRYU, IAI, SKILLS.sword[3]]");
put("sr-start", "    } else if (fx === \"spin\") {",
  "    } else if (fx === \"suiryu\") {   // 12-31 水流剣\n" +
  "      M = { k: \"suiryu\", n: SUIRYU_N[L], i: 0, seg: 0.13, max: SUIRYU_N[L] * 0.13 + 0.2, wt: 0 };\n" +
  "    } else if (fx === \"spin\") {");
put("sr-update", "    } else if (M.k === \"spin\") {",
  "    } else if (M.k === \"suiryu\") {   // 12-31 水流剣：左右へゆれながら前へすべり、ゆれが変わるたびにひと振り\n" +
  "      if (M.i < M.n) {\n" +
  "        var si = Math.floor(M.t / M.seg); if (si > M.i) si = M.i;\n" +
  "        if (M.t >= M.i * M.seg) {   // ひと振り\n" +
  "          var sd = ang + (M.i % 2 ? -0.55 : 0.55), last = M.i === M.n - 1; M.sd = sd; c = pcenter();\n" +
  "          startSwing(P, sd + (M.i % 2 ? 0.4 : -0.4), 160, 0.12, 2.5);\n" +
  "          effects.push({ type: \"slash\", x: c.x, y: c.y, ang: sd, r: last ? 32 : 28, arc: 160, t: 0, max: 0.16, lv: L });\n" +
  "          effects.push({ type: \"wsplash\", x: c.x + Math.cos(sd) * 16, y: c.y + Math.sin(sd) * 12, ang: sd, t: 0, max: 0.4, lv: L });\n" +
  "          var shit = false; TARGETS.forEach(function (t) { if (inactive(t)) return; var q = tcenter(t), dx = q.x - c.x, dy = q.y - c.y, dd = Math.sqrt(dx * dx + dy * dy); if (dd > (last ? 36 : 32) + 6) return; var da = Math.abs(Math.atan2(dy, dx) - sd); if (da > Math.PI) da = Math.PI * 2 - da; if (da * 180 / Math.PI <= 90) { if (hitTarget(t, SUIRYU_DMG[L], L, \"water\", \"slash\", sd)) shit = true; } });\n" +
  "          if (shit) { freeze = last ? STOPS[L] + 1 : 2; if (last && L === 2) shake = 0.15; }\n" +
  "          M.i++;\n" +
  "        }\n" +
  "      }\n" +
  "      if (M.t < M.n * M.seg) {   // すべる（ゆれの向きへ）\n" +
  "        var mv = SUIRYU_STEP[L] / M.seg * dt, md = M.sd != null ? M.sd : ang; P.leanX = Math.round(Math.cos(md) * 2);\n" +
  "        var snx = P.x + Math.cos(md) * mv, sny = P.y + Math.sin(md) * mv; if (!iaiSolid(snx, sny)) { P.x = snx; P.y = sny; P.fx = P.x; P.fy = P.y; }   /* 敵の体は通りぬける（壁では止まる） */\n" +
  "        M.wt += dt; if (M.wt >= 0.02) { M.wt = 0; c = pcenter(); effects.push({ type: \"wtrail\", x: c.x, y: c.y + 8, t: 0, max: 0.45, lv: L }); ghost(0.2); }\n" +
  "      } else P.leanX = 0;\n" +
  "    } else if (M.k === \"spin\") {");
put("fb-do", "    } else if (d.fx === \"fire\") {",
  "    } else if (d.fx === \"fbomb\") {   // 12-31 フレアボム：相手のまわりに小さな爆発がつづき、最後にまん中で大きな爆発（そこでダメージ）\n" +
  "      var bt = et || (typeof defaultEnemy === \"function\" ? defaultEnemy() : null), bq = bt ? tcenter(bt) : { x: c.x + P.ax * 60, y: c.y + P.ay * 60 };\n" +
  "      effects.push({ type: \"fbomb\", x: bq.x, y: bq.y, lv: L, n: FBOMB_N[L], r: FBOMB_R[L], dmg: FBOMB_DMG[L], t: 0, max: 0.95, hitAt: 0.12 + FBOMB_N[L] * 0.07, a0: Math.random() * 6.28 });\n" +
  "    } else if (d.fx === \"fire\") {");
put("fb-tick", "  function fwallTick(dt) {",
  "  function fbombTick() { effects.forEach(function (e) { if (e.type !== \"fbomb\" || e.hit || e.t < e.hitAt) return; e.hit = true; var any = false;   // 12-31 フレアボム：まん中の爆発の範囲にいる敵ぜんぶに1回\n" +
  "    TARGETS.forEach(function (t) { if (inactive(t)) return; var q = tcenter(t), dx = q.x - e.x, dy = (q.y - e.y) / 0.78; if (dx * dx + dy * dy <= (e.r + 6) * (e.r + 6)) { if (hitTarget(t, e.dmg, e.lv, \"fire\", \"magic\", Math.atan2(dy, dx))) any = true; } });\n" +
  "    if (any) { freeze = Math.max(freeze, 3 + e.lv * 2); shake = Math.max(shake, 0.12 + e.lv * 0.06); } }); }\n" +
  "  function fwallTick(dt) { fbombTick();");
put("fb-draw", "      } else if (e.type === \"parring\") {",
  "      } else if (e.type === \"fbomb\") {   // 12-31 フレアボム：まわりに小さな爆発（火炎の玉と同じ描き方）→ まん中で大きな爆発\n" +
  "        for (var bi = 0; bi < e.n; bi++) { var b0 = 0.05 + bi * 0.07, bp = (e.t - b0) / 0.3; if (bp < 0 || bp >= 1) continue; var ba = e.a0 + bi / e.n * 6.283; flameBurst(e.x + Math.cos(ba) * e.r * 0.62, e.y + Math.sin(ba) * e.r * 0.48, 12 + e.lv * 2, bp, false); }\n" +
  "        var cp = (e.t - e.hitAt) / (e.max - e.hitAt); if (cp >= 0) { if (e.lv === 2) flameNova(e.x, e.y, e.r, Math.min(0.99, cp)); else flameBurst(e.x, e.y, e.r, Math.min(0.99, cp), true); }\n" +
  "      } else if (e.type === \"wtrail\") {   // 12-31 水流剣：うしろに残る水の帯（こい青・水色・白の3段。だんだん細く消える）\n" +
  "        var wr = Math.max(1, Math.round((3 + e.lv) * (1 - p))), wy = Math.round(e.y - p * 3); fxc.save(); fxc.globalAlpha = 0.85 * (1 - p); fxc.fillStyle = \"#2a6fd0\"; dotDisk(e.x, wy, wr, 0); fxc.fillStyle = \"#6fc0f4\"; dotDisk(e.x, wy - 1, Math.max(1, wr - 1), 0); if (p < 0.4) { fxc.fillStyle = \"#e6f8ff\"; fxc.fillRect(Math.round(e.x) - 1, wy - 2, 2, 1); } fxc.restore();\n" +
  "      } else if (e.type === \"wsplash\") {   // 12-31 水流剣：ひと振りごとの水しぶき（ふった向きへ弧をえがいて落ちる）\n" +
  "        fxc.save(); fxc.globalAlpha = 1 - p * 0.8; for (var wi = 0; wi < 8 + e.lv * 3; wi++) { var wa = e.ang + (wi / (7 + e.lv * 3) - 0.5) * 1.8, wsp = 22 + (wi % 4) * 7, wx2 = e.x + Math.cos(wa) * wsp * p, wy2 = e.y + Math.sin(wa) * wsp * p * 0.8 - 14 * p + 30 * p * p; fxc.fillStyle = wi % 3 === 0 ? \"#e6f8ff\" : wi % 3 === 1 ? \"#6fc0f4\" : \"#2a6fd0\"; fxc.fillRect(Math.round(wx2), Math.round(wy2), wi % 2 ? 2 : 1, wi % 2 ? 2 : 1); } fxc.restore();\n" +
  "      } else if (e.type === \"parring\") {");
put("fb-sets", "staffA: [FWALL, FIREJ, HEAL], staffB: [AID, null, null]", "staffA: [FBOMB, FWALL, FIREJ], staffB: [HEAL, AID, null]");
put("fb-tint", "|| d.fx === \"fwall\") return", "|| d.fx === \"fwall\" || d.fx === \"fbomb\") return");

if (APPLY) { fs.writeFileSync(APPLY, out); console.log(APPLY + " に差しこんだ"); }
else { fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out); console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）"); }
