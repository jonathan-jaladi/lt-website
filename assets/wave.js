/*
 * Animated colour ribbon used as the fixed page background (element with class "ribbon").
 * A single full-screen WebGL fragment shader: a flowing band whose centre line and
 * width drift with low-frequency noise, coloured along its length, with soft folds
 * and fine silk lines. Pauses off-screen and in background tabs; draws one still
 * frame for prefers-reduced-motion. Without WebGL the CSS fallback gradient stays.
 */
(() => {
  const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
  const COMMON = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}`;

  // FirmFlow keeps its original amber, pink and violet spectrum.
  const FRAG = `
vec3 palette(float s){
  vec3 c0 = vec3(1.00, 0.72, 0.18);  // amber
  vec3 c1 = vec3(1.00, 0.42, 0.24);  // orange
  vec3 c2 = vec3(1.00, 0.25, 0.55);  // pink
  vec3 c3 = vec3(0.66, 0.24, 1.00);  // violet
  vec3 c4 = vec3(0.31, 0.27, 0.90);  // indigo
  vec3 c5 = vec3(0.22, 0.74, 0.97);  // sky
  s = clamp(s, 0.0, 1.0) * 5.0;
  if (s < 1.0) return mix(c0, c1, s);
  if (s < 2.0) return mix(c1, c2, s - 1.0);
  if (s < 3.0) return mix(c2, c3, s - 2.0);
  if (s < 4.0) return mix(c3, c4, s - 3.0);
  return mix(c4, c5, s - 4.0);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime;

  // Rotate so the ribbon sweeps diagonally through the middle of the screen.
  float a = -0.50;
  vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * (p - vec2(aspect * 0.5, 0.5));

  float n = fbm(vec2(q.x * 0.85 + t * 0.045, t * 0.035));
  float centre = 0.17 * sin(q.x * 1.6 + t * 0.32) + 0.09 * sin(q.x * 3.2 - t * 0.24) + 0.28 * (n - 0.5);
  float d = q.y - centre;
  float width = 0.27 + 0.09 * sin(q.x * 1.25 + t * 0.21) + 0.05 * n;

  float inside = smoothstep(width, width * 0.30, abs(d));
  float fold = 0.5 + 0.5 * sin(d * 6.5 - q.x * 2.2 + n * 3.0 + t * 0.38);
  float silk = 0.5 + 0.5 * sin(d * 52.0 + q.x * 4.0 + n * 9.0 + t * 0.55);

  float s = q.x * 0.30 + 0.48 + d * 0.9 + 0.12 * sin(t * 0.13) + (n - 0.5) * 0.35;
  vec3 c = palette(s);
  c *= 0.80 + 0.26 * fold;
  c += 0.07 * silk;
  c = mix(c, vec3(1.0), 0.22 * pow(max(0.0, 1.0 - abs(d) / width), 7.0));

  c = mix(c, vec3(1.0), 0.18);   // a touch lighter so text on top stays readable
  float alpha = inside * 0.85;
  gl_FragColor = vec4(c * alpha, alpha);
}`;

  function createRenderer(canvas, fragment) {
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
    if (!gl) return;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, COMMON + fragment);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uTime = gl.getUniformLocation(prog, "uTime");

    return {
      draw(t) {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, t);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose() {
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      },
    };
  }

  // A curved band for the marketing pages, with a quieter centre behind the text.
  const SITE = `
vec3 palette(float s) {
  vec3 c = mix(vec3(1., .71, .16), vec3(1., .47, .21), smoothstep(.00, .18, s));
  c = mix(c, vec3(1., .80, .24), smoothstep(.18, .39, s));
  c = mix(c, vec3(.69, .87, .40), smoothstep(.38, .55, s));
  c = mix(c, vec3(.10, .79, .58), smoothstep(.54, .71, s));
  c = mix(c, vec3(.02, .69, .75), smoothstep(.71, .87, s));
  return mix(c, vec3(.20, .84, .68), smoothstep(.87, 1.05, s));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float x = uv.x;
  float t = uTime;
  float narrow = 1.0 - smoothstep(0.55, 1.35, uRes.x / uRes.y);
  float n = fbm(vec2(x * 2.8 - t * .12, t * .065)) - .45;
  float a = x * 5.6 - 1.1;
  float centre = .50 + .225 * sin(a + .28 * sin(t * .29)) - .075 * x;
  centre += .055 * sin(9. * x + t * .34) + .09 * n;
  centre = mix(centre, .38 + .42 * sin(x * 3.14159) + .04 * sin(6. * x + .6 * t), narrow);
  centre += .055;
  float width = .18 + .042 * cos(a * 2. + t * .52) + .025 * sin(a - t * .34);
  float d = (1. - uv.y - centre) / width;
  float fold = d + .29 * sin(x * 10. - .67 * t + 1.7 * d + n);
  float glow = exp(-.82 * d * d);
  float core = exp(-2.1 * fold * fold);
  float s = .025 + .98 * x + .14 * d + .075 * sin(8. * x - .53 * t + d) + .09 * n;
  vec3 c = palette(s);
  float silk = .5 + .5 * sin(fold * 17. + 3. * n - t);
  float light = .14 * silk + .44 * exp(-14. * pow(abs(fold + .22), 2.));
  light += .30 * exp(-70. * abs(fold - .38));
  c = mix(c, vec3(1.), light);
  float alpha = .52 * glow + .48 * core;
  float edges = smoothstep(.10, .47, abs(x - .5));
  alpha *= mix(.22, 1., edges) + .4 * smoothstep(.52, .80, 1. - uv.y);
  alpha *= smoothstep(0., .18, uv.y) * smoothstep(0., .14, 1. - uv.y);
  alpha = min(.94, alpha);
  gl_FragColor = vec4(c * alpha, alpha);
}`;

  // Keep the current frame while paused. Redraw it on tab return, including
  // for reduced motion, since a browser may discard a hidden canvas.
  function animate(canvas, scene, maxScale = 1, elapsed = 0) {
    let visible = false;
    let active = false;
    let frame, last;
    function tick(now) {
      frame = requestAnimationFrame(tick);
      const dt = last == null ? 0 : now - last;
      if (last != null && dt < 1000 / 30 - 1) return;
      last = now;
      elapsed += Math.min(dt, 80) / 1000;
      scene.draw(elapsed);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = null;
      if (visible && active && !document.hidden) frame = requestAnimationFrame(tick);
    }
    function resume() {
      if (!document.hidden) scene.draw(elapsed);
      sync();
    }
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const size = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, maxScale, 1800 / canvas.clientWidth);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      scene.draw(elapsed);
    });
    size.observe(canvas);
    intersection.observe(canvas);
    document.addEventListener("visibilitychange", resume);
    const controller = {
      play(value) {
        active = value;
        sync();
      },
      pulse() { scene.pulse?.(elapsed); },
      dispose: stop,
    };
    function stop() {
      cancelAnimationFrame(frame);
      active = false;
      size.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", resume);
      canvas.removeEventListener("webglcontextlost", stop);
      scene.dispose();
    }
    canvas.addEventListener("webglcontextlost", stop);
    return controller;
  }

  function createRibbon(canvas) {
    const host = canvas.parentElement;
    const diagonal = host.classList.contains("ribbon");
    const renderer = createRenderer(canvas, diagonal ? FRAG : SITE);
    if (!renderer) return;
    host.classList.add("is-live");
    return animate(canvas, {
      draw: renderer.draw,
      dispose() {
        host.classList.remove("is-live");
        renderer.dispose();
      },
    }, 1, diagonal ? 8 : 0);
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { animate, createRibbon };
    return;
  }

  // The static pages use the same animation as the React homepage.
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  document.querySelectorAll(".ribbon, .lt-ribbon").forEach(host => {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);
    const player = createRibbon(canvas);
    const update = () => {
      host.dataset.playing = String(!motion.matches);
      player?.play(!motion.matches);
    };
    motion.addEventListener("change", update);
    update();
  });
})();
