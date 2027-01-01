/* ==========================================================================
   Peace Clickerz: motion layer (no libraries).
   Hero parallax, fanned cards, 3D gallery, tilting work cards, counters.
   Everything respects "reduce motion".
   ========================================================================== */
(function () {
    "use strict";
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    /* ---- reveal-on-scroll for .mrv blocks, fan, counters ---- */
    function countUp(el) {
        var to = parseInt(el.getAttribute("data-count"), 10) || 0;
        if (calm) { el.textContent = to; return; }
        var t0 = null, dur = 1400;
        function step(t) {
            if (!t0) t0 = t;
            var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
            el.textContent = Math.round(to * e);
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }
    if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                var el = e.target;
                el.classList.add("in");
                if (el.classList.contains("fan")) el.classList.add("is-in");
                $$("[data-count]", el).forEach(countUp);
                if (el.hasAttribute("data-count")) countUp(el);
                io.unobserve(el);
            });
        }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
        $$(".mrv, .fan").forEach(function (el) { io.observe(el); });
    } else {
        $$(".mrv").forEach(function (el) { el.classList.add("in"); });
        $$(".fan").forEach(function (el) { el.classList.add("is-in"); });
        $$("[data-count]").forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
    }

    /* ---- hero parallax (mouse devices) ---- */
    var stage = $(".mstage");
    if (stage && fine && !calm) {
        var raf = 0, nx = 0, ny = 0;
        stage.parentElement.addEventListener("mousemove", function (e) {
            var r = stage.getBoundingClientRect();
            nx = (e.clientX - r.left) / r.width - 0.5;
            ny = (e.clientY - r.top) / r.height - 0.5;
            if (!raf) raf = requestAnimationFrame(function () {
                stage.style.setProperty("--px", nx.toFixed(3));
                stage.style.setProperty("--py", ny.toFixed(3));
                var lens = $(".mlens .lens", stage);
                if (lens) lens.style.transform = "translate(" + (nx * -14).toFixed(1) + "px," + (ny * -10).toFixed(1) + "px)";
                raf = 0;
            });
        });
    }

    /* ---- 3D gallery: rotate with scroll, pin the section ---- */
    var exh = $(".exh");
    if (exh) {
        var cyl = $(".cyl", exh);
        if (!calm) exh.classList.add("is-pinned");
        var ticking = false;
        var update = function () {
            ticking = false;
            if (calm) return;
            var r = exh.getBoundingClientRect();
            var total = exh.offsetHeight - window.innerHeight;
            var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
            cyl.style.transform = "rotateX(-7deg) rotateY(" + (-20 - p * 320).toFixed(1) + "deg)";
        };
        window.addEventListener("scroll", function () {
            if (!ticking) { ticking = true; requestAnimationFrame(update); }
        }, { passive: true });
        window.addEventListener("resize", update);
        update();
    }

    /* ---- works row: tilt cards by distance from centre, drag to scroll ---- */
    var track = $(".wtrack");
    if (track && !window.__gsapWorks) {
        var cards = $$(".wcard", track);
        var tilt = function () {
            var mid = track.getBoundingClientRect().left + track.clientWidth / 2;
            cards.forEach(function (c) {
                var b = c.getBoundingClientRect();
                var d = (b.left + b.width / 2 - mid) / (track.clientWidth / 2);
                d = Math.max(-1.4, Math.min(1.4, d));
                c.style.setProperty("--ry", (calm ? 0 : d * -26).toFixed(1) + "deg");
                c.style.setProperty("--sc", (calm ? 1 : 1 - Math.abs(d) * 0.07).toFixed(3));
            });
        };
        var tt = false;
        track.addEventListener("scroll", function () {
            if (!tt) { tt = true; requestAnimationFrame(function () { tt = false; tilt(); }); }
        }, { passive: true });
        window.addEventListener("resize", tilt);
        tilt();
        // gentle intro nudge so people see it moves
        if (!calm && "IntersectionObserver" in window) {
            var once = new IntersectionObserver(function (en) {
                if (en[0].isIntersecting) { track.scrollBy({ left: 120, behavior: "smooth" }); once.disconnect(); }
            }, { threshold: 0.6 });
            once.observe(track);
        }
        // mouse drag
        var down = false, sx = 0, sl = 0, moved = false;
        track.addEventListener("mousedown", function (e) { down = true; moved = false; sx = e.pageX; sl = track.scrollLeft; track.classList.add("drag"); });
        window.addEventListener("mouseup", function () { down = false; track.classList.remove("drag"); });
        track.addEventListener("mousemove", function (e) {
            if (!down) return;
            var dx = e.pageX - sx;
            if (Math.abs(dx) > 4) moved = true;
            track.scrollLeft = sl - dx;
        });
        track.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    }

    /* ---- letter forms: mailbox animation; home form opens WhatsApp ---- */
    function playMail(form) {
        if (!window.gsap || calm) return;
        var st = form.closest(".mail-stage"), slot = st && $(".slot", st), box = st && $(".mailbox", st);
        if (!slot) return;
        var s = slot.getBoundingClientRect(), f = form.getBoundingClientRect();
        var dx = (s.left + s.width / 2) - (f.left + f.width / 2), dy = (s.top + s.height / 2) - (f.top + f.height / 2);
        var tl = window.gsap.timeline();
        tl.to(form, { duration: 0.85, ease: "power3.in", x: dx, y: dy, scale: 0.1, rotate: 14, opacity: 0.15, transformOrigin: "50% 50%" })
          .to(box, { duration: 0.12, rotate: -3, yoyo: true, repeat: 3, ease: "sine.inOut", transformOrigin: "50% 100%" }, "-=0.05")
          .to(form, { duration: 0.7, delay: 0.5, x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, ease: "back.out(1.4)", clearProps: "transform,opacity" });
    }
    var hl = document.getElementById("homeLetter");
    if (hl) {
        hl.addEventListener("submit", function (e) {
            e.preventDefault();
            var st = document.getElementById("hlStatus");
            var name = document.getElementById("hlName").value.trim(), phone = document.getElementById("hlPhone").value.trim();
            if (!name || !phone) { st.className = "form-status is-error"; st.textContent = "Please add your name and mobile number."; return; }
            var msg = document.getElementById("hlMsg").value.trim();
            var text = "Hello Peace Clickerz Photography!\n\nName: " + name + "\nPhone: " + phone + "\nMessage: " + (msg || "-");
            window.open("https://wa.me/919080198734?text=" + encodeURIComponent(text), "_blank", "noopener");
            st.className = "form-status"; st.textContent = "Opening WhatsApp with your message\u2026";
            playMail(hl);
        });
    }
    var cf = document.getElementById("contactForm");
    if (cf) cf.addEventListener("submit", function () { playMail(cf); });

    /* portfolio.html#maternity etc. opens that filter */
    var hf = (location.hash || "").replace("#", "");
    if (hf) {
        var fb = document.querySelector('.filter-btn[data-filter="' + hf + '"]');
        if (fb) setTimeout(function () { fb.click(); }, 80);
    }

    /* ---- footer lens: opens when it scrolls into view, click for the full shutter ---- */
    var lensBox = document.querySelector(".ft-lens"), lensBtn = document.querySelector(".lens-btn"), foot = document.querySelector(".ft2");
    if (lensBox && lensBtn) {
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { lensBox.classList.add("in-view"); ob.disconnect(); } }, { threshold: 0.4 }).observe(lensBox);
        } else lensBox.classList.add("in-view");
        lensBtn.addEventListener("click", function () {
            var open = lensBox.classList.toggle("is-open");
            lensBtn.setAttribute("aria-pressed", open ? "true" : "false");
            if (foot && !calm) { foot.classList.remove("flash"); void foot.offsetWidth; foot.classList.add("flash"); }
        });
    }
    /* ---- page curtain between pages ---- */
    var curtain = document.querySelector(".pt");
    if (curtain && !calm) {
        document.addEventListener("click", function (e) {
            var a = e.target.closest && e.target.closest("a[href]");
            if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank" || a.hasAttribute("download")) return;
            var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
            if (u.protocol !== "http:" && u.protocol !== "https:" && u.protocol !== "file:") return;
            if (u.protocol !== "file:" && u.origin !== location.origin) return;
            if (u.pathname === location.pathname && u.search === location.search) return;
            e.preventDefault();
            curtain.classList.add("go");
            setTimeout(function () { location.href = a.href; }, 480);
        });
        window.addEventListener("pageshow", function () { curtain.classList.remove("go"); });
    }
})();
