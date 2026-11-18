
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

