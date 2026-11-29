
document.addEventListener("DOMContentLoaded", function () {
    // Changes the hero photo and highlights its dot.
    const hero = document.getElementById("heroSlideshow");
    const heroDots = document.getElementById("heroSlideDots");
    if (hero && heroDots) {
        const slides = Array.from(hero.querySelectorAll(".hero-slide"));
        const dots = Array.from(heroDots.querySelectorAll(".hero-dot"));
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let index = 0;
        let timer = null;
        let pointerInside = false;

        function showSlide(nextIndex) {
            if (!slides.length) return;
            index = (nextIndex + slides.length) % slides.length;
            slides.forEach(function (slide, n) {
                slide.classList.toggle("is-active", n === index);
                slide.setAttribute("aria-hidden", String(n !== index));
            });
            dots.forEach(function (dot, n) {
                dot.classList.toggle("is-active", n === index);
                dot.setAttribute("aria-pressed", String(n === index));
            });
        }

        function restartTimer() {
            if (timer !== null) clearInterval(timer);
            timer = null;
            if (slides.length < 2 || motion.matches || document.hidden ||
                pointerInside || heroDots.contains(document.activeElement)) return;
            timer = setInterval(function () { showSlide(index + 1); }, 5000);
        }

        dots.forEach(function (dot, n) {
            dot.addEventListener("click", function () {
                showSlide(n);
                restartTimer();
            });
            dot.addEventListener("keydown", function (event) {
                let target = n;
                if (event.key === "ArrowRight") target = (n + 1) % dots.length;
                else if (event.key === "ArrowLeft") target = (n - 1 + dots.length) % dots.length;
                else if (event.key === "Home") target = 0;
                else if (event.key === "End") target = dots.length - 1;
                else return;
                event.preventDefault();
                showSlide(target);
                dots[target].focus();
                restartTimer();
            });
        });

        heroDots.addEventListener("mouseenter", function () {
            pointerInside = true;
            restartTimer();
        });
        heroDots.addEventListener("mouseleave", function () {
            pointerInside = false;
            restartTimer();
        });
        heroDots.addEventListener("focusin", restartTimer);
        heroDots.addEventListener("focusout", function () { setTimeout(restartTimer, 0); });
        document.addEventListener("visibilitychange", restartTimer);
        motion.addEventListener("change", restartTimer);
        showSlide(0);
        restartTimer();
    }

    // Reveal homepage sections as visitors scroll
    const sections = document.querySelectorAll(".section-heading, .about-copy, .goal-card");
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const observer = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
            });
        }, { threshold: 0.1 });
        sections.forEach(function (el) { el.classList.add("kyusi-reveal"); observer.observe(el); });
    }

    // =====================================
    // MUSEUM CAROUSEL
    // =====================================
    // Controls the Featured Museums slideshow buttons.
    const featuredTrack = document.getElementById("museumTrack");
    const featuredViewport = featuredTrack ? featuredTrack.closest("#featured .museum-carousel") : null;
    if (featuredTrack && featuredViewport) {
        const cards = Array.from(featuredTrack.querySelectorAll(".museum-card"));
        const previous = document.getElementById("previousMuseum");
        const next = document.getElementById("nextMuseum");
        const counter = document.getElementById("slideNumber");
        const total = document.getElementById("totalSlides");
        const progress = document.getElementById("progressFill");
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        const duration = 520;
        let activeIndex = Math.max(0, cards.findIndex(function (card) { return card.classList.contains("is-featured"); }));
        let widths = [];
        let frame = null;
        let resizeFrame = null;
        let isAnimating = false;

        // Blocks manual swiping and keeps vertical page scrolling available.
        featuredViewport.addEventListener("wheel", function (event) {
            if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || (event.shiftKey && event.deltaY !== 0)) event.preventDefault();
        }, { passive: false });
        featuredTrack.addEventListener("dragstart", function (event) { event.preventDefault(); });
        featuredTrack.addEventListener("keydown", function (event) {
            if (!event.altKey && !event.ctrlKey && !event.metaKey &&
                (event.key === "ArrowLeft" || event.key === "ArrowRight")) event.preventDefault();
        });
        featuredTrack.querySelectorAll("a, img").forEach(function (element) { element.setAttribute("draggable", "false"); });

        // Uses the same gentle curve for card widths and the horizontal slide.
        function ease(progressValue) {
            function curve(t, p1, p2) { return 3 * (1 - t) * (1 - t) * t * p1 + 3 * (1 - t) * t * t * p2 + t * t * t; }
            let low = 0;
            let high = 1;
            for (let i = 0; i < 18; i++) {
                const middle = (low + high) / 2;
                if (curve(middle, .22, .36) < progressValue) low = middle;
                else high = middle;
            }
            return curve((low + high) / 2, 1, 1);
        }

        function dimensions() {
            const style = window.getComputedStyle(featuredViewport);
            const available = Math.max(1, featuredViewport.clientWidth - parseFloat(style.paddingLeft || 0) - parseFloat(style.paddingRight || 0));
            const gap = parseFloat(window.getComputedStyle(featuredTrack).columnGap) || 0;
            return { available: available, gap: gap, compact: window.innerWidth <= 650 };
        }
        function targetWidths(geometry) {
            const small = Math.min(280, geometry.compact ? geometry.available * .78 : geometry.available);
            const large = Math.min(700, geometry.compact ? geometry.available : window.innerWidth * .65, geometry.available);
            return cards.map(function (_, index) { return index === activeIndex ? large : small; });
        }
        function position(values, geometry) {
            const fullWidth = values.reduce(function (sum, value) { return sum + value; }, 0) + geometry.gap * Math.max(0, values.length - 1);
            let center = values[activeIndex] / 2;
            for (let index = 0; index < activeIndex; index++) center += values[index] + geometry.gap;
            const offset = Math.max(Math.min(0, geometry.available - fullWidth), Math.min(0, geometry.available / 2 - center));
            return { width: fullWidth, x: offset };
        }

        // Updates the 01–05 counter and progress bar together.
        function updateLabels() {
            if (counter) counter.textContent = String(activeIndex + 1).padStart(2, "0");
            if (total) total.textContent = String(cards.length).padStart(2, "0");
            if (progress) progress.style.width = ((activeIndex + 1) / cards.length * 100) + "%";
            cards.forEach(function (card, index) {
                card.classList.toggle("is-featured", index === activeIndex);
                card.setAttribute("aria-current", String(index === activeIndex));
            });
        }
        function setLocked(value) {
            isAnimating = value;
            featuredTrack.classList.toggle("is-animating", value);
            if (previous) previous.setAttribute("aria-disabled", String(value));
            if (next) next.setAttribute("aria-disabled", String(value));
        }

        // Keeps paragraph wrapping still while the card edges move.
        function prepareText(values) {
            cards.forEach(function (card, index) {
                const content = card.querySelector(".museum-card-content");
                const text = card.querySelector(".museum-card-text");
                if (!content || !text) return;
                const style = window.getComputedStyle(content);
                const room = index === activeIndex && window.innerWidth > 650 ? 60 : 0;
                text.style.width = Math.max(1, values[index] - parseFloat(style.paddingLeft || 0) - parseFloat(style.paddingRight || 0) - room) + "px";
            });
        }
        function paint(values, x, fullWidth) {
            cards.forEach(function (card, index) {
                card.style.flexBasis = values[index] + "px";
                card.style.width = values[index] + "px";
            });
            featuredTrack.style.width = fullWidth + "px";
            featuredTrack.style.transform = "translate3d(" + x + "px, 0, 0)";
            widths = values;
        }

        function settle() {
            if (!cards.length) return;
            if (frame !== null) window.cancelAnimationFrame(frame);
            frame = null;
            const geometry = dimensions();
            const values = targetWidths(geometry);
            const destination = position(values, geometry);
            prepareText(values);
            paint(values, destination.x, destination.width);
            setLocked(false);
            updateLabels();
        }
        function navigate(direction) {
            if (isAnimating || cards.length < 2) return;
            const geometry = dimensions();
            const from = widths.slice();
            const fromX = Number(featuredTrack.dataset.slideX || 0);
            activeIndex = (activeIndex + direction + cards.length) % cards.length;
            const target = targetWidths(geometry);
            const destination = position(target, geometry);
            setLocked(true);
            prepareText(target);
            updateLabels();
            if (motion.matches) { settle(); featuredTrack.dataset.slideX = String(destination.x); return; }
            let started = null;
            function step(timestamp) {
                if (started === null) started = timestamp;
                const elapsed = Math.min(1, (timestamp - started) / duration);
                const amount = elapsed === 1 ? 1 : ease(elapsed);
                const values = target.map(function (value, index) { return from[index] + (value - from[index]) * amount; });
                const current = position(values, geometry);
                const x = fromX + (destination.x - fromX) * amount;
                paint(values, x, current.width);
                if (elapsed < 1) frame = window.requestAnimationFrame(step);
                else {
                    frame = null;
                    featuredTrack.dataset.slideX = String(destination.x);
                    setLocked(false);
                }
            }
            frame = window.requestAnimationFrame(step);
        }

        function resize() {
            if (resizeFrame !== null) return;
            resizeFrame = window.requestAnimationFrame(function () {
                resizeFrame = null;
                settle();
                featuredTrack.dataset.slideX = String(position(widths, dimensions()).x);
            });
        }
        if (cards.length) {
            featuredTrack.classList.add("is-managed");
            // Reset the old scroll position once; slides use transforms after this.
            featuredTrack.scrollLeft = 0;
            settle();
            featuredTrack.dataset.slideX = String(position(widths, dimensions()).x);
            if (previous) previous.addEventListener("click", function () { navigate(-1); });
            if (next) next.addEventListener("click", function () { navigate(1); });
            window.addEventListener("resize", resize);
            motion.addEventListener("change", resize);
            if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
        }
    }
    else {
        // Keeps any other museum carousel working as before.
        const track = document.getElementById("museumTrack");
        const previousButton = document.getElementById("previousMuseum");
        const nextButton = document.getElementById("nextMuseum");
        const slideNumber = document.getElementById("slideNumber");
        const totalSlides = document.getElementById("totalSlides");
        const progressFill = document.getElementById("progressFill");

        if (track) {
            const cards = Array.from(
                track.querySelectorAll(".museum-card")
            );

            // Input restrictions apply only to the Featured Museums viewport.
            // overflow:hidden still permits the existing JS scrollTo transitions.
            const featuredViewport = track.closest("#featured .museum-carousel");
            if (featuredViewport) {
                featuredViewport.addEventListener("wheel", function (event) {
                    if (Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
                        (event.shiftKey && event.deltaY !== 0)) {
                        event.preventDefault();
                    }
                }, { passive: false });
                track.addEventListener("dragstart", function (event) {
                    event.preventDefault();
                });
                track.addEventListener("keydown", function (event) {
                    if (!event.altKey && !event.ctrlKey && !event.metaKey &&
                        (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
                        event.preventDefault();
                    }
                });
                track.querySelectorAll("img, a").forEach(function (element) {
                    element.setAttribute("draggable", "false");
                });
            }

            if (cards.length > 0) {
                let currentIndex = 0;

                if (totalSlides) {
                    totalSlides.textContent = String(cards.length).padStart(2, "0");
                }

                const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
                let positioningFrame = null;
                function centerCurrentCard(behavior) {
                    const card = cards[currentIndex];
                    track.scrollTo({
                        left: card.offsetLeft - track.offsetLeft - (track.clientWidth - card.offsetWidth) / 2,
                        behavior: reducedMotion.matches ? "auto" : behavior
                    });
                }
                // Card widths animate; align again once their final geometry is available.
                track.addEventListener("transitionend", function (event) {
                    if (event.propertyName === "flex-basis") centerCurrentCard("smooth");
                });
                function updateCarousel() {
                    currentIndex = Math.max(
                        0,
                        Math.min(currentIndex, cards.length - 1)
                    );


                    if (slideNumber) {
                        slideNumber.textContent =
                            String(currentIndex + 1).padStart(2, "0");
                    }

                    if (progressFill) {
                        progressFill.style.width =
                            ((currentIndex + 1) / cards.length * 100) + "%";
                    }

                    cards.forEach(function (item, index) {
                        item.classList.toggle(
                            "is-featured",
                            index === currentIndex
                        );
                        item.setAttribute("aria-current", index === currentIndex ? "true" : "false");
                    });
                    if (positioningFrame) cancelAnimationFrame(positioningFrame);
                    positioningFrame = requestAnimationFrame(function () { centerCurrentCard("smooth"); });
                }

                if (previousButton) {
                    previousButton.addEventListener("click", function () {
                        currentIndex =
                            (currentIndex - 1 + cards.length) % cards.length;

                        updateCarousel();
                    });
                }

                if (nextButton) {
                    nextButton.addEventListener("click", function () {
                        currentIndex = (currentIndex + 1) % cards.length;
                        updateCarousel();
                    });
                }

                window.addEventListener("resize", updateCarousel);

                updateCarousel();
            }
        }

    }

    // Opens Museums immediately on hover; no opening timer is used.
    // Keyboard and touch controls stay available.
    const museumButton = document.getElementById("museumDropdownToggle");
    const museumDropdown = museumButton ? museumButton.closest(".nav-dropdown") : null;
    const museumMenu = document.getElementById("museumDropdownMenu");
    const mobileButton = document.getElementById("mobileMenuToggle");
    const mainNav = document.getElementById("mainNav");
    const hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    function setMuseumOpen(open) {
        if (!museumButton || !museumDropdown || !museumMenu) return;
        museumDropdown.classList.toggle("open", open);
        museumButton.setAttribute("aria-expanded", String(open));
        museumMenu.inert = !open;
    }

    if (museumButton && museumDropdown && museumMenu) {
        setMuseumOpen(false);
        museumDropdown.addEventListener("mouseenter", function () {
            if (hoverPointer.matches) setMuseumOpen(true);
        });
        museumDropdown.addEventListener("mouseleave", function () {
            if (hoverPointer.matches && !museumDropdown.contains(document.activeElement)) setMuseumOpen(false);
        });
        museumDropdown.addEventListener("focusin", function (event) {
            if (event.target !== museumButton) setMuseumOpen(true);
        });
        museumDropdown.addEventListener("focusout", function (event) {
            if (!museumDropdown.contains(event.relatedTarget)) setMuseumOpen(false);
        });
        museumButton.addEventListener("click", function (event) {
            // A mouse click keeps the hovered menu open; keyboard and touch can toggle it.
            if (hoverPointer.matches && event.detail > 0) setMuseumOpen(true);
            else setMuseumOpen(!museumDropdown.classList.contains("open"));
        });
        museumButton.addEventListener("keydown", function (event) {
            if (event.key === "ArrowDown") {
                event.preventDefault();
                setMuseumOpen(true);
                museumMenu.querySelector("a").focus();
            }
        });
        document.addEventListener("click", function (event) {
            if (!museumDropdown.contains(event.target)) setMuseumOpen(false);
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape" && museumDropdown.classList.contains("open")) {
                setMuseumOpen(false);
                if (museumDropdown.contains(document.activeElement)) museumButton.focus();
            }
        });
    }

    if (mobileButton && mainNav) {
        mobileButton.addEventListener("click", function () {
            const open = mainNav.classList.toggle("mobile-open");
            mobileButton.setAttribute("aria-expanded", String(open));
            if (!open) setMuseumOpen(false);
        });
    }
});



