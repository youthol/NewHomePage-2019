// 导航栏输入框动画
var oSearch = document.getElementById("header-search");

oSearch.onfocus = function() {
  oSearch.style.width = 200 + "px";
};

oSearch.onblur = function() {
  oSearch.style.width = 160 + "px";
};

// 判断导航栏样式是否需要变化
var oBody = document.getElementsByTagName("body")[0];
var oHeader = document.getElementsByTagName("header")[0];
var dataPosition = oBody.getAttribute("data-position");

if (dataPosition == "true") {
  oHeader.classList.add("header-position");
  oSearch.classList.add("search-input");
}
