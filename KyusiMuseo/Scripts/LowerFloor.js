/* Lower Floor: repeat the entrance animation as each section comes into view. */
(function () {
    'use strict';

    function setupLowerFloor() {
        var page = document.getElementById('qhLowerFloor');
        if (!page || page.dataset.ready === 'yes') return;
        page.dataset.ready = 'yes';

        var items = Array.prototype.slice.call(page.querySelectorAll('.qhlf-reveal'));
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        var observer = null;

        // Give the stamp cards a short delay so they appear one after another.
        Array.prototype.forEach.call(page.querySelectorAll('.qhlf-stamp'), function (card, index) {
            card.style.setProperty('--reveal-delay', String((index % 3) * 70) + 'ms');
        });

        function startReveals() {
            if (observer) observer.disconnect();
            observer = null;

            // Keep all content visible if animation is unwanted or unavailable.
            if (reduced.matches || !('IntersectionObserver' in window)) {
                page.classList.remove('has-reveals');
                items.forEach(function (item) { item.classList.add('is-visible'); });
                return;
            }

            // CSS handles the fading and gentle upward movement.
            observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    // Reset after leaving the screen so the entrance can repeat.
                    entry.target.classList.toggle('is-visible', entry.isIntersecting);
                });
            }, { threshold: 0 });

            page.classList.add('has-reveals');
            items.forEach(function (item) { observer.observe(item); });
        }

        startReveals();

        // Brighten the principle nearest the middle of the screen.
        var ethics = page.querySelector('.qhlf-ethics');
        var precepts = Array.prototype.slice.call(page.querySelectorAll('.qhlf-ethics-item'));
        var frame = null;
        var active = -1;
        var watching = false;

        function clearSpotlight() {
            page.classList.remove('has-spotlight');
            active = -1;
            precepts.forEach(function (item) {
                item.classList.remove('is-spotlight');
                item.style.removeProperty('--ethics-opacity');
                item.style.removeProperty('--ethics-scale');
            });
        }

        function paintSpotlight() {
            frame = null;
            if (reduced.matches || !ethics || !precepts.length) return;
            var height = window.innerHeight || document.documentElement.clientHeight;
            var center = height / 2;
            var bounds = ethics.getBoundingClientRect();
            // Leave distant sections alone until the reader returns to this list.
            if (bounds.bottom < 0 || bounds.top > height) return;

            var closest = -1;
            var nearest = Infinity;
            // Read positions first, before changing any styles.
            var distances = precepts.map(function (item, index) {
                var rect = item.getBoundingClientRect();
                var distance = Math.abs(rect.top + rect.height / 2 - center);
                if (distance < nearest) { nearest = distance; closest = index; }
                return distance;
            });

            page.classList.add('has-spotlight');
            precepts.forEach(function (item, index) {
                // Fade toward the top and bottom edges, without hiding any words.
                var strength = Math.max(0, 1 - distances[index] / Math.max(center, 1));
                strength = strength * strength;
                item.style.setProperty('--ethics-opacity', String(0.25 + 0.75 * strength));
                item.style.setProperty('--ethics-scale', String(0.97 + 0.03 * strength));
                if (closest !== active) item.classList.toggle('is-spotlight', index === closest);
            });
            active = closest;
        }

        // Run at most once per animation frame, even during fast scrolling.
        function queueSpotlight() {
            if (frame !== null || reduced.matches) return;
            frame = window.requestAnimationFrame(paintSpotlight);
        }

        function startSpotlight() {
            if (frame !== null) window.cancelAnimationFrame(frame);
            frame = null;
            if (reduced.matches) {
                if (watching) {
                    window.removeEventListener('scroll', queueSpotlight);
                    window.removeEventListener('resize', queueSpotlight);
                    watching = false;
                }
                clearSpotlight();
                return;
            }
            if (!watching && ethics && precepts.length) {
                window.addEventListener('scroll', queueSpotlight, { passive: true });
                window.addEventListener('resize', queueSpotlight, { passive: true });
                watching = true;
            }
            queueSpotlight();
        }

        startSpotlight();
        if (reduced.addEventListener) reduced.addEventListener('change', startSpotlight);
        else if (reduced.addListener) reduced.addListener(startSpotlight);
        // Check again after photos and fonts finish settling into place.
        window.addEventListener('load', queueSpotlight, { once: true });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(queueSpotlight);


        // Apply the visitor's motion preference if it changes while reading.
        if (reduced.addEventListener) reduced.addEventListener('change', startReveals);
        else if (reduced.addListener) reduced.addListener(startReveals);

        // Page links use the normal browser navigation. No scroll or click traps.
        // The gallery link preserves ?floor=lower and #qh-gallery.
    }

    // Start after the Lower Floor page has finished loading its HTML.
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupLowerFloor);
    } else {
        setupLowerFloor();
    }
})();
