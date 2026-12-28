// ATHI Portfolio — Single Forest World, River-Flow Scroll & Forest Ambience
document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    if (prefersReducedMotion) {
        document.querySelectorAll(".water-svg-defs animate").forEach((anim) => {
            anim.remove();
        });
    }

    // ---------------------------------------------------------
    // 1. Scroll-triggered calm entrance animations (deep-jump safe)
    // ---------------------------------------------------------
    const revealElements = Array.from(document.querySelectorAll(".reveal"));
    let revealObserver = null;

    const markVisible = (el) => {
        if (!el.classList.contains("is-visible")) {
            el.classList.add("is-visible");
            if (revealObserver) revealObserver.unobserve(el);
        }
    };

    const revealPassedElements = () => {
        const triggerLine = window.innerHeight - 24;
        revealElements.forEach((el) => {
            if (el.classList.contains("is-visible")) return;
            const rect = el.getBoundingClientRect();
            // Reveals both elements currently visible and any skipped above during deep jumps
            if (rect.top <= triggerLine) {
                markVisible(el);
            }
        });
    };

    if (revealElements.length) {
        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            revealElements.forEach((el) => el.classList.add("is-visible"));
        } else {
            document.documentElement.classList.add("js-reveal-ready");

            revealObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            markVisible(entry.target);
                        }
                    });
                },
                {
                    threshold: 0.12,
                    rootMargin: "0px 0px -28px 0px",
                }
            );

            revealElements.forEach((el) => revealObserver.observe(el));
        }
    }

    // ---------------------------------------------------------
    // 2. River-Flow Scroll Physics, Header Transition & Active Nav
    // ---------------------------------------------------------
    const header = document.querySelector("header");
    const hero = document.querySelector(".hero");
    const navLinks = Array.from(
        document.querySelectorAll(".nav-links a[href^='#']")
    );
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    const progressVine = document.createElement("div");
    progressVine.className = "scroll-progress";
    progressVine.setAttribute("aria-hidden", "true");
    document.body.appendChild(progressVine);

    const getMaxScroll = () =>
        Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const updateUI = (currentScrollY) => {
        const maxScroll = getMaxScroll();
        const rawScroll = window.scrollY;
        const progress =
            maxScroll > 0 ? Math.min(Math.max(rawScroll / maxScroll, 0), 1) : 0;

        progressVine.style.transform = `scaleX(${progress.toFixed(4)})`;

        if (header) {
            header.classList.toggle("scrolled", rawScroll > 48);
        }

        // Smooth river-flow drift for the single continuous forest background
        if (!prefersReducedMotion) {
            const smoothProgress =
                maxScroll > 0
                    ? Math.min(Math.max(currentScrollY / maxScroll, 0), 1)
                    : 0;
            const riverDrift = smoothProgress * 46;
            const heroOffset = Math.min(currentScrollY, window.innerHeight);

            document.documentElement.style.setProperty(
                "--river-progress",
                smoothProgress.toFixed(4)
            );
            document.documentElement.style.setProperty(
                "--river-drift",
                `${riverDrift.toFixed(2)}px`
            );
            document.documentElement.style.setProperty(
                "--hero-scroll",
                `${heroOffset.toFixed(1)}px`
            );
        }

        // Ensure skipped sections reveal on deep anchor jumps
        revealPassedElements();

        // Active section tracking (guarantees CONTACT highlights near bottom)
        if (sections.length) {
            const atBottom =
                rawScroll + window.innerHeight >=
                document.documentElement.scrollHeight - 48;

            let currentId = sections[0].id;
            if (atBottom) {
                currentId = sections[sections.length - 1].id;
            } else {
                const headerOffset = header ? header.offsetHeight : 68;
                const marker = rawScroll + headerOffset + window.innerHeight * 0.24;
                for (const sec of sections) {
                    const secTop = sec.getBoundingClientRect().top + rawScroll;
                    if (secTop <= marker) {
                        currentId = sec.id;
                    }
                }
            }

            navLinks.forEach((link) => {
                const isActive = link.getAttribute("href") === `#${currentId}`;
                link.classList.toggle("active", isActive);
            });
        }
    };

    // Soft lerped river-drift animation loop (settles to idle when calm)
    let smoothY = window.scrollY;
    let driftRaf = null;

    const tickRiverDrift = () => {
        const targetY = window.scrollY;
        const delta = targetY - smoothY;
        smoothY += delta * 0.085;

        if (Math.abs(delta) < 0.35) {
            smoothY = targetY;
            updateUI(smoothY);
            driftRaf = null;
            return;
        }

        updateUI(smoothY);
        driftRaf = window.requestAnimationFrame(tickRiverDrift);
    };

    const scheduleRiverDrift = () => {
        if (prefersReducedMotion) {
            updateUI(window.scrollY);
            return;
        }
        if (!driftRaf) {
            driftRaf = window.requestAnimationFrame(tickRiverDrift);
        }
    };

    // Smooth river-flow anchor gliding for navigation links & hero button
    let anchorRaf = null;
    const cancelAnchorGlide = () => {
        if (anchorRaf) {
            window.cancelAnimationFrame(anchorRaf);
            anchorRaf = null;
        }
    };

    // Gentle ease-in-out cubic/sine blend reminiscent of flowing water
    const riverEase = (t) =>
        t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const scrollToInstant = (y) => {
        window.scrollTo({ top: y, behavior: "instant" });
    };

    const glideToTarget = (targetY) => {
        cancelAnchorGlide();
        const clampedTarget = Math.min(Math.max(0, targetY), getMaxScroll());

        if (prefersReducedMotion) {
            scrollToInstant(clampedTarget);
            return;
        }

        const startY = window.scrollY;
        const distance = clampedTarget - startY;
        if (Math.abs(distance) < 2) return;

        const duration = Math.min(1350, Math.max(700, Math.abs(distance) * 0.65));
        const startTime = performance.now();

        const step = (now) => {
            const elapsed = now - startTime;
            const t = Math.min(elapsed / duration, 1);
            const eased = riverEase(t);

            scrollToInstant(startY + distance * eased);
            if (t < 1) {
                anchorRaf = window.requestAnimationFrame(step);
            } else {
                anchorRaf = null;
            }
        };

        anchorRaf = window.requestAnimationFrame(step);
    };

    document.querySelectorAll("a[href^='#']").forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
            const href = anchor.getAttribute("href");
            if (!href || href === "#") return;
            const target = document.querySelector(href);
            if (!target) return;

            event.preventDefault();
            const headerOffset = href === "#home" ? 0 : (header ? header.offsetHeight + 4 : 76);
            const targetY =
                target.getBoundingClientRect().top + window.scrollY - headerOffset;
            glideToTarget(targetY);
            if (history.replaceState) {
                history.replaceState(null, "", href);
            }
        });
    });

    // Subtle damped river-current smoothing for desktop mouse wheel
    let wheelTarget = window.scrollY;
    let wheelRaf = null;

    const cancelWheelGlide = () => {
        if (wheelRaf) {
            window.cancelAnimationFrame(wheelRaf);
            wheelRaf = null;
        }
        wheelTarget = window.scrollY;
    };

    const tickWheelFlow = () => {
        const current = window.scrollY;
        const diff = wheelTarget - current;

        if (Math.abs(diff) < 0.6) {
            scrollToInstant(wheelTarget);
            wheelRaf = null;
            return;
        }

        scrollToInstant(current + diff * 0.11);
        wheelRaf = window.requestAnimationFrame(tickWheelFlow);
    };

    if (isFinePointer && !prefersReducedMotion) {
        window.addEventListener(
            "wheel",
            (event) => {
                if (event.ctrlKey || event.metaKey || event.defaultPrevented) return;
                // Keep native horizontal scrolling untouched
                if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

                cancelAnchorGlide();

                // Normalize line/page wheel deltas to pixels
                let deltaY = event.deltaY;
                if (event.deltaMode === 1) deltaY *= 32;
                else if (event.deltaMode === 2) deltaY *= window.innerHeight;

                // Sync if user moved via scrollbar or keyboard since last wheel
                if (!wheelRaf && Math.abs(wheelTarget - window.scrollY) > 6) {
                    wheelTarget = window.scrollY;
                }

                const maxScroll = getMaxScroll();
                const nextTarget = Math.min(Math.max(0, wheelTarget + deltaY * 0.92), maxScroll);

                // Allow native overscroll/edge behavior when already at top/bottom
                if (
                    (window.scrollY <= 0 && deltaY < 0) ||
                    (window.scrollY >= maxScroll && deltaY > 0)
                ) {
                    return;
                }

                event.preventDefault();
                wheelTarget = nextTarget;
                if (!wheelRaf) {
                    wheelRaf = window.requestAnimationFrame(tickWheelFlow);
                }
            },
            { passive: false }
        );
    }

    // Cancel any programmatic glide if user touches or uses keyboard scrolling
    window.addEventListener(
        "touchstart",
        () => {
            cancelAnchorGlide();
            cancelWheelGlide();
        },
        { passive: true }
    );
    window.addEventListener("keydown", (event) => {
        if (
            ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(
                event.key
            )
        ) {
            cancelAnchorGlide();
            cancelWheelGlide();
        }
    });

    // Subtle river water-light ripple trail while scrolling by touch
    if (!prefersReducedMotion) {
        let lastRippleTime = 0;
        window.addEventListener(
            "touchmove",
            (event) => {
                const now = performance.now();
                if (now - lastRippleTime < 170) return;
                const touch = event.touches && event.touches[0];
                if (!touch) return;
                lastRippleTime = now;

                const ripple = document.createElement("span");
                ripple.className = "river-ripple";
                const size = 56 + Math.random() * 44;
                ripple.style.width = `${size.toFixed(0)}px`;
                ripple.style.height = `${size.toFixed(0)}px`;
                ripple.style.left = `${touch.clientX}px`;
                ripple.style.top = `${touch.clientY}px`;
                document.body.appendChild(ripple);
                ripple.addEventListener("animationend", () => ripple.remove(), {
                    once: true,
                });
            },
            { passive: true }
        );
    }

    updateUI(window.scrollY);
    window.addEventListener("scroll", scheduleRiverDrift, { passive: true });
    window.addEventListener("resize", () => updateUI(window.scrollY), {
        passive: true,
    });

    // ---------------------------------------------------------
    // 3. Calm Hero Atmosphere (Sunlight Motes, Leaves, Grass & Birds)
    // ---------------------------------------------------------
    if (hero && !prefersReducedMotion) {
        const ambientLayer = document.createElement("div");
        ambientLayer.className = "nature-ambient";
        ambientLayer.setAttribute("aria-hidden", "true");

        // Warm golden dust & sunlight motes drifting diagonally through the forest beams
        const moteCount = window.innerWidth < 640 ? 12 : 22;
        for (let i = 0; i < moteCount; i++) {
            const mote = document.createElement("span");
            mote.className = "sun-mote";
            const size = 2.5 + Math.random() * 5.5;
            mote.style.width = `${size.toFixed(1)}px`;
            mote.style.height = `${size.toFixed(1)}px`;
            mote.style.left = `${(16 + Math.random() * 68).toFixed(1)}%`;
            mote.style.top = `${(18 + Math.random() * 62).toFixed(1)}%`;
            mote.style.setProperty("--duration", `${(14 + Math.random() * 14).toFixed(1)}s`);
            mote.style.setProperty("--delay", `${(-Math.random() * 18).toFixed(1)}s`);
            mote.style.setProperty("--drift-x", `${(18 + Math.random() * 54).toFixed(1)}px`);
            mote.style.setProperty("--max-opacity", `${(0.3 + Math.random() * 0.45).toFixed(2)}`);
            ambientLayer.appendChild(mote);
        }

        // Soft warm valley mist drifting gently over the clearing
        const valleyMist = document.createElement("span");
        valleyMist.className = "valley-mist";
        ambientLayer.appendChild(valleyMist);

        // Delicate drifting leaves
        const leafCount = window.innerWidth < 640 ? 3 : 5;
        const leafSvg = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z"/></svg>`;
        for (let i = 0; i < leafCount; i++) {
            const leaf = document.createElement("span");
            leaf.className = "floating-leaf";
            leaf.style.left = `${(10 + Math.random() * 82).toFixed(1)}%`;
            leaf.style.setProperty("--size", `${(14 + Math.random() * 10).toFixed(0)}px`);
            leaf.style.setProperty("--duration", `${(22 + Math.random() * 16).toFixed(1)}s`);
            leaf.style.setProperty("--delay", `${(-Math.random() * 24).toFixed(1)}s`);
            leaf.style.setProperty("--sway", `${(28 + Math.random() * 44).toFixed(0)}px`);
            leaf.innerHTML = leafSvg;
            ambientLayer.appendChild(leaf);
        }

        // Gentle swaying forest meadow grass blades along the bottom edge
        const grassLayer = document.createElement("div");
        grassLayer.className = "grass-horizon";
        const bladeCount = window.innerWidth < 640 ? 28 : 54;
        for (let i = 0; i < bladeCount; i++) {
            const blade = document.createElement("span");
            blade.className = "grass-blade";
            const leftPct = (i / bladeCount) * 102 + (-1 + Math.random() * 2);
            const heightPx = 28 + Math.random() * 68;
            const widthPx = 2 + Math.random() * 2.5;
            const leanDeg = 2 + Math.random() * 10;
            const swayDeg = 6 + Math.random() * 11;
            const tipColors = [
                "rgba(182, 198, 122, 0.62)",
                "rgba(222, 196, 134, 0.48)",
                "rgba(142, 178, 114, 0.56)",
            ];
            blade.style.left = `${leftPct.toFixed(1)}%`;
            blade.style.setProperty("--blade-h", `${heightPx.toFixed(0)}px`);
            blade.style.setProperty("--blade-w", `${widthPx.toFixed(1)}px`);
            blade.style.setProperty("--blade-lean", `${leanDeg.toFixed(1)}deg`);
            blade.style.setProperty("--blade-sway", `${swayDeg.toFixed(1)}deg`);
            blade.style.setProperty("--blade-dur", `${(5.5 + Math.random() * 4.5).toFixed(1)}s`);
            blade.style.setProperty("--blade-delay", `${(-Math.random() * 8).toFixed(1)}s`);
            blade.style.setProperty("--blade-tip", tipColors[i % tipColors.length]);
            grassLayer.appendChild(blade);
        }
        ambientLayer.appendChild(grassLayer);

        // Distant birds gliding peacefully as warm sunlit silhouettes
        const birdSvg = `<svg viewBox="0 0 64 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="bird-wing-left" d="M32 19C26 10 16 7 4 12"/>
            <path class="bird-wing-right" d="M32 19C38 10 48 7 60 12"/>
        </svg>`;
        const birdConfigs = [
            { y: 20, size: 26, duration: 30, delay: -6, flap: 1.5, opacity: 0.68, arc1: -14, arc2: 8, arc3: -10, color: "rgba(248, 226, 178, 0.72)" },
            { y: 24, size: 20, duration: 30, delay: -7.8, flap: 1.3, opacity: 0.56, arc1: -10, arc2: 12, arc3: -8, color: "rgba(242, 214, 152, 0.64)" },
            { y: 28, size: 15, duration: 34, delay: -9.5, flap: 1.15, opacity: 0.45, arc1: -8, arc2: 6, arc3: -12, color: "rgba(232, 198, 130, 0.56)" },
            { y: 33, size: 22, duration: 38, delay: -21, flap: 1.65, opacity: 0.54, arc1: -18, arc2: 4, arc3: -14, color: "rgba(246, 222, 170, 0.62)" },
            { y: 15, size: 14, duration: 44, delay: -15, flap: 1.35, opacity: 0.4, arc1: -6, arc2: 10, arc3: -6, color: "rgba(238, 210, 148, 0.5)" },
        ];
        const visibleBirds = window.innerWidth < 640 ? birdConfigs.slice(0, 3) : birdConfigs;
        visibleBirds.forEach((cfg) => {
            const bird = document.createElement("span");
            bird.className = "flying-bird";
            bird.style.setProperty("--bird-y", `${cfg.y}%`);
            bird.style.setProperty("--bird-size", `${cfg.size}px`);
            bird.style.setProperty("--bird-duration", `${cfg.duration}s`);
            bird.style.setProperty("--bird-delay", `${cfg.delay}s`);
            bird.style.setProperty("--flap-speed", `${cfg.flap}s`);
            bird.style.setProperty("--bird-opacity", `${cfg.opacity}`);
            bird.style.setProperty("--bird-arc-1", `${cfg.arc1}px`);
            bird.style.setProperty("--bird-arc-2", `${cfg.arc2}px`);
            bird.style.setProperty("--bird-arc-3", `${cfg.arc3}px`);
            bird.style.setProperty("--bird-color", cfg.color);
            bird.innerHTML = birdSvg;
            ambientLayer.appendChild(bird);
        });

        hero.appendChild(ambientLayer);

        // Gentle breeze light halo & subtle depth parallax on desktop
        if (isFinePointer) {
            const breezeGlow = document.createElement("div");
            breezeGlow.className = "hero-breeze-glow";
            breezeGlow.setAttribute("aria-hidden", "true");
            hero.appendChild(breezeGlow);

            let pointerRaf = null;
            document.addEventListener(
                "pointermove",
                (event) => {
                    if (pointerRaf) return;
                    pointerRaf = window.requestAnimationFrame(() => {
                        const rect = hero.getBoundingClientRect();
                        if (event.clientY <= rect.bottom && event.clientY >= rect.top) {
                            breezeGlow.style.left = `${event.clientX - rect.left}px`;
                            breezeGlow.style.top = `${event.clientY - rect.top}px`;
                        }

                        const normX = (event.clientX / window.innerWidth - 0.5) * 16;
                        const normY = (event.clientY / window.innerHeight - 0.5) * 12;
                        document.documentElement.style.setProperty(
                            "--breeze-x",
                            `${normX.toFixed(1)}px`
                        );
                        document.documentElement.style.setProperty(
                            "--breeze-y",
                            `${normY.toFixed(1)}px`
                        );

                        pointerRaf = null;
                    });
                },
                { passive: true }
            );

            document.addEventListener("pointerleave", () => {
                document.documentElement.style.setProperty("--breeze-x", "0px");
                document.documentElement.style.setProperty("--breeze-y", "0px");
            });
        }
    }

    // ---------------------------------------------------------
    // 4. Tactile Dewdrop / Water-Ripple Touch & Click Feedback
    // ---------------------------------------------------------
    const rippleTargets = document.querySelectorAll(
        ".hero-btn, .skill-card, .education-card, .achievement-card, .about-linkedin, .featured-project-card, .contact-card, .copy-email-btn, .send-email-btn"
    );

    if (!prefersReducedMotion) {
        rippleTargets.forEach((target) => {
            target.classList.add("touch-ripple-host");

            target.addEventListener("pointerdown", (event) => {
                if (
                    target.classList.contains("contact-card") &&
                    event.target.closest(".copy-email-btn, .send-email-btn, .contact-email")
                ) {
                    return;
                }
                const rect = target.getBoundingClientRect();
                const diameter = Math.max(rect.width, rect.height) * 1.45;
                const ripple = document.createElement("span");
                ripple.className = "dew-ripple";
                ripple.style.width = `${diameter}px`;
                ripple.style.height = `${diameter}px`;
                ripple.style.left = `${event.clientX - rect.left}px`;
                ripple.style.top = `${event.clientY - rect.top}px`;

                target.appendChild(ripple);
                ripple.addEventListener("animationend", () => ripple.remove(), {
                    once: true,
                });
            });
        });
    }

    // ---------------------------------------------------------
    // 5. Procedural Forest Ambience Audio Engine (Web Audio API)
    //    Gentle pine breeze + calm river brook + distant birdsong
    // ---------------------------------------------------------
    const ambienceBtn = document.getElementById("ambience-toggle");
    if (ambienceBtn) {
        const ambienceLabel = ambienceBtn.querySelector(".ambience-label");
        let audioCtx = null;
        let masterGain = null;
        let birdBus = null;
        let birdTimer = null;
        let isPlaying = false;
        let stopTimeout = null;

        const createNoiseBuffer = (ctx, durationSec, type = "pink") => {
            const sampleRate = ctx.sampleRate;
            const frameCount = Math.floor(sampleRate * durationSec);
            const buffer = ctx.createBuffer(2, frameCount, sampleRate);

            for (let ch = 0; ch < 2; ch++) {
                const output = buffer.getChannelData(ch);
                let b0 = 0,
                    b1 = 0,
                    b2 = 0,
                    b3 = 0,
                    b4 = 0,
                    b5 = 0,
                    b6 = 0;
                let lastOut = 0;

                for (let i = 0; i < frameCount; i++) {
                    const white = Math.random() * 2 - 1;
                    if (type === "brown") {
                        output[i] = (lastOut + 0.02 * white) / 1.02;
                        lastOut = output[i];
                        output[i] *= 2.4;
                    } else {
                        // Paul Kellet's warm pink noise approximation
                        b0 = 0.99886 * b0 + white * 0.0555179;
                        b1 = 0.99332 * b1 + white * 0.0750759;
                        b2 = 0.96900 * b2 + white * 0.1538520;
                        b3 = 0.86650 * b3 + white * 0.3104856;
                        b4 = 0.55000 * b4 + white * 0.5329522;
                        b5 = -0.7616 * b5 - white * 0.0168980;
                        output[i] =
                            (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
                        b6 = white * 0.115926;
                    }
                }
            }
            return buffer;
        };

        const initAudioGraph = () => {
            const AudioContextClass =
                window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return false;

            audioCtx = new AudioContextClass();
            masterGain = audioCtx.createGain();
            masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
            masterGain.connect(audioCtx.destination);

            // Layer A: Soft wind breathing through pine canopy
            const windBuffer = createNoiseBuffer(audioCtx, 6, "pink");
            const windSource = audioCtx.createBufferSource();
            windSource.buffer = windBuffer;
            windSource.loop = true;

            const windFilter = audioCtx.createBiquadFilter();
            windFilter.type = "lowpass";
            windFilter.frequency.setValueAtTime(420, audioCtx.currentTime);
            windFilter.Q.setValueAtTime(0.7, audioCtx.currentTime);

            const windLfo = audioCtx.createOscillator();
            windLfo.type = "sine";
            windLfo.frequency.setValueAtTime(0.085, audioCtx.currentTime);
            const windLfoGain = audioCtx.createGain();
            windLfoGain.gain.setValueAtTime(190, audioCtx.currentTime);
            windLfo.connect(windLfoGain);
            windLfoGain.connect(windFilter.frequency);

            const windGain = audioCtx.createGain();
            windGain.gain.setValueAtTime(0.42, audioCtx.currentTime);

            windSource.connect(windFilter);
            windFilter.connect(windGain);
            windGain.connect(masterGain);

            // Layer B: Calm forest river brook shimmer
            const streamBuffer = createNoiseBuffer(audioCtx, 5, "brown");
            const streamSource = audioCtx.createBufferSource();
            streamSource.buffer = streamBuffer;
            streamSource.loop = true;

            const streamBodyFilter = audioCtx.createBiquadFilter();
            streamBodyFilter.type = "bandpass";
            streamBodyFilter.frequency.setValueAtTime(260, audioCtx.currentTime);
            streamBodyFilter.Q.setValueAtTime(0.65, audioCtx.currentTime);

            const streamBodyGain = audioCtx.createGain();
            streamBodyGain.gain.setValueAtTime(0.16, audioCtx.currentTime);

            const shimmerSource = audioCtx.createBufferSource();
            shimmerSource.buffer = windBuffer;
            shimmerSource.loop = true;

            const shimmerFilter = audioCtx.createBiquadFilter();
            shimmerFilter.type = "bandpass";
            shimmerFilter.frequency.setValueAtTime(980, audioCtx.currentTime);
            shimmerFilter.Q.setValueAtTime(1.1, audioCtx.currentTime);

            const shimmerLfo = audioCtx.createOscillator();
            shimmerLfo.type = "sine";
            shimmerLfo.frequency.setValueAtTime(0.17, audioCtx.currentTime);
            const shimmerLfoGain = audioCtx.createGain();
            shimmerLfoGain.gain.setValueAtTime(260, audioCtx.currentTime);
            shimmerLfo.connect(shimmerLfoGain);
            shimmerLfoGain.connect(shimmerFilter.frequency);

            const shimmerGain = audioCtx.createGain();
            shimmerGain.gain.setValueAtTime(0.11, audioCtx.currentTime);

            streamSource.connect(streamBodyFilter);
            streamBodyFilter.connect(streamBodyGain);
            streamBodyGain.connect(masterGain);

            shimmerSource.connect(shimmerFilter);
            shimmerFilter.connect(shimmerGain);
            shimmerGain.connect(masterGain);

            // Layer C: Distant woodland birdsong bus with soft echo tail
            birdBus = audioCtx.createGain();
            birdBus.gain.setValueAtTime(0.32, audioCtx.currentTime);

            const birdLowpass = audioCtx.createBiquadFilter();
            birdLowpass.type = "lowpass";
            birdLowpass.frequency.setValueAtTime(3200, audioCtx.currentTime);

            const birdDelay = audioCtx.createDelay(0.6);
            birdDelay.delayTime.setValueAtTime(0.36, audioCtx.currentTime);
            const birdFeedback = audioCtx.createGain();
            birdFeedback.gain.setValueAtTime(0.28, audioCtx.currentTime);

            birdBus.connect(birdLowpass);
            birdLowpass.connect(masterGain);
            birdLowpass.connect(birdDelay);
            birdDelay.connect(birdFeedback);
            birdFeedback.connect(birdDelay);
            birdDelay.connect(masterGain);

            windSource.start();
            windLfo.start();
            streamSource.start();
            shimmerSource.start();
            shimmerLfo.start();

            return true;
        };

        const playBirdChirp = () => {
            if (!isPlaying || !audioCtx || !birdBus) return;
            const now = audioCtx.currentTime;
            const notes = 2 + Math.floor(Math.random() * 2);
            const baseFreq = 1850 + Math.random() * 950;
            const panValue = -0.65 + Math.random() * 1.3;

            let panner = null;
            if (audioCtx.createStereoPanner) {
                panner = audioCtx.createStereoPanner();
                panner.pan.setValueAtTime(panValue, now);
                panner.connect(birdBus);
            }
            const dest = panner || birdBus;

            let cursor = now + 0.05;
            for (let i = 0; i < notes; i++) {
                const osc = audioCtx.createOscillator();
                const env = audioCtx.createGain();
                osc.type = Math.random() > 0.35 ? "sine" : "triangle";

                const dur = 0.09 + Math.random() * 0.1;
                const fStart = baseFreq * (0.9 + Math.random() * 0.24);
                const fEnd = fStart * (0.78 + Math.random() * 0.42);

                osc.frequency.setValueAtTime(fStart, cursor);
                osc.frequency.exponentialRampToValueAtTime(fEnd, cursor + dur);

                env.gain.setValueAtTime(0.0001, cursor);
                env.gain.linearRampToValueAtTime(0.055 + Math.random() * 0.03, cursor + dur * 0.25);
                env.gain.exponentialRampToValueAtTime(0.0001, cursor + dur);

                osc.connect(env);
                env.connect(dest);

                osc.start(cursor);
                osc.stop(cursor + dur + 0.03);

                cursor += dur + 0.06 + Math.random() * 0.12;
            }
        };

        const scheduleNextBird = (initialDelay = null) => {
            if (birdTimer) clearTimeout(birdTimer);
            const waitMs = initialDelay ?? 4200 + Math.random() * 6800;
            birdTimer = window.setTimeout(() => {
                if (!isPlaying) return;
                playBirdChirp();
                scheduleNextBird();
            }, waitMs);
        };

        const setAmbienceUI = (playing) => {
            ambienceBtn.classList.toggle("is-playing", playing);
            ambienceBtn.setAttribute("aria-pressed", String(playing));
            ambienceBtn.setAttribute(
                "aria-label",
                playing ? "Turn forest ambience sound off" : "Turn forest ambience sound on"
            );
            if (ambienceLabel) {
                ambienceLabel.textContent = playing ? "Sound On" : "Forest Sound";
            }
        };

        ambienceBtn.addEventListener("click", async () => {
            if (stopTimeout) {
                clearTimeout(stopTimeout);
                stopTimeout = null;
            }

            if (!isPlaying) {
                if (!audioCtx) {
                    const ok = initAudioGraph();
                    if (!ok) {
                        if (ambienceLabel) ambienceLabel.textContent = "Audio N/A";
                        return;
                    }
                }
                if (audioCtx.state === "suspended") {
                    await audioCtx.resume();
                }

                isPlaying = true;
                const now = audioCtx.currentTime;
                masterGain.gain.cancelScheduledValues(now);
                masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
                masterGain.gain.linearRampToValueAtTime(0.55, now + 1.25);

                setAmbienceUI(true);
                scheduleNextBird(1800);
            } else {
                isPlaying = false;
                if (birdTimer) {
                    clearTimeout(birdTimer);
                    birdTimer = null;
                }

                const now = audioCtx.currentTime;
                masterGain.gain.cancelScheduledValues(now);
                masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
                masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.85);

                setAmbienceUI(false);
                stopTimeout = window.setTimeout(() => {
                    if (!isPlaying && audioCtx && audioCtx.state === "running") {
                        audioCtx.suspend();
                    }
                }, 950);
            }
        });
    }

    // ---------------------------------------------------------
    // 6. Copy Email Button Handler
    // ---------------------------------------------------------
    const copyBtn = document.querySelector(".copy-email-btn");
    if (copyBtn) {
        copyBtn.addEventListener("click", async () => {
            const email = copyBtn.getAttribute("data-email");
            if (!email) return;

            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(email);
                } else {
                    const tempInput = document.createElement("textarea");
                    tempInput.value = email;
                    tempInput.setAttribute("readonly", "");
                    tempInput.style.position = "absolute";
                    tempInput.style.left = "-9999px";
                    document.body.appendChild(tempInput);
                    tempInput.select();
                    document.execCommand("copy");
                    document.body.removeChild(tempInput);
                }

                const originalText = copyBtn.textContent;
                copyBtn.textContent = "Copied!";
                copyBtn.classList.add("copied");
                setTimeout(() => {
                    copyBtn.textContent = originalText;
                    copyBtn.classList.remove("copied");
                }, 2000);
            } catch {
                copyBtn.textContent = "Select email";
                setTimeout(() => {
                    copyBtn.textContent = "Copy";
                }, 2000);
            }
        });
    }
});
