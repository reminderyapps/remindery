// App-Finder: Chips filtern die Bereiche. Ohne JS sind die Chips Sprunglinks, alle Apps bleiben sichtbar.
(function () {
  var bar = document.querySelector('[data-filter]');
  if (!bar) return;
  var chips = bar.querySelectorAll('.chip');
  var groups = document.querySelectorAll('[data-group]');
  bar.setAttribute('role', 'toolbar');
  chips.forEach(function (chip) {
    chip.setAttribute('role', 'button');
    chip.addEventListener('click', function (e) {
      e.preventDefault();
      var area = chip.dataset.area;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      groups.forEach(function (g) { g.hidden = area !== 'all' && g.dataset.group !== area; });
    });
  });
  // Ein Sprung auf eine Karte (#clock, „Passt dazu“) zeigt immer alle Bereiche, damit das Ziel sichtbar ist.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a || a.closest('[data-filter]')) return;
    var target = document.querySelector(a.getAttribute('href'));
    if (target && target.closest('[data-group][hidden]')) chips[0].click();
  });
})();
