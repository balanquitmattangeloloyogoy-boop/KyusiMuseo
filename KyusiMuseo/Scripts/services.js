(function () {
    "use strict";

    function initServices() {
        var page = document.getElementById("kmServicesPage");
        if (!page || page.dataset.revealsReady) return;
        page.dataset.revealsReady = "true";

        var targets = Array.from(page.querySelectorAll("[data-km-services-reveal]"));
        var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        var observer = null;

        function setVisible(target, visible) {
            target.classList.toggle("is-service-visible", visible);
            target.classList.toggle("is-service-pending", !visible);
        }

        function showAll() {
            targets.forEach(function (target) { setVisible(target, true); });
        }

        function configure() {
            if (observer) observer.disconnect();
            observer = null;
            if (motion.matches || !("IntersectionObserver" in window)) {
                showAll();
                return;
            }

            try {
                observer = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        // Keep observing to replay on every entry from either direction.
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

        page.addEventListener("focusin", function (event) {
            var target = event.target.closest("[data-km-services-reveal]");
            if (target && page.contains(target)) setVisible(target, true);
        });

        motion.addEventListener("change", configure);
        window.addEventListener("pageshow", function (event) {
            if (event.persisted) configure();
        });
        configure();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initServices, { once: true });
    } else {
        initServices();
    }
}());
