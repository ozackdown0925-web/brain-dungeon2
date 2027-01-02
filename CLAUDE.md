# Brain Dungeon2（ブレインダンジョン2）

前作 Brain Dungeon（ozackdown0925-web/brain-dungeon）の続編。ハクスラ系のアクションRPG。リリース目標は 2027年2月中旬。
いまは企画と試作の段階。前作のコードは引きつがず、使いたい部品だけを1つずつ前作から持ってくる（持ってきたら、どこから持ってきたかをコミットに書く）。

回答は日本語で、保護者（プログラミングは得意ではない）が読んで分かる言葉で書く。

## 決まり
- このリポジトリは**公開**（2026-12-11 に非公開から変更。GitHub Pages で試作を遊ぶため）。だれでも見られるので、鍵・GAS の URL・子どもの名前や記録・塾の問題データは置かない。秘密が要る処理は前作と同じく GAS 側で鍵を確かめる。
- 試作の入口は `index.html`。新しい試作を足したら1行足す。
- iPadOS 16.7 の Safari で動くこと。`?.`・`??`・`??=`・クラスの `#private`・トップレベル `await` などの新しい構文は使わない。ビルド（バンドラ）は使わず、そのまま読める JS を書く（前作と同じ）。
- キャラ・敵の絵は保護者が描く。地形（ダンジョンのマップチップ）は Claude がコードで1ドットずつ描く。既存のゲームの絵をドット単位で写さない（描き方だけ取り入れる）。

## フォルダ
- `prototype/terrain/terrain.html`：地形（崖の部屋）の試作。戦闘もふくめて、いちばん新しい試作（戦闘の直しもここに入れる）。claude.ai の試作のページ「崖の部屋の試作」（12-31 から新しいページ https://claude.ai/artifact/VEciye7o3YtnSKEgr2YA4h 。古いページは main より遅れたので使わない）と同じ中身。ページは差分で直さず、main に push してから main の terrain.html をまるごと送って、いつも main とそろえる。
- `prototype/battle/waza.html`：技の動きの試作（崖の部屋の試作の1つ前の版）。claude.ai の「技の動きの試作」と同じ中身。
- `play/`：つなげた試作（2026-12-11）。村（town.html）→ 霧の神殿（temple.html。光の祭壇でオーブ・闘技場）→ 地図 → ダンジョン（dungeon.html）→ 村。ページのあいだの記録は `play/flow.js`（localStorage `bd2-play`）。ダンジョン・メニュー・闘技場は下の試作のファイルを枠（iframe）に入れて、ボタンを外から拾ってつなぐので、試作のファイルは直さなくてよい。ダンジョンの枠が読むのは `prototype/terrain/live/terrain-live-1211.html`（新しい版の名前にしたら dungeon.html の1行を直す）。
- `prototype/town/town.html`・`prototype/status/status.html`・`prototype/arena/arena.html`：街・メニュー（ステータス）・闘技場の試作（claude.ai の試作と同じ中身の写し）。
- `prototype/soul/soul.html`：魂の脈流（種族の盤をSPで開く）の試作（12-12。背景 bg.jpg＝丸の絵・bg2.jpg＝線の絵はどちらも保護者の絵。線の絵では種族ごとに盤の形がちがう）。claude.ai の「魂の脈流の試作」と同じ中身。
- `sound/`：効果音の割り当て表 `se-map.js`（場面ごとに細かく分け、今は前作の音を仮に入れている。差しかえは表の右側だけ直す）と鳴らすしくみ `se.js`、音のファイル `se/`。曲は保護者が Suno で作って渡す（受け取りは WAV、だめなら MP3）。曲は `bgm/` と `bgm.js`（ダンジョンの中は同じ曲・ボス／ネームド／幹部の戦いだけ別の曲）。くわしくは `sound/README.md`。
- `debug/`：デバッグ部屋（たしかめ用のページ。2026-12-26〜）。`sound.html`＝場面ごとの曲とアクションごとの効果音を、今の割り当て表のまま聞ける。新しいページを足したら `debug/index.html` に1行足す。
- `docs/clear-guard.md`：クリアが記録されない不具合を防ぐ決まり（前作で魔王をたおしてもクリアにならなかったことから。12-27）。ダンジョン・階・クリア・セーブを直したら `node tools/check-clear.js` を動かしてから PR を出す。
- `docs/sync-watch.md`：PRと更新もれの管理役の決まり（2027-01-01〜）。開いている PR・保護者の返事待ちの一覧と、先祖返り・試作のページの更新もれの見まわり。`node tools/check-sync.js` で terrain.html と音の入った写しのずれ・古いページのリンク・消えた直しを見る。
- `docs/terrain-rules.md`：地形の描き方の決まり（決まったら足す）。
- `docs/decisions.md`：判断待ちの一覧。
- `docs/release-roadmap.md`：2月リリースまでの全体のロードマップ（12-24〜）。毎週日曜の見直し（定期実行）で状態と遅れを直す。
- `docs/dungeon-roadmap.md`：ダンジョン作りの道筋の表。毎日の定期実行はこの表の次の作業を1つ進める。

企画の決まりのくわしい記録は、claude.ai のプロジェクト「Brain Dungeon2」のメモにある。
