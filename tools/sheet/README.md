# 企画用シートの書き出し

企画用シート（Google スプレッドシート、非公開）の表を、Claude が Google Sheets のつなぎで読んでここに置く。
形は `{ "sheet": シート名, "read": 読んだ日, "values": [[見出し…], [行…], …] }`。1列目が空の行（説明のメモ）は省いてよい。
置いたら `node tools/sheet-to-data.js` で `game/data/*.js` を作りなおす。

| ファイル | シート |
|---|---|
| enemies.json | 敵 |
| enemy-skills.json | 敵の技 |
| weapons.json | 武器 |
| skills.json | 技（名前のある行だけ） |
| dungeons.json | ダンジョン（番号〜階の数・武器の段の列だけ。長い文の列は省いた） |
| spells.json | 術（名前のある行・属性〜対象の列だけ） |

公開のリポジトリなので、ゲームの設定以外（子どもの記録・塾の問題）は置かない。
