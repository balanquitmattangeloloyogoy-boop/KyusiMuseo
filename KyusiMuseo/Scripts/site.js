
document.addEventListener("DOMContentLoaded", function () {
    // Hero: five museum images with clickable dots and automatic crossfade.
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

    // Museums dropdown: hover, keyboard and touch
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
        museumButton.addEventListener("click", function () {
            setMuseumOpen(!museumDropdown.classList.contains("open"));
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

// Floating navigation reused from Landing, scoped to the feature museum pages.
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
            bahaymodernismo: ".bm-hero",
            tandangsorawomensmuseum: ".ts-hero",
            tandangsoragroundfloor: ".ts-floor-entry",
            tandangsorasecondfloor: ".ts-floor-entry"
        };

        function findActiveHero() {
            if (!main) return null;
            // On floor pages, entering an exhibit replaces the floor overview.
            // Use the active exhibit hero so the floating control works in both views.
            const detail = main.querySelector("#ts-detail:not([hidden]) .ts-detail-hero");
            if (detail && detail.getClientRects().length) return detail;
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
            // The displayed floor exhibit can change without a full page load.
            const active = findActiveHero();
            return !!active && active.getBoundingClientRect().bottom <= 0;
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
        [header, panel].forEach(function (container) {
            container.querySelectorAll(".main-nav > a").forEach(function (link) {
                const active = link.textContent.trim().toLowerCase() === current;
                link.classList.toggle("km-nav-current", active);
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
            museumButton.addEventListener("click", function () {
                setMuseumOpen(!dropdown.classList.contains("open"));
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
