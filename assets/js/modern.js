/* CIOL shared interactions: scroll reveal, publication search, tidy-ups. */
(function () {
  var main = document.querySelector('main.mx');
  if (!main) return;

  /* Hide spacer paragraphs that contain only line breaks */
  main.querySelectorAll('p').forEach(function (p) {
    if (!p.textContent.trim() && !p.querySelector('img, a, input')) p.classList.add('mx-blank');
  });

  /* Publications: mark lists, drop the "|" separators between link pills, add search */
  var pubLists = main.querySelectorAll('ol');
  pubLists.forEach(function (ol) {
    if (!ol.querySelector(':scope > li > span')) return;
    ol.classList.add('mx-pubs');
    ol.querySelectorAll(':scope > li').forEach(function (li) {
      /* Group the author line (between the first and second <br>) into one block */
      var brs = li.querySelectorAll(':scope > br');
      if (brs.length >= 2) {
        var nodes = [], n = brs[0].nextSibling, ok = true;
        while (n && n !== brs[1]) {
          if (n.nodeType === 1 && n.tagName === 'SPAN' && /color/.test(n.getAttribute('style') || '')) ok = false;
          nodes.push(n); n = n.nextSibling;
        }
        if (ok && n === brs[1] && nodes.some(function (x) { return x.textContent.trim(); })) {
          var wrap = document.createElement('div');
          wrap.className = 'mx-authors';
          brs[0].parentNode.insertBefore(wrap, brs[1]);
          nodes.forEach(function (x) { wrap.appendChild(x); });
        }
      }
      Array.prototype.slice.call(li.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && /^\s*\|?\s*$/.test(n.nodeValue)) n.nodeValue = ' ';
      });
    });
  });

  var firstPubs = main.querySelector('ol.mx-pubs');
  if (firstPubs) {
    var box = document.createElement('div');
    box.innerHTML =
      '<input class="mx-search" type="search" placeholder="Search papers by title, author, or venue" aria-label="Search publications">' +
      '<p class="mx-count" aria-live="polite"></p>';
    firstPubs.parentNode.insertBefore(box, firstPubs);
    var input = box.querySelector('input');
    var count = box.querySelector('.mx-count');
    var items = main.querySelectorAll('ol.mx-pubs > li');
    var update = function () {
      var q = input.value.trim().toLowerCase(), shown = 0;
      items.forEach(function (li) {
        var hit = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
        li.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });
      count.textContent = q ? shown + ' of ' + items.length + ' papers match' : items.length + ' papers';
    };
    input.addEventListener('input', update);
    update();
  }

  /* Headings with a title="" description: show it as a tap/hover/focus tooltip next to an info icon */
  document.querySelectorAll('.mx h2[title]').forEach(function (h) {
    var tip = h.getAttribute('title');
    if (!tip || !tip.trim()) return;
    h.removeAttribute('title');
    var b = document.createElement('span');
    b.className = 'mx-info';
    b.tabIndex = 0;
    b.setAttribute('role', 'note');
    b.setAttribute('aria-label', tip.trim());
    b.setAttribute('data-tip', tip.trim());
    b.textContent = 'i';
    h.appendChild(b);
  });

})();