// Floating navigation: initialize only on the Home-controller modules opted in by Razor.
(function () {
    "use strict";
    function initializeFloatingNavigation() {
        const body = document.body;
        if (!body || !body.classList.contains("has-floating-nav")) return;
        const header = document.getElementById("siteHeader");
        const button = document.getElementById("floatingNavToggle");
        const panel = document.getElementById("floatingNavPanel");
        if (!header || !button || !panel || body.dataset.floatingNavReady === "glass-2") return;
        body.dataset.floatingNavReady = "glass-2";
        const museumButton = panel.querySelector("#floatingMuseumDropdownToggle");
        const museumMenu = panel.querySelector("#floatingMuseumDropdownMenu");
        const dropdown = museumButton ? museumButton.closest(".nav-dropdown") : null;
        const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
        let frame = null;
        let previousState = null;
        let open = false;
        let clearanceFrame = null;
        let hero = null;
        let heroObserver = null;
        let heroResizeObserver = null;
        const main = document.querySelector("main");
        const heroSelectors = {
            index: ".hero",
            home: ".hero",
            about: ".km-about-hero",
            biography: ".km-bio-panel",
            services: ".km-services-hero",
            contacts: ".km-contacts-hero",
            presidentialcarmuseum: ".pc-hero",
            quezonmemorialshrine: ".qms-hero",
            tahanannimanuellquezon: ".qh-hero",
            quezonheritagehousedetails: ".qh-figma-intro, .qh-ethics-section",
            quezonmemorialroom1: ".qr1-hero",
            quezonmemorialroom2: ".qr2-hero",
            bahaymodernismo: ".placeholder-page",
            tandangsorawomensmuseum: ".placeholder-page"
        };

        function findActiveHero() {
            if (!main) return null;
            const selector = heroSelectors[(body.dataset.navPage || "").toLowerCase()];
            function firstVisible(candidates) {
                return Array.from(candidates).find(function (element) {
                    return !element.closest("[hidden], [aria-hidden='true']")
                        && element.getClientRects().length > 0;
                }) || null;
            }
            return (selector && firstVisible(main.querySelectorAll(selector)))
                || firstVisible(main.querySelectorAll("[data-hero], .hero, .hero-section"))
                || firstVisible(main.querySelectorAll("section"));
        }

        function heroHasEnded() {
            // No fixed scroll distance: compare the active hero's actual boundary.
            return !!hero && !hero.closest("[hidden], [aria-hidden='true']")
                && hero.getBoundingClientRect().bottom <= 0;
        }

        function refreshHero() {
            const nextHero = findActiveHero();
            if (nextHero !== hero) {
                if (heroObserver) heroObserver.disconnect();
                if (heroResizeObserver) heroResizeObserver.disconnect();
                hero = nextHero;
                if (hero) {
                    if ("IntersectionObserver" in window) {
                        if (!heroObserver) heroObserver = new IntersectionObserver(scheduleUpdate, { threshold: 0 });
                        heroObserver.observe(hero);
                    }
                    if ("ResizeObserver" in window) {
                        if (!heroResizeObserver) heroResizeObserver = new ResizeObserver(scheduleUpdate);
                        heroResizeObserver.observe(hero);
                    }
                }
            }
            scheduleUpdate();
        }


        function updateClearance() {
            clearanceFrame = null;
            const clearance = open ? Math.max(96, Math.ceil(panel.getBoundingClientRect().bottom + 16)) : 96;
            body.style.setProperty("--km-floating-nav-clearance", clearance + "px");
        }
        function scheduleClearance() {
            if (clearanceFrame === null) clearanceFrame = window.requestAnimationFrame(updateClearance);
        }
        function isOutside(target) {
            return !panel.contains(target) && !button.contains(target);
        }

        // Apply the same active underline in the hero and floating navbar.
        const action = (body.dataset.navPage || "").toLowerCase();
        const current = action === "index" || action === "home" ? "home" : action;
        const isMuseumPage = (body.dataset.navController || "").toLowerCase() === "museums";
        [header, panel].forEach(function (container) {
            container.querySelectorAll(".main-nav > a").forEach(function (link) {
                const active = link.textContent.trim().toLowerCase() === current;
                link.classList.toggle("km-nav-current", active);
                if (isMuseumPage) {
                    const menu = container.querySelector(".nav-dropdown-toggle");
                    if (menu) menu.classList.add("km-nav-current");
                }
                if (active) link.setAttribute("aria-current", "page");
                else link.removeAttribute("aria-current");
            });
        });

        function setMuseumOpen(value) {
            if (!museumButton || !museumMenu || !dropdown) return;
            const expanded = value && open;
            dropdown.classList.toggle("open", expanded);
            museumButton.setAttribute("aria-expanded", String(expanded));
            museumMenu.inert = !expanded;
            scheduleClearance();
        }

        function setOpen(value, returnFocus) {
            open = value && body.classList.contains("is-nav-scrolled") && heroHasEnded();
            button.classList.toggle("is-open", open);
            panel.classList.toggle("is-open", open);
            body.classList.toggle("is-floating-nav-open", open);
            button.setAttribute("aria-expanded", String(open));
            button.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
            panel.inert = !open;
            panel.setAttribute("aria-hidden", String(!open));
            if (!open) setMuseumOpen(false);
            scheduleClearance();
            if (!open && returnFocus && heroHasEnded()) button.focus({ preventScroll: true });
        }

        function closeHeaderMenus() {
            const headerDropdown = header.querySelector(".nav-dropdown");
            const headerMuseumButton = header.querySelector("#museumDropdownToggle");
            const headerMuseumMenu = header.querySelector("#museumDropdownMenu");
            const mobileButton = header.querySelector("#mobileMenuToggle");
            const nav = header.querySelector("#mainNav");
            if (headerDropdown) headerDropdown.classList.remove("open");
            if (headerMuseumButton) headerMuseumButton.setAttribute("aria-expanded", "false");
            if (headerMuseumMenu) headerMuseumMenu.inert = true;
            if (mobileButton) mobileButton.setAttribute("aria-expanded", "false");
            if (nav) nav.classList.remove("mobile-open");
        }

        function update() {
            frame = null;
            const scrolled = heroHasEnded();
            if (scrolled === previousState) return;
            const headerHadFocus = header.contains(document.activeElement);
            const floatingHadFocus = document.activeElement === button || panel.contains(document.activeElement);
            body.classList.toggle("is-nav-scrolled", scrolled);
            header.inert = scrolled;
            header.setAttribute("aria-hidden", String(scrolled));
            button.inert = !scrolled;
            button.tabIndex = scrolled ? 0 : -1;
            button.setAttribute("aria-hidden", String(!scrolled));
            setOpen(false, false);
            if (scrolled) {
                closeHeaderMenus();
                if (headerHadFocus) button.focus({ preventScroll: true });
            } else if (floatingHadFocus) {
                const brand = header.querySelector(".brand");
                if (brand) brand.focus({ preventScroll: true });
            }
            previousState = scrolled;
        }
        function scheduleUpdate() {
            if (frame === null) frame = window.requestAnimationFrame(update);
        }

        button.addEventListener("click", function () { setOpen(!open, false); });
        document.addEventListener("pointerdown", function (event) {
            if (open && isOutside(event.target)) setOpen(false, false);
        });
        document.addEventListener("click", function (event) {
            if (open && isOutside(event.target)) {
                setOpen(false, panel.contains(document.activeElement));
            }
        });
        document.addEventListener("keydown", function (event) {
            if (event.key !== "Escape" || !open) return;
            event.preventDefault();
            setOpen(false, true);
        });
        panel.addEventListener("click", function (event) {
            if (event.target.closest("a")) setOpen(false, false);
        });

        if (museumButton && museumMenu && dropdown) {
            museumButton.addEventListener("click", function (event) {
                // Keep mouse hover and the clickable state in sync in the floating menu.
                if (hover.matches && event.detail > 0) setMuseumOpen(true);
                else setMuseumOpen(!dropdown.classList.contains("open"));
            });
            museumButton.addEventListener("keydown", function (event) {
                if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setMuseumOpen(true);
                    const first = museumMenu.querySelector("a");
                    if (first) first.focus({ preventScroll: true });
                }
            });
            dropdown.addEventListener("mouseenter", function () { if (hover.matches) setMuseumOpen(true); });
            dropdown.addEventListener("mouseleave", function () {
                if (hover.matches && !dropdown.contains(document.activeElement)) setMuseumOpen(false);
            });
            dropdown.addEventListener("focusin", function (event) {
                if (event.target !== museumButton) setMuseumOpen(true);
            });
            dropdown.addEventListener("focusout", function (event) {
                if (!dropdown.contains(event.relatedTarget)) setMuseumOpen(false);
            });
        }

        function checkFocusOutside() {
            window.setTimeout(function () {
                if (open && isOutside(document.activeElement)) setOpen(false, false);
            }, 0);
        }
        panel.addEventListener("focusout", checkFocusOutside);
        button.addEventListener("focusout", checkFocusOutside);
        window.addEventListener("resize", scheduleClearance, { passive: true });
        if ("ResizeObserver" in window) {
            const panelResize = new ResizeObserver(scheduleClearance);
            panelResize.observe(panel);
        }

        // A figure change replaces Biography's hero without reloading the page.
        const biography = document.getElementById("kmBiographyPage");
        if (biography) biography.addEventListener("km:biography-change", refreshHero);
        window.addEventListener("resize", refreshHero, { passive: true });
        window.addEventListener("load", refreshHero);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshHero);
        hero = findActiveHero();
        const initialHero = hero;
        hero = null;
        if (initialHero) refreshHero();
        button.hidden = false;
        panel.hidden = false;
        setOpen(false, false);
        update();
        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("pageshow", refreshHero);
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initializeFloatingNavigation, { once: true });
    } else initializeFloatingNavigation();
}());

