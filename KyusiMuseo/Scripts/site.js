
document.addEventListener("DOMContentLoaded", function () {
    // Homepage slideshow: auto-change, previous/next and pause
    const hero = document.getElementById("heroSlideshow");
    if (hero) {
        const slides = Array.from(hero.querySelectorAll(".hero-slide"));
        const status = document.getElementById("heroSlideStatus");
        const pause = document.getElementById("heroPause");
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let index = 0, paused = reduced, timer = null;
        function show(i) {
            index = (i + slides.length) % slides.length;
            slides.forEach(function (slide, n) {
                slide.classList.toggle("is-active", n === index);
                slide.setAttribute("aria-hidden", String(n !== index));
            });
            if (status) status.textContent = String(index + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
        }
        function start() {
            if (timer) clearInterval(timer);
            timer = null;
            if (!paused && !document.hidden && slides.length > 1) timer = setInterval(function () { show(index + 1); }, 5000);
        }
        const prev = document.getElementById("heroPrevious");
        const next = document.getElementById("heroNext");
        if (prev) prev.addEventListener("click", function () { show(index - 1); start(); });
        if (next) next.addEventListener("click", function () { show(index + 1); start(); });
        if (pause) pause.addEventListener("click", function () {
            paused = !paused;
            pause.textContent = paused ? "Play" : "Pause";
            pause.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
            start();
        });
        document.addEventListener("visibilitychange", start);
        if (reduced && pause) { pause.textContent = "Play"; pause.setAttribute("aria-label", "Play slideshow"); }
        show(0); start();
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

    // =====================================
    // MUSEUMS DROPDOWN
    // =====================================
    const museumButton = document.getElementById("museumDropdownToggle");
    const museumDropdown = museumButton
        ? museumButton.closest(".nav-dropdown")
        : null;

    if (museumButton && museumDropdown) {
        museumButton.addEventListener("click", function (event) {
            event.preventDefault();
            event.stopPropagation();

            const isOpen = museumDropdown.classList.toggle("open");

            museumButton.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });

        // Close dropdown when clicking outside
        document.addEventListener("click", function (event) {
            if (!museumDropdown.contains(event.target)) {
                museumDropdown.classList.remove("open");

                museumButton.setAttribute("aria-expanded", "false");
            }
        });

        // Close dropdown when pressing Escape
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                museumDropdown.classList.remove("open");

                museumButton.setAttribute("aria-expanded", "false");
            }
        });
    }

    // =====================================
    // MOBILE NAVIGATION
    // =====================================
    const mobileButton = document.getElementById("mobileMenuToggle");
    const mainNav = document.getElementById("mainNav");

    if (mobileButton && mainNav) {
        mobileButton.addEventListener("click", function () {
            const isOpen = mainNav.classList.toggle("mobile-open");

            mobileButton.setAttribute(
                "aria-expanded",
                String(isOpen)
            );
        });
    }
});

