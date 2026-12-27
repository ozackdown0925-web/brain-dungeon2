// クリアの記録のたしかめ（2026-12-27〜）。node tools/check-clear.js で動かす（ブラウザはいらない）。
// 前作で「魔王をたおしてクリアの画面まで行ったのに、セーブではクリアになっていない」ことがあった
// （魔王の階だけ階の番号が 1 と決め打ちになっていた。前作 PR 254）。同じことを、子どもが遊ぶ前に見つけるためのもの。
//
// 本物のゲームのファイル（データ・セーブ・ダンジョンの場面）をそのまま読み、画面と部屋の中だけ差しかえて、
// ダンジョンを1つずつ「1階から最後の階まで進めてクリアする」のを機械にやらせ、セーブの中身をたしかめる。
// 1つでもおかしければ「×」を出して終わる（終わりのコード 1）。ダンジョンや階の決まりを変えたら、かならず動かす。
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var ROOT = path.join(__dirname, "..");

// ---- 画面の差しかえ（中身は見ないので、形だけ） ----
function fakeEl() {
  var e = { children: [], style: {}, className: "", innerHTML: "", textContent: "", parentNode: null,
    appendChild: function (c) { c.parentNode = e; e.children.push(c); return c; },
    removeChild: function (c) { c.parentNode = null; return c; },
    addEventListener: function () {}, querySelector: function () { return null; }, setAttribute: function () {} };
  return e;
}
var store = {};
var ctx = {
  console: console, setTimeout: setTimeout, clearTimeout: clearTimeout, setInterval: setInterval, clearInterval: clearInterval,
  localStorage: { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } },
  location: { search: "" },
  document: { createElement: fakeEl, body: fakeEl(), getElementById: function () { return null; } }
};
ctx.window = ctx;
vm.createContext(ctx);
["game/data/dungeons.js", "game/data/talk-region1.js", "game/js/state.js", "game/js/save.js", "game/js/scene/town.js", "game/js/scene/dungeon.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
});
var BD = ctx.BD;
var went = [];
BD.go = function (name, arg) { went.push(name); };
BD.el = function () { return fakeEl(); };
BD.btn = function () { return fakeEl(); };
BD.note = function () {}; BD.music = function () {}; BD.root = function () { return fakeEl(); };
BD.waitFor = function () {}; BD.afterLoad = function (f) { f(); };   // ロード画面（core.js）のかわり
// 部屋の中（崖の部屋の試作）のかわり：中のボタンを押したことにできるようにする
var press = null;
BD.Frame = { SRC: "x?", fixText: function () {}, sharpText: function () {}, clock: function () { return function () { return null; }; },
  hook: function (fr, fn) { press = fn; } };

function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
var bad = 0, good = 0;
function check(ok, msg) { if (ok) good++; else { bad++; console.log("× " + msg); } }

// 1回の冒険：入って、導きの石にふれて（stone＝true なら）、出る
async function oneRun(d, stone) {
  var s = BD.Save.get();
  went = []; press = null;
  if (d.side) BD.scenes.dungeon.enter({ d: d, side: true });
  else { s.orbs.push({ c: "gold", b: [3, 3, 3, 3] }); BD.scenes.dungeon.enter({ d: d, orb: s.orbs.length - 1 }); }
  if (!press) return "入れなかった";
  if (stone) press("stonego");
  press("runok");
  await wait(350);
  BD.scenes.dungeon.leave();
  return went.indexOf("result") >= 0 ? "" : "結果の画面に行かなかった";
}

