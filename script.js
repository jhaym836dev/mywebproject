document.documentElement.classList.add("js");

const themeStorageKey = "jhaym-portfolio-theme";
if (localStorage.getItem(themeStorageKey) === "dark") {
    document.documentElement.dataset.theme = "dark";
}

const pageLoader = document.querySelector(".page-loader");
if (pageLoader) {
    const finishLoading = () => {
        pageLoader.classList.add("is-loaded");
        pageLoader.setAttribute("aria-hidden", "true");
    };

    if (document.readyState === "complete") {
        finishLoading();
    } else {
        window.addEventListener("load", finishLoading, { once: true });
    }
}

if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

window.addEventListener("pageshow", () => {
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.classList.add("page-ready");
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
        if (previousScrollBehavior) {
            root.style.scrollBehavior = previousScrollBehavior;
        } else {
            root.style.removeProperty("scroll-behavior");
        }
    });
}, { once: true });

const nav = document.querySelector("nav[aria-label='Main navigation']");
const navLinks = Array.from(nav.querySelectorAll("a[href^='#']"));
const navIndicator = nav.querySelector(".nav-indicator");
const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter((section) => section);

function updateIndicator(link) {
    const navBounds = nav.getBoundingClientRect();
    const linkBounds = link.getBoundingClientRect();
    const left = linkBounds.left - navBounds.left;
    const top = linkBounds.bottom - navBounds.top + 6;

    navIndicator.style.width = `${linkBounds.width}px`;
    navIndicator.style.transform = `translate(${left}px, ${top}px)`;
}

function setActiveLink(link) {
    navLinks.forEach((item) => {
        const isActive = item === link;
        item.classList.toggle("active", isActive);

        if (isActive) {
            item.setAttribute("aria-current", "location");
        } else {
            item.removeAttribute("aria-current");
        }
    });

    updateIndicator(link);
}

setActiveLink(navLinks[0]);
navLinks.forEach((link) => {
    link.addEventListener("click", () => setActiveLink(link));
});

window.addEventListener("resize", () => {
    const activeLink = navLinks.find((link) => link.classList.contains("active"));
    if (activeLink) {
        updateIndicator(activeLink);
    }
});

if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
        const currentSection = entries
            .filter((entry) => entry.isIntersecting)
            .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];

        if (!currentSection) {
            return;
        }

        const activeLink = navLinks.find((link) => link.hash === `#${currentSection.target.id}`);
        if (activeLink) {
            setActiveLink(activeLink);
        }
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });

    sections.forEach((section) => sectionObserver.observe(section));
} else {
    window.addEventListener("scroll", () => {
        const currentSection = sections
            .filter((section) => section.getBoundingClientRect().top <= window.innerHeight * 0.4)
            .pop();
        const activeLink = navLinks.find((link) => link.hash === `#${currentSection ? currentSection.id : "home"}`);

        if (activeLink) {
            setActiveLink(activeLink);
        }
    });
}

const revealTargets = document.querySelectorAll(
    ".hero-copy > *, .section, footer"
);
revealTargets.forEach((target) => {
    target.classList.add("fade-in");

    if (target.matches(".section, footer")) {
        target.classList.add("scroll-panel");
    }
});

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
} else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealTargets.forEach((target) => revealObserver.observe(target));
}

const skillsCard = document.querySelector(".skills-card");
if (skillsCard) {
    const mascot = skillsCard.querySelector(".skills-mascot");
    const skillItems = skillsCard.querySelectorAll("ul li");

    if (mascot) {
        const pupils = Array.from(mascot.querySelectorAll(".mascot-pupil"));

        function resetMascotGaze() {
            pupils.forEach((pupil) => {
                pupil.setAttribute("cx", pupil.dataset.baseX);
                pupil.setAttribute("cy", pupil.dataset.baseY);
            });
        }

        skillItems.forEach((item) => {
            item.addEventListener("pointerenter", () => {
                const itemBounds = item.getBoundingClientRect();
                const mascotBounds = mascot.getBoundingClientRect();
                const itemCenterX = itemBounds.left + itemBounds.width / 2;
                const itemCenterY = itemBounds.top + itemBounds.height / 2;
                const eyesCenterX = mascotBounds.left + mascotBounds.width / 2;
                const eyesCenterY = mascotBounds.top + mascotBounds.height * 0.44;
                const gazeX = Math.max(-4, Math.min(4, (itemCenterX - eyesCenterX) * 0.035));
                const gazeY = Math.max(-4, Math.min(4, (itemCenterY - eyesCenterY) * 0.018));

                pupils.forEach((pupil) => {
                    pupil.setAttribute("cx", Number(pupil.dataset.baseX) + gazeX);
                    pupil.setAttribute("cy", Number(pupil.dataset.baseY) + gazeY);
                });
            });

            item.addEventListener("pointerleave", resetMascotGaze);
        });
    }
}

const themeToggle = document.querySelector(".theme-toggle");
if (themeToggle) {
    const themeIcon = themeToggle.querySelector(".theme-toggle-icon");

    function syncThemeToggle(isDark) {
        themeToggle.setAttribute("aria-pressed", String(isDark));
        themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} mode`);
        themeIcon.textContent = isDark ? "☼" : "☾";
    }

    syncThemeToggle(document.documentElement.dataset.theme === "dark");

    themeToggle.addEventListener("click", () => {
        const isDark = document.documentElement.dataset.theme !== "dark";
        localStorage.setItem(themeStorageKey, isDark ? "dark" : "light");
        document.documentElement.dataset.theme = isDark ? "dark" : "light";
        syncThemeToggle(isDark);
    });
}