/* ==========================================================================
   Peace Clickerz Photography — site scripts (no libraries needed)
   ========================================================================== */

/* ---- SETTINGS: edit these ------------------------------------------------
   whatsappNumber: country code + number, digits only. Example for India: "919876543210"
   Leave it empty ("") until you have added the real number. */
const CONFIG = {
    whatsappNumber: "919080198734"
};

document.addEventListener("DOMContentLoaded", function () {

    var waNumber = String(CONFIG.whatsappNumber).replace(/\D/g, "");

    /* Footer year */
    var yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* Mobile menu */
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (toggle && nav) {
        toggle.addEventListener("click", function () {
            var open = nav.classList.toggle("is-open");
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && nav.classList.contains("is-open")) {
                nav.classList.remove("is-open");
                toggle.setAttribute("aria-expanded", "false");
                toggle.focus();
            }
        });
    }

    /* Hide broken photos gracefully (the panel colour shows instead) */
    document.querySelectorAll("img[data-photo]").forEach(function (img) {
        img.addEventListener("error", function () { img.style.visibility = "hidden"; });
    });

    /* Floating WhatsApp button (only when a number is configured) */
    if (waNumber) {
        var wa = document.createElement("a");
        wa.className = "wa-float";
        wa.href = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent("Hello Peace Clickerz Photography!");
        wa.target = "_blank";
        wa.rel = "noopener";
        wa.setAttribute("aria-label", "Chat with us on WhatsApp");
        wa.innerHTML = '<i class="bi bi-whatsapp" aria-hidden="true"></i>';
        document.body.appendChild(wa);
    }

    /* ---- Portfolio: filters + lightbox ---- */
    var gallery = document.querySelector(".gallery");
    if (gallery) {
        var shots = Array.prototype.slice.call(gallery.querySelectorAll(".shot"));
        var filterButtons = document.querySelectorAll(".filter-btn");

        filterButtons.forEach(function (btn) {
            btn.addEventListener("click", function () {
                var filter = btn.getAttribute("data-filter");
                filterButtons.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
                shots.forEach(function (shot) {
                    shot.hidden = !(filter === "all" || shot.getAttribute("data-category") === filter);
                });
            });
        });

        var box = document.getElementById("lightbox");
        var boxImg = box.querySelector("img");
        var boxCap = box.querySelector("figcaption");
        var current = 0;

        function visibleShots() { return shots.filter(function (s) { return !s.hidden; }); }

        function show(list, index) {
            current = (index + list.length) % list.length;
            var img = list[current].querySelector("img");
            boxImg.src = img.getAttribute("data-full") || img.src;
            boxImg.alt = img.alt;
            boxCap.textContent = list[current].querySelector("figcaption").textContent;
        }

        shots.forEach(function (shot) {
            shot.querySelector("button").addEventListener("click", function () {
                var list = visibleShots();
                show(list, list.indexOf(shot));
                box.showModal();
            });
        });

        box.querySelector(".lb-prev").addEventListener("click", function () { show(visibleShots(), current - 1); });
        box.querySelector(".lb-next").addEventListener("click", function () { show(visibleShots(), current + 1); });
        box.querySelector(".lb-close").addEventListener("click", function () { box.close(); });
        box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
        box.addEventListener("keydown", function (e) {
            if (e.key === "ArrowLeft") show(visibleShots(), current - 1);
            if (e.key === "ArrowRight") show(visibleShots(), current + 1);
        });
    }

    /* ---- Contact form → WhatsApp ---- */
    var form = document.getElementById("contactForm");
    if (form) {
        var status = document.getElementById("formStatus");
        var dateInput = document.getElementById("eventDate");
        if (dateInput) dateInput.min = new Date().toISOString().split("T")[0];

        form.addEventListener("submit", function (e) {
            e.preventDefault();
            status.className = "form-status";

            if (!waNumber) {
                status.className = "form-status is-error";
                status.textContent = "Online enquiries are being set up. Please check back soon.";
                return;
            }

            var v = function (id) { return document.getElementById(id).value.trim(); };
            var text =
                "Hello Peace Clickerz Photography!\n\n" +
                "Name: " + v("customerName") + "\n" +
                "Phone: " + v("customerPhone") + "\n" +
                "Event: " + v("eventType") + "\n" +
                "Date: " + (v("eventDate") || "Not decided yet") + "\n" +
                "Location: " + (v("eventLocation") || "Not decided yet") + "\n" +
                "Message: " + (v("customerMessage") || "-");

            window.open("https://wa.me/" + waNumber + "?text=" + encodeURIComponent(text), "_blank", "noopener");
            status.textContent = "Opening WhatsApp with your enquiry…";
        });
    }
});


/* ==========================================================================
   Motion: scroll reveals, progress bar, header shrink, hero parallax.
   Everything is skipped for visitors who prefer reduced motion.
   ========================================================================== */
(function () {
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var header = document.querySelector(".site-header");
    var bar = document.querySelector(".progress");

    function onScroll() {
        var y = window.pageYOffset || document.documentElement.scrollTop;
        var h = document.documentElement.scrollHeight - window.innerHeight;
        if (bar && h > 0) bar.style.transform = "scaleX(" + Math.min(1, y / h) + ")";
        if (header) header.classList.toggle("is-scrolled", y > 24);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var targets = document.querySelectorAll(
        ".section-head, .tile, .cat, .svc-card, .feat-grid > li, .svc-grid > li, .strip img, .trio img, .shot, .steps li, .inc-list li, .commit, .faq details, .contact-list li, .form-panel, .principles li, .split-media, .split > div:last-child, .seo-block > div, .plist, .pager a, .banner-inner"
    );
    if (calm || !("IntersectionObserver" in window)) {
        targets.forEach(function (el) { el.classList.add("is-in"); });
        return;
    }
    targets.forEach(function (el) {
        el.setAttribute("data-reveal", "");
        var sibs = el.parentElement ? Array.prototype.slice.call(el.parentElement.children) : [];
        el.style.setProperty("--d", Math.min(sibs.indexOf(el), 6) * 90 + "ms");
    });
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    targets.forEach(function (el) { io.observe(el); });

    /* Gentle parallax on the hero lens (mouse devices only) */
    var lens = document.querySelector(".hero-lens .lens");
    if (lens && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        var hero = document.querySelector(".hero");
        hero.addEventListener("mousemove", function (e) {
            var r = hero.getBoundingClientRect();
            var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
            lens.style.transform = "translate(" + (x * 16) + "px," + (y * 12) + "px)";
        });
        hero.addEventListener("mouseleave", function () { lens.style.transform = ""; });
    }
})();
