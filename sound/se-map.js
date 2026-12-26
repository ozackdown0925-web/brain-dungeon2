// 効果音の割り当て表（2026-12-24）
// ・左が「場面の名前」、右が「鳴らす音のファイル」（sound/se/ の中）。
// ・場面は細かく分けてある。今は前作の音を仮に入れているので、同じ音が何行にも入っている。
//   音を差しかえるときは、その行の右側だけを書きかえる（ゲームのコードは直さなくてよい）。
// ・新しい音のファイルは sound/se/ に置く。iPad で鳴らせる mp3 にする。
// ・表にない場面は、名前の「.」より前の行の音が鳴る（例：hit.fire がなければ hit）。
// ・"" にすると、その場面は鳴らさない。
// ・今の仮の音は前作（brain-dungeon）の効果音で、NOT JAM MUSIC PACK 2（CC0）。sound/README.md を参照。
var SE_MAP = {
  // ---- 画面 ----
  // 12-26 保護者：進む・決める・メッセージ送りのタップは「メニューを開く」の音、もどる・とじるタップは「メニューを閉じる」の音にそろえる
  "ui":            "se_accept.mp3",
  "ui.open":       "se_accept.mp3",      // メニューを開く
  "ui.close":      "se_click_2.mp3",     // メニューを閉じる
  "ui.next":       "se_accept.mp3",      // 進む・決める・メッセージ送り（メニューを開くと同じ音。戦闘の結果の枠をとじるときも。12-26）
  "ui.back":       "se_click_2.mp3",     // もどる・とじる（メニューを閉じると同じ音。12-26）

  // ---- ふつうの攻撃をふる・うつ（武器ごと） ----
  "attack":        "se_swipe_metallic.mp3",
  "attack.sword":  "se_swipe_metallic.mp3",   // 剣
  "attack.greatsword": "se_swipe_metallic.mp3", // 大剣
  "attack.dagger": "se_swipe_metallic.mp3",   // 小剣
  "attack.spear":  "se_swipe_metallic.mp3",   // 槍
  "attack.axe":    "se_swipe_metallic.mp3",   // 斧
  "attack.fist":   "se_swipe_metallic.mp3",   // 拳
  "attack.staff":  "se_swipe_metallic.mp3",   // 杖（魔法弾）
  "attack.bow":    "se_swipe_metallic.mp3",   // 弓
  "attack.punch":  "se_swipe_metallic.mp3",   // 戦闘の外の先制（素手）

  // ---- 当たった（物理は斬・打・刺、術は属性ごと） ----
  "hit":           "se_attack_a.mp3",
  "hit.slash":     "se_attack_a.mp3",    // 斬
  "hit.blunt":     "se_attack_a.mp3",    // 打
  "hit.pierce":    "se_attack_a.mp3",    // 刺
  "hit.magic":     "se_attack_a.mp3",    // 属性なしの術・魔法弾
  "hit.fire":      "se_attack_a.mp3",    // 火
  "hit.water":     "se_attack_a.mp3",    // 水
  "hit.wind":      "se_attack_a.mp3",    // 風
  "hit.earth":     "se_attack_a.mp3",    // 地
  "hit.light":     "se_attack_a.mp3",    // 光
  "hit.dark":      "se_attack_a.mp3",    // 闇
  "hit.weak":      "se_attack_a.mp3",    // 弱点に当たった（上の音に重ねて鳴る）
  "hit.resist":    "",                   // いまひとつ・効かない（上の音に重ねて鳴る。今はなし）
  "hit.guard":     "se_click_2.mp3",     // 盾でガードされた（上の音に重ねて鳴る）
  "hit.first":     "se_attack_a.mp3",    // 先制！

  // ---- 敵をたおした ----
  "kill":          "se_chirp_crunch.mp3",
  "kill.slash":    "se_chirp_crunch.mp3",
  "kill.blunt":    "se_chirp_crunch.mp3",
  "kill.pierce":   "se_chirp_crunch.mp3",
  "kill.magic":    "se_chirp_crunch.mp3",
  "kill.boss":     "se_siren_explosion.mp3",   // ボスをたおした

  // ---- 味方がダメージを受けた・たおれた ----
  "hurt":          "se_crunch_a.mp3",
  "hurt.me":       "se_crunch_a.mp3",    // 操作しているキャラ
  "hurt.ally":     "se_crunch_a.mp3",    // 仲間
  "down":          "se_fall_and_die.mp3",
  "down.me":       "se_fall_and_die.mp3",
  "down.ally":     "se_fall_and_die.mp3",

  // ---- パリィ ----
  "parry":         "se_lockon_available.mp3",
  "parry.ready":   "se_lockon_available.mp3",  // かまえた
  "parry.block":   "se_rising_metallic.mp3",   // 受け止めた

  // ---- 技・術を出す（出る直前の光のとき。術は属性ごと） ----
  "cast":          "se_rising_metallic.mp3",
  "cast.none":     "se_rising_metallic.mp3",   // 武器の技（属性なし）
  "cast.fire":     "se_rising_metallic.mp3",
  "cast.water":    "se_rising_metallic.mp3",
  "cast.wind":     "se_rising_metallic.mp3",
  "cast.earth":    "se_rising_metallic.mp3",
  "cast.light":    "se_rising_metallic.mp3",
  "cast.dark":     "se_rising_metallic.mp3",
  "overdrive":     "se_rising_tone_explosion.mp3",   // オーバードライブ

  // ---- 回復・道具 ----
  "heal":          "se_powerup_a.mp3",
  "heal.hp":       "se_powerup_a.mp3",
  "item":          "se_bounce_2.mp3",
  "item.use":      "se_powerup_a.mp3",

  // ---- 戦闘のはじまり ----
  "battle":        "se_alarm.mp3",
  "battle.start":  "se_lockon_available.mp3",   // 敵に気づかれた（‼ のティリーン。12-26）
  "battle.first":  "se_lockon_available.mp3",   // こちらの先制で始まった
  "battle.spin":   "se_scene_transition.mp3",   // 画面が回って白くなる（シュー。12-26）
  "battle.win":    "",                          // 戦闘の終わりの結果の枠（12-26 保護者「戦闘終わりの音はいらない」→鳴らさない）

  // ---- ダンジョン ----
  "chest":         "se_boost_pad.mp3",
  "chest.open":    "se_boost_pad.mp3",
  "door":          "se_scene_transition.mp3",
  "trap":          "se_alarm.mp3",
  "coin":          "se_chirp_a.mp3",

  // ---- 区切り ----
  "clear":         "se_lap_complete.mp3",
  "levelup":       "se_rising_tone_explosion.mp3",
  "gameover":      "se_you_died.mp3"
};
