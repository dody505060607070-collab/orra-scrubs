/* Scroll motion. Everything here is an enhancement: without GSAP, or with reduced motion, the page stays as it is. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) { document.documentElement.classList.remove("mo"); return; }
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const touch = matchMedia("(pointer: coarse)").matches;
  const spring = "back.out(1.4)";

  /* smooth wheel scrolling on mouse devices only */
  if (!touch && window.Lenis) {
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  /* section headings: each word rises from behind a mask */
  $$(".sec-hd h2, .phero h1").forEach(h => {
    h.classList.remove("rv");
    const words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map(w => `<span class="w"><span>${w}</span></span>`).join(" ");
    gsap.from(h.querySelectorAll(".w > span"), {
      yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.06,
      scrollTrigger: { trigger: h, start: "top 88%" },
    });
  });

  /* hero: the two lines of type pull apart, the crew rises and the heartbeat fades as you leave */
  const hero = document.querySelector(".hero2");
  if (hero) {
    const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 0.6 } });
    tl.to(".h2-title .l1", { xPercent: -14, ease: "none" }, 0)
      .to(".h2-title .l2", { xPercent: 14, ease: "none" }, 0)
      .to(".h2-crew", { yPercent: -8, scale: 1.06, ease: "none" }, 0)
      .to(".h2-ecg", { opacity: 0, ease: "none" }, 0)
      .to(".h2-colors, .h2-kicker", { opacity: 0, y: -30, ease: "none" }, 0);
    /* colour chips pop in after the load animation */
    gsap.from(".hc", { y: 24, opacity: 0, duration: 0.7, ease: spring, stagger: 0.08, delay: 1.1 });
  }

  /* marquee strip speeds up with scroll velocity */
  const strip = document.querySelector(".strip-in");
  if (strip) {
    strip.style.animation = "none";
    let x = 0, v = 0;
    ScrollTrigger.create({ onUpdate: s => { v = Math.min(14, Math.abs(s.getVelocity()) / 220); } });
    gsap.ticker.add(() => { x += 0.6 + v; v *= 0.92; const w = strip.scrollWidth / 4; if (x > w) x -= w; strip.style.transform = `translateX(${x}px)`; });
  }

  /* product cards and other blocks enter with a small spring */
  ScrollTrigger.batch(".grid .card, .cat, .look-row a, .values > div, .steps > div, .feat", {
    start: "top 90%",
    onEnter: els => gsap.fromTo(els, { y: 50, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: spring, stagger: 0.08, overwrite: true }),
  });
  $$(".grid .card, .cat, .look-row a, .values > div, .steps > div, .feat").forEach(el => { el.classList.remove("rv"); gsap.set(el, { opacity: 0 }); });

  /* images drift inside their frames */
  $$(".cat img, .look-row img, .offer > img").forEach(img => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* fabric close-up: the photo zooms out while the hotspots pop in one by one */
  const fab = document.querySelector(".fab-img");
  if (fab) {
    fab.classList.remove("rv");
    gsap.fromTo(fab, { clipPath: "inset(12% 12% 12% 12% round 24px)" }, { clipPath: "inset(0% 0% 0% 0% round 24px)", ease: "none", scrollTrigger: { trigger: fab, start: "top 90%", end: "top 35%", scrub: 0.5 } });
    gsap.fromTo(fab.querySelector("img"), { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: fab, start: "top 90%", end: "top 35%", scrub: 0.5 } });
    gsap.from(fab.querySelectorAll(".hot"), { scale: 0, duration: 0.6, ease: spring, stagger: 0.18, scrollTrigger: { trigger: fab, start: "top 45%" } });
  }

  /* offers: cards grow from slightly smaller */
  $$(".offer, .give").forEach(el => {
    el.classList.remove("rv");
    gsap.fromTo(el, { scale: 0.92, opacity: 0.4 }, { scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 55%", scrub: 0.5 } });
  });

  /* footer: the heartbeat draws in, then the logo settles */
  const ft = document.querySelector(".ft");
  if (ft) {
    const path = ft.querySelector(".ft-ecg path");
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const t = gsap.timeline({ scrollTrigger: { trigger: ft, start: "top 85%" } });
    t.to(path, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" })
     .from(".ft-logo", { scale: 0.6, opacity: 0, rotate: -12, duration: 0.9, ease: spring }, 0.5)
     .from(".ft-line, .ft-nav a, .ft .soc a", { y: 16, opacity: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 }, 0.8);
  }

  /* product page: gallery and info slide in */
  if (document.querySelector(".pd")) {
    gsap.from(".pd-main", { clipPath: "inset(0 0 100% 0 round 22px)", duration: 1.1, ease: "power4.out" });
    gsap.from(".pd-info > *", { y: 24, opacity: 0, duration: 0.7, ease: "power3.out", stagger: 0.05, delay: 0.15 });
  }

  /* nothing should stay hidden if a trigger is missed */
  addEventListener("load", () => ScrollTrigger.refresh());
  document.documentElement.classList.add("mo-ready");
})();
