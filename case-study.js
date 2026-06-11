// SKAV Madhura case study — interactions
// Scroll reveals, count-up numbers, word-by-word hero reveal, custom cursor.
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- word-by-word headline reveal ---- */
  document.querySelectorAll('[data-words]').forEach(function (el) {
    if (reduced) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var textNodes = [];
    while (walker.nextNode()) {
      if (walker.currentNode.textContent.trim()) textNodes.push(walker.currentNode);
    }
    textNodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          var span = document.createElement('span');
          span.className = 'word';
          span.textContent = part;
          frag.appendChild(span);
        }
      });
      node.parentNode.replaceChild(frag, node);
    });
    var words = el.querySelectorAll('.word');
    words.forEach(function (w, i) { w.style.transitionDelay = (i * 55) + 'ms'; });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { el.classList.add('words-in'); });
    });
  });

  /* ---- scroll reveals ---- */
  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { revealObserver.observe(el); });

  /* ---- count-up numbers ---- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var useCommas = el.hasAttribute('data-commas');
    var duration = 1400;
    var start = null;
    function fmt(v) {
      var s = v.toFixed(decimals);
      if (useCommas) {
        var parts = s.split('.');
        parts[0] = Number(parts[0]).toLocaleString('en-IN');
        s = parts.join('.');
      }
      return s;
    }
    if (reduced || document.documentElement.classList.contains('no-motion')) {
      el.textContent = fmt(target);
      return;
    }
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var countObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        animateCount(e.target);
        countObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach(function (el) { countObserver.observe(el); });

  /* ---- custom cursor ---- */
  if (window.matchMedia('(pointer: fine)').matches && !reduced) {
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(dot);
    var x = 0, y = 0, cx = 0, cy = 0, shown = false;
    document.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; cx = x; cy = y; dot.classList.add('visible'); }
    });
    document.addEventListener('mouseleave', function () { shown = false; dot.classList.remove('visible'); });
    function loop() {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      dot.style.left = cx + 'px';
      dot.style.top = cy + 'px';
      requestAnimationFrame(loop);
    }
    loop();
    document.querySelectorAll('a, .btn').forEach(function (el) {
      el.addEventListener('mouseenter', function () { dot.classList.add('hovering'); });
      el.addEventListener('mouseleave', function () { dot.classList.remove('hovering'); });
    });
  }
})();
