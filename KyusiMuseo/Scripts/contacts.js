(function () {
    "use strict";

    var circleAddress = "Quezon Memorial Circle, Elliptical Rd, Diliman, Quezon City";
    var directory = {
        car: {
            title: "Presidential Car Museum", address: circleAddress,
            phoneLabel: "Phone", phone: "09194696987",
            emails: [{ value: "presidentialcarmuseum@gmail.com" }, { value: "pcm@nhcp.gov.ph" }],
            extraLabel: "Operating hours", extra: "Tue–Sun, 8:00 AM – 4:00 PM",
            map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3860.1009781109174!2d121.04849117487423!3d14.650208985842122!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b7d22284f8fd%3A0x76a218460d042f38!2sPresidential%20Car%20Museum!5e0!3m2!1sen!2sph!4v1795052617339!5m2!1sen!2sph"
        },
        modernismo: {
            title: "Bahay Modernismo", address: circleAddress,
            phoneLabel: "Contact Number", phone: "8988-4242 or +63 953 855 4169 (Viber Only)",
            emails: [{ value: "museum.qctd@quezoncity.gov.ph" }],
            extraLabel: "Facebook Page", extra: "https://www.facebook.com/Bahaymodernismo",
            social: "https://www.facebook.com/Bahaymodernismo",
            map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3860.1178604458105!2d121.04820747487372!3d14.64925038584294!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b7001d065bfd%3A0x7cc04351015277eb!2sBahay%20Modernismo!5e0!3m2!1sen!2sph!4v1795052641088!5m2!1sen!2sph"
        },
        heritage: {
            title: "Quezon Heritage House", address: circleAddress,
            phoneLabel: "Telephone", phone: "(02) 8988-4242, local 8841–8846", emails: [],
            extraLabel: "Operating hours", extra: "Tue–Sun, 9:00 AM – 4:00 PM",
            map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3860.1127074504457!2d121.04775487487328!3d14.649542985842363!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b70e8732290b%3A0xca13db1240c18f0d!2sQuezon%20Heritage%20House!5e0!3m2!1sen!2sph!4v1795052679887!5m2!1sen!2sph"
        },
        shrine: {
            title: "Quezon Memorial Shrine / Museo ni Manuel L. Quezon", address: circleAddress,
            phoneLabel: "Phone", phone: "0949 568 5918", mailLabel: "Mail (Institution)",
            emails: [{ value: "mmq@nhcp.gov.ph" }],
            extraLabel: "Operating hours", extra: "Tue–Sun, 8:00 AM – 4:00 PM",
            map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3860.091134573497!2d121.0456372748742!3d14.65076788584184!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b70e4e7facf7%3A0x55f0f125893076e1!2sQuezon%20Memorial%20Shrine!5e0!3m2!1sen!2sph!4v1795052702568!5m2!1sen!2sph"
        },
        tandang: {
            title: "Tandang Sora Women's Museum", address: "Banlat Road, Brgy. Tandang Sora, Quezon City",
            phoneLabel: "Contact Number", phone: "8988-4242 or +63 953 855 4169 (Viber Only)",
            emails: [{ value: "museum.qctd@quezoncity.gov.ph" }],
            extraLabel: "Facebook Page", extra: "https://www.facebook.com/tsorawomensmuseum",
            social: "https://www.facebook.com/tsorawomensmuseum",
            map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3859.5203311413675!2d121.04301507487477!3d14.68314158581317!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b7005b740bf3%3A0xf57c028539aa1027!2sTandang%20Sora%20Women's%20Museum!5e0!3m2!1sen!2sph!4v1795052725184!5m2!1sen!2sph"
        },
        tourism: {
            title: "QC Tourism & Promotions Department",
            address: "Quezon City M.I.C.E. Center Building, Quezon City Hall, Elliptical Road, Diliman, Quezon City",
            phoneLabel: "Telephone", phone: "8988-4242 local 7037",
            emails: [{ value: "qctd@quezoncity.gov.ph" }],
            extraLabel: "Social / Facebook", extra: "QC Tourism & Promotion",
            social: "https://www.facebook.com/QCTourismDepartment",
            map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3860.1597463711905!2d121.04642247487376!3d14.646871785845132!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b7b6660e5553%3A0xb3fa95e01a681d33!2sQuezon%20City%20Meeting%2C%20Incentives%2C%20Conferences%2C%20and%20Exhibitions%20(M.I.C.E.)%20Center!5e0!3m2!1sen!2sph!4v1795052748619!5m2!1sen!2sph"
        },
        kyusi: {
            title: "Kyusi Museo", address: "673 Quirino Hwy, Novaliches, Quezon City, Metro Manila",
            phoneLabel: "Phone", phone: "+63 987 264 54863",
            emails: [{ value: "kyusiMuseo@gmail.com" }],
            extraLabel: "Availability", extra: "Open 24/7 Online Digital Archive",
            map: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3859.2231982173066!2d121.02998717487472!3d14.699966185798191!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3397b0d899095555%3A0x523cb309be95e9a6!2sQuezon%20City%20University%20-%20Main!5e0!3m2!1sen!2sph!4v1795056509718!5m2!1sen!2sph"
        }
    };

    function initRepeatingReveals(page, motion) {
        var targets = Array.from(page.querySelectorAll("[data-km-contact-reveal]"));
        var observer = null;

        function visible(target, state) {
            target.classList.toggle("is-reveal-visible", state);
            target.classList.toggle("is-reveal-pending", !state);
        }

        function showAll() {
            targets.forEach(function (target) { visible(target, true); });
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
                        // Never unobserve: every exit resets the next entrance.
                        visible(entry.target, entry.isIntersecting);
                    });
                }, { threshold: 0 });
                targets.forEach(function (target) {
                    visible(target, false);
                    observer.observe(target);
                });
            } catch (error) {
                if (observer) observer.disconnect();
                observer = null;
                showAll();
            }
        }

        page.addEventListener("focusin", function (event) {
            var target = event.target.closest("[data-km-contact-reveal]");
            if (target && page.contains(target)) visible(target, true);
        });
        motion.addEventListener("change", configure);
        window.addEventListener("pageshow", function (event) {
            if (event.persisted) configure();
        });
        configure();
    }


    function initDirectory() {
        var root = document.getElementById("kmContactDirectory");
        if (!root || root.dataset.ready) return;
        root.dataset.ready = "true";
        var pills = Array.from(root.querySelectorAll("[data-directory-key]"));
        var frame = document.getElementById("kmDirectoryMap");
        var details = document.getElementById("kmDirectoryDetails");
        var summary = document.getElementById("kmDirectorySummary");
        var status = document.getElementById("kmDirectoryStatus");
        var selected = null;
        var requested = "car";
        var switchSerial = 0;
        var switchAnimations = [];
        var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        var panel = document.getElementById("kmDirectoryPanel");
        var page = document.getElementById("kmContactsPage");

        function externalLink(url, text) {
            var link = document.createElement("a");
            link.href = url;
            link.textContent = text;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            return link;
        }

        function render(key) {
            if (!Object.prototype.hasOwnProperty.call(directory, key)) return;
            var item = directory[key];
            var changed = selected !== key;
            selected = key;
            pills.forEach(function (pill) {
                var active = pill.dataset.directoryKey === key;
                pill.classList.toggle("is-selected", active);
                pill.setAttribute("aria-pressed", String(active));
            });

            document.getElementById("kmDirectoryTitle").textContent = item.title;
            document.getElementById("kmDirectoryAddress").textContent = item.address;
            document.getElementById("kmDirectoryPhoneRow").hidden = !item.phone;
            document.getElementById("kmDirectoryPhoneLabel").textContent = item.phoneLabel || "Phone";
            // Keep extensions exactly as Figma text rather than inventing a dial string.
            document.getElementById("kmDirectoryPhone").textContent = item.phone || "";

            var emailBox = document.getElementById("kmDirectoryEmails");
            emailBox.replaceChildren();
            document.getElementById("kmDirectoryMailRow").hidden = !item.emails.length;
            document.getElementById("kmDirectoryMailLabel").textContent = item.mailLabel || "Mail";
            item.emails.forEach(function (email) {
                var block = document.createElement("div");
                block.className = "km-directory-email";
                if (email.label) {
                    var label = document.createElement("span");
                    label.className = "km-directory-email-label";
                    label.textContent = email.label;
                    block.appendChild(label);
                }
                block.appendChild(externalLink("https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(email.value), email.value));
                emailBox.appendChild(block);
            });

            var extra = document.getElementById("kmDirectoryExtra");
            extra.replaceChildren();
            document.getElementById("kmDirectoryExtraRow").hidden = !item.extra;
            document.getElementById("kmDirectoryExtraLabel").textContent = item.extraLabel || "Operating hours";
            document.getElementById("kmDirectoryExtraIcon").setAttribute("href", item.social ? "#kmDirectoryIconFacebook" : "#kmDirectoryIconClock");
            if (item.social) extra.appendChild(externalLink(item.social, item.extra));
            else extra.textContent = item.extra || "";

            frame.title = "Google Map — " + item.title;
            if (frame.getAttribute("src") !== item.map) frame.setAttribute("src", item.map);
            details.open = true;
            summary.setAttribute("aria-expanded", "true");
            if (changed) status.textContent = "Showing contact details and map for " + item.title + ".";
        }

        function cancelSwitchAnimations() {
            switchAnimations.forEach(function (animation) { animation.cancel(); });
            switchAnimations = [];
        }

        async function select(key, immediate) {
            if (!Object.prototype.hasOwnProperty.call(directory, key)) return;
            requested = key;
            var serial = ++switchSerial;
            cancelSwitchAnimations();

            // Highlight the requested pill immediately, including during rapid clicks.
            pills.forEach(function (pill) {
                var active = pill.dataset.directoryKey === key;
                pill.classList.toggle("is-selected", active);
                pill.setAttribute("aria-pressed", String(active));
            });

            if (immediate || motion.matches || typeof details.animate !== "function" || key === selected) {
                render(key);
                panel.removeAttribute("aria-busy");
                return;
            }

            panel.setAttribute("aria-busy", "true");
            try {
                var oldHeight = panel.getBoundingClientRect().height;
                var fadeOut = details.animate([
                    { opacity: 1, transform: "translateY(0)" },
                    { opacity: 0, transform: "translateY(-8px)" }
                ], { duration: 130, easing: "ease-out", fill: "both" });
                switchAnimations.push(fadeOut);
                await fadeOut.finished;
                if (serial !== switchSerial) return;

                // Both map and text switch together after the old text fades out.
                render(key);
                var newHeight = panel.getBoundingClientRect().height;
                fadeOut.cancel();
                var fadeIn = details.animate([
                    { opacity: 0, transform: "translateY(10px)" },
                    { opacity: 1, transform: "translateY(0)" }
                ], { duration: 280, easing: "cubic-bezier(.22, 1, .36, 1)" });
                switchAnimations = [fadeIn];

                if (Math.abs(newHeight - oldHeight) > 1 && typeof panel.animate === "function") {
                    switchAnimations.push(panel.animate([
                        { height: oldHeight + "px" },
                        { height: newHeight + "px" }
                    ], { duration: 280, easing: "cubic-bezier(.22, 1, .36, 1)" }));
                }
                if (typeof frame.animate === "function") {
                    switchAnimations.push(frame.animate([
                        { opacity: .55 }, { opacity: 1 }
                    ], { duration: 320, easing: "ease-out" }));
                }

                await Promise.all(switchAnimations.map(function (animation) { return animation.finished; }));
            } catch (error) {
                // Cancellation is expected when another pill is clicked before completion.
                if (serial === switchSerial) {
                    cancelSwitchAnimations();
                    render(key);
                }
            } finally {
                if (serial === switchSerial) {
                    switchAnimations = [];
                    panel.removeAttribute("aria-busy");
                }
            }
        }


        pills.forEach(function (pill, index) {
            pill.addEventListener("click", function () { select(pill.dataset.directoryKey); });
            pill.addEventListener("keydown", function (event) {
                var next = index;
                if (event.key === "ArrowRight") next = (index + 1) % pills.length;
                else if (event.key === "ArrowLeft") next = (index - 1 + pills.length) % pills.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = pills.length - 1;
                else return;
                event.preventDefault();
                pills[next].focus();
                select(pills[next].dataset.directoryKey);
            });
        });

        details.addEventListener("toggle", function () {
            summary.setAttribute("aria-expanded", String(details.open));
        });
        motion.addEventListener("change", function () {
            // Finish any pending selection immediately when the motion preference changes.
            select(requested, true);
        });
        select("car", true);
        if (page) initRepeatingReveals(page, motion);
    }

    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initDirectory, { once: true });
    else initDirectory();
}());