(function () {
  try {
    var savedTheme = localStorage.getItem("miuwu-site-theme") || "dark";
    if (savedTheme === "light" || savedTheme === "dark") {
      document.documentElement.dataset.theme = savedTheme;
      var schemeMeta = document.querySelector('meta[name="color-scheme"]');
      if (schemeMeta) schemeMeta.content = savedTheme;
    }
  } catch (e) {}
})();
