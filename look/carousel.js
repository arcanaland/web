// Screenshot carousels ([data-carousel], from docs' app.html). The track is a CSS
// scroll-snap row, so it already scrolls and swipes; this adds the arrows and the dots,
// wraps around at either end, and opens a clicked slide in the page's lightbox (a
// <dialog>), where the arrows and arrow keys step through the same slides. Without JS a
// click opens the image file.
(() => {
  const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;

  for (const root of document.querySelectorAll("[data-carousel]")) {
    const track = root.querySelector(".app-shots__track");
    const slides = [...track.children];
    const dots = [...root.querySelectorAll(".app-shots__dots button")];
    const n = slides.length;
    if (n < 2) continue;

    let current = -1;
    const show = (i) => {
      if (i === current) return;
      current = i;
      dots.forEach((d, j) => d.setAttribute("aria-current", j === i ? "true" : "false"));
    };
    // While a click's scroll is under way, the slide it aims at is current, so a second
    // click goes on from there rather than from wherever the animation has got to. A swipe
    // that interrupts it takes over after a second.
    let target = null;
    let release;
    const go = (i) => {
      i = (i + n) % n;
      target = i;
      show(i);
      clearTimeout(release);
      release = setTimeout(() => (target = null), 1000);
      track.scrollTo({ left: i * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
    };
    const onScroll = () => {
      const at = Math.round(track.scrollLeft / track.clientWidth);
      if (target !== null && at !== target) return;
      target = null;
      show(at);
    };

    const stage = root.querySelector(".app-shots__stage");
    stage.querySelector(".app-shots__arrow--prev").addEventListener("click", () => go(current - 1));
    stage.querySelector(".app-shots__arrow--next").addEventListener("click", () => go(current + 1));

    const modal = root.querySelector(".app-shots__modal");
    if (modal) {
      const img = modal.querySelector("img");
      const cap = modal.querySelector("figcaption");
      let shown = 0;
      const view = (i) => {
        shown = (i + n) % n;
        img.src = slides[shown].querySelector("a").href;
        cap.textContent = slides[shown].querySelector("figcaption").textContent;
      };
      slides.forEach((slide, i) =>
        slide.querySelector("a").addEventListener("click", (e) => {
          e.preventDefault();
          view(i);
          modal.showModal();
          modal.focus(); // not the first arrow, which would show its focus ring
        }),
      );
      modal.querySelector(".app-shots__arrow--prev").addEventListener("click", () => view(shown - 1));
      modal.querySelector(".app-shots__arrow--next").addEventListener("click", () => view(shown + 1));
      modal.addEventListener("click", (e) => {
        if (!e.target.closest(".app-shots__arrow")) modal.close();
      });
      modal.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") view(shown - 1);
        else if (e.key === "ArrowRight") view(shown + 1);
      });
      // The carousel ends on the slide last seen in the lightbox.
      modal.addEventListener("close", () => {
        if (shown !== current) go(shown);
      });
    }
    dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
    track.addEventListener("scroll", onScroll, { passive: true });

    show(0);
    root.classList.add("is-ready");
  }
})();
