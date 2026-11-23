(function () {
    'use strict';
    var root = document.querySelector('.qms-page'); if (!root) return;
    var rooms = Array.prototype.slice.call(root.querySelectorAll('.qms-room'));
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-go]'));
    var counter = document.getElementById('qms-room-counter'), active = 0;
    // One selected room controls the picture, details link, and 01 / 02 indicator.
    function showRoom(index) {
        if (!rooms.length) return;
        active = (index + rooms.length) % rooms.length;
        rooms.forEach(function (el, i) { var selected = i === active; el.classList.toggle('is-active', selected); el.setAttribute('aria-hidden', String(!selected)); el.inert = !selected; });
        tabs.forEach(function (el, i) { el.classList.toggle('is-active', i === active); el.setAttribute('aria-pressed', String(i === active)); });
        if (counter) counter.textContent = ('0' + (active + 1)).slice(-2) + ' / ' + ('0' + rooms.length).slice(-2);
    }
    // The arrows reuse the progress buttons' room selection, including wraparound.
    var previous = document.getElementById('qms-room-prev'), next = document.getElementById('qms-room-next');
    if (previous) previous.addEventListener('click', function () { showRoom(active - 1); });
    if (next) next.addEventListener('click', function () { showRoom(active + 1); });
    tabs.forEach(function (el) { el.addEventListener('click', function () { showRoom(Number(el.getAttribute('data-go'))); }); });
    var dialog = document.getElementById('qms-dialog'), title = document.getElementById('qms-dialog-title'), copy = document.getElementById('qms-dialog-copy'), previousFocus = null;
    function openDialog(heading, message) { previousFocus = document.activeElement; title.textContent = heading; copy.textContent = message; dialog.hidden = false; document.getElementById('qms-close').focus(); }
    function closeDialog() { dialog.hidden = true; if (previousFocus) previousFocus.focus(); }
    document.getElementById('qms-quiz').addEventListener('click', function () { openDialog('Museum Quiz', 'The quiz will be available once the questions and E-QC Passport feature are implemented.'); });
    document.getElementById('qms-close').addEventListener('click', closeDialog);
    dialog.addEventListener('click', function (event) { if (event.target === dialog) closeDialog(); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !dialog.hidden) closeDialog(); });
    if ('IntersectionObserver' in window) { var observer = new IntersectionObserver(function (entries) { entries.forEach(function (entry) { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }); }, { threshold: .12 }); root.querySelectorAll('.qms-reveal').forEach(function (el) { observer.observe(el); }); } else { root.querySelectorAll('.qms-reveal').forEach(function (el) { el.classList.add('is-visible'); }); }
    showRoom(0);
    // The browser may restore an outdated scroll offset before images/fonts finish loading.
    // Re-align the requested room section once the full page has settled.
    if (window.location.hash === '#qms-rooms') {
        function alignRooms() { var el = document.getElementById('qms-rooms'); if (el) { var y = el.getBoundingClientRect().top + window.pageYOffset; window.scrollTo({ top: y, behavior: 'instant' }); } }
        if (document.readyState === 'complete') alignRooms();
        else window.addEventListener('load', function () { requestAnimationFrame(alignRooms); }, { once: true });
    }
})();
// Reveal sections as visitors explore the museum landing page.
(function () {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var root = document.querySelector('.qms-page'); if (!root) return;
    var nodes = Array.prototype.slice.call(root.querySelectorAll('.qms-room-caption, .qms-hero-inner, .qms-overview, .qms-section, .qms-info-card'));
    var observer = new IntersectionObserver(function (entries) { entries.forEach(function (entry) { if (entry.isIntersecting) { entry.target.classList.add('qms-in-view'); observer.unobserve(entry.target); } }) }, { threshold: .08, rootMargin: '0px 0px -25px 0px' });
    nodes.forEach(function (node) { if (node.getBoundingClientRect().top < window.innerHeight * .9) return; node.classList.add('qms-reveal'); observer.observe(node); });
})();


/* Reveal the three Shrine overview features on scroll. */
(function () {
    var overview = document.getElementById('qms-overview');
    if (!overview) return;
    if (!('IntersectionObserver' in window) ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        overview.classList.add('qms-features-visible');
        return;
    }
    var observer = new IntersectionObserver(function (entries) {
        if (entries.some(function (entry) { return entry.isIntersecting; })) {
            overview.classList.add('qms-features-visible');
            observer.disconnect();
        }
    }, { threshold: 0.1 });
    observer.observe(overview);
})();

