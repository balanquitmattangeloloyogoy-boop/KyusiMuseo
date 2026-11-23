// Upper Floor: story slides, mouse controls, and entrance animations.
// Keep these controls separate from the other page scripts.
(function () {
    'use strict';

    // Start all six photographs now and keep their decoded copies ready.
    var backgroundPreloads = [];
    function preloadBackgrounds() {
        var page = document.getElementById('qhUpperFloor');
        if (!page || page.dataset.photosStarted === 'yes') return;
        var photos = Array.prototype.slice.call(page.querySelectorAll('.qhuf-photo img'));
        if (!photos.length) return;
        page.dataset.photosStarted = 'yes';
        photos.forEach(function (photo, index) {
            // Report the exact failed address instead of silently hiding a missing file.
            photo.addEventListener('error', function () {
                console.error('[UpperFloor] Background did not load:', photo.currentSrc || photo.src);
            }, { once: true });
            if (photo.complete && photo.naturalWidth === 0) {
                console.error('[UpperFloor] Background did not load:', photo.currentSrc || photo.src);
            }
            var image = new Image();
            image.loading = 'eager';
            image.decoding = 'sync';
            image.fetchPriority = index === 0 ? 'high' : 'auto';
            image.src = photo.currentSrc || photo.src;
            backgroundPreloads.push(image);
            // Decode early without waiting to show the page or its controls.
            if (image.decode) image.decode().catch(function () {
                // A missing file must not stop the story controls from working.
            });
        });
    }
    preloadBackgrounds();

    // Stack chapters like curtains and soften only the card being covered.
    function setupCurtain(page, chapters, reduced) {
        if (!chapters.length) return;
        var frame = null;
        var needsMeasure = true;
        var listening = false;
        var height = window.innerHeight || document.documentElement.clientHeight;

        function reset() {
            chapters.forEach(function (chapter) {
                chapter.classList.remove('has-depth');
                chapter.style.removeProperty('--qhuf-depth-scale');
                chapter.style.removeProperty('--qhuf-depth-light');
                chapter.style.removeProperty('--qhuf-depth-blur');
            });
        }

        function paintCurtain() {
            frame = null;
            if (reduced.matches) return;
            if (needsMeasure) {
                height = window.innerHeight || document.documentElement.clientHeight;
                chapters.forEach(function (chapter) {
                    // A tall chapter scrolls far enough to show its final lines before pinning.
                    var fullHeight = chapter.offsetHeight;
                    chapter.style.setProperty('--qhuf-stick-top', String(Math.min(0, height - fullHeight)) + 'px');
                });
                page.style.setProperty('--qhuf-first-height', String(chapters[0].offsetHeight) + 'px');
                needsMeasure = false;
            }

            // Read positions together before changing the appearance of any panel.
            var tops = chapters.map(function (chapter) { return chapter.getBoundingClientRect().top; });
            chapters.forEach(function (chapter, index) {
                var progress = index + 1 < chapters.length
                    ? Math.max(0, Math.min(1, (height - tops[index + 1]) / Math.max(height, 1))) : 0;
                // Fully covered older cards need no costly blur until they return into view.
                var buried = index + 2 < chapters.length && tops[index + 2] <= 0;
                if (buried) progress = 0;
                chapter.classList.toggle('has-depth', progress > 0);
                chapter.style.setProperty('--qhuf-depth-scale', String(1 - 0.05 * progress));
                chapter.style.setProperty('--qhuf-depth-light', String(1 - 0.55 * progress));
                chapter.style.setProperty('--qhuf-depth-blur', String(6 * progress) + 'px');
            });
        }

        // Combine fast scroll events into one update for each animation frame.
        function queueCurtain() {
            if (reduced.matches || frame !== null) return;
            frame = window.requestAnimationFrame(paintCurtain);
        }
        function measureCurtain() { needsMeasure = true; queueCurtain(); }
        function applyMotionPreference() {
            if (frame !== null) window.cancelAnimationFrame(frame);
            frame = null;
            if (reduced.matches) {
                if (listening) window.removeEventListener('scroll', queueCurtain);
                listening = false;
                reset();
                return;
            }
            if (!listening) window.addEventListener('scroll', queueCurtain, { passive: true });
            listening = true;
            measureCurtain();
        }
        window.addEventListener('resize', measureCurtain, { passive: true });
        if ('ResizeObserver' in window) {
            var sizeObserver = new ResizeObserver(measureCurtain);
            chapters.forEach(function (chapter) { sizeObserver.observe(chapter); });
        }
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureCurtain);
        if (reduced.addEventListener) reduced.addEventListener('change', applyMotionPreference);
        else if (reduced.addListener) reduced.addListener(applyMotionPreference);
        applyMotionPreference();
    }

    // Prepare the Upper Floor controls.
    function setup() {
        // Find the Upper Floor page and avoid starting the controls twice.
        var page = document.getElementById('qhUpperFloor');
        if (!page || page.dataset.ready === 'yes') return;
        page.dataset.ready = 'yes';
        // Also start here if this script ran before the page markup was ready.
        preloadBackgrounds();
        // Respect visitors who prefer less animation.
        var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        // Find all chapters and remember how to line up their slides later.
        var chapters = Array.prototype.slice.call(page.querySelectorAll('.qhuf-chapter'));
        var rails = [];
        setupCurtain(page, chapters, reduced);

        // Keep a number between its smallest and largest allowed values.
        function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }

        // Give each chapter its own independent story slides.
        chapters.forEach(function (chapter) {
            // Find the visible story area and the stories inside it.
            var viewport = chapter.querySelector('.qhuf-viewport');
            var panels = Array.prototype.slice.call(chapter.querySelectorAll('.qhuf-panel'));
            if (!viewport || !panels.length) return;
            // Remember the current story, slide movement, and mouse position.
            var positions = [], active = 0, targetIndex = null;
            var motionFrame = 0, paintFrame = 0, pointer = null;
            var wheelSum = 0, lastWheel = -Infinity, lastStep = -Infinity;

            // Find the farthest point the stories can move sideways.
            function maximum() { return Math.max(0, viewport.scrollWidth - viewport.clientWidth); }
            // Record where each story starts.
            function measure() {
                var first = panels[0].getBoundingClientRect().left;
                positions = panels.map(function (panel) { return panel.getBoundingClientRect().left - first; });
            }
            // Find the story closest to the main reading position.
            function nearest(value) {
                var index = 0;
                positions.forEach(function (position, i) {
                    if (Math.abs(value - position) < Math.abs(value - positions[index])) index = i;
                });
                return index;
            }
            // STORY BRIGHTNESS: brighten the current story and dim the others.
            function paint() {
                paintFrame = 0;
                var left = viewport.scrollLeft;
                active = nearest(left);
                var step = positions.length > 1 ? positions[1] - positions[0] : 1;
                panels.forEach(function (panel, i) {
                    var brightness = .35 + .65 * clamp(1 - Math.abs(positions[i] - left) / step, 0, 1);
                    panel.style.setProperty('--panel-opacity', String(brightness));
                    panel.classList.toggle('is-active', i === active);
                    // Tell screen readers which story is currently selected.
                    if (i === active) panel.setAttribute('aria-current', 'true');
                    else panel.removeAttribute('aria-current');
                });
            }
            // Ask the browser to update the story brightness smoothly.
            function requestPaint() {
                if (!paintFrame) paintFrame = window.requestAnimationFrame(paint);
            }
            // Stop an older slide movement before starting another one.
            function stopMotion() {
                if (motionFrame) window.cancelAnimationFrame(motionFrame);
                motionFrame = 0;
                targetIndex = null;
                viewport.classList.remove('is-moving');
            }
            // SLIDE ANIMATION: move the selected story into reading position.
            function goTo(index, animate) {
                stopMotion();
                index = clamp(index, 0, panels.length - 1);
                var start = viewport.scrollLeft;
                var target = clamp(positions[index], 0, maximum());
                targetIndex = index;
                viewport.classList.add('is-moving');
                // Move immediately when animation is unnecessary or unwanted.
                if (!animate || reduced.matches || Math.abs(target - start) < 1) {
                    viewport.scrollLeft = target;
                    stopMotion();
                    paint();
                    return;
                }
                // Remember when the smooth slide movement begins.
                var started = performance.now();
                function tick(now) {
                    // 420 means the slide animation lasts 0.42 seconds.
                    var progress = clamp((now - started) / 420, 0, 1);
                    // Slow down gently as the story reaches its position.
                    var eased = 1 - Math.pow(1 - progress, 3);
                    viewport.scrollLeft = start + (target - start) * eased;
                    requestPaint();
                    if (progress < 1) motionFrame = window.requestAnimationFrame(tick);
                    else {
                        viewport.scrollLeft = target;
                        motionFrame = 0;
                        targetIndex = null;
                        viewport.classList.remove('is-moving');
                        paint();
                    }
                }
                motionFrame = window.requestAnimationFrame(tick);
            }

            // Set the starting positions and highlight the first story.
            measure();
            viewport.classList.toggle('is-static', panels.length === 1);
            paint();
            // Refresh story brightness whenever the stories move sideways.
            viewport.addEventListener('scroll', requestPaint, { passive: true });

            // MOUSE WHEEL: move forward or backward through the stories.
            viewport.addEventListener('wheel', function (event) {
                if (event.ctrlKey || event.metaKey || event.altKey || panels.length < 2 || pointer) return;
                // Let the browser handle sideways trackpad scrolling normally.
                if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
                    stopMotion();
                    return;
                }
                var delta = event.deltaY;
                if (!delta) return;
                var direction = Math.sign(delta);
                var left = viewport.scrollLeft;
                // At either end, let the visitor scroll up or down the page.
                if ((direction < 0 && left <= 1) || (direction > 0 && left >= maximum() - 1)) return;
                event.preventDefault();
                var now = performance.now();
                if (now - lastWheel > 160 || Math.sign(wheelSum) !== direction) wheelSum = 0;
                lastWheel = now;
                // Leave a short pause so one wheel movement does not skip stories.
                if (now - lastStep < 460) return;
                wheelSum += delta * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientWidth : 1);
                if (Math.abs(wheelSum) < 36) return;
                var current = targetIndex === null ? nearest(left) : targetIndex;
                lastStep = now;
                wheelSum = 0;
                goTo(current + direction, true);
            }, { passive: false });

            // MOUSE DRAG START: remember where the mouse and stories begin.
            // Touch swiping is handled by the browser and the stylesheet.
            viewport.addEventListener('pointerdown', function (event) {
                if (event.pointerType !== 'mouse' || event.button !== 0 || panels.length < 2) return;
                viewport.classList.add('is-dragging');
                stopMotion();
                event.preventDefault();
                viewport.focus({ preventScroll: true });
                pointer = {
                    id: event.pointerId, x: event.clientX, left: viewport.scrollLeft,
                    lastLeft: viewport.scrollLeft, time: performance.now(), velocity: 0
                };
                viewport.setPointerCapture(event.pointerId);
            });
            // MOUSE DRAG MOVEMENT: make the stories follow the mouse.
            viewport.addEventListener('pointermove', function (event) {
                if (!pointer || event.pointerId !== pointer.id) return;
                event.preventDefault();
                var next = clamp(pointer.left - (event.clientX - pointer.x), 0, maximum());
                var now = performance.now();
                var elapsed = Math.max(1, now - pointer.time);
                pointer.velocity = .5 * pointer.velocity + .5 * (next - pointer.lastLeft) / elapsed;
                pointer.lastLeft = next;
                pointer.time = now;
                viewport.scrollLeft = next;
                requestPaint();
            });
            // MOUSE DRAG END: settle neatly on a story after releasing the mouse.
            function finishDrag(event, cancelled) {
                if (!pointer || event.pointerId !== pointer.id) return;
                var drag = pointer;
                pointer = null;
                if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
                var distance = viewport.scrollLeft - drag.left;
                var velocity = performance.now() - drag.time > 100 ? 0 : drag.velocity;
                var index = nearest(viewport.scrollLeft + (cancelled ? 0 : velocity * 140));
                var origin = nearest(drag.left);
                if (!cancelled && index === origin && Math.abs(distance) > 64) index += Math.sign(distance);
                goTo(index, true);
                viewport.classList.remove('is-dragging');
            }
            // Finish safely whether dragging ends normally or is interrupted.
            viewport.addEventListener('pointerup', function (event) { finishDrag(event, false); });
            viewport.addEventListener('pointercancel', function (event) { finishDrag(event, true); });
            viewport.addEventListener('lostpointercapture', function (event) { finishDrag(event, true); });

            // KEYBOARD: Left/Right changes stories; Home/End jumps to either end.
            // These keys work when the story area is selected.
            viewport.addEventListener('keydown', function (event) {
                if (event.target !== viewport || event.ctrlKey || event.metaKey || event.altKey || pointer) return;
                var current = targetIndex === null ? nearest(viewport.scrollLeft) : targetIndex;
                var next;
                if (event.key === 'ArrowRight') next = current + 1;
                else if (event.key === 'ArrowLeft') next = current - 1;
                else if (event.key === 'Home') next = 0;
                else if (event.key === 'End') next = panels.length - 1;
                else return;
                event.preventDefault();
                goTo(next, true);
            });

            // Keep the selected story lined up after the available space changes.
            rails.push(function () {
                var index = targetIndex === null ? active : targetIndex;
                if (pointer) return;
                measure();
                goTo(index, false);
            });
        });

        // WINDOW RESIZE: line up the stories again when the window size changes.
        var resizeTimer;
        function realign() { rails.forEach(function (resize) { resize(); }); }
        window.addEventListener('resize', function () {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(realign, 120);
        }, { passive: true });
        // Check the positions again after the page fonts finish loading.
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(realign);

        // SCROLL ENTRANCE ANIMATION: reveal chapters as they come into view.
        // The stylesheet creates the fade and gentle upward movement.
        if ('IntersectionObserver' in window && !reduced.matches) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    // Remove the visible state off-screen so the animation can replay.
                    entry.target.classList.toggle('is-visible', entry.isIntersecting);
                });
            }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });
            page.classList.add('is-enhanced');
            chapters.forEach(function (chapter) { observer.observe(chapter); });
        } else {
            // Keep every chapter visible when entrance animations are not used.
            chapters.forEach(function (chapter) { chapter.classList.add('is-visible'); });
        }
    }

    // Start when the page is ready.
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup);
    else setup();
})();
