// ダンジョンの1回分（階 → 時間 → 導きの石 → 出る/続ける → 結果）。オーブと助っ人は地図の詳細ウィンドウ（map.js）で選ぶ。
// 部屋と戦闘は、いまは崖の部屋の試作をそのまま枠に入れている（field/frame.js）。ファイルに分けて写すのは R1-2・R1-3。
var BD = window.BD || (window.BD = {});
BD.scenes = BD.scenes || {};
(function () {
  "use strict";
  var ORB = BD.State.ORB;
  var run = null, timer = 0;

  // 主・幹部の階（12-27 保護者、docs/decisions.md）：本道と幹部の根城のいちばん奥の階は「セーブポイントの部屋 → ボスの部屋」だけの階。
  // 前の階の導きの石で開き、入るのにオーブを1つ使う。時間は進まない。クリアするまでは、何度出てもこの階（セーブポイント）から始まる。
  // クリアしたあとは、この階は出てこない（ふつうの階の最後から）。中ボスの階はふつうの階のまま。
  function bossFloor(d) { return !d.zero && !d.side && (d.role === "本道" || d.boss) ? d.floors : 0; }
  BD.bossFloor = bossFloor;
  // 入るときの階（クリアしたあとはボスの階をとばす）
  function startFloor(d, st) { var bf = bossFloor(d); return bf && st.cleared ? Math.min(st.floor, bf - 1) : st.floor; }
  BD.startFloor = startFloor;

  function fmt(sec) { sec = Math.max(0, Math.ceil(sec)); return Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2); }

  // ダンジョンに入る。中身は崖の部屋の試作をそのまま枠に入れる（field/frame.js）。上の帯に名前・オーブ・のこり時間・出る
  var wrap = null;
  function begin(d, orb, helper) {
    var s = BD.Save.get();
    var st = s.dungeons[d.id] || (s.dungeons[d.id] = { floor: 1, cleared: false });
    var zero = !!d.zero && !s.flags.zero;   // 0：オーブなし・時間なし・出られない（クリアするまで）
    var fl = startFloor(d, st), boss = !!bossFloor(d) && fl === bossFloor(d);
    var free = zero || !orb || boss;         // 寄り道もオーブなし・時間なし（出るのは自由）。ボスの階も時間は進まない
    if (boss) st.camp = true;               // セーブポイントに着いた（クリアするまでここから）
    run = { d: d, orb: orb, helper: helper || "", zero: zero, free: free, boss: boss, floor: fl, start: fl, total: free ? 1e9 : (BD.State.START_MIN + ORB[orb.c].add) * 60, used: 0, stone: false, kills: 0, gold: 0, out: "" };
    BD.Save.write();
    BD.music(d.stage === "mist" ? "forest" : d.stage);

    wrap = BD.el("div", "dwrap");
    var bar = BD.el("div", "dbar2");
    if (!zero) bar.appendChild(BD.btn("出る", askOut, "small"));
    bar.appendChild(BD.el("b", "", d.name + "　<span id='dFloor'>" + run.floor + "</span>階"));
    if (zero) bar.appendChild(BD.el("span", "sub", "霧に巻かれた。奥へ進むしかない"));
    else if (boss) {
      bar.appendChild(BD.el("span", "sub", "セーブポイント"));
      if (s.items["キャンプセット"] > 0) {   // セーブポイントでキャンプセットを使うと HP と SP がもどる
        var camp = BD.btn("キャンプセット ×" + s.items["キャンプセット"], function () {
          if (!(s.items["キャンプセット"] > 0)) return;
          s.items["キャンプセット"]--;
          s.party.forEach(function (c) { c.hp[0] = c.hp[1]; c.mp[0] = c.mp[1]; });
          BD.Save.write(); BD.note("HPとSPがもどった");
          if (s.items["キャンプセット"] > 0) camp.innerHTML = "キャンプセット ×" + s.items["キャンプセット"]; else camp.parentNode.removeChild(camp);
        }, "small");
        bar.appendChild(camp);
      }
    }
    else if (!orb) bar.appendChild(BD.el("span", "sub", "霧が薄い"));
    else bar.appendChild(BD.el("span", "sub", "<i class='dot' style='background:" + ORB[orb.c].col + "'></i>" + ORB[orb.c].name + "（" + BD.State.START_MIN + "分＋" + ORB[orb.c].add + "分）"));
    bar.appendChild(BD.el("span", "sp"));
    if (BD.EMBED) bar.appendChild(BD.btn("導きの石", function () { stoneOut(); }, "small"));
    if (!free) bar.appendChild(BD.el("b", "", "<span id='dTime'>" + fmt(run.total) + "</span>"));
    wrap.appendChild(bar);
    var field = BD.el("div", "dfield2");
    wrap.appendChild(field);
    document.body.appendChild(wrap);

    var tick = null;
    if (BD.EMBED) {
      // claude.ai の試しのページ：試作は別のページなので、中のボタンは拾えない。時間は本物の時計で数える
      field.innerHTML = "<a href='" + BD.EMBED + "'>崖の部屋の試作を開く</a>";
      if (window.claude && claude.use) claude.use("embed").then(function (em) {
        if (em && em.render) em.render(field, { server: "Artifacts", tool: "render_artifact", input: { slug: BD.EMBED } });
      });
      var last = Date.now();
      tick = function () { var n = Date.now(); run.used += (n - last) / 1000; last = n; };
    } else {
      var fr = document.createElement("iframe");
      fr.src = BD.Frame.SRC + "&stage=" + d.stage;
      BD.Frame.fixText(fr); BD.Frame.sharpText(fr);
      BD.Frame.hook(fr, function (act) {
        if (act === "stoneout") { setTimeout(stoneOut, 300); }   // 導きの石から出た
        if (act === "stonego") { run.stone = true; }                                                  // 石にふれて探索を続ける
        if (act === "runok" && !run.zero) { setTimeout(function () { end("exit"); }, 300); }                       // メニューの「出る」
      });
      field.appendChild(fr);
      if (zero) teach(fr, function () { return !!(run && run.zero); }, function () { run.floor = run.d.floors; setTimeout(stoneOut, 1200); });
      // 本体のパーティ（武器・付けた魔宝石の術）を戦闘の試作にわたす（R1-3。試作が BD2T.party を持っている版のときだけ）
      fr.addEventListener("load", function () {
        var T = null; try { T = fr.contentWindow.BD2T; } catch (e) { T = null; }
        if (T && T.party && BD.Battle && BD.Battle.party) T.party(BD.Battle.party(BD.Save.get(), { orb: run && run.orb }));
        // 戦闘が終わるたびに、経験値・お金・使った武器と術をためる（判定はダンジョンを出たとき。R3-1）
        if (T && T.on && BD.Grow) T.on(function (ev, v, b) { if (ev === "battle-end" && run && b && typeof b === "object") BD.Grow.add(run, b, BD.Save.get()); });
        // 全滅（01-02 保護者：どの部屋でも、部屋に入るたびに状態を1つだけ上書きで覚え、1回の冒険で1回だけ、部屋に入る前からやりなおせる。
        // のこり時間・HP・SP・道具ごともどる（HP・SP・道具は試作の側）。2回目の全滅は、そこまでの物を持ってダンジョンを出る
        if (T && T.wipe && T.retry && !run.zero) {   // 0 の森（チュートリアル）は試作のまま全回復
          T.wipe(true);
          var keep = function (r) { if (run && r) run.snap = { used: run.used }; };
          if (T.room) keep(T.room());
          T.on(function (ev, v, r) {
            if (!run || run.out) return;
            if (ev === "room") keep(v && typeof v === "object" ? v : r);
            else if (ev === "wipe") wiped(T);
          });
        }
      });
      BD.waitFor(new Promise(function (ok) { fr.addEventListener("load", function () { setTimeout(ok, 300); }); }));   // 枠の試作が読めるまでロード画面
      var clk = BD.Frame.clock(fr);
      tick = function () { var c = clk(); if (c) { run.used += c.used; run.show = c.show; } };
    }
    timer = setInterval(function () {
      if (!run || run.out) return;
      tick();
      var left = run.total - run.used, t = document.getElementById("dTime");
      if (t) { t.textContent = fmt(left); t.style.color = left <= 30 ? "#ff7b7b" : ""; }
      if (run.free) return;
      if (run.show) run.show(fmt(left), left <= 30);
      if (left <= 0) end("time");
    }, 250);
  }

  // 0 白霧の森の教える戦い3回。戦いは枠の試作の中なので、試作のつなぎ口 window.BD2T を使う（PR 55・65・73）。
  // 12-29 保護者の直し：教えるあいだは仲間と敵が止まり（freeze）、エンカウントまでの移動も自動（walk）。押すボタンは1つずつ指す
  // （point があるあいだは指したボタンしか押せない）。教えおわったら「自由」＝止めるのをやめて自分で戦う。
  // 1回目＝すぐの攻撃 → 長押しで輪が一周してからの攻撃 → 敵の攻撃 → 道具で回復。2回目＝技ゲージ → 応急処置で技の出し方（切りかえ・指示は押せない）。
  // 3回目＝背後から先制 → 操作キャラの交代 → 仲間への指示（指示した技で戦闘が終わることがあるので、交代を先に）。出口の部屋をぬける（mist-exit）と霧の神殿へ
  var TXT = {
    a1: "攻撃ボタンを押すと、すぐに攻撃する",
    a2: "攻撃ボタンを長押しすると、足もとの輪がたまる。輪が一周してからはなすと、100%の威力が出る",
    a3: "輪が一周するまで長押ししてから、はなす",
    e:  "敵の攻撃が来る",
    i1: "HPがへった。道具ボタンで道具を使う",
    i2: "回復薬を選ぶ",
    i3: "使う",
    f1: "あとは自由に戦う",
    g:  "ステータスの縦の棒が技ゲージ。時間でたまり、たまると技が使える",
    s1: "いま使える技は応急処置だけ。技ボタンを押す",
    s2: "応急処置を選ぶ",
    s3: "攻撃ボタンで技を出す",
    s4: "技を出すと、その分だけ技ゲージがへる",
    p:  "敵の背後からぶつかると先制。技ゲージが満タンで戦闘が始まる",
    o1: "仲間にも技を指示できる。技ボタンを押す",
    o2: "技の札の上の名前で、指示する仲間を選ぶ",
    o3: "指示する技を選ぶ",
    o4: "指示を出す",
    w:  "メニューから、操作するキャラを交代できる"
  };
  // active()＝教えている最中か、exit()＝出口をぬけたとき。訓練所の「基本の戦い方」でも同じ流れを使う（BD.teachBasic）
  function teach(fr, active, exit) {
    fr.addEventListener("load", function () {
      var T = null, doc = null; try { T = fr.contentWindow.BD2T; doc = fr.contentDocument; } catch (e) { T = null; }
      if (!T || !T.on || !T.freeze) return;   // つなぎ口のない古い版の試作のときは、教えずにそのまま進む
      var names = [], pty = BD.Battle && BD.Battle.party ? BD.Battle.party(BD.Save.get()) : [];
      for (var i = 0; i < 3; i++) names.push(pty[i] && pty[i].name ? pty[i].name : (["アレン", "ミラ", "ソラ"])[i]);
      var st = "", wait = 0;
      function later(fn, ms) { clearTimeout(wait); wait = setTimeout(fn, ms); }
      function show(k, pt) { st = k; T.say(TXT[k]); T.point(pt || ""); }
      function npanName(pre) {   // 技・指示の札のうち、いちばん上の名前（指したい名前の札がないとき）
        var el = doc && doc.querySelector("#npan [data-n^='" + pre + ":'] .n"); return el ? el.textContent : "";
      }
      function hasCard(pre, name) {
        var L = doc ? doc.querySelectorAll("#npan [data-n^='" + pre + ":'] .n") : [];
        for (var j = 0; j < L.length; j++) if (L[j].textContent === name) return true;
        return false;
      }
      function free() {   // 教えおわり：止めるのをやめ、自分で戦う
        st = "free"; T.freeze(false); if (T.auto) T.auto(false); T.point(""); T.say(TXT.f1);
        later(function () { if (st === "free") { st = ""; T.clear(); } }, 3000);
      }
      T.reset(); T.lock({ swap: false, order: false }); T.walk(true);
      T.on(function (ev, v, v2) {
        if (!active()) return;
        if (ev === "battle-start") {
          clearTimeout(wait); T.walk(false); T.freeze(true); if (T.auto) T.auto(true);
          if (v === 1) show("a1", "atk");
          else if (v === 2) {   // 技ゲージが満タンになるまで説明のまま（4秒は読む時間）。満タンの知らせ gauge-full か、gauge で見る（PR 75）
            show("g", "none"); var t0 = Date.now();
            var gw = setInterval(function () {
              if (st !== "g") { clearInterval(gw); return; }
              if (Date.now() - t0 > 4000 && (!T.gauge || T.gauge(0) >= 100)) { clearInterval(gw); if (hasCard("s", "応急処置")) show("s2", "skill:応急処置"); else show("s1", "sk"); }   // ステータスを押して技の札が開いていたら、そのまま選ぶ所へ
            }, 200);
          }
          else if (v === 3) {
            T.lock({});
            if (st === "p") later(function () { if (st === "p") show("w", "swap:" + names[1]); }, 5000); else show("w", "swap:" + names[1]);
          } else free();
          return;
        }
        if (ev === "ambush") { show("p", "none"); return; }
        if (ev === "battle-end") {
          clearTimeout(wait); st = ""; T.clear(); T.freeze(false); if (T.auto) T.auto(false);
          if (v === 1) T.walk(true); else if (v === 2) T.walk(true, { behind: true }); else { T.walk(false); T.lock({}); }
          return;
        }
        if (ev === "mist-exit") { clearTimeout(wait); st = ""; T.clear(); T.walk(false); exit(); return; }
        // 1回目
        if (st === "a1" && ev === "attack") { show("a2", "atk"); return; }
        if ((st === "a2" || st === "a3") && ev === "attack") {
          if (v2 != null && v2 < 100) { show("a3", "atk"); return; }
          show("e", ""); T.point("none"); T.enemyAct();   // 敵の攻撃のあいだは、どこも押せない（ない名前を指す）
          later(function () { if (st === "e") show("i1", "it"); }, 3500);
          return;
        }
        if (st === "i1" && ev === "item-open") { show("i2", "item:回復薬"); return; }
        if (st === "i2" && ev === "item-pick") { show("i3", "use"); return; }
        if ((st === "i1" || st === "i2" || st === "i3") && ev === "item") { free(); return; }
        // 2回目
        if (st === "s1" && ev === "skill-open") { st = "s2"; setTimeout(function () { if (st === "s2") show("s2", "skill:" + (hasCard("s", "応急処置") ? "応急処置" : npanName("s"))); }, 60); return; }   // 札が出るのを待ってから指す
        if (st === "s2" && ev === "skill-pick") { show("s3", "lv:1"); return; }
        if ((st === "s1" || st === "s2" || st === "s3") && ev === "skill") { show("s4", "none"); later(function () { if (st === "s4") free(); }, 4000); return; }
        // 3回目
        if (st === "o1" && ev === "skill-open") { show("o2", "order:" + names[0]); return; }
        if (st === "o2" && ev === "order-open") { st = "o3"; setTimeout(function () { if (st === "o3") show("o3", "ord:" + npanName("q")); }, 60); return; }
        if (st === "o3" && ev === "order-pick") { show("o4", "use"); return; }
        if ((st === "o2" || st === "o3" || st === "o4") && ev === "order") { free(); return; }
        if (st === "w" && ev === "swap") { show("o1", "sk"); return; }
      });
    });
  }

  BD.teachBasic = teach;

  // 導きの石から出る。0 は次の階へ続けて進み、いちばん奥で霧の神殿へ（試作は1つの階しかないので、同じ部屋を読みなおす）
  function stoneOut() {
    if (!run || run.out) return;
    run.stone = true;
    if (!run.zero) { end("stone"); return; }
    var s = BD.Save.get();
    if (run.floor >= run.d.floors) {
      clearInterval(timer); timer = 0; run.out = "stone";
      s.dungeons[run.d.id] = { floor: run.d.floors, cleared: true }; s.flags.zero = true;
      if (BD.Grow) BD.Grow.apply(s, run);   // 0 の森の戦いの経験値・熟練度も、森をぬけたときに入れる
      BD.Save.write();
      run = null; BD.go("temple", "zero");
      return;
    }
    run.floor++; run.stone = false; s.dungeons[run.d.id].floor = run.floor; BD.Save.write();
    document.getElementById("dFloor").textContent = run.floor;
    var fr = wrap.querySelector("iframe"); if (fr) fr.src = fr.src;
    BD.note(run.d.name + "　" + run.floor + "階");
  }

  function wiped(T) {
    if (!run.snap || run.retried) { setTimeout(function () { end("wipe"); }, 1200); return; }
    var ov = BD.el("div", "ov2");
    var box = BD.el("div", "box glass", "<h2>全滅した</h2>");
    box.appendChild(BD.btn("部屋の前からやりなおす", function () {
      wrap.removeChild(ov);
      if (T.retry() !== false) { run.used = Math.min(run.used, run.snap.used); run.retried = true; } else end("wipe");
    }, "gold"));
    box.appendChild(BD.btn("ダンジョンを出る", function () { end("wipe"); }, "gray"));
    ov.appendChild(box); wrap.appendChild(ov);
  }

  function askOut() {
    var ov = BD.el("div", "ov2");
    var box = BD.el("div", "box glass", "<h2>ダンジョンから出ますか？</h2><p>オーブはもどりません。</p>");
    box.appendChild(BD.btn("出る", function () { end("exit"); }, "gold"));
    box.appendChild(BD.btn("続ける", function () { wrap.removeChild(ov); }, "gray"));
    ov.appendChild(box); wrap.appendChild(ov);
  }

  function end(why) {
    if (!run || run.out) return;
    clearInterval(timer); timer = 0;
    run.out = why;
    var s = BD.Save.get(), st = s.dungeons[run.d.id];
    var reach = run.stone ? Math.min(run.floor + 1, run.d.floors) : run.floor;   // 石にふれた階の次から始められる
    st.floor = Math.max(st.floor, reach);
    if (run.stone && run.floor >= run.d.floors) { st.cleared = true; st.camp = false; }   // いちばん奥（ボスの階ならボスをたおした）
    reach = startFloor(run.d, st);
    run.gold = Math.round(run.gold * (1 + (BD.Grow ? BD.Grow.bless(run, 2) : 0)));   // 理科の加護（ゴールド）
    s.gold += run.gold;
    s.runs++;   // 入った回数も、オーブといっしょに終わったときに数える（01-02）
    if (run.orb) {   // オーブはここでへらす（01-02 保護者：とちゅうで止まってもむだにならないように）
      var oi = s.orbs.indexOf(run.orb);
      if (oi < 0) s.orbs.forEach(function (o, i) { if (oi < 0 && o.use) oi = i; });
      if (oi < 0) s.orbs.forEach(function (o, i) { if (oi < 0 && o.c === run.orb.c && String(o.b) === String(run.orb.b)) oi = i; });
      if (oi >= 0) s.orbs.splice(oi, 1);
    }
    var grow = BD.Grow ? BD.Grow.apply(s, run) : [], gr = run.grow || {};   // レベル・熟練度の判定はここで1回（時間切れ・全滅でも。12-29 保護者）
    s.last = { grow: grow, exp: gr.ex || 0, got: gr.g || 0, dungeon: run.d.id, name: run.d.name, orb: run.orb ? run.orb.c : "", from: run.start, to: reach, camp: !!st.camp && !st.cleared, why: why, stone: run.stone, kills: run.kills, gold: run.gold, at: new Date().toISOString() };
    BD.Save.write();
    run = null;
    BD.go("result");
  }

  BD.scenes.dungeon = {
    // arg：0 のはじまりはダンジョンそのもの。ふつうは地図の詳細ウィンドウから { d, orb（持ち物の何番目）, helper }
    enter: function (arg) {
      run = null;
      if (arg.side) begin(arg.d, null);
      else if (arg.d) {
        var s = BD.Save.get(), o = s.orbs[arg.orb];
        if (!o) { BD.go("map"); return; }
        o.use = true; BD.Save.write();   // 入るときは「使用中」の印だけ。へらすのは終わったとき（01-02 保護者）
        begin(arg.d, o, arg.helper);   // o＝{ c: 色, b: 4教科の加護 }。加護は戦闘を本体に移したら効かせる
      } else begin(arg, null);
    },
    leave: function () {
      if (timer) { clearInterval(timer); timer = 0; }
      if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      wrap = null;
    }
  };

  // 結果の画面：経験値・お金と、上がったレベル・熟練度
  function growHtml(L) {
    if (!L.exp && !L.got && !(L.grow && L.grow.length)) return "";
    var h = "<div class='gains'><p>経験値 " + (L.exp || 0) + "　" + (L.got || 0) + "G</p>";
    (L.grow || []).forEach(function (g) {
      h += "<p><b>" + g.name + "</b>" + (g.lv[1] > g.lv[0] ? "　Lv " + g.lv[0] + " → " + g.lv[1] : "") + (g.up.length ? "　" + g.up.join("　") : "") + "</p>";
    });
    return h + "</div>";
  }
  BD.scenes.result = {
    enter: function () {
      var L = BD.Save.get().last, r = BD.root();
      var why = { time: "時間になった", exit: "自分で出た", stone: "導きの石から出た", wipe: "全滅した" }[L.why] || "";
      if (L.stone && L.why !== "stone") why += "（導きの石にはふれた）";
      var box = BD.el("div", "box glass resbox",
        "<h2>冒険の結果</h2><p class='res'>" + L.name + (ORB[L.orb] ? "（" + ORB[L.orb].name + "）" : "") + "<br>" +
        L.from + "階から　" + why + "<br>次は " + (L.camp ? "セーブポイントから" : L.to + "階から") + "</p>" + growHtml(L));
      box.appendChild(BD.btn("フェルン村へ", function () { BD.go("town"); }, "gold"));
      r.appendChild(box);
    }
  };

  // 作り手用：シートから作ったデータを見る（変換がうまくいったかのたしかめ）
  BD.scenes.data = {
    enter: function () {
      var r = BD.root(), D = BD.DATA || {};
      var box = BD.el("div", "box glass scroll");
      var h = "<h2>データ（企画用シートから）</h2>";
      h += "<p>敵 " + (D.enemies || []).length + "　敵の技 " + (D.enemySkills || []).length + "　武器 " + (D.weapons || []).length + "　技 " + (D.skills || []).length + "　ダンジョン " + (D.dungeons || []).length + "</p><table>";
      (D.enemies || []).forEach(function (e) {
        var sk = (D.enemySkills || []).filter(function (k) { return k.user.indexOf(e.name.replace(/（.*/, "")) === 0; });
        h += "<tr><td>" + e.name + "</td><td>" + e.rank + "</td><td>" + (e.where || "") + "</td><td>" + sk.map(function (k) { return k.name; }).join("・") + "</td></tr>";
      });
      box.innerHTML = h + "</table>";
      box.appendChild(BD.btn("◀ もどる", function () { BD.go("title"); }, "gray"));
      r.appendChild(box);
    }
  };
})();