/* Floating E-QC controls: preserve the existing passport/quiz buttons
   and measure their actual mobile height so the final content can scroll
   completely above the action bar. No new controls or handlers are created. */
(function () {
    "use strict";

    function initFloatingEqcClearance() {
        var body = document.body;
        if (!body || body.dataset.kmEqcClearanceReady === "1") return;
        body.dataset.kmEqcClearanceReady = "1";

        var bar = null;
        var resizeObserver = null;
        var raf = 0;

        function update() {
            raf = 0;
            var current = document.querySelector(".km-floating-actions");
            if (current !== bar) {
                if (resizeObserver) resizeObserver.disconnect();
                bar = current;
                if (bar && resizeObserver) resizeObserver.observe(bar);
            }
            body.classList.toggle("has-km-actionbar", !!bar);
            if (bar) {
                // Existing museum JS moves the action bar to body; keep
                // the same element so event delegation continues to work.
                if (bar.parentElement !== body) body.appendChild(bar);
                var height = Math.ceil(bar.getBoundingClientRect().height);
                if (height > 0) body.style.setProperty("--km-actionbar-height", height + "px");
            } else {
                body.style.removeProperty("--km-actionbar-height");
            }
            var headerMenu = document.querySelector(".site-header .main-nav.mobile-open");
            body.classList.toggle("km-header-menu-open", !!headerMenu);
        }
        function schedule() {
            if (!raf) raf = window.requestAnimationFrame(update);
        }

        if ("ResizeObserver" in window) resizeObserver = new ResizeObserver(schedule);
        if ("MutationObserver" in window) {
            var observer = new MutationObserver(function (records) {
                for (var i = 0; i < records.length; i++) {
                    if (records[i].addedNodes.length || records[i].removedNodes.length ||
                        records[i].attributeName === "class") {
                        schedule();
                        break;
                    }
                }
            });
            observer.observe(body, {
                subtree: true,
                childList: true,
                attributes: true,
                attributeFilter: ["class"]
            });
        }

        window.addEventListener("resize", schedule, { passive: true });
        window.addEventListener("orientationchange", schedule, { passive: true });
        schedule();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initFloatingEqcClearance, { once: true });
    } else initFloatingEqcClearance();
}());
