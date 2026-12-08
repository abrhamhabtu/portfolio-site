(function () {
  try {
    var root = document.documentElement;
    var theme = window.localStorage.getItem("ah.v2.theme");
    if (theme === "dark" || theme === "light") {
      root.dataset.theme = theme;
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      root.dataset.theme = "dark";
    }
    var sidebar = window.localStorage.getItem("ah.v2.sidebar");
    if (sidebar === "collapsed") {
      root.dataset.sidebar = "collapsed";
    }
  } catch (_) {
    /* ignore storage errors */
  }
})();
