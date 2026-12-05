/* ================ Start Project Animation ================ */
(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const year = document.querySelector("#pj-year");
    if (year) year.textContent = new Date().getFullYear();
    let lenis = null;
    if (typeof Lenis !== "undefined" && !reducedMotion) {
        lenis = new Lenis({
            duration: 1.2,
            lerp: 0.08,
            smoothWheel: true,
            wheelMultiplier: 0.9,
            syncTouch: false,
            autoRaf: true,
        });
    }
    const elements = document.querySelectorAll(".pj-reveal");
    if ("IntersectionObserver" in window && !reducedMotion) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("pj-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0 },
        );
        elements.forEach((element) => {
            element.classList.add("pj-reveal-ready");
            observer.observe(element);
        });
    }
    const gallery = Array.from(document.querySelectorAll(".pj-gallery-image"));
    const lightbox = document.querySelector("#pj-lightbox");
    const preview = lightbox.querySelector(".pj-lightbox-image");
    const counter = lightbox.querySelector(".pj-lightbox-count");
    let currentIndex = 0;
    let previousOverflow = "";
    let activeButton = null;
    const showImage = (index) => {
        currentIndex = (index + gallery.length) % gallery.length;
        const image = gallery[currentIndex].querySelector("img");
        preview.src = image.currentSrc || image.src;
        preview.alt = image.alt;
        counter.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}`;
    };
    gallery.forEach((button, index) => {
        button.addEventListener("click", () => {
            activeButton = button;
            showImage(index);
            lightbox.showModal();
            previousOverflow = document.body.style.overflow;
            document.body.style.overflow = "hidden";
            if (lenis) lenis.stop();
        });
    });
    lightbox.querySelector(".pj-lightbox-close").addEventListener("click", () => lightbox.close());
    lightbox.querySelector(".pj-lightbox-prev").addEventListener("click", () => showImage(currentIndex - 1));
    lightbox.querySelector(".pj-lightbox-next").addEventListener("click", () => showImage(currentIndex + 1));
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener("close", () => {
        document.body.style.overflow = previousOverflow;
        if (lenis) lenis.start();
        if (activeButton) activeButton.focus({ preventScroll: true });
    });
    document.addEventListener("keydown", (e) => {
        if (!lightbox.open) return;
        if (e.key === "ArrowLeft") {
            e.preventDefault();
            showImage(currentIndex - 1);
        }
        if (e.key === "ArrowRight") {
            e.preventDefault();
            showImage(currentIndex + 1);
        }
    });
})();
/* ================ End Project Animation ================ */

/* ================ Start All Projects Section ================ */
(() => {
    const grid = document.querySelector("#ap-grid");
    const filters = document.querySelectorAll(".ap-filter");
    const total = document.querySelector("#ap-total");
    const result = document.querySelector("#ap-result");
    const year = document.querySelector("#ap-year");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (year) year.textContent = new Date().getFullYear();
    if (!grid) return;
    const cards = [...grid.querySelectorAll(".ap-card")];
    const formatNumber = (number) => String(number).padStart(2, "0");
    if (total) total.textContent = `(${formatNumber(cards.length)})`;
    if (result) result.textContent = `SHOWING ${formatNumber(cards.length)} PROJECTS`;
    let lenis = null;
    if (typeof Lenis !== "undefined" && !reducedMotion.matches) {
        lenis = new Lenis({
            duration: 1.2,
            lerp: 0.08,
            smoothWheel: true,
            wheelMultiplier: 0.9,
            syncTouch: false,
            autoRaf: true,
        });
    }
    const revealItems = document.querySelectorAll(".ap-reveal");
    let observer = null;
    if ("IntersectionObserver" in window && !reducedMotion.matches) {
        observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    entry.target.classList.add("ap-visible");
                    observer.unobserve(entry.target);
                });
            },
            { threshold: 0.08 },
        );
        revealItems.forEach((item) => {
            item.classList.add("ap-ready");
            observer.observe(item);
        });
    }
    filters.forEach((filter) => {
        filter.addEventListener("click", () => {
            if (filter.classList.contains("active")) return;
            const category = filter.dataset.filter;
            filters.forEach((button) => {
                button.classList.remove("active");
                button.setAttribute("aria-pressed", "false");
            });
            filter.classList.add("active");
            filter.setAttribute("aria-pressed", "true");
            let visibleCount = 0;
            cards.forEach((card) => {
                card.classList.remove("ap-filter-in");
                const matches = category === "all" || card.dataset.category === category;
                card.hidden = !matches;
                if (matches) {
                    card.classList.add("ap-visible");
                    if (observer) observer.unobserve(card);
                    card.style.setProperty("--ap-delay", `${Math.min(visibleCount * 55, 250)}ms`);
                    visibleCount++;
                }
            });
            void grid.offsetWidth;
            if (!reducedMotion.matches) {
                cards.forEach((card) => {
                    if (!card.hidden) card.classList.add("ap-filter-in");
                });
            }
            if (result) result.textContent = `SHOWING ${formatNumber(visibleCount)} OF ${formatNumber(cards.length)} PROJECTS`;
            if (lenis) lenis.resize();
        });
    });
    cards.forEach((card) => {
        card.addEventListener("animationend", (event) => {
            if (event.animationName === "apFilterIn") {
                card.classList.remove("ap-filter-in");
            }
        });
    });
    const backTop = document.querySelector(".ap-back-top");
    if (backTop) {
        backTop.addEventListener("click", (event) => {
            event.preventDefault();
            if (lenis) {
                lenis.scrollTo(0);
            } else {
                window.scrollTo({
                    top: 0,
                    behavior: reducedMotion.matches ? "instant" : "smooth",
                });
            }
        });
    }
})();
/* ================ End All Projects Section ================ */

/* ================ Start Back Button ================ */
document.querySelectorAll(".pj-back-btn").forEach((button) => {
    button.addEventListener("click", () => {
        if (document.referrer && new URL(document.referrer).origin === window.location.origin && window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = "/projects.html";
        }
    });
});
/* ================ End Back Button ================ */
