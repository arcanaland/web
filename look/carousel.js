// Screenshot carousels ([data-carousel], from docs' app.html). The track is a CSS
// scroll-snap row, so it already scrolls and swipes without JS; this adds the arrows and
// the dots, and wraps around at either end. A click on a slide opens the theme's
// GLightbox (the slides' links are .glightbox), not anything here.
(() => {
  const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

  for (const root of document.querySelectorAll("[data-carousel]")) {
    const track = root.querySelector(".app-shots__track");
    const slides = [...track.children];
    const dots = [...root.querySelectorAll(".app-shots__dots button")];
    const n = slides.length;
    if (n < 2) continue;

    let current = 0;
    const show = (i) => {
      current = i;
      dots.forEach((d, j) => d.setAttribute("aria-current", String(j === i)));
    };

    // The slide at least half in view, as the observer last reported it. Nothing here
    // assumes how wide a slide is.
    let inView = 0;
    // While an arrow's or a dot's scroll is under way, its target stays current: the
    // slides it passes don't flash in the dots, and a second click goes on from the
    // target. The scroll's end, or the reader taking hold of the track, hands back to
    // the observer.
    let steering = false;
    const release = () => {
      if (!steering) return;
      steering = false;
      show(inView);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // Not isIntersecting, which stays true below the threshold too.
          if (e.intersectionRatio >= 0.5) inView = slides.indexOf(e.target);
        }
        if (!steering) show(inView);
      },
      { root: track, threshold: 0.5 },
    );
    slides.forEach((s) => observer.observe(s));

    const go = (i) => {
      i = (i + n) % n;
      show(i);
      if (i === inView) return; // no scroll, so no scrollend to wait for
      steering = true;
      track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior });
    };

    track.addEventListener("scrollend", release);
    for (const type of ["pointerdown", "wheel", "keydown"]) {
      track.addEventListener(type, release, { passive: true });
    }
    root.querySelector(".app-shots__arrow--prev").addEventListener("click", () => go(current - 1));
    root.querySelector(".app-shots__arrow--next").addEventListener("click", () => go(current + 1));
    dots.forEach((d, i) => d.addEventListener("click", () => go(i)));

    show(0);
    root.classList.add("is-ready");
  }
})();
