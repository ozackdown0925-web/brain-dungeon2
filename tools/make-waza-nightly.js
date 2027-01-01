// 毎晩の技と術の試し（docs/skills-nightly.md）
// main の prototype/terrain/terrain.html（崖の部屋の試作）に、まだ保護者の OK が出ていない技・術を足して
// prototype/battle/waza-nightly.html（開いたらすぐ訓練場）を作る。
// OK が出た物は、同じ差しこみを terrain.html と live 写しに入れる（この表の該当の行をそのまま使う）。
// 使い方: node tools/make-waza-nightly.js
var fs = require("fs"), path = require("path");
var root = path.join(__dirname, "..");
// OK が出たら: node tools/make-waza-nightly.js --apply prototype/terrain/terrain.html （live 写しも同じ）＝試しの形をつけずに、そのファイルに差しこむ
var AP = process.argv.indexOf("--apply"), APPLY = AP >= 0 ? path.join(root, process.argv[AP + 1]) : null;
var src = fs.readFileSync(APPLY || path.join(root, "prototype/terrain/terrain.html"), "utf8");
var out = src;
function put(name, find, repl) {
  if (APPLY && process.env.ONLY && name.indexOf(process.env.ONLY) !== 0) return;   // OK が出た物だけ入れる（ONLY=ap- など）
  var n = out.split(find).length - 1;
  if (n !== 1) throw new Error(name + ": 差しこむ所が " + n + " か所（1か所のはず）: " + find.slice(0, 60));
  out = out.replace(find, function () { return repl; });
}
// ---- 試しのページの形 ----
if (!APPLY) put("title", "<title>崖の部屋の試作</title>", "<title>技と術の試作（訓練場）</title>");
if (!APPLY) put("train", "var TRAIN_START = false;", "var TRAIN_START = true;");
if (!APPLY) out = out.replace(/<meta name="claude:search" content="[^"]*">/, '<meta name="claude:search" content="ドット絵のアクションRPGの訓練場。こわれない像を相手に、剣や杖の技と術を出して動きと見た目をたしかめる画面。毎晩1つずつ足していく新しい技と術の試し。">');

// ---- まだ OK が出ていない技・術の差しこみ（毎晩ここに足す。OK が出たら --apply で terrain.html と live 写しに入れて、ここから消す） ----
// 12-29 居合斬り・ファイアは OK が出て崖の部屋の試作に入った（このファイルの git の履歴に差しこみの中身がある）
// 12-31 風神剣・フレイムウォール・水流剣・フレアボムも OK が出て崖の部屋の試作に入った（PR 94。差しこみの中身はこのファイルの git の履歴にある）


// ================= 1/1 剣術7 オートパリィ（パッシブ。シート「技」8行目。数字は Claude の案） =================
// 剣を持っているとき、攻撃を受けると一定の確率で自動でパリィ（受け止め方はパリィと同じ。大技・範囲は半減）。1回出たら2秒は出ない。
put("ap-def", "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"",
  "  var AUTOP = 0, AUTOP_P = [0.1, 0.15, 0.2], AUTOP_CD = 2, AP_TEST = false;   // 1/1 オートパリィ（パッシブ）：-1＝なし。受けたときの確率 10/15/20%・1回出たら次まで2秒（数字は Claude の案）。AP_TEST＝試しで100%\n" +
  "  function apRoll(C) { var w = C.wpns ? C.wpns[C.w || 0] : \"\"; if (AUTOP < 0 || w !== \"sword\" || (C.apcd || 0) > 0) return false; if (!(AP_TEST || Math.random() < AUTOP_P[AUTOP])) return false; C.apcd = AUTOP_CD; return true; }\n" +
  "  var FIRE = { g: [15, 25, 35], name: \"火の玉\"");

put("ap-hurt", "    if (Cp.parry > 0) {   // 12-19 パリィ：1回受け止めたら解除",
  "    if (!(Cp.parry > 0) && apRoll(Cp)) Cp.parry = 0.01;   // 1/1 オートパリィ：パリィと同じに受け止める\n" +
  "    if (Cp.parry > 0) {   // 12-19 パリィ：1回受け止めたら解除");

put("ap-cd", "CHARS.forEach(function (C) { if (C.parry > 0)",
  "CHARS.forEach(function (C) { if (C.apcd > 0) C.apcd = Math.max(0, C.apcd - dt); });   /* 1/1 オートパリィの待ち */ " +
  "CHARS.forEach(function (C) { if (C.parry > 0)");

put("ap-ui", "<button data-fzhp=\"1\">操作キャラの HP を半分に</button>",
  "<button data-fzhp=\"1\">操作キャラの HP を半分に</button>" +
  "        <br>オートパリィ（剣術7・パッシブ。剣を持っていると、攻撃を受けたとき一定の確率で自動でパリィ）：<button data-apj=\"-1\">なし</button><button data-apj=\"0\">Lv1</button><button data-apj=\"1\">Lv2</button><button data-apj=\"2\">Lv3</button> <button data-apt=\"1\">確率を100%に</button> <button data-aph=\"1\">ためしに攻撃を受ける</button>\n" +
  "");

put("ap-bind", "  function fzMark() {",
  "  function apMark() { var bs = document.querySelectorAll(\"button[data-apj]\"), i; for (i = 0; i < bs.length; i++) bs[i].className = +bs[i].getAttribute(\"data-apj\") === AUTOP ? \"on\" : \"\"; var bt = document.querySelector(\"button[data-apt]\"); if (bt) bt.className = AP_TEST ? \"on\" : \"\"; }\n" +
  "  setTimeout(function () { apMark(); bindAll(\"button[data-apj]\", function () { AUTOP = +this.getAttribute(\"data-apj\"); apMark(); this.blur(); }); bindAll(\"button[data-apt]\", function () { AP_TEST = !AP_TEST; apMark(); this.blur(); }); bindAll(\"button[data-aph]\", function () { hurt({ me: true, ci: ctrl, x: P.x, y: P.y }, 10, false, false); this.blur(); }); }, 0);   // 1/1 オートパリィの設定\n" +
  "  function fzMark() {");


// 1/1 バーニングは OK が出て崖の部屋の試作に入れた（水流剣・もどるの直しと同じ PR。差しこみの中身はこのファイルの git の履歴にある）

if (APPLY) { fs.writeFileSync(APPLY, out); console.log(APPLY + " に差しこんだ"); }
else { fs.writeFileSync(path.join(root, "prototype/battle/waza-nightly.html"), out); console.log("prototype/battle/waza-nightly.html を作った（" + out.length + " 文字）"); }
