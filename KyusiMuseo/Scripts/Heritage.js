/* Heritage House main page: floor gallery and existing page controls. */
/* Quezon Heritage House overview */

(function () {
    var page = document.querySelector('.qh-page');
    if (!page || page.dataset.floorReady === 'yes') return;
    page.dataset.floorReady = 'yes';
    var slides = page.querySelectorAll('.qh-gallery-slide'), current = 0;
    // Align the gallery flush with the top on return; no overview gap.
    function alignGallery() {
        if (window.location.hash !== '#qh-gallery') return;
        var gallery = document.getElementById('qh-gallery');
        if (!gallery) return;
        var old = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, gallery.getBoundingClientRect().top + window.pageYOffset);
        document.documentElement.style.scrollBehavior = old;
    }
    window.addEventListener('pageshow', alignGallery);
    window.addEventListener('load', alignGallery);
    requestAnimationFrame(alignGallery);
    var counter = document.getElementById('qh-slide-count'), modal = document.getElementById('qh-modal');
    var dots = Array.prototype.slice.call(document.querySelectorAll('.qh-floor-dot'));
    function show(index) {
        if (!slides.length) return;
        current = (index + slides.length) % slides.length;
        // Keep the visible floor, clickable details link, and progress bar together.
        for (var i = 0; i < slides.length; i++) {
            var active = i === current;
            slides[i].classList.toggle('is-active', active);
            slides[i].setAttribute('aria-hidden', active ? 'false' : 'true');
            slides[i].inert = !active;
        }
        dots.forEach(function (dot, i) {
            var active = i === current;
            dot.classList.toggle('is-active', active);
            dot.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (counter) counter.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    }
    dots.forEach(function (dot) { dot.addEventListener('click', function () { show(Number(dot.getAttribute('data-go'))); }); });
    // Both arrows reuse the same floor selection as the progress buttons.
    var previous = document.getElementById('qh-floor-prev');
    var next = document.getElementById('qh-floor-next');
    if (previous) previous.addEventListener('click', function () { show(current - 1); });
    if (next) next.addEventListener('click', function () { show(current + 1); });
    var query = new URLSearchParams(window.location.search);
    show(query.get('floor') === 'lower' ? 1 : 0);

    var quiz = document.getElementById('qh-quiz-dialog');
    var quizButton = document.getElementById('qh-quiz');
    var quizClose = document.getElementById('qh-quiz-close');
    if (quizButton && quiz && quizClose) {
        quizButton.addEventListener('click', function () { quiz.hidden = false; quizClose.focus(); });
        quizClose.addEventListener('click', function () { quiz.hidden = true; quizButton.focus(); });
        quiz.addEventListener('click', function (e) { if (e.target === quiz) quiz.hidden = true; });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !quiz.hidden) quiz.hidden = true; });
    }
    function close() { modal.hidden = true; document.body.style.overflow = ''; }
    document.getElementById('qh-modal-close').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) close(); });
})();

