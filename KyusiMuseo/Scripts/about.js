(function () {
    "use strict";

    function initAbout() {
        var root = document.getElementById("kmAbout");
        if (!root || root.dataset.kmAnimationsReady) return;
        root.dataset.kmAnimationsReady = "true";

        var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        var targets = Array.from(root.querySelectorAll("[data-km-about-reveal]"));
        var paragraph = root.querySelector("[data-km-museum-glow]");
        var names = paragraph ? Array.from(paragraph.querySelectorAll(".museum-highlight")) : [];
        var observer = null;
        var frame = null;

        function setVisible(target, visible) {
            target.classList.toggle("km-about-visible", visible);
            target.classList.toggle("km-about-pending", !visible);
        }

        function showAll() {
            targets.forEach(function (target) { setVisible(target, true); });
        }

        function configureReveals() {
            if (observer) observer.disconnect();
            observer = null;
            if (motion.matches || !("IntersectionObserver" in window)) {
                showAll();
                return;
            }

            try {
                observer = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        // Keep observing: reset on exit in either scroll direction.
                        setVisible(entry.target, entry.isIntersecting);
                    });
                }, { threshold: 0 });

                targets.forEach(function (target) {
                    setVisible(target, false);
                    observer.observe(target);
                });
            } catch (error) {
                if (observer) observer.disconnect();
                observer = null;
                showAll();
            }
        }

        function clamp(value) { return Math.max(0, Math.min(1, value)); }

        function updateMuseumGlow() {
            frame = null;
            if (!paragraph || !names.length) return;

            var rect = paragraph.getBoundingClientRect();
            var viewport = window.innerHeight || document.documentElement.clientHeight;
            var onScreen = rect.bottom > 0 && rect.top < viewport;
            var distance = Math.max(1, rect.height + viewport * .3);
            var progress = clamp((viewport * .85 - rect.top) / distance);
            // Fade all names back to muted as the last part leaves the top edge.
            var exitFade = clamp(rect.bottom / Math.max(1, viewport * .18));

            names.forEach(function (name, index) {
                var strength = motion.matches ? 1 :
                    (onScreen ? clamp(progress * names.length - index) * exitFade : 0);
                name.style.setProperty("--km-museum-strength", strength.toFixed(4));
                name.classList.toggle("is-lit", strength > .001);
            });
        }

        function scheduleGlow() {
            if (frame === null) frame = window.requestAnimationFrame(updateMuseumGlow);
        }

        root.addEventListener("focusin", function (event) {
            var target = event.target.closest("[data-km-about-reveal]");
            if (target && root.contains(target)) setVisible(target, true);
        });

        window.addEventListener("scroll", scheduleGlow, { passive: true });
        window.addEventListener("resize", scheduleGlow);
        window.addEventListener("load", scheduleGlow, { once: true });
        window.addEventListener("pageshow", function (event) {
            if (event.persisted) configureReveals();
            scheduleGlow();
        });

        motion.addEventListener("change", function () {
            configureReveals();
            scheduleGlow();
        });

        if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleGlow);
        configureReveals();
        updateMuseumGlow();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initAbout, { once: true });
    } else {
        initAbout();
    }
}());
