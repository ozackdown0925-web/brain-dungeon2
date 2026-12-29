// 毎晩の技と術の試し（docs/skills-nightly.md）
// main の prototype/terrain/terrain.html（崖の部屋の試作）に、まだ保護者の OK が出ていない技・術を足して
// prototype/battle/waza-nightly.html（開いたらすぐ訓練場）を作る。
// OK が出た物は、同じ差しこみを terrain.html と live 写しに入れる（この表の該当の行をそのまま使う）。
// 使い方: node tools/make-waza-nightly.js
var fs = require("fs"), path = require("path");
var root = path.join(__dirname, "..");
var src = fs.readFileSync(path.join(root, "prototype/terrain/terrain.html"), "utf8");
var out = src;
function put(name, find, repl) {
  var n = out.split(find).length - 1;
  if (n !== 1) throw new Error(name + ": 差しこむ所が " + n + " か所（1か所のはず）: " + find.slice(0, 60));
  out = out.replace(find, function () { return repl; });
}
// ---- 試しのページの形 ----
put("title", "<title>崖の部屋の試作</title>", "<title>技と術の試作（訓練場）</title>");
put("train", "var TRAIN_START = false;", "var TRAIN_START = true;");
out = out.replace(/<meta name="claude:search" content="[^"]*">/, '<meta name="claude:search" content="ドット絵のアクションRPGの訓練場。こわれない像を相手に、剣や杖の技と術を出して動きと見た目をたしかめる画面。毎晩1つずつ足していく新しい技と術の試し。">');

// ================= 12-29 剣術3 居合斬り（シート「技」4行目。数字は Claude の案） =================
// 相手をタップ → 刀をおさめたまま一瞬かまえる（つばが光る）→ 目にもとまらぬ速さで相手のうしろへ走りぬける
// → 少し間をおいてから、通った線にそって白い一閃が走り、そこでダメージ（居合の「あとから斬れる」感じ）。
// Lv3 は通りぬけた所にいたほかの敵も斬る（半分のダメージ）。
put("iai-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var IAI = { g: [15, 25, 35], name: \"居合斬り\", lap: 0.4, max: 3, cd: [8, 8, 8], fx: \"iai\", mv: 0, mp: 4, ps: 0.4, tg: \"enemy\", rg: 80 };   // rg＝仲間に命じたとき、この長さまで近づいてから出す   // 12-29 剣術3（毎晩の技）\n" +
  "  var IAI_DMG = [24, 36, 53], IAI_REACH = [90, 110, 130];   // 倍率 1.0/1.5/2.2（連続斬りの 1.0＝24 にそろえる）・とどく長さ（ドット）\n" +
  "  var FIREJ = { g: [15, 25, 35], name: \"ファイア\", lap: 0.5, max: 3, cd: [3, 3, 3], fx: \"fireJ\", mv: 0, mp: 4, ps: 0.3, tg: \"enemy\", el: \"fire\", spell: true };   // 12-29 火の初級の術（毎晩の術）\n" +
  "  var FIREJ_DMG = [24, 36, 53], FIREJ_R = [28, 40, 54], FIREJ_SZ = [8, 12, 16];   // 12-29 保護者：Lv1＝前の Lv3 の大きさ、Lv2・Lv3 はもっと大きく（ほかの術も同じ考えで）   // 倍率 1.0/1.5/2.2（シート）・当たったときの火の輪の大きさ（見た目だけ。範囲は単体）\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");
put("sets", "swordA: [SKILLS.sword[0], SKILLS.sword[1], SKILLS.sword[2]], swordB: [SKILLS.sword[3], SKILLS.sword[4], AID],",
  "swordA: [IAI, SKILLS.sword[3], SKILLS.sword[5]], swordB: [SKILLS.sword[0], SKILLS.sword[1], SKILLS.sword[2]],   /* 毎晩の試し：A＝その夜の技・決まった技 */");
