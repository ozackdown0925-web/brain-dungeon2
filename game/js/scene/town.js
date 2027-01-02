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

  // タイトル：セーブ3つから選ぶ（12-26 保護者）。カードに「対戦用／デバッグ用」・いる所・進み・日時
  function slotInfo(s) {
    if (!s) return "<b>データなし</b>";
    var cl = 0; for (var k in s.dungeons) if (s.dungeons[k].cleared) cl++;
    var where = !s.flags.zero ? "白霧の森" : s.last && s.last.name ? s.last.name + "から帰った所" : "フェルン村";
    var d = s.saved ? new Date(s.saved) : null;
    var when = d ? (d.getMonth() + 1) + "月" + d.getDate() + "日 " + d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2) : "";
    return "<b>" + where + "</b><span>クリア " + cl + "　" + when + "</span>";
  }
  BD.scenes.title = {
    enter: function () {
      var r = BD.root();
      r.appendChild(BD.el("div", "title-logo", "Brain Dungeon2"));
      var wrap = BD.el("div", "slots"), acts = BD.el("div", "title-menu"), pick = BD.Save.slot(), sure = false;
      function render() {
        wrap.innerHTML = ""; acts.innerHTML = ""; sure = false;
        for (var n = 1; n <= BD.Save.N; n++) (function (n) {
          var s = BD.Save.peek(n);
          var c = BD.el("div", "slot2 glass" + (n === pick ? " on" : ""),
            "<div class='sh'>セーブ" + n + (s ? "<i class='" + (s.mode === "debug" ? "dbg" : "") + "'>" + (s.mode === "debug" ? "デバッグ用" : "対戦用") + "</i>" : "") + "</div>" + slotInfo(s));
          c.addEventListener("click", function () { pick = n; render(); });
          wrap.appendChild(c);
        })(n);
        var s = BD.Save.peek(pick);
        if (s) acts.appendChild(BD.btn("つづきから", function () { BD.Save.use(pick); BD.goHome(); }, "gold"));
        var nb = BD.btn("はじめから", function () {
          if (s && !sure) { sure = true; nb.innerHTML = "セーブ" + pick + "を消して、はじめから"; return; }
          acts.innerHTML = "";
          acts.appendChild(BD.btn("対戦用ではじめる", function () { begin("play"); }, "gold"));
          if (BD.Save.player() !== "child") acts.appendChild(BD.btn("デバッグ用ではじめる", function () { begin("debug"); }));   // デバッグ用は保護者の鍵だけ（GAS でも確かめる）
          acts.appendChild(BD.btn("戻る", render, "gray"));
        }, s ? "" : "gold");
        acts.appendChild(nb);
        if (!BD.TRY && !BD.Net.ready()) acts.appendChild(BD.btn("スプレッドシートにつなぐ", connect, "gray"));
        if (/[?&]debug/.test(location.search) || BD.TRY) {   // 作り手用（?debug か claude.ai の試しのページのときだけ）
          acts.appendChild(BD.btn("試し：ささやきの森クリアのあとから", function () {
            BD.Save.use(pick);
            var s = BD.Save.start("debug"); s.flags.zero = true; s.flags.home = true; s.flags["talk1-0"] = true;
            s.flags.seen = { home: true, altar: true, "t-g": true, "t-o": true };
            s.dungeons["0"] = { floor: 1, cleared: true }; s.dungeons["1-1"] = { floor: 8, cleared: true };
            s.orbs.push(BD.State.makeOrb([3, 3, 3, 3])); BD.Save.write(); BD.go("town");
          }, "gray"));
          acts.appendChild(BD.btn("データ", function () { BD.go("data"); }, "gray"));
        }
      }
      function begin(mode) { BD.Save.use(pick); BD.Save.start(mode); BD.say(T.opening, function () { BD.goHome(); }); }
      // つなぎ先（GAS の URL とプレイヤー用の鍵）を入れる
      function connect() {
        acts.innerHTML = "";
        var f = BD.el("div", "connect glass", "<label>URL<input type='url' autocomplete='off'></label><label>プレイヤー用の鍵<input type='password' autocomplete='off'></label><p class='cmsg'></p>");
        var ins = f.querySelectorAll("input"), msg = f.querySelector(".cmsg");
        acts.appendChild(f);
        acts.appendChild(BD.btn("つなぐ", function () {
          var u = String(ins[0].value || "").replace(/\s+/g, ""), k = String(ins[1].value || "").replace(/\s+/g, "");
          if (!/^https:\/\/\S+$/.test(u) || !k) { msg.textContent = "URL と鍵を入れてください"; return; }
          msg.textContent = "つないでいます…";
          BD.Net.connect(u, k).then(function () { return BD.Save.sync(); }).then(render, function (e) {
            msg.textContent = e && e.kind === "forbidden" ? "鍵がちがいます" : "つながりませんでした";
          });
        }, "gold"));
        acts.appendChild(BD.btn("戻る", render, "gray"));
      }
      r.appendChild(wrap); r.appendChild(acts);
      render();
      BD.Save.sync().then(function (ok) { if (ok && BD.sceneName() === "title" && !acts.querySelector(".connect")) render(); });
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
      ["道具屋", "武器屋", "鍛冶屋"].forEach(function (n) {
        list.appendChild(BD.btn(n, function () { BD.note(n + "（未実装）"); }, "it off"));
      });
      if (BD.Train && BD.Train.opened(s))   // 訓練所は 1-1 の主をたおすと開く（talk-region1.md のフラグ4）
        list.appendChild(BD.btn("訓練所" + (BD.Train.isNew(s) ? "<span class='new'>NEW</span>" : ""), function () { BD.go("train"); }, "it"));
      list.appendChild(BD.el("div", "sp"));
      if (s.mode === "debug" && BD.Debug) list.appendChild(BD.btn("デバッグ", BD.Debug.open, "it"));   // デバッグ用のセーブのときだけ（R1-6）
      list.appendChild(BD.btn("メニュー", function () { BD.openMenu("フェルン村"); }, "it"));
      list.appendChild(BD.btn("霧の神殿へ", function () { BD.go("temple"); }, "it"));
      list.appendChild(BD.btn("地図へ（出発）▶", function () { BD.go("map"); }, "it go"));
      BD.music("town");
      var a = firstNew(s, T.auto);   // 村に戻った直後の話（★）
      if (a) BD.afterLoad(function () { play(s, a, function () { BD.go("town"); }); }, 300);
    }
  };

  BD.scenes.temple = {
    enter: function (from) {   // from＝"map" なら地図から来た（もどる先も地図。play/temple.html と同じ）
      var s = BD.Save.get();
      var list = frame("霧の神殿", from === "zero" ? "白霧の森の奥で見つけた神殿" : "ウィロウデール", "play/img/temple.png");
      var orbs = BD.el("div", "orbs glass", orbText(s));
      BD.root().appendChild(orbs);
      list.appendChild(BD.el("div", "lh", "霧の神殿"));
      BD.music("temple");
      // 光の祭壇：前作の知恵の試練（game/ui/trial.html。2027-01-01 R2-1）。つながっていないとき（試しのページ）は、教科ごとの正解率を選ぶ仮
      list.appendChild(BD.btn("光の祭壇", function () {
        if (s.orbs.length >= BD.State.ORB_MAX) { BD.note("オーブはこれ以上持てない（" + BD.State.ORB_MAX + "こまで）"); return; }
        if (BD.Net.ready()) { BD.Altar.open(s, function () { orbs.innerHTML = orbText(s); }); return; }
        var lv = [3, 3, 3, 3];
        var ov = BD.el("div", "ov"), box = BD.el("div", "box glass detail");
        ov.appendChild(box); BD.root().appendChild(ov);
        BD.music("trial");   // 12-27 問題を解くあいだは「知恵の試練」の曲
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
          bar.appendChild(BD.btn("閉じる", function () { ov.parentNode.removeChild(ov); BD.music("temple"); }, "gray"));
          bar.appendChild(BD.btn("オーブを受け取る", function () {
            s.orbs.push(o); BD.Save.write();
            ov.parentNode.removeChild(ov); orbs.innerHTML = orbText(s); BD.music("temple");
            BD.note(ORB[o.c].name + "を入手");
          }, "gold"));
          box.appendChild(bar);
        }
        render();
      }, "it"));
      // 錬成の間（01-02）：地方1 クリアのあと。はじめて開いたときは知らせる（docs/story/talk-region1.md）
      if (BD.Rensei && BD.Rensei.opened(s)) {
        list.appendChild(BD.btn("錬成の間" + (seen(s).rensei ? "" : "<span class='new'>NEW</span>"), function () { seen(s).rensei = true; BD.Rensei.open(s, function () { BD.go("temple", from); }); }, "it"));
        if (!seen(s).rensei && s.mode !== "debug") BD.afterLoad(function () { BD.note("神殿の奥に、新しい部屋が開いている。"); }, 400);
      }
      ["古の書庫", "闘技場", "転生の泉"].forEach(function (n) {
        list.appendChild(BD.btn(n, function () { BD.note(n + "（未実装）"); }, "it off"));
      });
      list.appendChild(BD.el("div", "sp"));
      list.appendChild(BD.btn("メニュー", function () { BD.openMenu("霧の神殿"); }, "it"));
      if (from === "zero") {
        list.appendChild(BD.btn("フェルン村へ帰る ▶", function () { s.flags.home = true; BD.Save.write(); BD.go("town"); }, "it go"));
        if (!seen(s).altar) BD.afterLoad(function () { firstAltar(s, null, function () { orbs.innerHTML = orbText(s); }); }, 300);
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
    "1-1": { x: 372, y: 278, need: "talk1-0" },   // 村で長老のオーブの話を聞くと開く（12-27）   // 白霧の森と同じ森（12-26 ユーザー）
    "1-2": { x: 583, y: 293, need: "talk1-1" },
    "1-3": { x: 523, y: 233, need: "talk1-2" },
    "1-寄": { x: 530, y: 343, need: "talk1-寄" }
  };
  var DUNGEONS = [];
  ((BD.DATA && BD.DATA.dungeons) || []).forEach(function (r) {
    var p = POS[r.id]; if (!p) return;
    DUNGEONS.push({ id: r.id, name: r.name, floors: r.floors, side: r.side, boss: r.boss, role: r.role, region: r.region.replace(/^地方\d+\s*/, ""),
      stage: p.zero ? "mist" : "forest", zero: !!p.zero, need: p.need || "", x: p.x, y: p.y });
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
  // 説明は game/ui/menu.html（prototype/status/status.html 12-09 の版）の魔宝石の文と同じ
  var FIRST_GEMS = [
    { n: "ガーネット", el: "火", col: "#ff7a52", t: "深紅の結晶が美しい、比較的広く見つかる鉱物。和名は柘榴石。" },
    { n: "アクアマリン", el: "水", col: "#5aa9ff", t: "海の水のように爽やかな青色を持つ、エメラルドの仲間。和名は藍玉。" },
    { n: "ペリドット", el: "風", col: "#7ee08a", t: "地球のマントルを構成する鉱物としても知られる黄緑色の石。和名は橄欖石。" },
    { n: "シトリン", el: "地", col: "#d8a050", t: "水晶の一種で、美しい黄色や黄金色を持つ石。和名は黄水晶。" },
    { n: "クォーツ", el: "光", col: "#ffe27a", t: "火成岩にも多く含まれる、六角柱の身近な結晶。和名は石英。" },
    { n: "アメジスト", el: "闇", col: "#b07aff", t: "微量の鉄分によって美しい紫色に変化した水晶。和名は紫水晶。" }
  ];
  // 魔宝石で使える術（シート「術」の初級）。1つ目は付けたときから使える（12-26 決定）、2つ目からは熟練度で
  function gemSpells(el) {
    return ((BD.DATA && BD.DATA.spells) || []).filter(function (m) { return m.elem === el && m.rank === 1; });
  }
  // 最初の光の祭壇（12-27 保護者）：知恵の試し（固定の簡単な問題）→ オーブ → ついでに魔宝石を1つ
  // 問題は play/temple.html（12-11 の版）の4問。1教科1問なので、正解した教科の加護がいちばん上の段になる
  var FIRST_QS = [
    { s: "算数", q: "36 ÷ 4 = ？", c: ["8", "9", "7"], a: 1 },
    { s: "国語", q: "「明るい」の反対の言葉は？", c: ["暗い", "黒い", "低い"], a: 0 },
    { s: "理科", q: "水がこおりはじめる温度は？", c: ["0度", "10度", "100度"], a: 0 },
    { s: "社会", q: "日本の首都は？", c: ["大阪", "東京", "京都"], a: 1 }
  ];
  function firstAltar(s, done, onOrb) {
    BD.say(T.zeroEnd.concat(T.altar), function () {
      var ov = BD.el("div", "ov"), box = BD.el("div", "box glass quiz"), qi = 0, lv = [], busy = false;
      ov.appendChild(box); BD.root().appendChild(ov);
      BD.music("trial");   // 12-27 問題を解くあいだは「知恵の試練」の曲
      function showQ() {
        var q = FIRST_QS[qi];
        box.innerHTML = "<h2>光の祭壇　" + (qi + 1) + " / " + FIRST_QS.length + "</h2><div class='subj'>" + q.s + "</div><div class='q'>" + q.q + "</div>";
        var row = BD.el("div", "chs");
        q.c.forEach(function (t, i) {
          var b = BD.el("div", "ch", t);
          b.addEventListener("click", function () {
            if (busy) return; busy = true;
            var good = i === q.a; lv.push(good ? 3 : 0);
            b.className = "ch " + (good ? "ok" : "ng");
            if (!good) row.children[q.a].className = "ch ok";
            if (window.SE && SE.play) SE.play("ui.next");
            setTimeout(function () { busy = false; qi++; if (qi < FIRST_QS.length) showQ(); else result(); }, 700);
          });
          row.appendChild(b);
        });
        box.appendChild(row);
      }
      function result() {
        BD.music("temple");
        var o = BD.State.makeOrb(lv);
        box.innerHTML = "<h2>光の祭壇</h2>";
        box.appendChild(BD.el("div", "", orbCard(o)));
        box.appendChild(BD.btn("受け取る", function () {
          ov.parentNode.removeChild(ov);
          s.orbs.push(o); BD.Save.write(); if (onOrb) onOrb();
          BD.note(ORB[o.c].name + "を入手");
          BD.say(T.altarOrb.concat(T.altarGem), function () { firstGem(s, done); });
        }, "gold"));
      }
      showQ();
    });
  }
  // 光の祭壇の知恵の試練（前作の試練を枠で開く。結果は game/ui/trial.html が BD.Altar.done で返す）
  // 加護の段＝教科ごとの小問の正解：全部 3・半分以上 2・1つ以上 1・0 は 0（祭壇の仮と同じ段）
  BD.Altar = (function () {
    var ov = null, cur = null, after = null;
    function close() { if (ov && ov.parentNode) ov.parentNode.removeChild(ov); ov = null; BD.music("temple"); }
    function open(s, onOrb) {
      if (ov) return;
      cur = s; after = onOrb;
      ov = BD.el("div", "menuov trialov");
      var fr = document.createElement("iframe");
      fr.src = "game/ui/trial.html?v=0101";
      BD.Frame.fixText(fr);
      ov.appendChild(fr); document.body.appendChild(ov);
      BD.music("trial");
    }
    function level(list) {
      if (!list || !list.length) return 0;
      var n = list.filter(function (x) { return x; }).length;
      return n === list.length ? 3 : n * 2 >= list.length ? 2 : n > 0 ? 1 : 0;
    }
    function done(res) {
      var s = cur; close();
      if (!res || !s) return;   // 急いだ問いが多かった：オーブはなし
      var keys = ["math", "japanese", "science", "social"], got = res.got || {};
      var o = BD.State.makeOrb(keys.map(function (k) { return level(got[k]); }));
      s.orbs.push(o); BD.Save.write();
      if (after) after();
      var ov2 = BD.el("div", "ov"), box = BD.el("div", "box glass");
      box.appendChild(BD.el("h2", "", "光の祭壇"));
      box.appendChild(BD.el("div", "", orbCard(o)));
      box.appendChild(BD.btn("受け取る", function () { ov2.parentNode.removeChild(ov2); BD.note(ORB[o.c].name + "を入手"); }, "gold"));
      ov2.appendChild(box); BD.root().appendChild(ov2);
    }
    return { open: open, done: done, close: close, level: level };
  })();
  function firstGem(s, done) {
    (function () {
      var ov = BD.el("div", "ov"), box = BD.el("div", "box glass picker gems");
      box.appendChild(BD.el("h2", "", "初級の魔宝石"));
      var row = BD.el("div", "grow"), ls = BD.el("div", "glist"), info = BD.el("div", "ginfo"), pick = null, btns = [];
      function show(i) {
        var g = FIRST_GEMS[i]; pick = g;
        btns.forEach(function (b, k) { b.classList.toggle("on", k === i); });
        var h = "<h3><i class='gem' style='background:" + g.col + "'></i>" + g.n + "<span>" + g.el + "術</span></h3><p class='gt'>" + g.t + "</p><div class='gsp'>";
        gemSpells(g.el).forEach(function (m) {
          h += "<div class='sp" + (m.no === 1 ? " now" : "") + "'><b>" + m.name + "</b><span>" + (m.target || "") + "</span><em>" +
            (m.no === 1 ? "すぐ使える" : "熟練度で使える") + "</em><p>" + (m.text || "") + "</p></div>";
        });
        info.innerHTML = h + "</div>";
      }
      FIRST_GEMS.forEach(function (g, i) {
        btns.push(ls.appendChild(BD.btn("<i class='gem' style='background:" + g.col + "'></i>" + g.n + "<span>" + g.el + "術</span>", function () { show(i); }, "it")));
      });
      row.appendChild(ls); row.appendChild(info); box.appendChild(row);
      box.appendChild(BD.btn("これにする", function () {
        var g = pick;
        ov.parentNode.removeChild(ov);
        var mg = ((BD.DATA && BD.DATA.magicGems) || []).filter(function (x) { return x.name === g.n; })[0];
        if (mg) BD.State.addStone(s, mg.key); s.flags.firstGem = g.n; seen(s).altar = true; BD.Save.write();
        BD.note(g.n + "を入手");
        BD.say(T.altarAfter, done);
      }, "go"));
      show(0);
      ov.appendChild(box); BD.root().appendChild(ov);
    })();
  }
  BD.DUNGEONS = DUNGEONS;
  BD.FIRST_GEMS = FIRST_GEMS;
})();
