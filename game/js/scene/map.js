// 地図の場面（12-17 決定の形）。世界全体を1枚の大きなドット絵の地図（play/img/world.png v8、1296×690）にして、
// 画面（左 600×400）はその一部を2倍で映す。地方の境目は霧だけ。右の一覧は今見ている地方の街とダンジョンで、
// 1回タップ＝地図がそこへ動いて輪が回り、選んだ行が点滅する、もう1回＝そこへ行く（操作の説明の文は出さない。12-22・12-25 ユーザー）。駒は直接タップしない（前作で重なって迷ったため）。
// 地方の切りかえは一覧の上の地方名（全体マップ）から。
// 霧・駒・輪の描き方は play/town.html（12-17〜12-18 の版）の drawFogBlocks・pix・drawMap を写して、世界の1枚に合わせた。
var BD = window.BD || (window.BD = {});
BD.scenes = BD.scenes || {};
(function () {
  "use strict";
  var IMG = new Image(); IMG.src = "play/img/world.png";
  var WW = 1296, WH = 690, VW = 600, VH = 400, K = 2;   // 地図の大きさ・画面の大きさ・拡大

  // 地方（全体マップの上の場所）。open は地方が開いているか（いまは地方1だけ。次の地方は幹部をたおすと開く＝12-25 シナリオ）
  var REGIONS = [
    { id: 1, n: "ウィロウデール", x: 342, y: 161, w: 300, h: 200, open: true },
    { id: 2, n: "？？？", x: 302, y: 406, w: 560, h: 270 },
    { id: 3, n: "？？？", x: 312, y: 16, w: 400, h: 150 },
    { id: 4, n: "？？？", x: 62, y: 136, w: 230, h: 320 },
    { id: 5, n: "？？？", x: 947, y: 211, w: 310, h: 340 },
    { id: 6, n: "？？？", x: 732, y: 96, w: 300, h: 200 }
  ];
  // 地方1の場所（地図の上の点。位置は仮。前の地方の拡大図の駒の位置を世界の地図に写した）
  function places() {
    var s = BD.Save.get(), L = [
      { n: "フェルン村", k: "town", x: 458, y: 250, go: function () { BD.go("town"); } },
      { n: "霧の神殿", k: "temple", x: 392, y: 322, go: function () { BD.go("temple", "map"); } }
    ];
    BD.DUNGEONS.forEach(function (d) {
      if (!BD.dungeonOpen(d)) return;
      var st = s.dungeons[d.id];
      L.push({ n: d.name, k: "forest", x: d.x, y: d.y, d: d, sub: st ? (st.cleared ? "クリア" : st.camp ? "セーブポイント" : st.floor + "階まで") : "NEW", go: function () { openDetail(d); } });
    });
    return L;
  }

  // 駒の絵（16ドット。play/town.html の pix を写した）
  function pix(g, x, y, kind) {
    function r(a, b, w, h, c) { g.fillStyle = c; g.fillRect(x + a * K, y + b * K, w * K, h * K); }
    if (kind === "town") { r(1, 8, 6, 6, "#e8d8b0"); r(0, 6, 8, 3, "#b03a2a"); r(1, 5, 6, 1, "#d0503a"); r(3, 10, 2, 4, "#6a3a1a"); r(9, 7, 6, 7, "#e8d8b0"); r(8, 5, 8, 3, "#3a5ab0"); r(9, 4, 6, 1, "#5a7ad0"); r(11, 10, 2, 4, "#6a3a1a"); r(13, 9, 1, 1, "#ffe066"); }
    if (kind === "forest") { r(4, 12, 8, 3, "#5a3a1a"); r(2, 2, 12, 3, "#a8783c"); r(1, 5, 14, 8, "#3a2a20"); r(5, 7, 6, 6, "#140c08"); r(3, 4, 2, 1, "#e8c070"); }
    if (kind === "temple") { r(2, 3, 12, 2, "#d8d4c8"); r(1, 2, 14, 1, "#b8b2a4"); r(3, 5, 2, 8, "#ece8dc"); r(7, 5, 2, 8, "#ece8dc"); r(11, 5, 2, 8, "#ece8dc"); r(1, 13, 14, 2, "#a8a294"); }
  }

  // 霧：六角形の霧のブロック（半径14ドット・中心をずらす）。行ける所はいちばん近い3つが晴れる。
  // 世界の地図ぜんぶに1回だけ作る（半分の細かさで作って2倍＝2ドット単位）
  var HW = 24.25, HV = 21, FOG = null, fogKey = "";
  function fh(x, y) { var n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y, p) {
    var X = Math.floor(x / p), Y = Math.floor(y / p), fx = x / p - X, fy = y / p - Y; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    var a = fh(X, Y), b = fh(X + 1, Y), c = fh(X, Y + 1), d = fh(X + 1, Y + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function hc(c, r) { return [c * HW + (((r % 2) + 2) % 2) * HW / 2 + (fh(c, r) - 0.5) * HW * 0.6, r * HV + (fh(c + 31, r + 5) - 0.5) * HV * 0.6]; }
  function hcand(x, y) {
    var L = [], r0 = Math.round(y / HV);
    for (var r = r0 - 1; r <= r0 + 1; r++) {
      var c0 = Math.round((x - (((r % 2) + 2) % 2) * HW / 2) / HW);
      for (var c = c0 - 1; c <= c0 + 1; c++) { var p = hc(c, r), dx = x - p[0], dy = y - p[1]; L.push([c, r, dx * dx + dy * dy, p[0], p[1]]); }
    }
    L.sort(function (a, b) { return a[2] - b[2]; });
    return L;
  }
  function makeFog(P) {
    var key = P.map(function (p) { return p.x + "," + p.y; }).join(";");
    if (FOG && key === fogKey) return FOG;
    fogKey = key;
    var clear = {};
    // 晴れるのはその場所のまわりだけ（12-26 ユーザー：1-1 なのに地方1の霧がだいぶ晴れて違和感）。村は2つ、ほかは1つ
    P.forEach(function (p) { var L = hcand(p.x / 2, p.y / 2), n = p.k === "town" ? 2 : 1; for (var i = 0; i < n; i++) clear[L[i][0] + "," + L[i][1]] = true; });
    function on(c, r) { return !clear[c + "," + r]; }
    var w = WW / 2, h = WH / 2;
    FOG = document.createElement("canvas"); FOG.width = w; FOG.height = h;
    var q = FOG.getContext("2d"), im = q.createImageData(w, h), D = im.data;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var L = hcand(x, y), own = L[0];
      if (!on(own[0], own[1])) continue;
      var d = 99;
      for (var j = 1; j < L.length; j++) {
        var o = L[j]; if (on(o[0], o[1])) continue;
        var ddx = o[3] - own[3], ddy = o[4] - own[4], len = Math.sqrt(ddx * ddx + ddy * ddy); if (len > HW * 1.2) continue;
        var dd = (o[2] - own[2]) / (2 * len); if (dd < d) d = dd;
      }
      var bump = 1 + vnoise(x, y, 8) * 5.5 + vnoise(x + 50, y, 3) * 2;
      if (d <= bump) continue;
      var A = 232, e = d - bump, i = (y * w + x) * 4;
      if (e < 10) { var f = e / 10; if (fh(x * 7 + 3, y * 5 + 1) > f * 1.05 + 0.08) continue; A = Math.round(232 * (0.3 + 0.7 * f)); }
      var t = vnoise(x, y, 9) + (vnoise(x, y, 3) - 0.5) * 0.5, ck = (x + y) & 1, R, G, B;
      if (t > 0.62 && ck || t > 0.75) { R = 242; G = 243; B = 247; }
      else if (t < 0.3 && ck || t < 0.18) { R = 206; G = 210; B = 222; }
      else { R = 226; G = 228; B = 235; }
      D[i] = R; D[i + 1] = G; D[i + 2] = B; D[i + 3] = A;
    }
    q.putImageData(im, 0, 0);
    return FOG;
  }

  var cv = null, g = null, cam = { x: 0, y: 0 }, goal = null, sel = null, ring = 0, raf = 0, mode = "region", list = null;
  var lastSel = null;   // 地図を出て戻ったときも、選んでいた所を覚えておく

  // その階に出る敵（企画用シート「敵」の「出る所」から。例「1-1 2階〜」「0 霧の森・1-1 1〜4階」「1-1 5階（中ボス）」）
  function floorEnemies(id, floor) {
    var out = [];
    ((BD.DATA && BD.DATA.enemies) || []).forEach(function (e) {
      String(e.where || "").split("・").forEach(function (seg) {
        seg = seg.replace(/（.*?）/g, "").trim();
        if (seg.split(" ")[0] !== id) return;
        var m = seg.match(/(\d+)(?:〜(\d+))?階(〜)?/), ok = true;
        if (m) { var a = +m[1], b = m[2] ? +m[2] : (m[3] ? 99 : a); ok = floor >= a && floor <= b; }
        if (ok && out.indexOf(e.name) < 0) out.push(e.name);
      });
    });
    return out;
  }

  // ダンジョンの詳細ウィンドウ（12-25 ユーザー）：名前と階・その階の情報・オーブ・助っ人・入る／閉じる。
  // 画面は切りかえず地図の上に開くので、閉じても選んだ所はそのまま
  function openDetail(d) {
    var s = BD.Save.get(), st = s.dungeons[d.id] || { floor: 1, cleared: false };
    var R = { gold: 0, silver: 1, bronze: 2 };
    // オーブは1つずつ中身がちがうので、1つずつ並べる（金→銀→銅）。play/town.html（12-17）の詳細と同じ形
    var orbIdx = s.orbs.map(function (o, i) { return i; }).sort(function (a, b) { return R[s.orbs[a].c] - R[s.orbs[b].c] || a - b; });
    var pick = orbIdx.length ? orbIdx[0] : -1, helper = 0;
    var ov = BD.el("div", "ov"), box = BD.el("div", "box glass detail wide");
    ov.appendChild(box); BD.root().appendChild(ov);
    function close() { ov.parentNode.removeChild(ov); }
    // 12-25 ユーザー：オーブも助っ人も中身が長くなるので、ウィンドウには選んだ物だけを出し、タップで選ぶ一覧を開く
    var HELPERS = [{ n: "なし", sub: "3人で行く" }];   // 闘技場が開いたら保護者のパーティなどを足す
    function picker(title, items, cur, onPick) {
      var pv = BD.el("div", "ov2"), pb = BD.el("div", "box glass picker");
      pb.appendChild(BD.el("h2", "", title));
      var ls = BD.el("div", "olist");
      items.forEach(function (it, k) {
        var c = BD.el("div", "", it.html);
        if (k === cur) c.firstChild.className += " sel";
        c.addEventListener("click", function () { onPick(k); ov.removeChild(pv); render(); });
        ls.appendChild(c);
      });
      pb.appendChild(ls);
      var bar = BD.el("div", "dbtns"); bar.appendChild(BD.btn("戻る", function () { ov.removeChild(pv); }, "gray"));
      pb.appendChild(bar); pv.appendChild(pb); ov.appendChild(pv);
    }
    function helperCard(h, sel) { return "<div class='ocard" + (sel ? " sel" : "") + "'><div class='on1'>" + h.n + "<span>" + h.sub + "</span></div></div>"; }
    function render() {
      box.innerHTML = "";
      var left = BD.el("div", "dl"), right = BD.el("div", "dr");
      var en = floorEnemies(d.id, BD.startFloor(d, st));
      left.innerHTML = "<h2>" + d.name + "</h2><div class='sub'>ウィロウデール　全" + d.floors + "階　" + (st.cleared ? "クリア" : s.dungeons[d.id] ? "" : "NEW") + "</div>" +
        "<div class='fl'>" + BD.startFloor(d, st) + "階" + (st.camp && !st.cleared ? "　セーブポイント" : BD.bossFloor(d) === BD.startFloor(d, st) && !st.cleared ? "　ボスの階" : "") + "</div>" +
        "<table><tr><td>出る敵</td><td>" + (en.length ? en.join("・") : "？？？") + "</td></tr></table>";
      var bar = BD.el("div", "dbtns");
      bar.appendChild(BD.btn("閉じる", close, "gray"));
      if (d.side) {   // 寄り道：霧が薄いのでオーブなし・時間の制限なしで入れる（12-24 決定）
        right.appendChild(BD.el("div", "lh", "霧が薄い"));
        right.appendChild(BD.el("div", "", "<div class='ocard'><div class='on1'>オーブなしで入れる<span>時間の制限なし</span></div></div>"));
        bar.appendChild(BD.btn("入る", function () { close(); BD.go("dungeon", { d: d, side: true }); }, "gold"));
        right.appendChild(bar); box.appendChild(left); box.appendChild(right);
        return;
      }
      // オーブ（選んだ1つだけ。タップで一覧）
      right.appendChild(BD.el("div", "lh", "オーブ"));
      var oc = BD.el("div", "slot", pick >= 0 ? BD.orbCard(s.orbs[pick], true) : "<div class='ocard'><div class='on1'>オーブがない</div></div>");
      if (pick >= 0) oc.addEventListener("click", function () {
        picker("オーブ", orbIdx.map(function (i) { return { html: BD.orbCard(s.orbs[i]) }; }), orbIdx.indexOf(pick), function (k) { pick = orbIdx[k]; });
      });
      right.appendChild(oc);
      // 助っ人（選んだ1人だけ。タップで一覧）
      right.appendChild(BD.el("div", "lh", "助っ人"));
      var hc = BD.el("div", "slot", helperCard(HELPERS[helper], true));
      hc.addEventListener("click", function () {
        picker("助っ人", HELPERS.map(function (h) { return { html: helperCard(h) }; }), helper, function (k) { helper = k; });
      });
      right.appendChild(hc);
      if (pick >= 0) bar.appendChild(BD.btn("入る", function () { close(); BD.go("dungeon", { d: d, orb: pick, helper: helper ? HELPERS[helper].n : "" }); }, "gold"));
      else bar.appendChild(BD.btn("霧の神殿へ", function () { close(); BD.go("temple", "map"); }));
      right.appendChild(bar);
      box.appendChild(left); box.appendChild(right);
    }
    render();
  }

  function clampCam() {
    cam.x = Math.max(VW / K / 2, Math.min(WW - VW / K / 2, cam.x));
    cam.y = Math.max(VH / K / 2, Math.min(WH - VH / K / 2, cam.y));
  }
  function draw() {
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#1b3a6a"; g.fillRect(0, 0, VW, VH);
    if (mode === "world") { drawWorld(); return; }
    var ox = Math.round(cam.x - VW / K / 2), oy = Math.round(cam.y - VH / K / 2);
    if (IMG.complete) g.drawImage(IMG, ox, oy, VW / K, VH / K, 0, 0, VW, VH);
    var P = places();
    var F = makeFog(P);
    g.drawImage(F, ox / 2, oy / 2, VW / K / 2, VH / K / 2, 0, 0, VW, VH);
    P.forEach(function (p) {
      var x = (p.x - ox) * K, y = (p.y - oy) * K;
      if (x < -40 || y < -40 || x > VW + 40 || y > VH + 40) return;
      g.fillStyle = "rgba(20,16,30,.35)"; g.fillRect(x - 12, y + 14, 26, 4);
      pix(g, x - 16, y - 16, p.k);
      if (sel === p.n) {   // 選んだ所：まわりで点線の輪がくるくる回る（12-17）
        g.save(); g.translate(x, y); g.rotate(ring);
        g.lineWidth = 4; g.strokeStyle = "rgba(40,24,0,.6)"; g.setLineDash([9, 7]); g.beginPath(); g.arc(0, 0, 27, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 3; g.strokeStyle = "#ffd23a"; g.beginPath(); g.arc(0, 0, 27, 0, Math.PI * 2); g.stroke();
        g.restore(); g.setLineDash([]);
      }
    });
  }
  // 全体マップ：世界ぜんぶを画面に。開いていない地方はうすく霧
  function drawWorld() {
    var sc = VW / WW, oy = (VH - WH * sc) / 2;
    if (IMG.complete) g.drawImage(IMG, 0, oy, VW, WH * sc);
    REGIONS.forEach(function (r) {
      var x = r.x * sc, y = r.y * sc + oy, w = r.w * sc, h = r.h * sc;
      if (!r.open) { g.fillStyle = "rgba(236,238,244,.7)"; g.fillRect(x, y, w, h); }
      g.font = "bold 12px 'Hiragino Sans','Noto Sans CJK JP',sans-serif"; g.textAlign = "center";
      var tw = g.measureText(r.n).width + 14;
      g.fillStyle = r.open ? "rgba(40,30,18,.9)" : "rgba(60,56,50,.55)"; g.fillRect(x + w / 2 - tw / 2, y + h / 2 - 11, tw, 22);
      g.fillStyle = r.open ? "#fff2d0" : "#e8e2d4"; g.fillText(r.n, x + w / 2, y + h / 2 + 4);
      if (r.open) { g.strokeStyle = "#ffd23a"; g.lineWidth = 2; g.strokeRect(x, y, w, h); }
    });
  }
  function loop() {
    ring += 0.06;
    if (goal) {   // 選んだ所へ地図がなめらかに動く
      cam.x += (goal.x - cam.x) * 0.15; cam.y += (goal.y - cam.y) * 0.15;
      if (Math.abs(goal.x - cam.x) < 0.5 && Math.abs(goal.y - cam.y) < 0.5) { cam.x = goal.x; cam.y = goal.y; goal = null; }
      clampCam();
    }
    draw();
    raf = window.requestAnimationFrame(loop);
  }

  function renderList() {
    list.innerHTML = "";
    if (mode === "world") {
      list.appendChild(BD.el("div", "lh", "全体マップ"));
      REGIONS.forEach(function (r) {
        list.appendChild(BD.btn(r.n, function () { if (r.open) setMode("region"); else BD.note("霧に包まれていて、まだ行けない"); }, "it" + (r.open ? "" : " off")));
      });
      list.appendChild(BD.el("div", "sp"));
      list.appendChild(BD.btn("◀ 地方の地図へ", function () { setMode("region"); }, "it"));
      return;
    }
    list.appendChild(BD.btn("ウィロウデール ▾", function () { setMode("world"); }, "it head"));
    places().forEach(function (p) {
      var b = BD.btn(p.n + (p.sub ? "　<span class='sub'>" + p.sub + "</span>" : ""), function () {
        if (sel === p.n) { p.go(); return; }   // 2回目＝そこへ行く
        sel = p.n; lastSel = p.n; goal = { x: p.x, y: p.y };
        renderList();
      }, "it" + (sel === p.n ? " on" : ""));
      list.appendChild(b);
    });
    list.appendChild(BD.el("div", "sp"));
    list.appendChild(BD.btn("メニュー", function () { BD.openMenu("ウィロウデール"); }, "it"));
    list.appendChild(BD.btn("◀ フェルン村に戻る", function () { BD.go("town"); }, "it"));
  }
  function setMode(m) { mode = m; sel = null; renderList(); }

  BD.scenes.map = {
    enter: function () {
      BD.music("world");   // 地図「外の世界へ」（12-25 保護者：村を出てからダンジョン・神殿に入るまで）
      var r = BD.root();
      cv = document.createElement("canvas"); cv.width = VW; cv.height = VH; cv.className = "worldmap";
      g = cv.getContext("2d");
      r.appendChild(cv);
      list = BD.el("div", "list"); r.appendChild(list);
      var P = places(), home = P[0];
      P.forEach(function (p) { if (p.n === lastSel) home = p; });
      cam.x = home.x; cam.y = home.y; clampCam(); goal = null; mode = "region"; sel = lastSel;
      renderList();
      loop();
    },
    leave: function () { if (raf) window.cancelAnimationFrame(raf); raf = 0; }
  };
})();
