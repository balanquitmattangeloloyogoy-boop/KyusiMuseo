// Keep the highlighted Room 1 tab in sync with the shared section counter.
(function () {
    'use strict';
    var root = document.querySelector('.qr1'); if (!root) return;
    var tabs = Array.prototype.slice.call(root.querySelectorAll('.qr1-tabs a'));
    var sections = tabs.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    var selected = -1, rafPending = false;
    function activate(i) { if (i < 0 || i >= tabs.length || selected === i) return; selected = i; tabs.forEach(function (a, j) { var yes = i === j; a.classList.toggle('active', yes); if (yes) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); }); }
    function sync() { rafPending = false; var current = 0; for (var i = 0; i < sections.length; i++) { if (sections[i] && sections[i].getBoundingClientRect().top <= Math.max(100, window.innerHeight * .33)) current = i; } activate(current); }
    function requestSync() { if (!rafPending) { rafPending = true; requestAnimationFrame(sync); } }
    tabs.forEach(function (a, i) { a.addEventListener('click', function () { activate(i); }); });
    window.addEventListener('scroll', requestSync, { passive: true }); window.addEventListener('resize', requestSync, { passive: true }); window.addEventListener('hashchange', function () { var i = tabs.findIndex(function (a) { return a.getAttribute('href') === window.location.hash; }); if (i >= 0) activate(i); });
    var initial = tabs.findIndex(function (a) { return a.getAttribute('href') === window.location.hash; }); activate(initial >= 0 ? initial : 0);
    requestSync();

    /* Reveal content only when visible; do not hide anything on unsupported browsers. */
    if ('IntersectionObserver' in window && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        var revealTargets = Array.prototype.slice.call(root.querySelectorAll('.qr1-section > h2,.qr1-section > .qr1-rule,.qr1-split,.qr1-exhibit,.qr1-three,.qr1-feature,.qr1-final'));
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) { if (entry.isIntersecting) { entry.target.classList.add('qr1-in-view'); revealObserver.unobserve(entry.target); } });
        }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
        revealTargets.forEach(function (el) { el.classList.add('qr1-reveal-ready'); revealObserver.observe(el); });
    }
    // Fresh visits without a section hash always begin at the hero.
    if (!window.location.hash) { window.addEventListener('load', function () { window.scrollTo({ top: 0, behavior: 'instant' }); }, { once: true }); }
})();
