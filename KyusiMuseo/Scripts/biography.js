(function () {
    "use strict";
    function initializeBiographyChapters() {
        var page = document.getElementById("kmBiographyPage");
        if (!page || page.dataset.chaptersReady === "5") return;
        page.dataset.chaptersReady = "5";
        var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
        var chapterEntries = Array.from(page.querySelectorAll("[data-bio-chapter-reveal]"));
        var chapters = Array.from(page.querySelectorAll("[data-bio-chapter]")).map(function (row) {
            return {
                row: row,
                body: row.querySelector(".km-bio-chapter-body"),
                inner: row.querySelector(".km-bio-chapter-inner"),
                toggle: row.querySelector(".km-bio-chapter-toggle"),
                expanded: false,
                expandable: false
            };
        });
        var deckFrame = 0;
        var deckGroups = Array.from(page.querySelectorAll(".km-bio-chapter-list")).map(function (list) {
            return {
                list: list,
                entries: Array.from(list.children).filter(function (entry) {
                    return entry.hasAttribute("data-bio-chapter-reveal");
                })
            };
        });

        function paintChapterDecks() {
            deckFrame = 0;
            var updates = [];
            deckGroups.forEach(function (group) {
                if (group.list.closest("[hidden]")) return;
                // Measure untransformed sticky entries, not their scaled child cards.
                var bounds = group.entries.map(function (entry) { return entry.getBoundingClientRect(); });
                group.entries.forEach(function (entry, index) {
                    var progress = 0;
                    if (!reducedMotion.matches && bounds[index + 1]) {
                        var current = bounds[index];
                        var next = bounds[index + 1];
                        progress = Math.max(0, Math.min(1,
                            (current.bottom - next.top) / Math.max(1, current.height - 14)));
                    }
                    updates.push({
                        card: entry.querySelector("[data-bio-chapter]"),
                        scale: (1 - .03 * progress).toFixed(4),
                        opacity: (1 - .12 * progress).toFixed(4)
                    });
                });
            });
            // Keep all writes after all reads to avoid repeated layout work.
            updates.forEach(function (update) {
                update.card.style.setProperty("--km-deck-scale", update.scale);
                update.card.style.setProperty("--km-deck-opacity", update.opacity);
            });
        }

        function requestDeckPaint() {
            if (!deckFrame) deckFrame = window.requestAnimationFrame(paintChapterDecks);
        }

        window.addEventListener("scroll", requestDeckPaint, { passive: true });
        window.addEventListener("resize", requestDeckPaint, { passive: true });
        page.addEventListener("km:biography-change", requestDeckPaint);
        reducedMotion.addEventListener("change", requestDeckPaint);


        var chapterObserver = null;
        var previewHeight = 224;
        var resizeFrame = 0;

        function refreshChapters() {
            chapters.forEach(function (chapter) {
                if (chapter.row.closest("[hidden]")) return;
                var fullHeight = Math.ceil(chapter.inner.scrollHeight);
                chapter.expandable = fullHeight > 320;
                chapter.row.classList.toggle("is-expandable", chapter.expandable);
                chapter.row.classList.toggle("is-expanded", chapter.expandable && chapter.expanded);
                chapter.toggle.hidden = !chapter.expandable;
                chapter.toggle.setAttribute("aria-expanded", String(!chapter.expandable || chapter.expanded));
                chapter.toggle.textContent = chapter.expanded ? "Show Less ↑" : "Read Full Chapter ↓";
                chapter.body.style.maxHeight = chapter.expandable
                    ? (chapter.expanded ? fullHeight + 1 : previewHeight) + "px"
                    : "none";
            });
            requestDeckPaint();
        }

        function scheduleChapterRefresh() {
            if (resizeFrame) return;
            resizeFrame = window.requestAnimationFrame(function () {
                resizeFrame = 0;
                refreshChapters();
            });
        }

        chapters.forEach(function (chapter) {
            chapter.toggle.addEventListener("click", function () {
                if (!chapter.expandable) return;
                chapter.expanded = !chapter.expanded;
                refreshChapters();
                if (!chapter.expanded && chapter.row.getBoundingClientRect().top < 0) {
                    chapter.row.scrollIntoView({
                        behavior: reducedMotion.matches ? "auto" : "smooth",
                        block: "start"
                    });
                }
            });
        });

        function setChapterVisible(entry, visible) {
            entry.classList.toggle("is-chapter-pending", !visible);
            entry.classList.toggle("is-chapter-visible", visible);
        }

        function configureChapterReveals() {
            if (chapterObserver) chapterObserver.disconnect();
            chapterObserver = null;
            if (reducedMotion.matches || !("IntersectionObserver" in window)) {
                chapterEntries.forEach(function (entry) { setChapterVisible(entry, true); });
                return;
            }
            try {
                chapterObserver = new IntersectionObserver(function (entries) {
                    entries.forEach(function (entry) {
                        // Keep observing: reset on leaving in either direction, replay on returning.
                        setChapterVisible(entry.target, entry.isIntersecting);
                    });
                }, { threshold: 0 });
                chapterEntries.forEach(function (entry) {
                    setChapterVisible(entry, false);
                    chapterObserver.observe(entry);
                });
            } catch (error) {
                if (chapterObserver) chapterObserver.disconnect();
                chapterObserver = null;
                chapterEntries.forEach(function (entry) { setChapterVisible(entry, true); });
            }
        }

        page.addEventListener("focusin", function (event) {
            var entry = event.target.closest("[data-bio-chapter-reveal]");
            if (entry && page.contains(entry)) setChapterVisible(entry, true);
        });

        if ("ResizeObserver" in window) {
            var chapterResizeObserver = new ResizeObserver(scheduleChapterRefresh);
            chapters.forEach(function (chapter) { chapterResizeObserver.observe(chapter.inner); });
        } else {
            window.addEventListener("resize", scheduleChapterRefresh);
        }
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(scheduleChapterRefresh);
        }


        page.querySelectorAll("[data-bio-scroll]").forEach(function (link) {
            link.addEventListener("click", function (event) {
                var target = document.getElementById(link.dataset.bioScroll);
                if (!target || !page.contains(target) || target.closest("[hidden]")) return;
                event.preventDefault();
                target.focus({ preventScroll: true });
                target.scrollIntoView({
                    behavior: reducedMotion.matches ? "auto" : "smooth",
                    block: "start"
                });
            });
        });


        page.addEventListener("km:biography-change", refreshChapters);
        reducedMotion.addEventListener("change", configureChapterReveals);
        window.addEventListener("pageshow", function (event) {
            if (event.persisted) {
                refreshChapters();
                configureChapterReveals();
            }
        });
        refreshChapters();
        configureChapterReveals();
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeBiographyChapters, { once: true });
    } else {
        initializeBiographyChapters();
    }
}());
