// タイトル・村・霧の神殿の場面（地図は map.js）（いまは仮の画面。絵と施設は R3-4 で入れる）
var BD = window.BD || (window.BD = {});
BD.scenes = BD.scenes || {};
(function () {
  "use strict";
  var ORB = BD.State.ORB;

  // 左に絵、右に施設の一覧（街の画面の決まり 11-07：絵は背景だけ、施設名は横に一覧）
  function frame(title, sub, img) {
    var r = BD.root();
    var pic = BD.el("div", "pic");
    if (img) pic.style.backgroundImage = "url(" + img + ")";
    r.appendChild(pic);
    r.appendChild(BD.el("div", "tname glass", "<b>" + title + "</b><span>" + sub + "</span>"));
    var list = BD.el("div", "list");
    r.appendChild(list);
    return list;
  }
  function orbText(s) {
    if (!s.orbs.length) return "オーブ <span class='sub'>なし</span>";
    var cnt = { gold: 0, silver: 0, bronze: 0 }, h = "";
    s.orbs.forEach(function (o) { cnt[o]++; });
    ["gold", "silver", "bronze"].forEach(function (k) {
      if (cnt[k]) h += "<i class='dot' style='background:" + ORB[k].col + "'></i>" + ORB[k].name + "×" + cnt[k] + "　";
    });
    return h;
  }

  // はじまり（12-24 決定）：いきなり 0 から。0 はチュートリアルでクリアするまで出られない。
  // 0 → 霧の神殿 → フェルン村に戻ると、ダンジョンへの出発ができるようになる（story/region1.md）
  BD.goHome = function () {
    var s = BD.Save.get();
    if (!s.flags.zero) BD.go("dungeon", DUNGEONS[0]);
    else if (!s.flags.home) BD.go("temple", "zero");
    else BD.go("town");
  };

  BD.scenes.title = {
    enter: function () {
      var r = BD.root();
      r.appendChild(BD.el("div", "title-logo", "Brain Dungeon2<span>ゲーム本体（作りはじめ）</span>"));
      var box = BD.el("div", "title-menu");
      if (BD.Save.has()) box.appendChild(BD.btn("つづきから", function () { BD.goHome(); }, "gold"));
      var sure = false;   // セーブがあるときは2回押すと消す（confirm は claude.ai の試しのページで使えないため）
      var nb = BD.btn("はじめから", function () {
        if (BD.Save.has() && !sure) { sure = true; nb.innerHTML = "もう一度押すとセーブを消して、はじめから"; return; }
        BD.Save.start(); BD.goHome();
      }, BD.Save.has() ? "" : "gold");
      box.appendChild(nb);
      if (/[?&]debug/.test(location.search)) box.appendChild(BD.btn("データ", function () { BD.go("data"); }, "gray"));   // 作り手用（?debug のときだけ）
      r.appendChild(box);
      BD.music("title");
    }
  };

  BD.scenes.town = {
    enter: function () {
      var s = BD.Save.get();
      var list = frame("フェルン村", "ウィロウデール", "play/img/village.png");
      BD.root().appendChild(BD.el("div", "orbs glass", orbText(s)));
      list.appendChild(BD.el("div", "lh", "村"));
      ["道具屋", "武器屋", "話を聞く", "鍛冶屋", "訓練所"].forEach(function (n) {
        list.appendChild(BD.btn(n, function () { BD.note(n + "（未実装）"); }, "it off"));
      });
      list.appendChild(BD.el("div", "sp"));
      list.appendChild(BD.btn("霧の神殿へ", function () { BD.go("temple"); }, "it"));
      list.appendChild(BD.btn("地図へ（出発）▶", function () { BD.go("map"); }, "it go"));
      BD.music("town");
    }
  };

  BD.scenes.temple = {
    enter: function (from) {   // from＝"map" なら地図から来た（もどる先も地図。play/temple.html と同じ）
      var s = BD.Save.get();
      var list = frame("霧の神殿", from === "zero" ? "白霧の森の奥で見つけた神殿" : "ウィロウデール", "play/img/temple.png");
      var orbs = BD.el("div", "orbs glass", orbText(s));
      BD.root().appendChild(orbs);
      list.appendChild(BD.el("div", "lh", "霧の神殿"));
      // 光の祭壇：R2-1 で前作の知恵の試練につなぐ。いまは正解の数をえらぶだけの仮
      list.appendChild(BD.btn("光の祭壇", function () {
        if (s.orbs.length >= BD.State.ORB_MAX) { BD.note("オーブはもう " + BD.State.ORB_MAX + " こ持っています"); return; }
        var ov = BD.el("div", "ov");
        var box = BD.el("div", "box glass", "<h2>光の祭壇</h2><p>正解した問題の数</p>");
        [[4, "gold"], [3, "silver"], [2, "bronze"]].forEach(function (p) {
          box.appendChild(BD.btn(p[0] + "問" + (p[0] < 4 ? "以下" : "") + " → " + ORB[p[1]].name, function () {
            s.orbs.push(p[1]); BD.Save.write();
            ov.parentNode.removeChild(ov); orbs.innerHTML = orbText(s);
            BD.note(ORB[p[1]].name + "を手に入れた");
          }));
        });
        box.appendChild(BD.btn("やめる", function () { ov.parentNode.removeChild(ov); }, "gray"));
        ov.appendChild(box); BD.root().appendChild(ov);
      }, "it"));
      ["古の書庫", "闘技場", "転生の泉"].forEach(function (n) {
        list.appendChild(BD.btn(n, function () { BD.note(n + "（未実装）"); }, "it off"));
      });
      list.appendChild(BD.el("div", "sp"));
      if (from === "zero") list.appendChild(BD.btn("フェルン村へ帰る ▶", function () { s.flags.home = true; BD.Save.write(); BD.go("town"); BD.note("村の施設と、ダンジョンへの出発ができるようになった"); }, "it go"));
      else if (from === "map") list.appendChild(BD.btn("◀ 地図に戻る", function () { BD.Save.write(); BD.go("map"); }, "it"));
      else {
        list.appendChild(BD.btn("◀ フェルン村に戻る", function () { BD.Save.write(); BD.go("town"); }, "it"));
        list.appendChild(BD.btn("地図へ（出発）▶", function () { BD.Save.write(); BD.go("map"); }, "it go"));
      }
    }
  };

  // ダンジョンの一覧（地図の場面 map.js が使う）。x・y は世界の地図（world.png）の上の場所で仮。シート「ダンジョン」から作る予定
  var DUNGEONS = [
    { id: "0", name: "白霧の森", floors: 3, stage: "forest", zero: true, x: 401, y: 299 },
    { id: "1-1", name: "ささやきの森", floors: 8, stage: "forest", x: 473, y: 189 }
  ];
  BD.DUNGEONS = DUNGEONS;
})();
