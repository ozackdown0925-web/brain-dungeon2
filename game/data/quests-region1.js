// メニューの「クエスト」に出す、地方1のメインクエストとサブクエスト（12-27 保護者「メニューでメインクエスト・サブクエストを見られるように」）。
// もとは docs/story/talk-region1.md のフラグの表と docs/story/region1.md の 4. サブクエ。文は Claude の仮で、世界・シナリオ担当が直す。
// main：上から見て、when(s) が合った最初の1つが「いまの目的」。done(s) が合ったものは「すんだこと」に出す。
// sub：state(s) が 0＝まだ受けていない（出さない）、1＝受けた、2＝終えた。
var BD = window.BD || (window.BD = {}); BD.DATA = BD.DATA || {};
(function () {
  function cl(s, id) { return !!(s.dungeons[id] && s.dungeons[id].cleared); }
  function f(s, k) { return !!s.flags[k]; }
  BD.DATA.quests = {
    main: [
      { name: "霧の森をぬける", text: "白い霧にのまれた森から、出口をさがす。", when: function (s) { return !f(s, "zero"); }, done: function (s) { return f(s, "zero"); } },
      { name: "フェルン村へ帰る", text: "霧の神殿から、村へもどる。", when: function (s) { return !f(s, "home"); }, done: function (s) { return f(s, "home"); } },
      { name: "長老の話を聞く", text: "神殿でもらった石と光の玉のことを、長老に話す。", when: function (s) { return !f(s, "talk1-0"); }, done: function (s) { return f(s, "talk1-0"); } },
      { name: "ミーナをさがす", text: "ささやきの森の奥へ。コボルトの巣があるらしい。", when: function (s) { return !cl(s, "1-1"); }, done: function (s) { return cl(s, "1-1"); } },
      { name: "根の紋の石板", text: "森の主が持っていた石板のことを、村で聞いてみる。", when: function (s) { return !f(s, "talk1-1"); }, done: function (s) { return f(s, "talk1-1"); } },
      { name: "古根の洞窟へ", text: "村の銅をとってきた洞窟。弟子のティムも戻らない。", when: function (s) { return !cl(s, "1-2"); }, done: function (s) { return cl(s, "1-2"); } },
      { name: "鍵の紋", text: "洞窟の番人が守っていた鍵のことを、長老に見せる。", when: function (s) { return !f(s, "talk1-2"); }, done: function (s) { return f(s, "talk1-2"); } },
      { name: "沈みし砦の大沼へ", text: "湖に沈んだ砦。いちばん濃い霧の奥に、霧を広げている者がいるかもしれない。", when: function (s) { return !cl(s, "1-3"); }, done: function (s) { return cl(s, "1-3"); } },
      { name: "南の海へ", text: "ウィロウデールの霧は晴れた。南の海は、まだ霧におおわれている。", when: function () { return true; }, done: function () { return false; } }
    ],
    sub: [
      { id: "s1", name: "おばあさんの形見", by: "ミーナの祖母", text: "霧の中で落としたペンダントが、ささやきの森の6階の宝箱にあるらしい。", state: function (s) { return s.flags.s1 || 0; } },
      { id: "s2", name: "古い坑の大物", by: "木こり", text: "木こりの古い坑のいちばん奥に、大物の魔物がいる。", state: function (s) { return s.flags.s2 || 0; } },
      { id: "s3", name: "鍛冶師の注文", by: "鍛冶師ゴード", text: "古根の洞窟の奥の地下の鉱脈で、光る鉱石を1つ持ち帰る。", state: function (s) { return s.flags.s3 || 0; } }
    ]
  };
})();
