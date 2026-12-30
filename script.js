// ATHI Portfolio — Single Forest World, River-Flow Scroll & Forest Ambience
document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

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

        // Track scroll progress bar only — keeps hero animation grounded & non-repeating
        if (!prefersReducedMotion) {
            document.documentElement.style.setProperty(
                "--river-progress",
                progress.toFixed(4)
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
    // 3. Calm Hero Atmosphere (Soft Firefly Motes & Distant Birds)
    //    Scroll-independent so top animations never repeat on scroll
    // ---------------------------------------------------------
    if (hero && !prefersReducedMotion) {
        const ambientLayer = document.createElement("div");
        ambientLayer.className = "nature-ambient";
        ambientLayer.setAttribute("aria-hidden", "true");

        // Gentle rising golden firefly embers (calm & non-repetitive with scroll)
        const moteCount = window.innerWidth < 640 ? 10 : 18;
        for (let i = 0; i < moteCount; i++) {
            const mote = document.createElement("span");
            mote.className = "sun-mote";
            const size = 2.5 + Math.random() * 4.5;
            mote.style.width = `${size.toFixed(1)}px`;
            mote.style.height = `${size.toFixed(1)}px`;
            mote.style.left = `${(10 + Math.random() * 82).toFixed(1)}%`;
            mote.style.top = `${(22 + Math.random() * 68).toFixed(1)}%`;
            mote.style.setProperty("--duration", `${(16 + Math.random() * 14).toFixed(1)}s`);
            mote.style.setProperty("--delay", `${(-Math.random() * 18).toFixed(1)}s`);
            mote.style.setProperty("--drift-x", `${(-24 + Math.random() * 48).toFixed(1)}px`);
            mote.style.setProperty("--max-opacity", `${(0.24 + Math.random() * 0.34).toFixed(2)}`);
            ambientLayer.appendChild(mote);
        }

        // Distant birds gliding peacefully across the forest light
        const birdSvg = `<svg viewBox="0 0 64 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path class="bird-wing-left" d="M32 19C26 10 16 7 4 12"/>
            <path class="bird-wing-right" d="M32 19C38 10 48 7 60 12"/>
        </svg>`;
        const birdConfigs = [
            { y: 20, size: 24, duration: 34, delay: -6, flap: 1.6, opacity: 0.56, arc1: -12, arc2: 8, arc3: -10, color: "rgba(248, 226, 178, 0.72)" },
            { y: 24, size: 18, duration: 34, delay: -7.8, flap: 1.35, opacity: 0.44, arc1: -8, arc2: 10, arc3: -8, color: "rgba(242, 214, 152, 0.64)" },
            { y: 31, size: 20, duration: 42, delay: -21, flap: 1.7, opacity: 0.42, arc1: -16, arc2: 4, arc3: -12, color: "rgba(246, 222, 170, 0.62)" },
        ];
        const visibleBirds = window.innerWidth < 640 ? birdConfigs.slice(0, 2) : birdConfigs;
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

        // Touch / press anywhere to brighten up the dimmed forest background
        let brightTimeout = null;
        const brightenBackground = (clientX, clientY) => {
            if (typeof clientX === "number" && typeof clientY === "number") {
                const xPct = (clientX / window.innerWidth) * 100;
                const yPct = (clientY / window.innerHeight) * 100;
                document.documentElement.style.setProperty("--touch-x", `${xPct.toFixed(1)}%`);
                document.documentElement.style.setProperty("--touch-y", `${yPct.toFixed(1)}%`);
            }
            document.body.classList.add("bg-bright");
            if (brightTimeout) {
                clearTimeout(brightTimeout);
                brightTimeout = null;
            }
        };

        const dimBackgroundLater = (delayMs = 1500) => {
            if (brightTimeout) clearTimeout(brightTimeout);
            brightTimeout = window.setTimeout(() => {
                document.body.classList.remove("bg-bright");
                brightTimeout = null;
            }, delayMs);
        };

        document.addEventListener(
            "pointerdown",
            (event) => brightenBackground(event.clientX, event.clientY),
            { passive: true }
        );
        document.addEventListener(
            "pointermove",
            (event) => {
                if (event.buttons > 0 || event.pointerType === "touch") {
                    brightenBackground(event.clientX, event.clientY);
                }
            },
            { passive: true }
        );
        document.addEventListener("pointerup", () => dimBackgroundLater(1500), {
            passive: true,
        });
        document.addEventListener("pointercancel", () => dimBackgroundLater(1200), {
            passive: true,
        });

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
    // 5. Forest Ambience Audio Player (Real Looping Track)
    // ---------------------------------------------------------
    const ambienceBtn = document.getElementById("ambience-toggle");
    const ambienceAudio = document.getElementById("forest-ambience-audio");
    if (ambienceBtn && ambienceAudio) {
        const ambienceLabel = ambienceBtn.querySelector(".ambience-label");
        const TARGET_VOLUME = 0.72;
        let isPlaying = false;
        let fadeRaf = null;

        ambienceAudio.volume = 0;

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

        const fadeVolume = (toVolume, durationMs, onComplete) => {
            if (fadeRaf) {
                window.cancelAnimationFrame(fadeRaf);
                fadeRaf = null;
            }
            const fromVolume = ambienceAudio.volume;
            const startTime = performance.now();

            const step = (now) => {
                const elapsed = now - startTime;
                const progress = Math.min(elapsed / durationMs, 1);
                ambienceAudio.volume = Math.min(
                    Math.max(fromVolume + (toVolume - fromVolume) * progress, 0),
                    1
                );
                if (progress < 1) {
                    fadeRaf = window.requestAnimationFrame(step);
                } else {
                    fadeRaf = null;
                    if (onComplete) onComplete();
                }
            };

            fadeRaf = window.requestAnimationFrame(step);
        };

        ambienceBtn.addEventListener("click", async () => {
            if (!isPlaying) {
                try {
                    await ambienceAudio.play();
                } catch {
                    if (ambienceLabel) ambienceLabel.textContent = "Tap Again";
                    return;
                }
                isPlaying = true;
                setAmbienceUI(true);
                fadeVolume(TARGET_VOLUME, 1200);
            } else {
                isPlaying = false;
                setAmbienceUI(false);
                fadeVolume(0, 850, () => {
                    if (!isPlaying) {
                        ambienceAudio.pause();
                    }
                });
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
