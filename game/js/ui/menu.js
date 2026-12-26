// メニュー（ステータス・装備・道具）。中身は game/ui/menu.html（ステータス画面の試作の写し）を、画面の上に枠で重ねる。
// 村・神殿・地図の一覧の「メニュー」から開く。とじると元の画面のまま（場面は切りかえない）
var BD = window.BD || (window.BD = {});
(function () {
  "use strict";
  var ov = null;
  BD.openMenu = function (place) {
    if (ov) return;
    BD.menuPlace = place || "";
    ov = BD.el("div", "menuov");
    var fr = document.createElement("iframe");
    fr.src = "game/ui/menu.html?v=1226b";   // メニューの中身を直したら数字を上げる
    BD.Frame.fixText(fr);
    ov.appendChild(fr);
    document.body.appendChild(ov);
  };
  BD.closeMenu = function () {
    if (ov && ov.parentNode) ov.parentNode.removeChild(ov);
    ov = null;
  };
})();