put("sets-staff", "staffA: [FIRE, HEAL, null]", "staffA: [FIREJ, HEAL, null]");
put("motion-call", "if (MOTION && startMotion(d.fx, L, ang)) return;", "if (MOTION && startMotion(d.fx, L, ang, et)) return;");
put("motion-sig", "function startMotion(fx, L, ang) {", "function startMotion(fx, L, ang, et0) {");
put("iai-start", "    } else if (fx === \"spin\") {\n      M = { k: \"spin\"",
  "    } else if (fx === \"iai\") {   // 12-29 居合斬り：かまえ → 走りぬけ → 間 → 一閃\n" +
  "      var it = et0 && !inactive(et0) ? et0 : (typeof defaultEnemy === \"function\" ? defaultEnemy() : null), ireach = IAI_REACH[L], idist = ireach;\n" +
  "      if (it) { var iq = tcenter(it), idx = iq.x - c.x, idy = iq.y - c.y, idd = Math.sqrt(idx * idx + idy * idy); if (idd > 1) { ang = Math.atan2(idy, idx); idist = Math.min(ireach, idd + 28); } }\n" +
  "      M = { k: \"iai\", max: 9, tg: it, dist: idist, x0: c.x, y0: c.y, passed: [], moved: 0 };\n" +
  "    } else if (fx === \"spin\") {\n      M = { k: \"spin\"");
put("iai-update", "    } else if (M.k === \"spin\") {",
  "    } else if (M.k === \"iai\") {\n" +
  "      var IA = 0.16, ID = 0.1, IW = 0.22;   // かまえ・走りぬけ・一閃までの間（秒）\n" +
  "      if (M.t < IA) { P.leanX = -Math.round(ca * 2); P.leanY = 1; if (!M.gl && M.t > 0.06) { M.gl = true; c = pcenter(); effects.push({ type: \"iaiGlint\", x: c.x + ca * 5, y: c.y + sa * 3 - 2, t: 0, max: 0.18 }); } }\n" +
  "      else if (M.t < IA + ID + dt) {\n" +
  "        P.leanY = 0; P.leanX = Math.round(ca * 3);\n" +
  "        var ist = M.dist / ID * dt, isx = ca * ist, isy = sa * ist, ik, istep = Math.max(1, Math.ceil(ist));\n" +
  "        for (ik = 0; ik < istep && M.moved < M.dist; ik++) {\n" +
  "          var nx = P.x + isx / istep, ny = P.y + isy / istep;\n" +
  "          if (iaiSolid(nx, ny)) { M.moved = M.dist; break; }\n" +
  "          P.x = nx; P.y = ny; M.moved = (M.moved || 0) + ist / istep;\n" +
  "          c = pcenter(); TARGETS.forEach(function (t, j) { if (inactive(t) || M.passed.indexOf(j) >= 0) return; var q = tcenter(t); if (Math.abs(q.x - c.x) < 14 && Math.abs(q.y - c.y) < 14) M.passed.push(j); });\n" +
  "        }\n" +
  "        P.fx = P.x; P.fy = P.y; ghost(0.28);\n" +
  "      } else if (!M.end) {\n" +
  "        M.end = M.t; P.x = Math.round(P.x); P.y = Math.round(P.y); var ib = 0; while (blocked(P.x, P.y) && ib++ < 40) { P.x -= Math.round(ca * 1.5) || 0; P.y -= Math.round(sa * 1.5) || 0; } P.fx = P.x; P.fy = P.y;\n" +
  "        c = pcenter(); M.x1 = c.x; M.y1 = c.y; P.leanX = Math.round(ca * 2); startSwing(P, ang, 160, 0.08, 3);\n" +
  "      } else if (!M.cut && M.t >= M.end + IW) {\n" +
  "        M.cut = true; M.hits = [];\n" +
  "        effects.push({ type: \"iaiLine\", x0: M.x0, y0: M.y0, x1: M.x1, y1: M.y1, t: 0, max: 0.3 });\n" +
  "        var IL = L === 1 ? [ang + Math.PI / 2] : L === 2 ? [ang + Math.PI / 4, ang - Math.PI / 4] : [], idl = 0.2;   // 12-29 保護者：Lv2＝一閃のあと十字にもう1閃、Lv3＝斜めに1回ずつ（演出だけ）\n" +
  "        TARGETS.forEach(function (t, j) {\n" +
  "          if (inactive(t)) return; var main = t === M.tg, on = M.passed.indexOf(j) >= 0;\n" +
  "          if (!main && !(on && L === 2)) return;\n" +
  "          var q = tcenter(t); effects.push({ type: \"iaiCut\", x: q.x, y: q.y, ang: ang, t: 0, max: 0.24 });\n" +
  "          if (main) IL.forEach(function (sa, si) { var dl = 0.1 + si * 0.08; idl = dl + 0.16; effects.push({ type: \"iaiSl\", x: q.x, y: q.y, ang: sa, dl: dl, t: 0, max: dl + 0.18, len: 32 + L * 4 }); });\n" +
  "          M.hits.push({ t: t, main: main });\n" +
  "        });\n" +
  "        M.hitAt = M.t + idl;   // 12-29 保護者：ダメージは斬撃が終わったときに1回。それまで相手は止まる\n" +
  "        M.hits.forEach(function (h) { if (!h.t.dummy) { h.t.stun = Math.max(h.t.stun || 0, idl + 0.05); h.t.kbx = 0; h.t.kby = 0; h.t.wind = 0; } h.t.flash = 0.06; });\n" +
  "      } else if (M.cut && !M.done && M.t >= M.hitAt) {\n" +
  "        M.done = true; var ihit = 0; P.leanX = 0;\n" +
  "        M.hits.forEach(function (h) { if (!inactive(h.t) && hitTarget(h.t, h.main ? IAI_DMG[L] : Math.round(IAI_DMG[L] / 2), L, null, \"slash\", ang)) { ihit++; var q2 = tcenter(h.t); effects.push({ type: \"spark\", x: q2.x, y: q2.y, t: 0, max: 0.15, lv: L }); } });\n" +
  "        if (ihit) { freeze = STOPS[L] + 3; shake = 0.1 + L * 0.06; }\n" +
  "        M.max = M.t + 0.2;\n" +
  "      } else if (M.cut) P.leanX = 0;\n" +
  "    } else if (M.k === \"spin\") {");
