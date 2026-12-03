/* ============================================================
   ANNATORIA — GSAP MOTION LAYER (additive)
   ------------------------------------------------------------
   Pure progressive enhancement. The site's existing CSS reveals
   ([data-reveal]) and vanilla JS (parallax, editorial fold, nav)
   are untouched — this file only animates elements that NO other
   system transforms, and NEVER touches the hero section (it
   keeps its initial CSS reveals + vanilla parallax exactly).

   Magnetic hover uses .has-gsap so the transform handoff only
   happens when GSAP actually loaded. If the CDN is blocked or
   the user prefers reduced motion, this whole file no-ops and
   the site behaves exactly as before.
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  if (reduceMotion) return;
  if (!window.gsap) return; // CDN blocked → keep existing behavior

  gsap.registerPlugin(ScrollTrigger);
  document.body.classList.add("has-gsap");

  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ----------------------------------------------------------
     1. BUTTER-SMOOTH SCROLL (Lenis) — desktop pointers only
     ---------------------------------------------------------- */
  var lenis = null;
  if (finePointer && window.Lenis) {
    lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  /* ----------------------------------------------------------
     2. SCROLL PROGRESS BAR
     ---------------------------------------------------------- */
  var progress = document.createElement("div");
  progress.className = "ann-motion-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);
  gsap.fromTo(
    progress,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: "none",
      scrollTrigger: {
        trigger: document.body,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.3,
      },
    },
  );

  /* NOTE: no hero effects — the hero keeps its initial behavior
     (CSS reveals + vanilla parallax). The motion layer starts
     below the hero. */

  /* ----------------------------------------------------------
     3. EDITORIAL — collage + copy drift apart on scroll.
     (Photos themselves are owned by the CSS reveal + fold JS,
     so only the free parent wrappers move here.)
     ---------------------------------------------------------- */
  var collage = document.querySelector(".ann-editorial__collage");
  if (collage) {
    gsap.fromTo(
      collage,
      { y: 60 },
      {
        y: -60,
        ease: "none",
        scrollTrigger: {
          trigger: ".ann-editorial",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }

  var edContent = document.querySelector(".ann-editorial__content");
  if (edContent) {
    gsap.fromTo(
      edContent,
      { y: 30 },
      {
        y: -30,
        ease: "none",
        scrollTrigger: {
          trigger: ".ann-editorial",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }

  var edGrid = document.querySelector(".ann-editorial__grid");
  if (edGrid) {
    gsap.fromTo(
      edGrid,
      { y: 50, opacity: 0.4 },
      {
        y: -50,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".ann-editorial",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }

  /* ----------------------------------------------------------
     4. SECTION GRIDS — gentle layered drift (parents only)
     ---------------------------------------------------------- */
  [
    { sel: ".ann-social", y: 36 },
    { sel: ".ann-moments", y: 44 },
    { sel: ".ann-music", y: 30 },
  ].forEach(function (cfg) {
    var el = document.querySelector(cfg.sel);
    if (!el) return;
    gsap.fromTo(
      el,
      { y: cfg.y },
      {
        y: -cfg.y,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  });

  // Bottom media strip — slow sideways slide as you scroll past
  var strip = document.querySelector(".ann-strip");
  if (strip) {
    gsap.fromTo(
      strip,
      { x: 28 },
      {
        x: -28,
        ease: "none",
        scrollTrigger: {
          trigger: strip,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }

  /* ----------------------------------------------------------
     5. FOOTER — the one reveal GSAP owns (no data-reveal on it)
     ---------------------------------------------------------- */
  var footer = document.querySelector(".ann-footer");
  if (footer) {
    gsap.from(footer, {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: footer,
        start: "top 92%",
        once: true,
      },
    });
  }

  /* ----------------------------------------------------------
     6. AMBIENT LOOPS — living details
     ---------------------------------------------------------- */
  var cueArrow = document.querySelector(".ann-scroll-cue__arrow");
  if (cueArrow) {
    gsap.to(cueArrow, {
      y: 4,
      duration: 1.2,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  }

  /* ----------------------------------------------------------
     7. MAGNETIC CONTROLS — buttons lean toward the cursor
     ---------------------------------------------------------- */
  if (finePointer) {
    var magnetics = document.querySelectorAll(
      ".ann-btn:not([data-reveal-child]), .ann-track__play",
    );
    magnetics.forEach(function (el) {
      if (el.closest(".ann-hero")) return; // hero stays stock
      var xTo = gsap.quickTo(el, "x", {
        duration: 0.35,
        ease: "power3.out",
      });
      var yTo = gsap.quickTo(el, "y", {
        duration: 0.35,
        ease: "power3.out",
      });
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.28);
      });
      el.addEventListener("mouseleave", function () {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "elastic.out(1, 0.4)",
        });
      });
    });
  }

  /* ----------------------------------------------------------
     8. PHOTO-INNER PARALLAX — images drift inside their frames.
     Editorial imgs have no CSS/JS transform, so GSAP owns them
     fully. Strip / release-art imgs keep their CSS hover-zoom,
     so they parallax via object-position instead (zero
     transform conflict).
     ---------------------------------------------------------- */
  var edPhotos = document.querySelectorAll(".ann-editorial__photo img");
  edPhotos.forEach(function (img, i) {
    var depth = [14, -10, 12][i % 3]; // each photo its own speed
    gsap.set(img, { scale: 1.18 });
    gsap.fromTo(
      img,
      { yPercent: -depth / 2 },
      {
        yPercent: depth / 2,
        ease: "none",
        scrollTrigger: {
          trigger: ".ann-editorial__collage",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  });

  document
    .querySelectorAll(".ann-strip__item img, .ann-release__art")
    .forEach(function (img) {
      var frame =
        img.closest(".ann-strip__item, .ann-release") || img;
      gsap.fromTo(
        img,
        { objectPosition: "50% 18%" },
        {
          objectPosition: "50% 82%",
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });

  /* ----------------------------------------------------------
     9. TRACK ROWS — staggered slide-in (rows have no reveal
     of their own; the list's CSS fade composes underneath).
     ---------------------------------------------------------- */
  var tracks = document.querySelectorAll(".ann-track");
  if (tracks.length) {
    gsap.from(tracks, {
      x: 40,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
      stagger: 0.1,
      scrollTrigger: {
        trigger: ".ann-tracklist",
        start: "top 82%",
        once: true,
      },
    });
  }

  /* ----------------------------------------------------------
     10. EDITORIAL CORNERS — labels float at different speeds
     ---------------------------------------------------------- */
  document
    .querySelectorAll(".ann-editorial__corner.tl, .ann-editorial__corner.tr")
    .forEach(function (el) {
      gsap.fromTo(
        el,
        { y: 24 },
        {
          y: -24,
          ease: "none",
          scrollTrigger: {
            trigger: ".ann-editorial",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });
  document
    .querySelectorAll(".ann-editorial__corner.bl, .ann-editorial__corner.br")
    .forEach(function (el) {
      gsap.fromTo(
        el,
        { y: -18 },
        {
          y: 18,
          ease: "none",
          scrollTrigger: {
            trigger: ".ann-editorial",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    });

  /* NOTE: hero scroll cue + hero portrait left stock (see above). */

  /* ----------------------------------------------------------
     11. SCROLL-VELOCITY SKEW — bands lean into fast scrolling
     ---------------------------------------------------------- */
  var skewYTargets = document.querySelectorAll(".ann-strip, .ann-moments");
  var skewXTargets = document.querySelectorAll(".ann-marquee");
  if (skewYTargets.length || skewXTargets.length) {
    var skewYSetter =
      skewYTargets.length &&
      gsap.quickSetter(skewYTargets, "skewY", "deg");
    var skewXSetter =
      skewXTargets.length &&
      gsap.quickSetter(skewXTargets, "skewX", "deg");
    var skewProxy = { y: 0, x: 0 };
    ScrollTrigger.create({
      onUpdate: function (self) {
        var v = gsap.utils.clamp(-8, 8, self.getVelocity() / -280);
        if (skewYSetter) {
          if (Math.abs(v) > Math.abs(skewProxy.y)) {
            skewProxy.y = v;
            gsap.to(skewProxy, {
              y: 0,
              duration: 0.7,
              ease: "power3.out",
              overwrite: true,
              onUpdate: function () {
                skewYSetter(skewProxy.y);
              },
            });
          }
        }
        if (skewXSetter) {
          var vx = gsap.utils.clamp(-6, 6, v * 0.7);
          if (Math.abs(vx) > Math.abs(skewProxy.x)) {
            skewProxy.x = vx;
            gsap.to(skewProxy, {
              x: 0,
              duration: 0.7,
              ease: "power3.out",
              overwrite: true,
              onUpdate: function () {
                skewXSetter(skewProxy.x);
              },
            });
          }
        }
      },
    });
  }

  /* ----------------------------------------------------------
     12. GIANT WORD BAND — huge outline text slides on scroll
     ---------------------------------------------------------- */
  var giantWord = document.querySelector(".ann-giant__word");
  if (giantWord) {
    gsap.fromTo(
      giantWord,
      { xPercent: -6 },
      {
        xPercent: 6,
        ease: "none",
        scrollTrigger: {
          trigger: ".ann-giant",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  }

  /* ----------------------------------------------------------
     13. KINETIC HEADLINES — chars rise out of masks.
     Only inner spans are touched; the CSS reveal on the
     headline elements themselves composes underneath.
     ---------------------------------------------------------- */
  function splitChars(el) {
    if (!el || el.dataset.splitDone) return [];
    el.dataset.splitDone = "1";
    var chars = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split("").forEach(function (ch) {
          var mask = document.createElement("span");
          mask.className = "m-mask";
          var c = document.createElement("span");
          c.className = "m-char";
          c.textContent = ch;
          mask.appendChild(c);
          frag.appendChild(mask);
          chars.push(c);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeType === 1 && node.tagName !== "BR") {
        chars.push.apply(chars, splitChars(node));
      }
    });
    return chars;
  }

  // NOTE: .ann-editorial__headline is owned by the letter-swap
  // in annatoria.js (ash.html port) — splitting it here would
  // shred its swap cells, so only .ann-h2 headlines animate.
  document.querySelectorAll(".ann-h2").forEach(function (h) {
      var chars = splitChars(h);
      if (!chars.length) return;
      gsap.set(chars, { yPercent: 115 });
      gsap.to(chars, {
        yPercent: 0,
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.014,
        scrollTrigger: { trigger: h, start: "top 86%", once: true },
      });
    });

  /* ----------------------------------------------------------
     14. AMBIENT AURA — color blobs breathing behind everything
     ---------------------------------------------------------- */
  var aura = document.createElement("div");
  aura.className = "ann-aura";
  aura.setAttribute("aria-hidden", "true");
  aura.innerHTML =
    '<span class="ann-aura__blob ann-aura__blob--1"></span>' +
    '<span class="ann-aura__blob ann-aura__blob--2"></span>' +
    '<span class="ann-aura__blob ann-aura__blob--3"></span>';
  document.body.appendChild(aura);
  aura.querySelectorAll(".ann-aura__blob").forEach(function (blob, i) {
    gsap.to(blob, {
      x: (i % 2 === 0 ? 1 : -1) * (60 + i * 30),
      y: 50 + i * 40,
      duration: 11 + i * 4,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });
  });
  // Aura stays invisible over the hero so the hero is pixel-initial,
  // then fades in as you scroll past it.
  gsap.fromTo(
    aura,
    { opacity: 0 },
    {
      opacity: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".ann-hero",
        start: "bottom 90%",
        end: "bottom 30%",
        scrub: true,
      },
    },
  );

  /* ----------------------------------------------------------
     15. CURSOR GLOW — light trailing the pointer (desktop)
     ---------------------------------------------------------- */
  if (finePointer) {
    var cursor = document.createElement("div");
    cursor.className = "ann-cursor";
    cursor.setAttribute("aria-hidden", "true");
    var ring = document.createElement("div");
    ring.className = "ann-cursor-ring";
    ring.setAttribute("aria-hidden", "true");
    document.body.appendChild(cursor);
    document.body.appendChild(ring);

    var cx = gsap.quickTo(cursor, "x", { duration: 0.12, ease: "power2.out" });
    var cy = gsap.quickTo(cursor, "y", { duration: 0.12, ease: "power2.out" });
    var rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power2.out" });
    var ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power2.out" });
    var cursorShown = false;

    document.addEventListener("mousemove", function (e) {
      if (!cursorShown) {
        cursorShown = true;
        gsap.to([cursor, ring], { opacity: 1, duration: 0.4 });
      }
      cx(e.clientX);
      cy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    });
    document.addEventListener("mouseleave", function () {
      cursorShown = false;
      gsap.to([cursor, ring], { opacity: 0, duration: 0.4 });
    });
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest("a, button, .ann-moment, .ann-strip__item")) {
        document.body.classList.add("cursor-hot");
      }
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest("a, button, .ann-moment, .ann-strip__item")) {
        document.body.classList.remove("cursor-hot");
      }
    });
  }

  /* ----------------------------------------------------------
     16. CARD SPOTLIGHT — feed mouse position to the CSS glow
     ---------------------------------------------------------- */
  document
    .querySelectorAll(".ann-social__card, .ann-release, .ann-track")
    .forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });

  /* ----------------------------------------------------------
     17. Keep triggers honest after assets/fonts settle
     ---------------------------------------------------------- */
  window.addEventListener("load", function () {
    ScrollTrigger.refresh();
  });
})();
