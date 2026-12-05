// The swirl band: Tarot Canvas's ground shader (tarot_canvas/resources/shaders/swirl.frag,
// PARAMS from ui/canvas/swirl.py), ported to WebGL 1. Draws into every `.band.swirl canvas`.
//
// Two departures from the app: the field's unit comes from the band's width, not its short side,
// so a short band is a slice through a landscape-shaped field rather than a squeezed one; and
// there is no parallax, since nothing pans.
//
// The three colours are the CSS custom properties --swirl-1/2/3 (swirl.css), read again whenever
// the theme changes. Without WebGL the band gets class `nogl` and keeps its CSS gradient. Under
// prefers-reduced-motion it draws one still frame. It only animates while on screen and while
// the tab is visible.
(() => {
  "use strict";

  const SWIRL = {
    twirl: 0.05, spin: 0.144, blooms: 3, bloom: 1.88, bloom_size: 1.08, rounds: 5,
    warp: 0.648, contrast: 0.648, speed: 0.178, still_t: 7.0,
  };
  // Rendered at 1/GRAIN of device pixels and upscaled bilinear, as Tarot Canvas does.
  const GRAIN = 4;

  const VERT = "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }";
  const FRAG = `precision mediump float;
uniform vec2 resolution; uniform float unit; uniform float t;
uniform float twirl, spin, warp, contrast; uniform int blooms, rounds;
uniform vec4 bloom_at[8]; uniform vec3 colour_1, colour_2, colour_3;
vec2 turn_about(vec2 p, vec2 c, float angle, float size) {
  vec2 d = p - c; float a = angle * exp(-dot(d, d) / (size * size));
  float s = sin(a), co = cos(a); return c + vec2(co * d.x - s * d.y, s * d.x + co * d.y);
}
float band(float v, float at) { return clamp(2.2 - abs(v - at) * 7.0, 0.0, 1.0); }
void main() {
  vec2 frag = vec2(gl_FragCoord.x, resolution.y - gl_FragCoord.y);
  vec2 p = (frag - resolution * 0.5) / unit * 4.2;
  float r = length(p); float a = atan(p.y, p.x) + twirl * r + spin * t;
  p = r * vec2(cos(a), sin(a));
  for (int i = 0; i < 8; i++) { if (i >= blooms) break; vec4 b = bloom_at[i]; p = turn_about(p, b.xy, b.z, b.w); }
  float amp = warp, freq = 1.0;
  for (int i = 0; i < 8; i++) {
    if (i >= rounds) break; float k = float(i) + 1.0;
    p += amp * vec2(sin(p.y * freq + t * 0.613 + k * 1.71), cos(p.x * freq * 1.13 - t * 0.427 + k * 2.93));
    p = vec2(0.96 * p.x - 0.28 * p.y, 0.28 * p.x + 0.96 * p.y);
    freq *= 1.83; amp *= 0.58;
  }
  float s = 0.5 + 0.5 * sin(p.x * 1.9 + p.y * 0.7 + 0.6 * sin(p.y * 1.3 - t * 0.21));
  float v = 0.5 + contrast * (s - 0.5);
  float w2 = band(v, 0.0), w1 = band(v, 0.5), w3 = band(v, 1.0);
  gl_FragColor = vec4((colour_1 * w1 + colour_2 * w2 + colour_3 * w3) / max(w1 + w2 + w3, 1e-4), 1.0);
}`;

  // GLSL-style fract(sin(n) * k): the app's per-bloom pseudo-random constants.
  const hash = n => { const x = Math.sin(n * 91.3458) * 47453.5453; return x - Math.floor(x); };
  const BLOOM_AT = new Float32Array(32);
  function bloomData(t) {
    for (let i = 0; i < 8; i++) {
      const n = i * 7;
      BLOOM_AT[i * 4] = Math.sin(t * (0.07 + 0.05 * hash(n)) + 2 * Math.PI * hash(n + 1)) * 2.4;
      BLOOM_AT[i * 4 + 1] = Math.cos(t * (0.05 + 0.04 * hash(n + 2)) + 2 * Math.PI * hash(n + 3)) * 1.5;
      BLOOM_AT[i * 4 + 2] = (hash(n + 4) > 0.5 ? 1 : -1) * SWIRL.bloom * (0.6 + 0.8 * hash(n + 5));
      BLOOM_AT[i * 4 + 3] = SWIRL.bloom_size * (0.6 + 0.8 * hash(n + 6));
    }
    return BLOOM_AT;
  }

  // "#rrggbb" -> [r, g, b] in 0..1; null if the property isn't a 6-digit hex colour.
  function rgb(value) {
    const m = /^#([0-9a-f]{6})$/i.exec(value.trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function start(canvas) {
    const band = canvas.parentElement;
    const gl = canvas.getContext("webgl", { antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    if (!gl) { band.classList.add("nogl"); return; }

    const shader = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, "corner");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    // One triangle that covers the clip square.
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const U = name => gl.getUniformLocation(prog, name);
    for (const k of ["twirl", "spin", "warp", "contrast"]) gl.uniform1f(U(k), SWIRL[k]);
    gl.uniform1i(U("blooms"), SWIRL.blooms);
    gl.uniform1i(U("rounds"), SWIRL.rounds);

    const colours = () => {
      const style = getComputedStyle(band);
      [1, 2, 3].forEach(i => {
        const c = rgb(style.getPropertyValue(`--swirl-${i}`));
        if (c) gl.uniform3fv(U(`colour_${i}`), c);
      });
    };
    const size = () => {
      const dpr = devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.ceil(canvas.clientWidth * dpr / GRAIN));
      canvas.height = Math.max(1, Math.ceil(canvas.clientHeight * dpr / GRAIN));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U("resolution"), canvas.width, canvas.height);
      // Tarot Canvas takes its unit from a window's short side; here, from a 16:10 window as
      // wide as the band.
      gl.uniform1f(U("unit"), canvas.width / 1.6);
    };

    let t = SWIRL.still_t, last = null, raf = 0, onScreen = true;
    const draw = () => {
      gl.uniform1f(U("t"), t);
      gl.uniform4fv(U("bloom_at"), bloomData(t));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const moving = () => onScreen && !document.hidden && !reduceMotion.matches;
    const frame = now => {
      if (last != null) t += Math.min(0.1, (now - last) / 1000) * SWIRL.speed;
      last = now;
      draw();
      raf = moving() ? requestAnimationFrame(frame) : 0;
    };
    const resume = () => {
      if (moving() && !raf) { last = null; raf = requestAnimationFrame(frame); }
    };

    new ResizeObserver(() => { size(); draw(); }).observe(canvas);
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; resume(); }).observe(canvas);
    document.addEventListener("visibilitychange", resume);
    reduceMotion.addEventListener("change", resume);

    // The colours follow the theme: Zensical's toggle sets data-md-color-scheme on <body>,
    // the decks site sets data-theme on <html>, and "auto" follows the OS.
    const recolour = () => { colours(); draw(); };
    const watch = new MutationObserver(recolour);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    watch.observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", recolour);

    canvas.addEventListener("webglcontextlost", ev => {
      ev.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
      band.classList.add("nogl");
    });

    colours();
    size();
    draw();
    resume();
  }

  function startAll() {
    for (const canvas of document.querySelectorAll(".band.swirl canvas")) {
      try {
        start(canvas);
      } catch (err) {
        console.error("swirl:", err);
        canvas.parentElement.classList.add("nogl");
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
  else startAll();
})();
