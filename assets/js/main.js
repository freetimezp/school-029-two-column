/* =========================================
   ELASTIC STUDIO
   LESSON 029 — TWO-COLUMN LAYOUT
========================================= */

(() => {
    "use strict";

    /* =========================================
       01. CONFIGURATION
    ========================================= */

    const CONFIG = {
        storageKey: "school-029-elastic-layout",
        themeKey: "school-029-theme",

        defaults: {
            mode: "grid",
            mainRatio: 2,
            sidebarWidth: 280,
            gap: 24,
            sidebarPosition: "right",
        },

        minRatio: 1,
        maxRatio: 4,
        minSidebarWidth: 180,
        maxSidebarWidth: 360,
        minGap: 0,
        maxGap: 60,
        mobileBreakpoint: 760,
    };

    /* =========================================
       02. DOM ELEMENTS
    ========================================= */

    const $ = (selector) => document.querySelector(selector);

    const $$ = (selector) => [...document.querySelectorAll(selector)];

    const elements = {
        // Playground
        canvas: $("#layoutCanvas"),
        main: $("#canvasMain"),
        sidebar: $("#canvasSidebar"),

        // Controls
        ratio: $("#ratioControl"),
        ratioValue: $("#ratioValue"),

        sidebarWidth: $("#sidebarWidthControl"),
        sidebarWidthValue: $("#sidebarWidthValue"),

        gap: $("#gapControl"),
        gapValue: $("#gapValue"),

        mode: $("#layoutMode"),
        positionButtons: $$(".position-button[data-position]"),

        reset: $("#resetLayout"),

        // CSS output
        code: $("#generatedCSS"),
        copy: $("#copyCSS"),

        // Navigation
        menuToggle: $("#menuToggle"),
        sidebarClose: $("#sidebarClose"),
        navigation: $("#sidebar"),
        backdrop: $("#sidebarBackdrop"),
        navLinks: $$(".nav-link"),

        // Theme
        themeToggle: $("#themeToggle"),

        // Progress
        progressValue: $("#sidebarProgressValue"),
        progressFill: $("#sidebarProgressFill"),

        // Topbar
        topbar: $(".topbar"),
    };

    /* =========================================
       03. STATE
    ========================================= */

    let settings = { ...CONFIG.defaults };

    const clamp = (value, min, max) => {
        return Math.min(Math.max(value, min), max);
    };

    const isMobile = () => {
        return window.innerWidth <= CONFIG.mobileBreakpoint;
    };

    /* =========================================
       04. STORAGE
    ========================================= */

    const storage = {
        get(key) {
            try {
                return localStorage.getItem(key);
            } catch (error) {
                console.warn("Storage read error:", error);
                return null;
            }
        },

        set(key, value) {
            try {
                localStorage.setItem(key, value);
            } catch (error) {
                console.warn("Storage write error:", error);
            }
        },
    };

    function loadSettings() {
        const saved = storage.get(CONFIG.storageKey);

        if (!saved) return;

        try {
            const data = JSON.parse(saved);

            settings = {
                mode: ["grid", "flex"].includes(data.mode)
                    ? data.mode
                    : CONFIG.defaults.mode,

                mainRatio: clamp(
                    Number(data.mainRatio) || CONFIG.defaults.mainRatio,
                    CONFIG.minRatio,
                    CONFIG.maxRatio,
                ),

                sidebarWidth: clamp(
                    Number(data.sidebarWidth) || CONFIG.defaults.sidebarWidth,
                    CONFIG.minSidebarWidth,
                    CONFIG.maxSidebarWidth,
                ),

                gap: clamp(Number(data.gap), CONFIG.minGap, CONFIG.maxGap),

                sidebarPosition: ["left", "right"].includes(
                    data.sidebarPosition,
                )
                    ? data.sidebarPosition
                    : CONFIG.defaults.sidebarPosition,
            };
        } catch (error) {
            console.warn("Could not load settings:", error);
            settings = { ...CONFIG.defaults };
        }
    }

    function saveSettings() {
        storage.set(CONFIG.storageKey, JSON.stringify(settings));
    }

    /* =========================================
       05. UPDATE CONTROLS
    ========================================= */

    function updateControls() {
        const { mainRatio, sidebarWidth, gap, mode, sidebarPosition } =
            settings;

        if (elements.ratio) {
            elements.ratio.value = mainRatio;
        }

        if (elements.ratioValue) {
            elements.ratioValue.textContent = `${mainRatio}:1`;
        }

        if (elements.sidebarWidth) {
            elements.sidebarWidth.value = sidebarWidth;
        }

        if (elements.sidebarWidthValue) {
            elements.sidebarWidthValue.textContent = `${sidebarWidth}px`;
        }

        if (elements.gap) {
            elements.gap.value = gap;
        }

        if (elements.gapValue) {
            elements.gapValue.textContent = `${gap}px`;
        }

        if (elements.mode) {
            elements.mode.value = mode;
        }

        elements.positionButtons.forEach((button) => {
            const active = button.dataset.position === sidebarPosition;

            button.classList.toggle("active", active);

            button.setAttribute("aria-pressed", String(active));
        });
    }

    /* =========================================
       06. PLAYGROUND — APPLY LAYOUT
    ========================================= */

    function applyLayout() {
        const { mode, mainRatio, sidebarWidth, gap, sidebarPosition } =
            settings;

        const { canvas, main, sidebar } = elements;

        if (!canvas || !main || !sidebar) return;

        const sidebarLeft = sidebarPosition === "left";
        const mobile = isMobile();

        canvas.style.gap = `${gap}px`;

        main.style.minWidth = "0";
        sidebar.style.minWidth = "0";

        /*
            MOBILE

            Both layout modes become a vertical
            layout on smaller screens.
        */

        if (mobile) {
            canvas.style.display = "flex";
            canvas.style.flexDirection = "column";
            canvas.style.alignItems = "stretch";

            canvas.style.gridTemplateColumns = "";
            canvas.style.gridTemplateAreas = "";
            canvas.style.gridTemplateRows = "";

            main.style.flex = "1 1 auto";
            sidebar.style.flex = "1 1 auto";

            main.style.gridArea = "";
            sidebar.style.gridArea = "";

            main.style.order = sidebarLeft ? "2" : "1";
            sidebar.style.order = sidebarLeft ? "1" : "2";

            main.style.minWidth = "0";
            sidebar.style.minWidth = "0";
        } else if (mode === "grid") {
            /*
                DESKTOP — CSS GRID

                Both columns use fractional units.

                Main: 2fr
                Sidebar: 1fr

                Sidebar width is its minimum width.
            */

            canvas.style.display = "grid";

            canvas.style.flexDirection = "";
            canvas.style.alignItems = "stretch";

            canvas.style.gridTemplateColumns = sidebarLeft
                ? `minmax(${sidebarWidth}px, 1fr) minmax(0, ${mainRatio}fr)`
                : `minmax(0, ${mainRatio}fr) minmax(${sidebarWidth}px, 1fr)`;

            canvas.style.gridTemplateAreas = sidebarLeft
                ? '"sidebar main"'
                : '"main sidebar"';

            canvas.style.gridTemplateRows = "minmax(0, 1fr)";

            main.style.gridArea = "main";
            sidebar.style.gridArea = "sidebar";

            main.style.flex = "";
            sidebar.style.flex = "";

            main.style.order = "";
            sidebar.style.order = "";

            main.style.minWidth = "0";
            sidebar.style.minWidth = `${sidebarWidth}px`;
        } else {
            /*
                DESKTOP — FLEXBOX

                Both columns participate in flex growth.
            */

            canvas.style.display = "flex";

            canvas.style.flexDirection = "row";
            canvas.style.alignItems = "stretch";

            canvas.style.gridTemplateColumns = "";
            canvas.style.gridTemplateAreas = "";
            canvas.style.gridTemplateRows = "";

            main.style.flex = `${mainRatio} 1 0%`;
            sidebar.style.flex = "1 1 0%";

            main.style.order = sidebarLeft ? "2" : "1";
            sidebar.style.order = sidebarLeft ? "1" : "2";

            main.style.gridArea = "";
            sidebar.style.gridArea = "";

            main.style.minWidth = "0";
            sidebar.style.minWidth = `${sidebarWidth}px`;
        }

        updateControls();
        updateCodeOutput();
        saveSettings();
    }

    /* =========================================
       07. RANGE CONTROLS
    ========================================= */

    function setupRangeControls() {
        elements.ratio?.addEventListener("input", (event) => {
            settings.mainRatio = clamp(
                Number(event.target.value),
                CONFIG.minRatio,
                CONFIG.maxRatio,
            );

            applyLayout();
        });

        elements.sidebarWidth?.addEventListener("input", (event) => {
            settings.sidebarWidth = clamp(
                Number(event.target.value),
                CONFIG.minSidebarWidth,
                CONFIG.maxSidebarWidth,
            );

            applyLayout();
        });

        elements.gap?.addEventListener("input", (event) => {
            settings.gap = clamp(
                Number(event.target.value),
                CONFIG.minGap,
                CONFIG.maxGap,
            );

            applyLayout();
        });
    }

    /* =========================================
       08. LAYOUT MODE
    ========================================= */

    function setupLayoutMode() {
        elements.mode?.addEventListener("change", (event) => {
            const mode = event.target.value;

            if (!["grid", "flex"].includes(mode)) return;

            settings.mode = mode;

            applyLayout();
        });
    }

    /* =========================================
       09. SIDEBAR POSITION
    ========================================= */

    function setupSidebarPosition() {
        elements.positionButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const position = button.dataset.position;

                if (!["left", "right"].includes(position)) return;

                settings.sidebarPosition = position;

                applyLayout();
            });
        });
    }

    /* =========================================
       10. CSS GENERATOR
    ========================================= */

    function generateCSS() {
        const { mode, mainRatio, sidebarWidth, gap, sidebarPosition } =
            settings;

        const sidebarLeft = sidebarPosition === "left";

        const mainArea = sidebarLeft ? "2" : "1";
        const sidebarArea = sidebarLeft ? "1" : "2";

        if (mode === "grid") {
            const columns = sidebarLeft
                ? `minmax(${sidebarWidth}px, 1fr) minmax(0, ${mainRatio}fr)`
                : `minmax(0, ${mainRatio}fr) minmax(${sidebarWidth}px, 1fr)`;

            const areas = sidebarLeft ? '"sidebar main"' : '"main sidebar"';

            return `/* TWO-COLUMN LAYOUT — CSS GRID */

.layout {
    display: grid;
    grid-template-columns: ${columns};
    grid-template-areas: ${areas};
    gap: ${gap}px;
}

.layout__main {
    grid-area: main;
    min-width: 0;
}

.layout__sidebar {
    grid-area: sidebar;
    min-width: ${sidebarWidth}px;
}

/* RESPONSIVE */

@media (max-width: 760px) {
    .layout {
        grid-template-columns: 1fr;
        grid-template-areas:
            "${sidebarLeft ? "sidebar" : "main"}"
            "${sidebarLeft ? "main" : "sidebar"}";
    }

    .layout__sidebar {
        min-width: 0;
    }
}`;
        }

        return `/* TWO-COLUMN LAYOUT — FLEXBOX */

.layout {
    display: flex;
    flex-direction: row;
    gap: ${gap}px;
}

.layout__main {
    flex: ${mainRatio} 1 0%;
    min-width: 0;
    order: ${mainArea};
}

.layout__sidebar {
    flex: 1 1 0%;
    min-width: ${sidebarWidth}px;
    order: ${sidebarArea};
}

/* RESPONSIVE */

@media (max-width: 760px) {
    .layout {
        flex-direction: column;
    }

    .layout__main,
    .layout__sidebar {
        flex: 1 1 auto;
        min-width: 0;
    }
}`;
    }

    function updateCodeOutput() {
        if (!elements.code) return;

        elements.code.textContent = generateCSS();
    }

    /* =========================================
       11. COPY CSS
    ========================================= */

    async function copyCSS() {
        if (!elements.copy) return;

        const button = elements.copy;
        const originalHTML = button.innerHTML;
        const code = generateCSS();

        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(code);
            } else {
                const textarea = document.createElement("textarea");

                textarea.value = code;

                Object.assign(textarea.style, {
                    position: "fixed",
                    opacity: "0",
                    pointerEvents: "none",
                });

                document.body.appendChild(textarea);

                textarea.select();

                const success = document.execCommand("copy");

                textarea.remove();

                if (!success) {
                    throw new Error("Copy command failed.");
                }
            }

            button.innerHTML = '<i class="fa-solid fa-check"></i> COPIED';

            button.classList.add("is-copied");
        } catch (error) {
            console.error("Copy failed:", error);

            button.innerHTML = '<i class="fa-solid fa-xmark"></i> FAILED';
        }

        window.setTimeout(() => {
            button.innerHTML = originalHTML;
            button.classList.remove("is-copied");
        }, 1600);
    }

    /* =========================================
       12. RESET PLAYGROUND
    ========================================= */

    function resetPlayground() {
        settings = { ...CONFIG.defaults };

        applyLayout();
    }

    function setupPlaygroundButtons() {
        elements.reset?.addEventListener("click", resetPlayground);

        elements.copy?.addEventListener("click", copyCSS);
    }

    /* =========================================
       13. MOBILE NAVIGATION
    ========================================= */

    function openMobileMenu() {
        elements.navigation?.classList.add("is-open");
        elements.backdrop?.classList.add("is-visible");

        elements.menuToggle?.setAttribute("aria-expanded", "true");

        document.body.classList.add("menu-open");
    }

    function closeMobileMenu() {
        elements.navigation?.classList.remove("is-open");
        elements.backdrop?.classList.remove("is-visible");

        elements.menuToggle?.setAttribute("aria-expanded", "false");

        document.body.classList.remove("menu-open");
    }

    function setupMobileNavigation() {
        elements.menuToggle?.addEventListener("click", () => {
            const isOpen = elements.navigation?.classList.contains("is-open");

            if (isOpen) {
                closeMobileMenu();
            } else {
                openMobileMenu();
            }
        });

        elements.sidebarClose?.addEventListener("click", closeMobileMenu);

        elements.backdrop?.addEventListener("click", closeMobileMenu);

        elements.navLinks.forEach((link) => {
            link.addEventListener("click", closeMobileMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMobileMenu();
            }
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > CONFIG.mobileBreakpoint) {
                closeMobileMenu();
            }

            applyLayout();
        });
    }

    /* =========================================
       14. THEME TOGGLE
    ========================================= */

    function applyTheme(theme) {
        const dark = theme === "dark";

        document.body.classList.toggle("dark-theme", dark);

        if (elements.themeToggle) {
            elements.themeToggle.setAttribute("aria-pressed", String(dark));

            elements.themeToggle.innerHTML = dark
                ? '<i class="fa-solid fa-sun"></i>'
                : '<i class="fa-solid fa-moon"></i>';
        }

        storage.set(CONFIG.themeKey, theme);
    }

    function setupTheme() {
        const savedTheme = storage.get(CONFIG.themeKey);

        applyTheme(savedTheme === "dark" ? "dark" : "light");

        elements.themeToggle?.addEventListener("click", () => {
            const dark = document.body.classList.contains("dark-theme");

            applyTheme(dark ? "light" : "dark");
        });
    }

    /* =========================================
       15. ACTIVE NAVIGATION
    ========================================= */

    function setupActiveNavigation() {
        const sections = elements.navLinks
            .map((link) => {
                const href = link.getAttribute("href");

                if (!href?.startsWith("#")) return null;

                const section = document.querySelector(href);

                return section ? { link, section } : null;
            })
            .filter(Boolean);

        if (!sections.length) return;

        function setActiveLink(id) {
            elements.navLinks.forEach((link) => {
                const active = link.getAttribute("href") === `#${id}`;

                link.classList.toggle("active", active);

                if (active) {
                    link.setAttribute("aria-current", "location");
                } else {
                    link.removeAttribute("aria-current");
                }
            });
        }

        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

                if (visible.length) {
                    setActiveLink(visible[0].target.id);
                }
            },
            {
                rootMargin: "-20% 0px -65% 0px",
                threshold: [0, 0.2, 0.5, 1],
            },
        );

        sections.forEach(({ section }) => {
            observer.observe(section);
        });

        const hash = window.location.hash;

        if (hash) {
            const initial = sections.find(
                ({ section }) => `#${section.id}` === hash,
            );

            if (initial) {
                setActiveLink(initial.section.id);
            }
        }
    }

    /* =========================================
       16. TOPBAR SCROLL EFFECT
    ========================================= */

    function setupTopbar() {
        if (!elements.topbar) return;

        const update = () => {
            elements.topbar.style.boxShadow =
                window.scrollY > 15 ? "0 8px 25px rgba(35,28,25,.06)" : "none";
        };

        window.addEventListener("scroll", update, {
            passive: true,
        });

        update();
    }

    /* =========================================
       17. SIDEBAR PROGRESS
    ========================================= */

    function setupProgress() {
        if (!elements.progressValue && !elements.progressFill) {
            return;
        }

        function update() {
            const scrollable =
                document.documentElement.scrollHeight - window.innerHeight;

            const percentage =
                scrollable > 0
                    ? Math.round((window.scrollY / scrollable) * 100)
                    : 0;

            if (elements.progressValue) {
                elements.progressValue.textContent = `${percentage}%`;
            }

            if (elements.progressFill) {
                elements.progressFill.style.width = `${percentage}%`;
            }
        }

        window.addEventListener("scroll", update, {
            passive: true,
        });

        window.addEventListener("resize", update);

        update();
    }

    /* =========================================
       18. ELASTIC DRAGGABLE TOY
    ========================================= */

    function createElasticToy() {
        if ($(".elastic-toy")) return;

        const toy = document.createElement("button");

        toy.type = "button";
        toy.className = "elastic-toy";

        toy.setAttribute("aria-label", "Drag and play with the elastic button");

        toy.innerHTML = `
            <span class="elastic-toy-icon">✦</span>

            <span class="elastic-toy-text">
                <strong>DRAG ME</strong>
                <small>ELASTIC PLAY</small>
            </span>
        `;

        Object.assign(toy.style, {
            position: "fixed",
            right: "28px",
            bottom: "28px",
            zIndex: "9999",
            display: "flex",
            alignItems: "center",
            gap: "11px",
            padding: "11px 17px 11px 11px",
            color: "#fff",
            background: "#ff7058",
            border: "3px solid rgba(255,255,255,.8)",
            borderRadius: "100px",
            boxShadow: "0 12px 30px rgba(255,112,88,.3)",
            cursor: "grab",
            userSelect: "none",
            touchAction: "none",
            fontFamily: "sans-serif",
        });

        const icon = toy.querySelector(".elastic-toy-icon");
        const textContainer = toy.querySelector(".elastic-toy-text");
        const strong = toy.querySelector("strong");
        const small = toy.querySelector("small");

        Object.assign(icon.style, {
            display: "grid",
            placeItems: "center",
            width: "37px",
            height: "37px",
            flexShrink: "0",
            color: "#ff7058",
            background: "#fff",
            borderRadius: "50%",
            fontSize: "22px",
            lineHeight: "22px",
        });

        Object.assign(textContainer.style, {
            display: "flex",
            flexDirection: "column",
            gap: "3px",
        });

        strong.style.cssText = "font-size:9px;letter-spacing:1px;";

        small.style.cssText = "font-size:7px;letter-spacing:1.2px;";

        document.body.appendChild(toy);

        const gsapInstance = window.gsap;
        const DraggablePlugin = window.Draggable;

        if (!gsapInstance || !DraggablePlugin) {
            console.warn("Elastic Toy: GSAP or Draggable is unavailable.");

            toy.addEventListener("click", () => {
                toy.animate(
                    [
                        { transform: "scale(1)" },
                        { transform: "scale(.85) rotate(-5deg)" },
                        { transform: "scale(1.08) rotate(4deg)" },
                        { transform: "scale(1)" },
                    ],
                    {
                        duration: 650,
                        easing: "cubic-bezier(.34,1.56,.64,1)",
                    },
                );
            });

            return;
        }

        gsapInstance.registerPlugin(DraggablePlugin);

        const messages = [
            ["DRAG ME", "ELASTIC PLAY"],
            ["BOUNCE!", "NICE MOVE"],
            ["ELASTIC!", "KEEP PLAYING"],
            ["WOW!", "ONE MORE TIME"],
        ];

        let messageIndex = 0;

        /*
            Bounds are calculated relative to the
            original fixed position, not offsetLeft.

            This allows movement in every direction.
        */

        function getBounds() {
            const rect = toy.getBoundingClientRect();

            const x = Number(gsapInstance.getProperty(toy, "x")) || 0;

            const y = Number(gsapInstance.getProperty(toy, "y")) || 0;

            const originalLeft = rect.left - x;
            const originalRight = rect.right - x;
            const originalTop = rect.top - y;
            const originalBottom = rect.bottom - y;

            return {
                minX: 16 - originalLeft,
                maxX: window.innerWidth - 16 - originalRight,
                minY: 16 - originalTop,
                maxY: window.innerHeight - 16 - originalBottom,
            };
        }

        const draggable = DraggablePlugin.create(toy, {
            type: "x,y",
            bounds: getBounds(),
            edgeResistance: 0.75,
            inertia: false,

            onPress() {
                toy.style.cursor = "grabbing";

                gsapInstance.to(toy, {
                    scale: 0.94,
                    duration: 0.15,
                });
            },

            onRelease() {
                toy.style.cursor = "grab";

                gsapInstance.to(toy, {
                    scale: 1,
                    rotation: 0,
                    duration: 0.8,
                    ease: "elastic.out(1, 0.35)",
                });
            },

            onDragEnd() {
                gsapInstance.to(toy, {
                    scale: 1,
                    rotation: 0,
                    duration: 0.8,
                    ease: "elastic.out(1, 0.4)",
                });
            },

            onClick() {
                messageIndex = (messageIndex + 1) % messages.length;

                strong.textContent = messages[messageIndex][0];

                small.textContent = messages[messageIndex][1];

                gsapInstance.fromTo(
                    icon,
                    {
                        rotation: -35,
                        scale: 0.7,
                    },
                    {
                        rotation: 0,
                        scale: 1,
                        duration: 0.8,
                        ease: "elastic.out(1, 0.3)",
                    },
                );
            },
        });

        window.addEventListener("resize", () => {
            draggable[0]?.applyBounds(getBounds());
        });

        gsapInstance.from(toy, {
            opacity: 0,
            scale: 0.7,
            duration: 0.8,
            delay: 0.3,
            ease: "back.out(1.7)",
        });
    }

    /* =========================================
       19. INITIALIZATION
    ========================================= */

    function init() {
        loadSettings();

        updateControls();

        setupRangeControls();
        setupLayoutMode();
        setupSidebarPosition();
        setupPlaygroundButtons();

        setupMobileNavigation();
        setupTheme();

        setupActiveNavigation();
        setupTopbar();
        setupProgress();

        applyLayout();

        createElasticToy();

        console.log("ELASTIC STUDIO — LESSON 029 INITIALIZED", settings);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