// 走りぬけは敵の体を通りぬける（壁だけ止まる）
put("iai-solid", "  function startMotion(fx, L, ang, et0) {",
  "  // 12-29 保護者「単純な丸ではなく火炎の玉っぽく」：前は丸い頭、うしろへ炎の舌がゆらめいてのびる。まん中ほど白く、外ほど赤（色のさかいはトーン）\n" +
  "  var FLC = [\"#a8281a\", \"#e8501a\", \"#ff8a2a\", \"#ffd050\", \"#fff6c8\"];\n" +
  "  function flameBall(x, y, ux, uy, R, seed) {\n" +
  "    var tq = Math.floor(performance.now() / 45), L = R * 2.6, ext = Math.ceil(L + R + 2), cx = Math.round(x), cy = Math.round(y), dx, dy;\n" +
  "    fxc.save(); fxc.shadowColor = \"#ff7a2a\"; fxc.shadowBlur = R + 4; fxc.fillStyle = \"rgba(255,120,40,0.35)\"; dotDisk(x, y, R + 2, 0); fxc.restore(); fxc.save();\n" +
  "    for (dy = -ext; dy <= ext; dy++) for (dx = -ext; dx <= ext; dx++) {\n" +
  "      var a = dx * ux + dy * uy, b = -dx * uy + dy * ux, lim, h;\n" +
  "      if (a > R + 1.5 || a < -L) continue;\n" +
  "      var ha = a - R * 0.1, hd = Math.sqrt(ha * ha + b * b), hr = R + 0.7 * Math.sin(Math.atan2(b, ha) * 5 + tq * 1.9);   // 頭＝丸（ふちが少しゆらめく）。色の決め方は うしろの炎と同じ\n" +
  "      if (a >= 0) lim = Math.sqrt(Math.max(0, R * R - a * a));\n" +
  "      else { var k = -a / L; lim = R * Math.pow(1 - k, 0.9) * (1 + 0.45 * k * Math.sin(b * 0.9 + a * 0.55 + tq * 1.7 + seed * 0.05)) + R * 0.5 * k * Math.max(0, Math.sin(b * 1.3 - tq * 2.3)); }\n" +
  "      var ab = Math.abs(b), inHead = hd <= hr; if (ab > lim && !inHead) continue;\n" +
  "      h = a >= 0 ? 0 : (1 - ab / Math.max(0.8, lim)) * (1 - (-a / L) * 0.9);\n" +
  "      if (inHead) h = Math.max(h, 1.08 - hd / hr * 1.0);\n" +
  "      h += 0.12 * Math.sin(dx * 1.7 + dy * 2.3 + tq * 3.1);\n" +
  "      var lvq = h > 0.72 ? 4 : h > 0.5 ? 3 : h > 0.3 ? 2 : h > 0.12 ? 1 : 0;\n" +
  "      var fr = h * 10 - Math.floor(h * 10); if (lvq < 4 && fr > 0.75 && (dx + dy) % 2 === 0) lvq++;   // トーンでなじませる\n" +
  "      fxc.fillStyle = FLC[lvq]; fxc.fillRect(cx + dx, cy + dy, 1, 1);\n" +
  "    }\n" +
  "    for (var e = 0; e < 3 + Math.round(R / 3); e++) { var ea = -L * (0.5 + ((e * 37 + tq * 11) % 60) / 60), eb = (((e * 53 + tq * 7) % 21) - 10) / 10 * R; fxc.fillStyle = e % 2 ? \"#ffd050\" : \"#e8501a\"; fxc.fillRect(Math.round(cx + ux * ea - uy * eb), Math.round(cy + uy * ea + ux * eb), R > 7 ? 2 : 1, R > 7 ? 2 : 1); }   // 火の粉\n" +
  "    fxc.restore();\n" +
  "  }\n" +
  "  function flameBurst(x, y, r, p, big) {   // big＝Lv3（炎の輪が広がる）。Lv1・2 はその場でぱっと燃える炎の玉だけ\n" +
  "    var tq = Math.floor(performance.now() / 45), q2 = Math.min(1, p / 0.3), ez = 1 - (1 - q2) * (1 - q2) * (1 - q2), rr = big ? r * (0.25 + 0.75 * ez) : r * (0.3 + 0.2 * ez), th = r * (0.42 - 0.22 * p), fade = Math.pow(1 - p, 0.7), cx = Math.round(x), cy = Math.round(y), ext = Math.ceil(rr + th + 2), dx, dy;\n" +
  "    fxc.save();\n" +
  "    for (dy = -ext; dy <= ext; dy++) for (dx = -ext; dx <= ext; dx++) {\n" +
  "      var yy = dy / 0.78, d = Math.sqrt(dx * dx + yy * yy); if (d > rr + th + 1) continue;\n" +
  "      var an = Math.atan2(yy, dx), tg = 1 + 0.35 * Math.sin(an * 7 + tq * 1.3) + 0.2 * Math.sin(an * 13 - tq * 2.1);   // 炎の舌\n" +
  "      var h = big ? (1 - Math.abs(d - rr) / (th * (d > rr ? tg : 1))) * fade : (1.1 - d / (rr * tg)) * fade * 1.1;\n" +
  "      if (big && p >= 0.12) { var sg = 0.5 + 0.5 * Math.cos(an * 8 + 0.4); if (sg < 0.38) continue; h *= Math.min(1, (sg - 0.38) / 0.3); }   // 12-29 保護者：つながった輪でなく、8つの炎のかたまりに切る\n" +
  "      if (big && p < 0.2) h = Math.max(h, (1.15 - d / Math.max(1, rr)) * (1 - p / 0.2) * 1.2);   // はじめの光（まん中がまっ白）\n" +
  "      h += 0.1 * Math.sin(dx * 1.7 + dy * 2.3 + tq * 3.1);\n" +
  "      if (h < 0.06) continue;\n" +
  "      var lvq = h > 0.72 ? 4 : h > 0.5 ? 3 : h > 0.3 ? 2 : h > 0.14 ? 1 : 0, fr = h * 10 - Math.floor(h * 10); if (lvq < 4 && fr > 0.75 && (dx + dy) % 2 === 0) lvq++;\n" +
  "      fxc.fillStyle = FLC[lvq]; fxc.fillRect(cx + dx, cy + dy, 1, 1);\n" +
  "    }\n" +
  "    var ne = 8 + Math.round(r / 6), k2;\n" +
  "    for (k2 = 0; k2 < ne; k2++) { var ea2 = k2 / ne * 6.283 + (k2 % 3) * 0.3, ed = r * (big ? 0.3 + q2 * 1.1 : 0.2 + p * 0.5) * (0.8 + (k2 % 4) * 0.12), es = r > 35 ? 2 : 1; if (p > 0.85) break; fxc.fillStyle = k2 % 2 ? \"#ffd050\" : \"#ff8a2a\"; fxc.fillRect(Math.round(cx + Math.cos(ea2) * ed), Math.round(cy + Math.sin(ea2) * ed * 0.78 - p * p * 10), es, es); }\n" +
  "    if (p > 0.45) { var sp2 = (p - 0.45) / 0.55; fxc.globalAlpha = 0.5 * (1 - sp2); fxc.fillStyle = \"#6a5a58\"; for (k2 = 0; k2 < 5; k2++) { var sa3 = k2 * 1.26 + 0.4; dotDisk(cx + Math.cos(sa3) * r * 0.45, cy + Math.sin(sa3) * r * 0.3 - sp2 * r * 0.5, Math.max(2, Math.round(r * 0.12 * (1 + sp2))), 0); } }   // けむり\n" +
  "    fxc.restore();\n" +
  "  }\n" +
  "  function flameNova(x, y, r, p) {   // 12-29 保護者：ファイア Lv3 の爆発をかっこよく。光の筋 → 衝撃の輪 → 8本の火柱が立ちのぼる → 火の粉が弧をえがいて飛ぶ → けむり\n" +
  "    var cx = Math.round(x), cy = Math.round(y), k, ez = 1 - Math.pow(1 - Math.min(1, p / 0.28), 3);\n" +
  "    fxc.save();\n" +
  "    if (p < 0.14) { var q = p / 0.14; fxc.globalAlpha = 1 - q; fxc.fillStyle = \"#ffffff\"; dotDisk(cx, cy, Math.round(r * (0.35 + 0.4 * q)), 0); fxc.fillStyle = \"#fff6c8\"; for (k = 0; k < 8; k++) { var ra = k * 0.785 + 0.2, rl = r * (0.6 + 0.9 * q) * (k % 2 ? 0.7 : 1); for (var s = 6; s < rl; s += 1) { var w = s < rl * 0.6 ? 1 : 0; fxc.fillRect(Math.round(cx + Math.cos(ra) * s), Math.round(cy + Math.sin(ra) * s * 0.78), 1 + w, 1 + w); } } fxc.globalAlpha = 1; }   /* はじめの光と8本の光の筋 */\n" +
  "    if (p < 0.5) { var sr = r * (0.3 + 1.2 * Math.min(1, p / 0.4)), sw = p < 0.2 ? 2 : 1, n = Math.round(sr * 3); fxc.globalAlpha = 1 - p / 0.5; for (k = 0; k < n; k++) { var sa = k / n * 6.283; if ((k + Math.floor(p * 40)) % 4 === 0) continue; fxc.fillStyle = k % 3 ? \"#ffd050\" : \"#fff6c8\"; fxc.fillRect(Math.round(cx + Math.cos(sa) * sr), Math.round(cy + Math.sin(sa) * sr * 0.78), sw, sw); } fxc.globalAlpha = 1; }   /* 衝撃の輪（いちばん速く広がる） */\n" +
  "    fxc.restore();\n" +
  "    if (p < 0.3) flameBurst(x, y, r * 0.75, p / 0.3 * 0.6, false);   /* まん中の火の玉 */\n" +
  "    if (p > 0.06 && p < 0.92) { var pq = (p - 0.06) / 0.86, ph = pq < 0.25 ? pq / 0.25 : 1 - (pq - 0.25) / 0.75, rr = r * (0.45 + 0.55 * ez);\n" +
  "      for (k = 0; k < 8; k++) { var ca = k * 0.785 + 0.39, fz = Math.max(1, Math.round(r * 0.13 * ph * (k % 2 ? 0.85 : 1))); flameBall(cx + Math.cos(ca) * rr, cy + Math.sin(ca) * rr * 0.78 - pq * 4, 0, 1, fz, k * 40); } }   /* 8本の火柱（下が丸く、炎が上へゆらめく） */\n" +
  "    fxc.save(); var g = 140;\n" +
  "    for (k = 0; k < 14; k++) { var ea = k * 0.449 + (k % 3) * 0.2, sp = r * (1.6 + (k % 4) * 0.35), tt = p * 0.62, ex = cx + Math.cos(ea) * sp * tt, ey = cy + Math.sin(ea) * sp * tt * 0.78 - sp * 0.9 * tt + g * tt * tt; if (p > 0.95) break; fxc.globalAlpha = 1 - p * 0.8; fxc.fillStyle = k % 2 ? \"#ffd050\" : \"#ff8a2a\"; fxc.fillRect(Math.round(ex), Math.round(ey), 2, 2); fxc.fillStyle = \"#e8501a\"; fxc.fillRect(Math.round(ex - Math.cos(ea) * 2), Math.round(ey + 2), 1, 1); }   /* 火の粉（弧をえがいて落ちる） */\n" +
  "    if (p > 0.5) { var sp2 = (p - 0.5) / 0.5; fxc.globalAlpha = 0.45 * (1 - sp2); fxc.fillStyle = \"#5a4c4a\"; for (k = 0; k < 7; k++) { var sa3 = k * 0.9 + 0.3; dotDisk(cx + Math.cos(sa3) * r * 0.6, cy + Math.sin(sa3) * r * 0.4 - sp2 * r * 0.6, Math.max(2, Math.round(r * 0.1 * (1 + sp2))), 0); } }   /* けむり */\n" +
  "    fxc.restore();\n" +
  "  }\n" +
  "  function dotDisk(x, y, r, w) { x = Math.round(x); y = Math.round(y); for (var dy = -r; dy <= r; dy++) { var hw = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)) + (w && dy % 2 ? 0.5 : 0)); fxc.fillRect(x - hw, y + dy, hw * 2, 1); } }   // 12-29 ドットの丸（術の玉）\n" +
  "  function iaiSolid(x, y) { var x0 = Math.floor((x + 2) / T), x1 = Math.floor((x + 13) / T), y0 = Math.floor((y + 4) / T), y1 = Math.floor((y + 15) / T); for (var r = y0; r <= y1; r++) for (var cc = x0; cc <= x1; cc++) if (solidTile(cc, r)) return true; return false; }\n" +
  "  function startMotion(fx, L, ang, et0) {");

