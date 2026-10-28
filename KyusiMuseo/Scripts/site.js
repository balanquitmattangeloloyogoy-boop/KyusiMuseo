
document.addEventListener("DOMContentLoaded", function () {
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

            function updateCarousel() {
                currentIndex = Math.max(
                    0,
                    Math.min(currentIndex, cards.length - 1)
                );

                const card = cards[currentIndex];

                track.scrollTo({
                    left: card.offsetLeft - track.offsetLeft,
                    behavior: "smooth"
                });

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
                });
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
