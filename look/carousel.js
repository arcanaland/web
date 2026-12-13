// Screenshot carousel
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

    let inView = 0;
    // While an arrow's or a dot's scroll is under way, its target stays current
    let steering = false;
    const release = () => {
      if (!steering) return;
      steering = false;
      show(inView);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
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
      if (i === inView) return;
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