async function main() {
  var D = BD.DATA.dungeons, ids = {};
  check(D && D.length > 0, "ダンジョンのデータがない");
  D.forEach(function (d) {
    check(!ids[d.id], d.id + "：ダンジョンの id が重なっている"); ids[d.id] = 1;
    check(typeof d.floors === "number" && d.floors >= 1 && Math.floor(d.floors) === d.floors, d.id + " " + d.name + "：階の数がおかしい（" + d.floors + "）");
  });

  // 遊ぶ人が地図で選ぶ一覧（town.js の BD.DUNGEONS）。シートの階の数とずれていないか
  var G = BD.DUNGEONS || [];
  check(G.length > 0, "地図のダンジョンの一覧（BD.DUNGEONS）がない");
  check(G.filter(function (d) { return d.zero; }).length === 1, "はじまりのダンジョン（zero）が1つでない");
  G.forEach(function (d) {
    var r = D.filter(function (x) { return x.id === d.id; })[0];
    check(r && r.floors === d.floors, d.id + " " + d.name + "：地図の階の数（" + d.floors + "）がシート（" + (r && r.floors) + "）とちがう");
  });

  for (var i = 0; i < G.length; i++) {
    var d = G[i], name = d.id + " " + d.name;
    if (!(d.floors >= 1)) continue;

    // 0（はじまりの森）：出られず、導きの石で次の階へ。いちばん奥で霧の神殿へ行き、クリアになる
    if (d.zero) {
      BD.Save.erase(); BD.Save.start("play"); went = []; press = null;
      BD.scenes.dungeon.enter(d);
      for (var z = 0; z < d.floors && press; z++) { press("stoneout"); await wait(350); }
      BD.scenes.dungeon.leave();
      var sz = BD.Save.get(), stz = sz.dungeons[d.id];
      check(went.indexOf("temple") >= 0, name + "：いちばん奥まで行っても霧の神殿に行かない");
      check(stz && stz.cleared === true && stz.floor === d.floors, name + "：いちばん奥まで行ったのにクリアになっていない（" + JSON.stringify(stz) + "）");
      check(sz.flags.zero === true, name + "：はじまりの印（flags.zero）がつかない");
      continue;
    }

    // ① 1階から1回ずつ、導きの石にふれて出る。毎回1階ずつ進み、最後の階でクリアになる
    BD.Save.erase(); var s = BD.Save.start("play"); s.flags.zero = true;
    for (var f = 1; f <= d.floors; f++) {
      var st0 = s.dungeons[d.id], startAt = st0 ? st0.floor : 1;
      check(startAt === f, name + "：" + f + "回目の冒険が " + startAt + "階から始まる（" + f + "階のはず）");
      var why = await oneRun(d, true); check(!why, name + "：" + why);
      var st = s.dungeons[d.id];
      var last = f === d.floors;
      check(st.cleared === last, name + "：" + f + "階で導きの石にふれたあと、クリアが " + st.cleared + "（" + (last ? "最後の階なのでクリアのはず" : "まだクリアでないはず") + "）");
      check(st.floor === Math.min(f + 1, d.floors), name + "：" + f + "階のあと、次は " + st.floor + "階から（" + Math.min(f + 1, d.floors) + "階のはず）");
      check(s.last && s.last.dungeon === d.id && s.last.from === f, name + "：結果の画面の記録（last）が今の冒険とちがう");
    }
    // ② クリアしたあとにもう一度入っても、クリアは消えない
    await oneRun(d, false);
    check(s.dungeons[d.id].cleared === true, name + "：クリアのあとにもう一度入って出たら、クリアが消えた");
    // ③ セーブを読みなおしても、クリアのまま（保存されている）
    BD.Save.use(1);
    var re = BD.Save.get().dungeons[d.id];
    check(re && re.cleared === true && re.floor === d.floors, name + "：セーブを読みなおしたらクリアが残っていない（" + JSON.stringify(re) + "）");

    // ④ 最後の階で、導きの石にふれずに出たときはクリアにならない
    BD.Save.erase(); s = BD.Save.start("play"); s.flags.zero = true;
    s.dungeons[d.id] = { floor: d.floors, cleared: false };
    await oneRun(d, false);
    check(s.dungeons[d.id].cleared === false, name + "：最後の階で導きの石にふれずに出たのにクリアになった");

    // ⑤ 主・幹部の階（12-27 決定：セーブポイント → ボス。クリアするまではセーブポイントから、クリアしたらボスの階は出てこない）
    var bf = BD.bossFloor ? BD.bossFloor(d) : 0;
    if (bf) {
      check(s.dungeons[d.id].camp === true, name + "：ボスの階に入ったのにセーブポイントの印がつかない");
      await oneRun(d, false);
      check(BD.startFloor(d, s.dungeons[d.id]) === bf, name + "：ボスの階で負けて出たら、次がセーブポイントから始まらない");
      await oneRun(d, true);
      var sb = s.dungeons[d.id];
      check(sb.cleared === true && sb.camp === false, name + "：ボスの階でボスをたおしたのにクリアにならない（" + JSON.stringify(sb) + "）");
      check(BD.startFloor(d, sb) === bf - 1, name + "：クリアしたあと、ボスの階がまだ出てくる（" + BD.startFloor(d, sb) + "階から）");
      await oneRun(d, true);
      check(BD.startFloor(d, s.dungeons[d.id]) === bf - 1 && s.dungeons[d.id].cleared === true, name + "：クリアのあと最後のふつうの階で導きの石にふれたら、ボスの階が開いた");
    }
  }
  BD.Save.erase();
  console.log((bad ? "×" : "○") + " クリアの記録のたしかめ：地図のダンジョン " + G.length + "こ（シート " + D.length + "こ）・たしかめ " + (good + bad) + "こ・おかしい所 " + bad + "こ");
  process.exit(bad ? 1 : 0);
}
main().catch(function (e) { console.log("× とちゅうで止まった：" + (e && e.stack || e)); process.exit(1); });