// ================= 12-29 火 初級 ファイア（シート「術」2行目） =================
// 相手をタップ → 足もとに火の色の光（術の決まり）→ ゆらめく火の玉（Lv で大きく）が尾を引いて飛ぶ → 当たると火の輪がはじける
put("fireJ-do", "    } else if (d.fx === \"fire\") {",
  "    } else if (d.fx === \"fireJ\") {   // 12-29 ファイア\n" +
  "      var jmax = 220; if (et) { var jq = tcenter(et), jdx = jq.x - c.x, jdy = jq.y - c.y; jmax = Math.max(220, Math.sqrt(jdx * jdx + jdy * jdy) + 30); }\n" +
  "      arrows.push({ x: c.x + P.ax * 8, y: c.y + P.ay * 8, vx: P.ax * 290, vy: P.ay * 290, dist: 0, max: jmax, dmg: FIREJ_DMG[L], lv: L, pierce: false, hit: [], fire: true, el: \"fire\", fj: L + 1 });\n" +
  "    } else if (d.fx === \"fire\") {");
put("fireJ-hit", "            effects.push({ type: \"spark\", x: a.x, y: a.y, t: 0, max: 0.15, lv: a.lv });\n            if (!a.pierce)",
  "            effects.push({ type: \"spark\", x: a.x, y: a.y, t: 0, max: 0.15, lv: a.lv });\n            if (a.fj) { effects.push({ type: \"fboom\", x: a.x, y: a.y, r: FIREJ_R[a.fj - 1], big: a.fj === 3, t: 0, max: a.fj === 3 ? 0.62 : 0.24 }); if (a.fj === 3) { shake = Math.max(shake, 0.22); freeze = Math.max(freeze, 5); } }\n            if (!a.pierce)");
