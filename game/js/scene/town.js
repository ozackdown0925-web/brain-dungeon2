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
  // オーブ1つのカード（色・探索時間・4教科の加護）。地図の詳細ウィンドウでも使う
  function orbCard(o, sel) {
    var O = ORB[o.c], h = "<div class='ocard" + (sel ? " sel" : "") + "' style='border-color:" + O.col + "'><div class='on1' style='color:" + O.col + "'>" +
      "<i class='dot' style='background:" + O.col + "'></i>" + O.name + "<span>探索 " + (BD.State.START_MIN + O.add) + "分</span></div><div class='blz'>";
    BD.State.BLESS.forEach(function (B, j) { var L = o.b[j]; h += "<i class='l" + L + "'>" + B.eff + (L ? " +" + B.pct[L] + "%" : " なし") + "</i>"; });
    return h + "</div></div>";
  }
  BD.orbCard = orbCard;
  function orbText(s) {
    if (!s.orbs.length) return "オーブ <span class='sub'>なし</span>";
    var cnt = { gold: 0, silver: 0, bronze: 0 }, h = "";
    s.orbs.forEach(function (o) { cnt[o.c]++; });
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
      // 光の祭壇：R2-1 で前作の知恵の試練につなぐ。いまは教科ごとの正解率を選ぶだけの仮（加護の段とオーブの色が決まる）
      list.appendChild(BD.btn("光の祭壇", function () {
        if (s.orbs.length >= BD.State.ORB_MAX) { BD.note("オーブはこれ以上持てない（" + BD.State.ORB_MAX + "こまで）"); return; }
        var lv = [3, 3, 3, 3];
        var ov = BD.el("div", "ov"), box = BD.el("div", "box glass detail");
        ov.appendChild(box); BD.root().appendChild(ov);
        function render() {
          box.innerHTML = "<h2>光の祭壇</h2>";
          BD.State.BLESS.forEach(function (B, j) {
            var row = BD.el("div", "row", "<b>" + B.subj + "</b>");
            [[3, "全問正解"], [2, "半分以上"], [1, "1問以上"], [0, "0問"]].forEach(function (c) {
              row.appendChild(BD.btn(c[1], function () { lv[j] = c[0]; render(); }, "chip" + (lv[j] === c[0] ? " on" : "")));
            });
            box.appendChild(row);
          });
          var o = BD.State.makeOrb(lv);
          box.appendChild(BD.el("div", "", orbCard(o)));
          var bar = BD.el("div", "dbtns");
          bar.appendChild(BD.btn("閉じる", function () { ov.parentNode.removeChild(ov); }, "gray"));
          bar.appendChild(BD.btn("オーブを受け取る", function () {
            s.orbs.push(o); BD.Save.write();
            ov.parentNode.removeChild(ov); orbs.innerHTML = orbText(s);
            BD.note(ORB[o.c].name + "を入手");
          }, "gold"));
          box.appendChild(bar);
        }
        render();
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
