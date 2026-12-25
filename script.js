// ATHI Portfolio — Calm Nature Atmosphere, Touch & Scroll Interactions
document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    ).matches;

    // ---------------------------------------------------------
    // 1. Scroll-triggered calm entrance animations
    // ---------------------------------------------------------
    const revealElements = document.querySelectorAll(".reveal");
    if (revealElements.length) {
        if (prefersReducedMotion || !("IntersectionObserver" in window)) {
            revealElements.forEach((el) => el.classList.add("is-visible"));
        } else {
            document.documentElement.classList.add("js-reveal-ready");

            const observer = new IntersectionObserver(
                (entries, obs) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                            obs.unobserve(entry.target);
                        }
                    });
                },
                {
                    threshold: 0.14,
                    rootMargin: "0px 0px -36px 0px",
                }
            );

            revealElements.forEach((el) => observer.observe(el));
        }
    }

    // ---------------------------------------------------------
    // 2. Composed header transition, scroll vine & active nav
    // ---------------------------------------------------------
    const header = document.querySelector("header");
    const hero = document.querySelector(".hero");
    const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    const progressVine = document.createElement("div");
    progressVine.className = "scroll-progress";
    progressVine.setAttribute("aria-hidden", "true");
    document.body.appendChild(progressVine);

    let scrollTicking = false;
    const updateScrollUI = () => {
        const scrollY = window.scrollY;
        const maxScroll =
            document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;

        progressVine.style.transform = `scaleX(${progress.toFixed(4)})`;

        if (header) {
            header.classList.toggle("scrolled", scrollY > 48);
        }

        if (hero && !prefersReducedMotion) {
            const heroOffset = Math.min(scrollY, window.innerHeight);
            document.documentElement.style.setProperty(
                "--hero-scroll",
                `${heroOffset.toFixed(1)}px`
            );
        }

        // Track active section smoothly
        if (sections.length) {
            const marker = scrollY + window.innerHeight * 0.35;
            let currentId = sections[0].id;
            for (const sec of sections) {
                if (sec.offsetTop <= marker) {
                    currentId = sec.id;
                }
            }
            navLinks.forEach((link) => {
                const isActive = link.getAttribute("href") === `#${currentId}`;
                link.classList.toggle("active", isActive);
            });
        }

        scrollTicking = false;
    };

    updateScrollUI();
    window.addEventListener(
        "scroll",
        () => {
            if (!scrollTicking) {
                scrollTicking = true;
                window.requestAnimationFrame(updateScrollUI);
            }
        },
        { passive: true }
    );

    // ---------------------------------------------------------
    // 3. Calm Hero Atmosphere (Sunlight Motes & Drifting Leaves)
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

        // Soft warm valley mist drifting gently over the distant clearing
        const valleyMist = document.createElement("span");
        valleyMist.className = "valley-mist";
        ambientLayer.appendChild(valleyMist);

        // Delicate drifting tropical leaves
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

        // Gentle swaying coastal meadow grass blades along the bottom edge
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

        // Distant birds gliding peacefully as warm silhouettes across the sunset sky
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
            hero.addEventListener(
                "pointermove",
                (event) => {
                    if (pointerRaf) return;
                    pointerRaf = window.requestAnimationFrame(() => {
                        const rect = hero.getBoundingClientRect();
                        const relX = event.clientX - rect.left;
                        const relY = event.clientY - rect.top;

                        breezeGlow.style.left = `${relX}px`;
                        breezeGlow.style.top = `${relY}px`;

                        const normX = (relX / rect.width - 0.5) * 16;
                        const normY = (relY / rect.height - 0.5) * 12;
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

            hero.addEventListener("pointerleave", () => {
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
    // 5. Copy Email Button Handler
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
