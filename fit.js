// Sets each line of a poster's title to the full width of the poster, up to a cap:
// the way the app sets a song's title. Without this script the title still reads; it just wraps.
(function () {
  function fit() {
    var titles = document.querySelectorAll(".poster h1");
    for (var i = 0; i < titles.length; i++) {
      var title = titles[i];
      title.classList.add("fitted");
      var measure = title.clientWidth;
      var cap = Math.max(56, measure * 0.235);
      for (var j = 0; j < title.children.length; j++) {
        var line = title.children[j];
        // The system face changes shape with size, so its width does not scale evenly: measure, set, measure again.
        var size = 100;
        for (var pass = 0; pass < 4; pass++) {
          line.style.fontSize = size.toFixed(2) + "px";
          var wide = line.getBoundingClientRect().width;
          if (wide <= 0) break;
          size = Math.min(cap, size * measure / wide);
        }
        line.style.fontSize = (Math.floor(size * 100) / 100).toFixed(2) + "px";
      }
    }
  }
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  window.addEventListener("resize", fit);
})();
