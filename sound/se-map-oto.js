// 効果音の割り当て表：OtoLogic の組（2026-12-26。聞き比べ用）
// ・音は OtoLogic（https://otologic.jp、CC BY 4.0）の「SNES RPG01〜05」。sound/se/oto/ に置いた（名前は短くした。rpg5-01 ＝ SNES-RPG05-01）。
// ・この組をえらんだとき（入口のページの「効果音」ボタン、または ?se=oto）に使う。
// ・ここにない場面は、前作の組（se-map.js）の音が鳴る。"" にするとその場面は鳴らさない。
// ・音はファイル名（剣・矢・ダメージ・炎…）を見て割り当てた。聞いて合わなければ、右側の名前を se/oto/ のほかの音に書きかえる。
var SE_MAP_OTO = {
  // ---- 画面 ----
  "ui":            "oto/rpg1-11-select.mp3",   // 進む・決めるタップはメニューを開くと同じ音（12-26 保護者）
  "ui.open":       "oto/rpg1-11-select.mp3",
  "ui.close":      "oto/rpg1-12-select.mp3",
  "ui.next":       "oto/rpg1-11-select.mp3",   // 進む・メッセージ送り（メニューを開くと同じ音。12-26）
  "ui.back":       "oto/rpg1-12-select.mp3",   // もどる・とじる（メニューを閉じると同じ音。12-26）

  // ---- ふつうの攻撃をふる・うつ（武器ごと） ----
  "attack":        "oto/rpg5-01-attack-sword.mp3",
  "attack.sword":  "oto/rpg5-01-attack-sword.mp3",
  "attack.greatsword": "oto/rpg2-01-attack-sword.mp3",
  "attack.dagger": "oto/rpg5-02-attack-knife.mp3",
  "attack.spear":  "oto/rpg5-03-attack-spear.mp3",
  "attack.axe":    "oto/rpg2-01-attack-sword.mp3",
  "attack.fist":   "oto/rpg5-07-attack-punch.mp3",
  "attack.staff":  "oto/rpg4-01-magic.mp3",
  "attack.bow":    "oto/rpg5-05-attack-arrow.mp3",
  "attack.punch":  "oto/rpg2-04-attack-punch.mp3",

  // ---- 当たった（物理は斬・打・刺、術は属性ごと） ----
  "hit":           "oto/rpg2-05-damage.mp3",
  "hit.slash":     "oto/rpg2-05-damage.mp3",
  "hit.blunt":     "oto/rpg2-06-damage.mp3",
  "hit.pierce":    "oto/rpg2-08-damage.mp3",
  "hit.magic":     "oto/rpg4-11-magic.mp3",
  "hit.fire":      "oto/rpg4-02-magic-fire1.mp3",
  "hit.water":     "oto/rpg4-08-magic-ice1.mp3",
  "hit.wind":      "oto/rpg4-05-magic-lightning1.mp3",
  "hit.earth":     "oto/rpg4-11-magic.mp3",
  "hit.light":     "oto/rpg4-06-magic-lightning2.mp3",
  "hit.dark":      "oto/rpg4-14-magic-status.mp3",
  "hit.weak":      "",
  "hit.resist":    "oto/rpg5-08-miss.mp3",
  "hit.guard":     "oto/rpg5-11-defend.mp3",
  "hit.first":     "oto/rpg2-04-attack-punch.mp3",

  // ---- 敵をたおした ----
  "kill":          "oto/rpg5-15-defeat.mp3",
  "kill.boss":     "oto/rpg5-16-defeat.mp3",

  // ---- 味方がダメージを受けた・たおれた ----
  "hurt":          "oto/rpg5-10-damage.mp3",
  "down":          "oto/rpg2-07-attack-enemy.mp3",

  // ---- パリィ ----
  "parry.ready":   "oto/rpg5-11-defend.mp3",
  "parry.block":   "oto/rpg1-04-wall.mp3",

  // ---- 技・術を出す（術は属性ごと） ----
  "cast":          "oto/rpg4-01-magic.mp3",
  "cast.none":     "oto/rpg4-01-magic.mp3",
  "cast.fire":     "oto/rpg4-03-magic-fire2.mp3",
  "cast.water":    "oto/rpg4-09-magic-ice2.mp3",
  "cast.wind":     "oto/rpg4-06-magic-lightning2.mp3",
  "cast.earth":    "oto/rpg4-11-magic.mp3",
  "cast.light":    "oto/rpg4-07-magic-lightning3.mp3",
  "cast.dark":     "oto/rpg4-15-magic-status.mp3",
  "overdrive":     "oto/rpg4-04-magic-fire3.mp3",

  // ---- 回復・道具 ----
  "heal":          "oto/rpg4-12-magic-cure.mp3",
  "item":          "oto/rpg3-04-chest.mp3",
  "item.use":      "oto/rpg4-13-magic-cure.mp3",

  // ---- 戦闘のはじまり ----
  "battle":        "oto/rpg5-17-encounter.mp3",
  "battle.start":  "oto/rpg1-07-message.mp3",     // ‼ のティリーン（12-26。聞いて合わなければ差しかえ）
  "battle.first":  "oto/rpg1-07-message.mp3",
  "battle.spin":   "oto/rpg5-17-encounter.mp3",   // 画面が回って白くなる（12-26）
  "battle.win":    "",                            // 戦闘の終わりの結果の枠（12-26 保護者「いらない」）

  // ---- ダンジョン ----
  "chest":         "oto/rpg1-01-chest.mp3",
  "door":          "oto/rpg1-02-door.mp3",
  "trap":          "oto/rpg3-05-switch.mp3",
  "coin":          "oto/rpg3-06-purchase.mp3",

  // ---- 区切り（レベルアップ・全滅は前作の音のまま） ----
  "clear":         "oto/rpg1-05-stairs.mp3"
};
