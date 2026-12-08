(function () {
  var KEY = "theme";
  var COLORS = { light: "#F3F2FB", dark: "#0E0D24" };
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply(t) {
    var root = document.documentElement;
    if (t === "light" || t === "dark") {
      root.setAttribute("data-theme", t);
      var metas = document.querySelectorAll('meta[name="theme-color"]');
      for (var i = 0; i < metas.length; i++) { metas[i].removeAttribute("media"); metas[i].setAttribute("content", COLORS[t]); }
    }
  }
  apply(stored());
  window.__theme = {
    current: function () {
      var t = document.documentElement.getAttribute("data-theme");
      return t || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    },
    set: function (t) { try { localStorage.setItem(KEY, t); } catch (e) {} apply(t); }
  };
})();
