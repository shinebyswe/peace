/* ==========================================================================
   Peace Clickerz: scroll-driven motion (GSAP + ScrollTrigger + Lenis).
   - smooth scrolling on every page
   - home hero is pinned: wordmark and photos fly apart while the view zooms
     into the camera lens
   - fan of cards opens with scroll, headings reveal word by word,
     "Our Works" turns into a pinned sideways scroll on desktop
   - custom cursor and magnetic buttons on mouse devices
   Visitors with "reduce motion" get the calm version (no script runs).
   ========================================================================== */
(function () {
    "use strict";
    if (!window.gsap || !window.ScrollTrigger) return;
    var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return;
    var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var wide = window.innerWidth >= 900;
    var $ = function (s, c) { return (c || document).querySelector(s); };
    var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    window.__gsapMotion = true;
    document.documentElement.classList.add("gsap-on");

    /* ---------------- smooth scrolling ---------------- */
    var lenis = null;
    if (window.Lenis) {
        lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.95 });
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
        gsap.ticker.lagSmoothing(0);
        document.addEventListener("click", function (e) {
            var a = e.target.closest && e.target.closest('a[href^="#"]');
            if (!a) return;
            var id = a.getAttribute("href");
            if (id.length < 2) return;
            var el = document.querySelector(id);
            if (el) { e.preventDefault(); lenis.scrollTo(el, { offset: -90 }); }
        });
    }

    /* ---------------- word-by-word headings ---------------- */
    function splitWords(el) {
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
        var nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(function (n) {
            if (!n.nodeValue.trim()) return;
            var frag = document.createDocumentFragment();
            n.nodeValue.split(/(\s+)/).forEach(function (p) {
                if (!p) return;
                if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(" ")); return; }
                var w = document.createElement("span"); w.className = "w";
                var i = document.createElement("span"); i.className = "wi"; i.textContent = p;
                w.appendChild(i); frag.appendChild(w);
            });
            n.parentNode.replaceChild(frag, n);
        });
        return $$(".wi", el);
    }
    $$(".msec h2.big, .page-head h1, .chero h1").forEach(function (h) {
        h.classList.remove("mrv");
        h.style.opacity = ""; h.style.transform = "";
        var words = splitWords(h);
        if (!words.length) return;
        gsap.set(words, { yPercent: 118, rotate: 5 });
        ScrollTrigger.create({
            trigger: h, start: "top 90%", once: true,
            onEnter: function () { gsap.to(words, { yPercent: 0, rotate: 0, duration: 1, ease: "power4.out", stagger: 0.07 }); }
        });
    });

    /* ---------------- home hero: pinned, zooms into the lens ---------------- */
    var stage = $(".mstage");
    if (stage) {
        stage.classList.add("gsap-hero");
        $$(".fc", stage).forEach(function (fc) {
            var w = document.createElement("div"); w.className = "fcw";
            fc.parentNode.insertBefore(w, fc); w.appendChild(fc);
        });
        var portal = $(".portal", stage), person = $(".mp-in", stage), pimg = $(".mp-in img", stage);
        var LENS_X = 0.665, LENS_Y = 0.70, LENS_D = 0.19;      // lens position/size inside the cutout
        var zoom = 8, cover = 30;
        var placePortal = function () {
            var holder = $(".mperson", stage);
            var ph = holder.clientHeight, pw = ph * 943 / 1352;
            var x = holder.offsetLeft + (holder.clientWidth - pw) / 2 + LENS_X * pw;
            var y = holder.offsetTop + LENS_Y * ph;
            var d = LENS_D * pw;
            portal.style.left = x + "px"; portal.style.top = y + "px";
            portal.style.width = d + "px"; portal.style.height = d + "px";
            cover = Math.hypot(stage.clientWidth, stage.clientHeight) * 2.1 / d;
        };
        placePortal();
        ScrollTrigger.addEventListener("refreshInit", placePortal);

        var vw = function () { return window.innerWidth; };
        var tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: stage, start: "top top", end: "+=160%", pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true }
        });
        var cards = $$(".fcw", stage);
        tl.to(".mword", { scale: 1.6, opacity: 0, duration: 0.55 }, 0)
          .to(cards[0], { x: function () { return -vw() * 0.55; }, y: -90, opacity: 0, duration: 0.5 }, 0)
          .to(cards[1], { x: function () { return vw() * 0.55; }, y: -110, opacity: 0, duration: 0.5 }, 0)
          .to(cards[2], { x: function () { return -vw() * 0.5; }, y: 140, opacity: 0, duration: 0.45 }, 0)
          .to(cards[3], { x: function () { return vw() * 0.5; }, y: 150, opacity: 0, duration: 0.45 }, 0)
          .to(".mstrip", { yPercent: 130, opacity: 0, duration: 0.4 }, 0)
          .to([".mpill", ".mscroll"], { opacity: 0, duration: 0.15 }, 0)
          .fromTo(person, { scale: 1, transformOrigin: (LENS_X * 100) + "% " + (LENS_Y * 100) + "%" },
                          { scale: zoom, transformOrigin: (LENS_X * 100) + "% " + (LENS_Y * 100) + "%", ease: "power2.in", duration: 0.9 }, 0.1)
          .fromTo(portal, { scale: 0.25, opacity: 0 },
                          { scale: function () { return cover; }, opacity: 1, ease: "power3.in", duration: 0.5 }, 0.5);
    }

    /* ---------------- fan of service cards opens with scroll ---------------- */
    var fanWrap = $(".fan-wrap");
    if (fanWrap && wide) {
        fanWrap.classList.add("scrub");
        gsap.fromTo(fanWrap, { "--spread": 0 }, {
            "--spread": 1, ease: "none",
            scrollTrigger: { trigger: fanWrap, start: "top 88%", end: "top 38%", scrub: 0.5 }
        });
    }

    /* ---------------- about: words light up, photographer pops out of the disc ---------------- */
    var read = $(".read");
    if (read) {
        var rw = splitWords(read);
        gsap.fromTo(rw, { opacity: 0.14 }, { opacity: 1, ease: "none", stagger: 0.12,
            scrollTrigger: { trigger: read, start: "top 82%", end: "bottom 48%", scrub: 0.4 } });
    }
    var disc = $(".pop-disc");
    if (disc) {
        var ptl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".pop", start: "top 88%", end: "top 28%", scrub: 0.6 } });
        ptl.fromTo(disc, { scale: 0.15, opacity: 0.3 }, { scale: 1, opacity: 1 }, 0)
           .fromTo(".pop-img", { yPercent: 22, scale: 0.9, opacity: 0.2 }, { yPercent: 0, scale: 1, opacity: 1 }, 0)
           .fromTo(".pop .note", { scale: 0.4, opacity: 0, y: 50 }, { scale: 1, opacity: 1, y: 0, stagger: 0.18, ease: "back.out(1.7)" }, 0.35);
    }

    /* ---------------- process ring ---------------- */
    var ring = $(".pring-o");
    if (ring) {
        gsap.fromTo(ring, { scale: 0.6, rotate: -120 }, { scale: 1, rotate: 0, ease: "none",
            scrollTrigger: { trigger: ".proc-row", start: "top 92%", end: "top 38%", scrub: 0.6 } });
    }

    /* ---------------- bento image parallax ---------------- */
    $$(".bt--img img").forEach(function (im) {
        im.style.transition = "none";
        gsap.set(im, { scale: 1.2 });
        gsap.fromTo(im, { yPercent: -7 }, { yPercent: 7, ease: "none",
            scrollTrigger: { trigger: im.parentNode, start: "top bottom", end: "bottom top", scrub: true } });
    });

    /* ---------------- polaroids settle ---------------- */
    $$(".pol img").forEach(function (im) {
        gsap.fromTo(im, { scale: 1.25 }, { scale: 1, ease: "none",
            scrollTrigger: { trigger: im.parentNode, start: "top 95%", end: "top 45%", scrub: true } });
    });

    /* ---------------- final CTA grows in ---------------- */
    
    /* ---------------- "Our Works": stacking cards ---------------- */
    var stks = $$(".stk");
    stks.forEach(function (c, i) {
        var img = $("img", c), dim = $(".stk-dim", c), inner = $(".stk-in", c);
        gsap.fromTo(img, { scale: 1.3 }, { scale: 1, ease: "none",
            scrollTrigger: { trigger: c, start: "top bottom", end: "top 30%", scrub: true } });
        gsap.from(c, { rotate: i % 2 ? 4 : -4, y: 60, opacity: 0.4, duration: 1, ease: "power3.out",
            scrollTrigger: { trigger: c, start: "top 92%", once: true } });
        var next = stks[i + 1];
        if (next) {
            gsap.to(inner, { scale: 0.9, ease: "none", scrollTrigger: { trigger: next, start: "top 90%", end: "top 22%", scrub: true } });
            gsap.to(dim, { opacity: 0.65, ease: "none", scrollTrigger: { trigger: next, start: "top 90%", end: "top 22%", scrub: true } });
        }
    });

    /* ---------------- "Some Moments Pass": columns drift in opposite directions ---------------- */
    $$(".mm-col").forEach(function (col, i) {
        gsap.fromTo(col, { yPercent: i === 1 ? -14 : 14 }, { yPercent: i === 1 ? 14 : -14, ease: "none",
            scrollTrigger: { trigger: ".mm-wrap", start: "top bottom", end: "bottom top", scrub: true } });
    });

    /* ---------------- letter + mailbox slide in ---------------- */
    var lcard = $(".letter .letter-card");
    if (lcard) {
        gsap.fromTo(lcard, { y: 110, rotate: -7, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, ease: "none",
            scrollTrigger: { trigger: ".letter", start: "top 82%", end: "top 32%", scrub: 0.6 } });
        gsap.fromTo(".letter .mailbox", { x: 120, opacity: 0, rotate: 6 }, { x: 0, opacity: 1, rotate: 0, ease: "none",
            scrollTrigger: { trigger: ".letter", start: "top 85%", end: "top 35%", scrub: 0.6 } });
        gsap.to(".letter .film", { xPercent: -6, ease: "none", scrollTrigger: { trigger: ".letter", start: "top bottom", end: "bottom top", scrub: true } });
        var listen = $(".listen");
        if (listen) {
            var lw = splitWords(listen);
            gsap.set(lw, { yPercent: 115 });
            ScrollTrigger.create({ trigger: listen, start: "top 88%", once: true,
                onEnter: function () { gsap.to(lw, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.12 }); } });
        }
    }

    /* ---------------- aperture opens, rotates ---------------- */
    var ap = $(".aperture");
    if (ap) {
        gsap.set(".blade", { y: 0 });
        gsap.to(".blade", { y: -48, ease: "none", scrollTrigger: { trigger: ".mcta", start: "top 80%", end: "center 50%", scrub: 0.7 } });
        gsap.to(ap, { rotation: 120, ease: "none", scrollTrigger: { trigger: ".mcta", start: "top bottom", end: "bottom top", scrub: true } });
        var cs = $(".mcta h2");
        if (cs) {
            var cw = splitWords(cs);
            gsap.set(cw, { yPercent: 115 });
            ScrollTrigger.create({ trigger: cs, start: "top 90%", once: true,
                onEnter: function () { gsap.to(cw, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.12 }); } });
        }
    }

    /* ---------------- contact page ---------------- */
    var chero = $(".chero");
    if (chero) {
        gsap.to(".chero .mword", { scale: 1.45, opacity: 0, ease: "none", scrollTrigger: { trigger: chero, start: "top top", end: "bottom top", scrub: true } });
        $$(".cf", chero).forEach(function (c, i) {
            gsap.to(c, { y: (i + 1) * -70, ease: "none", scrollTrigger: { trigger: chero, start: "top top", end: "bottom top", scrub: true } });
        });
        var tiles = $$(".c-tile");
        gsap.from(tiles, { y: 70, opacity: 0, rotateX: -18, transformPerspective: 800, duration: 0.9, ease: "power3.out", stagger: 0.09,
            scrollTrigger: { trigger: ".c-tiles", start: "top 85%", once: true } });
        if (fine) {
            tiles.forEach(function (tile) {
                var rx = gsap.quickTo(tile, "rotationX", { duration: 0.5, ease: "power3" }), ry = gsap.quickTo(tile, "rotationY", { duration: 0.5, ease: "power3" });
                tile.addEventListener("pointermove", function (e) {
                    var r = tile.getBoundingClientRect();
                    ry(((e.clientX - r.left) / r.width - 0.5) * 14); rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
                });
                tile.addEventListener("pointerleave", function () { rx(0); ry(0); });
            });
            gsap.set(tiles, { transformPerspective: 800 });
        }
    }

    /* ---------------- scrolling words band reacts to scroll speed ---------------- */
    var band = $(".mband-track");
    if (band) {
        var loop = gsap.to(band, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
        ScrollTrigger.create({
            onUpdate: function (self) {
                var v = Math.min(6, Math.abs(self.getVelocity()) / 350);
                gsap.to(loop, { timeScale: (self.direction > 0 ? 1 : -1) * (1 + v), duration: 0.2, overwrite: true });
                gsap.to(loop, { timeScale: self.direction > 0 ? 1 : -1, duration: 1.2, delay: 0.2, overwrite: false });
            }
        });
    }

    /* ---------------- cursor + magnetic buttons (mouse only) ---------------- */
    if (fine) {
        var cur = document.createElement("div"); cur.className = "cur"; cur.setAttribute("aria-hidden", "true");
        var dot = document.createElement("div"); dot.className = "cur-dot"; dot.setAttribute("aria-hidden", "true");
        document.body.appendChild(cur); document.body.appendChild(dot);
        var cx = gsap.quickTo(cur, "x", { duration: 0.45, ease: "power3" }), cy = gsap.quickTo(cur, "y", { duration: 0.45, ease: "power3" });
        var dx = gsap.quickTo(dot, "x", { duration: 0.08 }), dy = gsap.quickTo(dot, "y", { duration: 0.08 });
        window.addEventListener("mousemove", function (e) {
            document.documentElement.classList.add("cur-on");
            cx(e.clientX); cy(e.clientY); dx(e.clientX); dy(e.clientY);
        }, { passive: true });
        document.addEventListener("mouseover", function (e) {
            var t = e.target;
            var view = t.closest && t.closest(".wcard, .fan a, .fc, .pan");
            var link = t.closest && t.closest("a, button, summary, .btn");
            cur.classList.toggle("is-view", !!view);
            cur.classList.toggle("is-link", !!link && !view);
        });
        document.addEventListener("mouseleave", function () { document.documentElement.classList.remove("cur-on"); });

        $$(".btn").forEach(function (b) {
            b.style.transition = "background-color .25s, border-color .25s, color .25s, box-shadow .25s";
            var xt = gsap.quickTo(b, "x", { duration: 0.4, ease: "power3" }), yt = gsap.quickTo(b, "y", { duration: 0.4, ease: "power3" });
            b.addEventListener("pointermove", function (e) {
                var r = b.getBoundingClientRect();
                xt((e.clientX - r.left - r.width / 2) * 0.28); yt((e.clientY - r.top - r.height / 2) * 0.38);
            });
            b.addEventListener("pointerleave", function () { xt(0); yt(0); });
        });
    }

    /* ---------------- "Some Moments Pass": tiles gather in the middle, then spread ---------------- */
    var mgw = $(".mgrid-wrap");
    if (mgw) {
        var mtiles = $$(".mgrid img", mgw);
        var mtl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: mgw, start: "top top", end: "+=130%", pin: true, scrub: 0.7, invalidateOnRefresh: true } });
        mtl.fromTo(mtiles, {
            x: function (i, el) { return mgw.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2); },
            y: function (i, el) { return mgw.clientHeight / 2 - (el.offsetTop + el.offsetHeight / 2); },
            scale: 0.26, opacity: 0, rotate: function (i) { return (i % 2 ? 1 : -1) * (5 + (i % 4) * 3); }
        }, { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0, ease: "power3.out", duration: 0.75, stagger: { each: 0.035, from: "center" } }, 0)
          .fromTo(".mm-over .btn", { opacity: 0, y: 40, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.25 }, 0.8);
    }

    /* ---------------- numbers: polaroids slide out of the camera ---------------- */
    var pols = $$(".nums .pol");
    if (pols.length) {
        gsap.fromTo(pols, { y: -240, scale: 0.55, opacity: 0 }, { y: 0, scale: 1, opacity: 1, ease: "back.out(1.15)", stagger: 0.2,
            scrollTrigger: { trigger: ".nums", start: "top 88%", end: "top 30%", scrub: 0.8 } });
        var cw = $(".cam-wrap");
        if (cw) gsap.fromTo(cw, { y: 40, scale: 0.82, rotate: -4 }, { y: 0, scale: 1, rotate: 0, ease: "none",
            scrollTrigger: { trigger: cw, start: "top 92%", end: "top 50%", scrub: true } });
    }

    /* ---------------- footer: heading, columns and lens arrive ---------------- */
    var ftt = $(".ft-title");
    if (ftt) {
        var fw = splitWords(ftt);
        gsap.set(fw, { yPercent: 115 });
        ScrollTrigger.create({ trigger: ftt, start: "top 92%", once: true,
            onEnter: function () { gsap.to(fw, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger: 0.12 }); } });
        gsap.from(".ft-col li", { y: 26, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, scrollTrigger: { trigger: ".ft-grid", start: "top 90%", once: true } });
        gsap.from(".ft-lens", { scale: 0.55, rotate: -50, opacity: 0, duration: 1.3, ease: "power3.out", scrollTrigger: { trigger: ".ft-grid", start: "top 92%", once: true } });
        gsap.from(".ft-bottom > *", { y: 20, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power2.out", scrollTrigger: { trigger: ".ft-bottom", start: "top 98%", once: true } });
    }

    /* ---------------- refresh after images and fonts settle ---------------- */
    window.addEventListener("load", function () { setTimeout(function () { ScrollTrigger.refresh(); }, 250); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
