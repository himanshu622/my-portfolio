/* ================ Start Smooth Scroll ================ */
(() => {
    if (typeof Lenis === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
        duration: 1.2,
        lerp: 0.08,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        syncTouch: false,
        anchors: {
            offset: -90,
        },
        autoRaf: true,
    });
    const menu = document.querySelector(".pf-menu-inner");
    if (menu) menu.setAttribute("data-lenis-prevent", "");
    const observer = new MutationObserver(() => {
        if (document.body.classList.contains("pf-menu-open")) {
            lenis.stop();
        } else {
            lenis.start();
        }
    });
    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
    });
})();
/* ================ End Smooth Scroll ================ */

/* ================ Start Navigation Section ================ */
(() => {
    const init = () => {
        const body = document.body;
        const header = document.querySelector(".pf-header");
        const menu = document.querySelector(".pf-menu");
        const toggle = document.querySelector(".pf-menu-toggle");
        const links = document.querySelectorAll(".pf-menu-links a");
        if (!header || !menu || !toggle) return;

        let state = "closed";
        let closeTimer;
        let pendingLink = null;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

        const updateHeader = () => {
            if (state !== "closed") return;
            header.classList.toggle("pf-header-scrolled", window.scrollY > 30);
        };

        const updateClip = () => {
            const menuRect = menu.getBoundingClientRect();
            const buttonRect = toggle.getBoundingClientRect();

            menu.style.setProperty("--pf-clip-top", `${buttonRect.top - menuRect.top}px`);
            menu.style.setProperty("--pf-clip-right", `${menuRect.right - buttonRect.right}px`);
            menu.style.setProperty("--pf-clip-bottom", `${menuRect.bottom - buttonRect.bottom}px`);
            menu.style.setProperty("--pf-clip-left", `${buttonRect.left - menuRect.left}px`);
        };

        const openMenu = () => {
            if (state !== "closed") return;

            clearTimeout(closeTimer);
            updateHeader();
            updateClip();

            state = "open";
            pendingLink = null;

            body.classList.remove("pf-menu-closing");
            body.classList.add("pf-menu-open");

            toggle.setAttribute("aria-expanded", "true");
            toggle.setAttribute("aria-label", "Close menu");
            menu.setAttribute("aria-hidden", "false");
            menu.inert = false;
        };

        const finishClose = () => {
            if (state !== "closing") return;

            clearTimeout(closeTimer);
            state = "closed";

            body.classList.remove("pf-menu-open", "pf-menu-closing");
            body.style.overflow = previousOverflow;

            menu.setAttribute("aria-hidden", "true");
            menu.inert = true;

            updateHeader();
            updateClip();

            if (pendingLink) {
                const target = pendingLink;
                pendingLink = null;

                target.scrollIntoView({
                    behavior: reducedMotion.matches ? "instant" : "smooth",
                    block: "start",
                });
            }
        };

        let previousOverflow = "";

        const closeMenu = () => {
            if (state !== "open") return;

            state = "closing";
            clearTimeout(closeTimer);

            previousOverflow = body.style.overflow;
            body.style.overflow = "hidden";

            updateClip();

            body.classList.add("pf-menu-closing");
            body.classList.remove("pf-menu-open");

            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Open menu");
            toggle.focus({ preventScroll: true });
            menu.inert = true;

            if (reducedMotion.matches) {
                finishClose();
                return;
            }

            const style = getComputedStyle(menu);
            const toMs = (value) => {
                value = value.trim();
                return parseFloat(value) * (value.endsWith("ms") ? 1 : 1000) || 0;
            };

            const durations = style.transitionDuration.split(",").map(toMs);
            const delays = style.transitionDelay.split(",").map(toMs);
            const properties = style.transitionProperty.split(",");

            const totalTime = Math.max(0, ...properties.map((_, i) => durations[i % durations.length] + delays[i % delays.length]));

            closeTimer = setTimeout(finishClose, totalTime + 50);
        };

        toggle.addEventListener("click", () => {
            if (state === "closed") openMenu();
            else if (state === "open") closeMenu();
        });

        menu.addEventListener("transitionend", (event) => {
            if (event.target === menu && event.propertyName === "visibility" && state === "closing") {
                finishClose();
            }
        });

        links.forEach((link, index) => {
            link.style.setProperty("--i", index);

            link.addEventListener("click", (event) => {
                const href = link.getAttribute("href");

                if (href && href.startsWith("#") && href.length > 1) {
                    const target = document.getElementById(href.slice(1));

                    if (target) {
                        event.preventDefault();
                        pendingLink = target;
                    }
                }

                closeMenu();
            });
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && state === "open") {
                closeMenu();
            }
        });

        window.addEventListener("scroll", updateHeader, { passive: true });

        window.addEventListener(
            "resize",
            () => {
                if (state !== "closing") updateClip();
            },
            { passive: true },
        );

        toggle.setAttribute("aria-expanded", "false");
        menu.setAttribute("aria-hidden", "true");
        menu.inert = true;

        updateHeader();
        updateClip();
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
        init();
    }
})();
/* ================ End Navigation Section ================ */

