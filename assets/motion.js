/* Light scroll motion: native scrolling, and elements simply fade and rise as they come into view.
   Only opacity and transform are animated, each element once. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger) return;
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });
  const $$ = s => [...document.querySelectorAll(s)];

  /* headings, text and cards rise into place once */
  const items = $$(".sec-hd h2, .sec-hd p, .sec-hd .more, .sec-hd .btn, .phero h1, .phero .lead, .grid .card, .cat, .feat, .fab-img, .offer, .give, .look-row a, .values > div, .steps > div, details, .help-cta, .ft-in > *");
  items.forEach(el => el.classList.remove("rv"));
  gsap.set(items, { opacity: 0, y: 28 });
  ScrollTrigger.batch(items, {
    start: "top 92%",
    once: true,
    onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.06, overwrite: true }),
  });

  /* hero: the two lines of type drift apart a little as you scroll away */
  if (document.querySelector(".hero2")) {
    const st = { trigger: ".hero2", start: "top top", end: "bottom top", scrub: true };
    gsap.to(".h2-title .l1", { xPercent: -8, ease: "none", scrollTrigger: st });
    gsap.to(".h2-title .l2", { xPercent: 8, ease: "none", scrollTrigger: { ...st } });
  }

  addEventListener("load", () => ScrollTrigger.refresh());
})();
