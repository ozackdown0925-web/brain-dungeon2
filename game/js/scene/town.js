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
        BD.Save.start(); BD.say(T.opening, function () { BD.goHome(); });
      }, BD.Save.has() ? "" : "gold");
      box.appendChild(nb);
      if (/[?&]debug/.test(location.search) || BD.TRY) {   // 作り手用（?debug か claude.ai の試しのページのときだけ）
        box.appendChild(BD.btn("試し：ささやきの森クリアのあとから", function () {
          var s = BD.Save.start(); s.flags.zero = true; s.flags.home = true;
          s.dungeons["0"] = { floor: 1, cleared: true }; s.dungeons["1-1"] = { floor: 8, cleared: true };
          s.orbs.push(BD.State.makeOrb([3, 3, 3, 3])); BD.Save.write(); BD.go("town");
        }, "gray"));
        box.appendChild(BD.btn("データ", function () { BD.go("data"); }, "gray"));
      }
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
      var tb = BD.btn("話を聞く" + (firstNew(s, T.talk) ? "<span class='new'>NEW</span>" : ""), function () {
        var t = firstNew(s, T.talk);
        if (t) play(s, t, function () { BD.go("town"); });
        else BD.say(chat(s));
      }, "it");
      list.appendChild(tb);
      ["道具屋", "武器屋", "鍛冶屋", "訓練所"].forEach(function (n) {
        list.appendChild(BD.btn(n, function () { BD.note(n + "（未実装）"); }, "it off"));
      });
      list.appendChild(BD.el("div", "sp"));
      list.appendChild(BD.btn("メニュー", function () { BD.openMenu("フェルン村"); }, "it"));
      list.appendChild(BD.btn("霧の神殿へ", function () { BD.go("temple"); }, "it"));
      list.appendChild(BD.btn("地図へ（出発）▶", function () { BD.go("map"); }, "it go"));
      BD.music("town");
      var a = firstNew(s, T.auto);   // 村に戻った直後の話（★）
      if (a) setTimeout(function () { play(s, a, function () { BD.go("town"); }); }, 300);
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
      list.appendChild(BD.btn("メニュー", function () { BD.openMenu("霧の神殿"); }, "it"));
      if (from === "zero") {
        list.appendChild(BD.btn("フェルン村へ帰る ▶", function () { s.flags.home = true; BD.Save.write(); BD.go("town"); }, "it go"));
        if (!seen(s).altar) setTimeout(function () { firstGem(s); }, 300);
      }
      else if (from === "map") list.appendChild(BD.btn("◀ 地図に戻る", function () { BD.Save.write(); BD.go("map"); }, "it"));
      else {
        list.appendChild(BD.btn("◀ フェルン村に戻る", function () { BD.Save.write(); BD.go("town"); }, "it"));
        list.appendChild(BD.btn("地図へ（出発）▶", function () { BD.Save.write(); BD.go("map"); }, "it go"));
      }
    }
  };

  // ダンジョンの一覧（地図の場面 map.js が使う）。名前・階の数・役割はシート「ダンジョン」（game/data/dungeons.js）から。
  // ここで足すのは地図の上の場所（x・y は world.png の上で仮）・部屋の地形（いまは試作の森だけ）・開く条件。
  // 開き方（12-25 決定 story/region1.md）：主をたおす → 村の「話を聞く」に NEW → 聞くと地図に次の場所が出る。寄り道はオーブなし・時間なし（12-24 決定）
  var POS = {
    "0":   { x: 401, y: 299, zero: true },
    "1-1": { x: 372, y: 278, need: "home" },   // 白霧の森と同じ森（12-26 ユーザー）
    "1-2": { x: 583, y: 293, need: "talk1-1" },
    "1-3": { x: 523, y: 233, need: "talk1-2" },
    "1-寄": { x: 530, y: 343, need: "talk1-寄" }
  };
  var DUNGEONS = [];
  ((BD.DATA && BD.DATA.dungeons) || []).forEach(function (r) {
    var p = POS[r.id]; if (!p) return;
    DUNGEONS.push({ id: r.id, name: r.name, floors: r.floors, side: r.side, boss: r.boss, region: r.region.replace(/^地方\d+\s*/, ""),
      stage: "forest", zero: !!p.zero, need: p.need || "", x: p.x, y: p.y });
  });
  BD.dungeonOpen = function (d) {
    var s = BD.Save.get();
    return d.zero || /[?&]debug/.test(location.search) || !!s.flags[d.need] || (d.need === "home" && s.flags.home);
  };

  // 会話（文は game/data/talk-region1.js ＝ docs/story/talk-region1.md）。12-25 ユーザー：ダンジョンから直接村に帰るので、そこで会話につなげる
  var T = BD.DATA.talk;
  // 話の窓：[話す人, 文] を1つずつ出し、タップで次へ。終わったら done
  BD.say = function (lines, done) {
    var ov = BD.el("div", "ov"), box = BD.el("div", "box glass talk"), i = 0;
    ov.appendChild(box); BD.root().appendChild(ov);
    function show() {
      var L = lines[i];
      box.innerHTML = (L[0] ? "<h2>" + L[0] + "</h2>" : "") + "<p>" + L[1] + "</p>";
    }
    ov.addEventListener("click", function () {
      if (++i < lines.length) { show(); return; }
      ov.parentNode.removeChild(ov);
      if (done) done();
    });
    show();
  };
  function seen(s) { return s.flags.seen || (s.flags.seen = {}); }
  function firstNew(s, list) {
    var S = seen(s);
    for (var i = 0; i < list.length; i++) if (!S[list[i].id] && list[i].when(s)) return list[i];
    return null;
  }
  // 話を1つ出し終えたら、しるしをつけてフラグを立て、知らせを出す
  function play(s, t, after) {
    BD.say(t.lines, function () {
      seen(s)[t.id] = true;
      if (t.then) t.then(s);
      BD.Save.write();
      if (after) after();
      if (t.note) BD.note(t.note);
    });
  }
  function chat(s) {
    var g = null;
    T.chat.forEach(function (c) { if (!g && c.when(s)) g = c; });
    if (!g) return [["村人", "霧が早く晴れるといいんだが。"]];
    var k = s.flags.chat || 0; s.flags.chat = k + 1;
    return g.lines[k % g.lines.length];
  }

  // 0 のあと、はじめて霧の神殿に着いたとき：祭壇の光の話 → 初級の魔宝石を6つから1つ（12-25 決定）
  var FIRST_GEMS = [
    { n: "ガーネット", el: "火", col: "#ff7a52" }, { n: "アクアマリン", el: "水", col: "#5aa9ff" }, { n: "ペリドット", el: "風", col: "#7ee08a" },
    { n: "シトリン", el: "地", col: "#d8a050" }, { n: "クォーツ", el: "光", col: "#ffe27a" }, { n: "アメジスト", el: "闇", col: "#b07aff" }
  ];
  function firstGem(s, done) {
    BD.say(T.zeroEnd.concat(T.altar), function () {
      var ov = BD.el("div", "ov"), box = BD.el("div", "box glass picker gems");
      box.appendChild(BD.el("h2", "", "初級の魔宝石"));
      var ls = BD.el("div", "glist");
      FIRST_GEMS.forEach(function (g) {
        ls.appendChild(BD.btn("<i class='gem' style='background:" + g.col + "'></i>" + g.n + "<span>" + g.el + "術</span>", function () {
          ov.parentNode.removeChild(ov);
          s.items[g.n] = (s.items[g.n] || 0) + 1; s.flags.firstGem = g.n; seen(s).altar = true; BD.Save.write();
          BD.note(g.n + "を入手");
          BD.say(T.altarAfter, done);
        }, "it"));
      });
      box.appendChild(ls); ov.appendChild(box); BD.root().appendChild(ov);
    });
  }
  BD.DUNGEONS = DUNGEONS;
})();