put("fireJ-draw", "      if (ar.fire) {\n",
  "      if (ar.fj) { flameBall(ar.x, ar.y, Math.cos(an), Math.sin(an), FIREJ_SZ[ar.fj - 1], ar.dist); continue; }   // 12-29 ファイア：火炎の玉\n" +
  "      if (ar.fire) {\n");
put("fx-draw", "      } else if (e.type === \"parring\") {",
  "      } else if (e.type === \"iaiGlint\") {   // 12-29 居合斬り：つばの光（白い十字のきらめき）\n" +
  "        var gs = Math.round((p < 0.4 ? p / 0.4 : 1 - (p - 0.4) / 0.6) * 5); fxc.save(); fxc.fillStyle = \"#ffffff\"; fxc.globalAlpha = 1;\n" +
  "        fxc.fillRect(Math.round(e.x) - gs, Math.round(e.y), gs * 2 + 1, 1); fxc.fillRect(Math.round(e.x), Math.round(e.y) - gs, 1, gs * 2 + 1); fxc.fillRect(Math.round(e.x) - 1, Math.round(e.y) - 1, 3, 3); fxc.restore();\n" +
  "      } else if (e.type === \"iaiLine\") {   // 12-29 居合斬り：通った線にそって白い一閃（細く走る → 太く光る → 消える）\n" +
  "        var lx = e.x1 - e.x0, ly = e.y1 - e.y0, ll = Math.sqrt(lx * lx + ly * ly) || 1, la = Math.atan2(ly, lx), lw = p < 0.15 ? 1 : p < 0.4 ? 3 : p < 0.7 ? 2 : 1;\n" +
  "        fxc.save(); fxc.fillStyle = \"#ffffff\"; fxc.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3; dotLine(e.x0, e.y0, la, 0, Math.round(ll * Math.min(1, p / 0.15)), lw, 1); fxc.restore();\n" +
  "      } else if (e.type === \"iaiCut\") {   // 12-29 居合斬り：相手の体に斜めの切れ目\n" +
  "        var ca2 = e.ang + 0.6, cl = Math.round(10 + p * 10); fxc.save(); fxc.fillStyle = \"#ffffff\"; fxc.globalAlpha = 1 - p;\n" +
  "        dotLine(e.x, e.y, ca2, 0, cl, p < 0.3 ? 2 : 1, 1); dotLine(e.x, e.y, ca2 + Math.PI, 0, cl, p < 0.3 ? 2 : 1, 1); fxc.restore();\n" +
  "      } else if (e.type === \"iaiSl\") {   // 12-29 居合斬りの追いの閃き：細い白い線がさっと走り、太く光って消える\n" +
  "        if (e.t >= e.dl) { var sp3 = (e.t - e.dl) / (e.max - e.dl), sl = Math.round(e.len * Math.min(1, sp3 / 0.25)), sw3 = sp3 < 0.2 ? 2 : sp3 < 0.5 ? 4 : sp3 < 0.75 ? 3 : 1, s0 = -e.len;\n" +
  "          fxc.save(); fxc.fillStyle = \"#ffffff\"; fxc.globalAlpha = sp3 < 0.75 ? 1 : 1 - (sp3 - 0.75) / 0.25; dotLine(e.x - Math.cos(e.ang) * e.len, e.y - Math.sin(e.ang) * e.len, e.ang, 0, sl * 2, sw3, 1);\n" +
  "          if (sp3 < 0.3) { var gs3 = Math.round(3 + sp3 * 10); fxc.fillRect(Math.round(e.x) - gs3, Math.round(e.y), gs3 * 2 + 1, 1); fxc.fillRect(Math.round(e.x), Math.round(e.y) - gs3, 1, gs3 * 2 + 1); } fxc.restore(); }\n" +
  "      } else if (e.type === \"fboom\") {   // 12-29 ファイア：当たると炎がはじける（火炎の玉と同じ描き方の炎の輪＋はじめの光＋火の粉＋けむり）\n" +
  "        if (e.big) flameNova(e.x, e.y, e.r, p); else flameBurst(e.x, e.y, e.r, p, false);\n" +
  "      } else if (e.type === \"parring\") {");
// 仲間に命じる一覧は、12-29 から操作したときと同じ一覧（PR 77 の統一）なので、ここで足す必要はない
put("tint", "    if (d.fx === \"fire\") return [\"255,170,110\", \"150,50,20\"];", "    if (d.fx === \"fire\" || d.fx === \"fireJ\") return [\"255,170,110\", \"150,50,20\"];");

fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out);
console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）");