/* ================ Start Hero Section ================ */
(() => {
    const hero = document.querySelector(".pf-hero");
    const canvas = document.querySelector("#pf-hero-canvas");
    const visual = document.querySelector(".pf-hero-visual");
    if (!hero || !canvas || !visual) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let centerX = 0;
    let centerY = 0;
    let radius = 0;
    let mouseX = 0;
    let mouseY = 0;
    let rotationX = 0;
    let rotationY = 0;
    let frameId = 0;
    let visible = true;
    let particles = [];

    function createParticles() {
        particles = [];
        const count = window.innerWidth <= 767 ? 850 : 3000;
        const goldenAngle = Math.PI * (3 - Math.sqrt(5));

        for (let i = 0; i < count; i++) {
            const y = 1 - (i / (count - 1)) * 2;
            const ring = Math.sqrt(1 - y * y);
            const theta = goldenAngle * i;

            particles.push({
                x: Math.cos(theta) * ring,
                y: y,
                z: Math.sin(theta) * ring,
                phase: theta,
                size: 0.5 + Math.random() * 1.2,
            });
        }
    }

    function resizeCanvas() {
        const heroRect = hero.getBoundingClientRect();
        const visualRect = visual.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        width = heroRect.width;
        height = heroRect.height;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        centerX = visualRect.left - heroRect.left + visualRect.width / 2;
        centerY = visualRect.top - heroRect.top + visualRect.height / 2;
        const isMobile = window.innerWidth <= 767;
        radius = isMobile
            ? Math.min(visualRect.width, visualRect.height) * 0.34
            : Math.min(visualRect.width * 0.36, visualRect.height * 0.37);

        createParticles();
        if (reducedMotion.matches || !visible) drawSphere(0);
    }

    function drawSphere(time) {
        ctx.clearRect(0, 0, width, height);

        const speed = reducedMotion.matches ? 0 : time * 0.00025;
        rotationX += (mouseY * 0.35 - rotationX) * 0.04;
        rotationY += (mouseX * 0.35 - rotationY) * 0.04;

        const angleX = rotationX + 0.18;
        const angleY = rotationY + speed;
        const cosY = Math.cos(angleY);
        const sinY = Math.sin(angleY);
        const cosX = Math.cos(angleX);
        const sinX = Math.sin(angleX);

        const glow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 1.5);
        glow.addColorStop(0, "rgba(255,255,255,0.045)");
        glow.addColorStop(1, "rgba(255,255,255,0)");

        ctx.fillStyle = glow;
        ctx.fillRect(centerX - radius * 1.5, centerY - radius * 1.5, radius * 3, radius * 3);

        particles.forEach((p) => {
            const wave = 1 + Math.sin(p.y * 12 + speed * 3 + p.x * 5) * 0.13 + Math.cos(p.z * 9 - speed * 4) * 0.08;

            let x = p.x * radius * wave;
            let y = p.y * radius * wave;
            let z = p.z * radius * wave;

            const rx = x * cosY - z * sinY;
            const rz = x * sinY + z * cosY;
            x = rx;
            z = rz;

            const ry = y * cosX - z * sinX;
            z = y * sinX + z * cosX;
            y = ry;

            const perspective = (radius * 4) / (radius * 4 - z);
            const px = centerX + x * perspective;
            const py = centerY + y * perspective;
            const depth = Math.max(0, Math.min(1, (z / (radius * 1.3) + 1) / 2));
            const alpha = 0.09 + depth * 0.75;
            const size = p.size * perspective * (0.6 + depth * 0.65) * (window.innerWidth <= 767 ? 0.65 : 1);

            ctx.beginPath();
            ctx.arc(px, py, size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,255,255,${alpha})`;
            ctx.fill();
        });

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(-0.4);
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.35, radius * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    function animate(time) {
        drawSphere(time);
        frameId = requestAnimationFrame(animate);
    }

    function syncAnimation() {
        cancelAnimationFrame(frameId);
        if (visible && !document.hidden && !reducedMotion.matches) {
            frameId = requestAnimationFrame(animate);
        } else if (reducedMotion.matches) {
            drawSphere(0);
        }
    }

    hero.addEventListener("pointermove", (e) => {
        if (reducedMotion.matches || e.pointerType === "touch") return;
        const rect = hero.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });

    hero.addEventListener("pointerleave", () => {
        mouseX = 0;
        mouseY = 0;
    });

    const observer = new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        syncAnimation();
    });

    observer.observe(hero);

    const resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(hero);
    resizeObserver.observe(visual);

    document.addEventListener("visibilitychange", syncAnimation);
    reducedMotion.addEventListener("change", syncAnimation);

    resizeCanvas();
    syncAnimation();
})();
/* ================ End Hero Section ================ */

/* ================ Start Profile Section ================ */
(() => {
    const elements = document.querySelectorAll(".pf-profile-reveal");
    if (!elements.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("pf-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12,
        },
    );
    elements.forEach((element) => {
        element.classList.add("pf-reveal-ready");
        observer.observe(element);
    });
})();
/* ================ End Profile Section ================ */

/* ================ Start Works Section ================ */
(() => {
    const elements = document.querySelectorAll(".pf-work-reveal");
    if (!elements.length || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("pf-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.12,
        },
    );
    elements.forEach((element) => {
        element.classList.add("pf-reveal-ready");
        observer.observe(element);
    });
})();
/* ================ End Works Section ================ */

/* ================ Start Skills Section ================ */
(() => {
    const section = document.querySelector(".pf-skills");
    if (!section) return;
    const cards = section.querySelectorAll(".pf-skill-card");
    const elements = section.querySelectorAll(".pf-skills-reveal");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        cards.forEach((card) => {
            card.addEventListener("pointermove", (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
                card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
            });
        });
    }
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("pf-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.1,
            },
        );
        cards.forEach((card, index) => {
            card.style.setProperty("--reveal-delay", `${(index % 3) * 0.08}s`);
        });
        elements.forEach((element) => {
            element.classList.add("pf-reveal-ready");
            observer.observe(element);
        });
    }
})();
/* ================ End Skills Section ================ */

/* ================ Start Services Section ================ */
(() => {
    const section = document.querySelector(".pf-services");
    if (!section || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = section.querySelectorAll(".pf-services-reveal");
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("pf-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 },
    );
    elements.forEach((element) => {
        element.classList.add("pf-reveal-ready");
        observer.observe(element);
    });
})();
/* ================ End Services Section ================ */

/* ================ Start Contact Section ================ */
(() => {
    const section = document.querySelector(".pf-contact");
    if (!section) return;
    const copyBtn = section.querySelector(".pf-contact-copy");
    const email = section.querySelector("#pf-contact-email");
    const toast = section.querySelector(".pf-contact-toast");
    const elements = section.querySelectorAll(".pf-contact-reveal");
    let toastTimer;
    if (copyBtn && email && toast) {
        copyBtn.addEventListener("click", async () => {
            clearTimeout(toastTimer);
            try {
                await navigator.clipboard.writeText(email.textContent.trim());
                toast.textContent = "Email copied successfully!";
                copyBtn.classList.add("pf-copied");
            } catch {
                toast.textContent = "Please copy the email address manually.";
                copyBtn.classList.remove("pf-copied");
            }
            toast.classList.add("pf-active");
            toastTimer = setTimeout(() => {
                toast.classList.remove("pf-active");
                copyBtn.classList.remove("pf-copied");
            }, 2500);
        });
    }
    if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("pf-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 },
        );
        elements.forEach((element) => {
            element.classList.add("pf-reveal-ready");
            observer.observe(element);
        });
    }
})();
/* ================ End Contact Section ================ */

/* ================ Start Footer Section ================ */
(() => {
    const footer = document.querySelector(".pf-footer");
    if (!footer) return;
    const year = footer.querySelector("#pf-footer-year");
    const name = footer.querySelector(".pf-footer-name");
    const svg = name?.querySelector("svg");
    const glow = footer.querySelector("#pf-footer-glow");
    const elements = footer.querySelectorAll(".pf-footer-reveal");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (year) year.textContent = new Date().getFullYear();
    if (reducedMotion.matches) return;
    if (name && svg && glow) {
        let x = 700;
        let y = 75;
        let targetX = 700;
        let targetY = 75;
        let frame = null;
        let visible = false;
        const animateGlow = (time) => {
            if (!visible) {
                frame = null;
                return;
            }
            if (!desktop.matches) {
                targetX = 700 + Math.sin(time / 2200) * 550;
                targetY = 75;
            }
            x += (targetX - x) * 0.065;
            y += (targetY - y) * 0.065;
            glow.setAttribute("cx", x.toFixed(2));
            glow.setAttribute("cy", y.toFixed(2));
            if (!desktop.matches || Math.abs(targetX - x) > 0.1 || Math.abs(targetY - y) > 0.1) {
                frame = requestAnimationFrame(animateGlow);
            } else {
                glow.setAttribute("cx", targetX);
                glow.setAttribute("cy", targetY);
                frame = null;
            }
        };
        const startAnimation = () => {
            if (visible && frame === null) {
                frame = requestAnimationFrame(animateGlow);
            }
        };
        name.addEventListener("pointermove", (e) => {
            if (!desktop.matches) return;
            const rect = svg.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            targetX = Math.max(0, Math.min(1400, ((e.clientX - rect.left) / rect.width) * 1400));
            targetY = Math.max(0, Math.min(155, ((e.clientY - rect.top) / rect.height) * 155));
            startAnimation();
        });
        name.addEventListener("pointerleave", () => {
            targetX = 700;
            targetY = 75;
            startAnimation();
        });
        if ("IntersectionObserver" in window) {
            const glowObserver = new IntersectionObserver(
                (entries) => {
                    visible = entries[0].isIntersecting;
                    if (visible) {
                        startAnimation();
                    } else if (frame !== null) {
                        cancelAnimationFrame(frame);
                        frame = null;
                    }
                },
                { threshold: 0.01 },
            );
            glowObserver.observe(name);
        } else {
            visible = true;
            startAnimation();
        }
        desktop.addEventListener("change", () => {
            targetX = 700;
            targetY = 75;
            startAnimation();
        });
    }
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("pf-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 },
        );
        elements.forEach((element) => {
            element.classList.add("pf-reveal-ready");
            observer.observe(element);
        });
    }
})();
/* ================ End Footer Section ================ */

/* ================ Start Intro Animation ================ */
(() => {
    const intro = document.querySelector("#pf-intro");
    if (!intro) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        intro.remove();
        return;
    }
    document.body.classList.add("pf-intro-active");
    const startTime = performance.now();
    let finished = false;
    const finishIntro = () => {
        if (finished) return;
        finished = true;
        const remainingTime = Math.max(0, 2000 - (performance.now() - startTime));
        setTimeout(() => {
            intro.classList.add("pf-intro-exit");
            setTimeout(() => {
                intro.remove();
                document.body.classList.remove("pf-intro-active");
            }, 900);
        }, remainingTime);
    };
    if (document.readyState === "complete") {
        finishIntro();
    } else {
        window.addEventListener("load", finishIntro, { once: true });
    }
    setTimeout(finishIntro, 4000);
})();
/* ================ End Intro Animation ================ */
