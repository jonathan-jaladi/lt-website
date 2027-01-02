import React, { useEffect, useRef, useState } from "react";
import createRibbon from "../assets/wave.js";

// Use the demo's colour ramp and noise. Drop the centre of the band below
// the text and lift the two ends so the colours frame the call to action.
const heroFragment = `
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
  float width = .18 + .042 * cos(a * 2. + t * .52) + .025 * sin(a - t * .34);
  float d = (1. - uv.y - centre) / width;
  float fold = d + .29 * sin(x * 10. - .67 * t + 1.7 * d + n);
  float glow = exp(-.82 * d * d);
  float core = exp(-2.1 * fold * fold);
  float s = .025 + .98 * x + .14 * d + .075 * sin(8. * x - .53 * t + d) + .09 * n;
  vec3 c = palette(s);
  float silk = .5 + .5 * sin(fold * 17. + 3. * n - t);
  float light = .18 * silk + .42 * exp(-14. * pow(abs(fold + .22), 2.));
  c = mix(c, vec3(1.), light);
  float alpha = .52 * glow + .48 * core;
  float edges = smoothstep(.10, .47, abs(x - .5));
  alpha *= mix(.22, 1., edges) + .4 * smoothstep(.52, .80, 1. - uv.y);
  alpha *= smoothstep(0., .18, uv.y) * smoothstep(0., .14, 1. - uv.y);
  alpha = min(.94, alpha);
  gl_FragColor = vec4(c * alpha, alpha);
}`;

export function useMotion() {
  const [playing, setPlaying] = useState(() => !matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPlaying(!preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  return [playing, setPlaying];
}

// Both artworks keep their time when paused and only run while in view.
function useCanvas(create, playing, maxScale) {
  const ref = useRef(null);
  const player = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const scene = create(canvas);
    if (!scene) return;
    let visible = false;
    let active = false;
    let frame, last, elapsed = 0;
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
    document.addEventListener("visibilitychange", sync);
    player.current = {
      play(value) {
        active = value;
        sync();
      },
      pulse() { scene.pulse?.(elapsed); },
    };
    function stop() {
      cancelAnimationFrame(frame);
      player.current = null;
      size.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("webglcontextlost", stop);
      scene.dispose();
    }
    canvas.addEventListener("webglcontextlost", stop);
    return stop;
  }, [create, maxScale]);
  useEffect(() => player.current?.play(playing), [playing]);
  return [ref, player];
}

function ribbon(canvas) {
  const renderer = createRibbon(canvas, heroFragment);
  if (!renderer) return;
  const host = canvas.parentElement;
  host.classList.add("is-live");
  return {
    draw: renderer.draw,
    dispose() {
      host.classList.remove("is-live");
      renderer.dispose();
    },
  };
}

export function Ribbon({ playing }) {
  const [canvas] = useCanvas(ribbon, playing, 1);
  return <div className="lt-ribbon" aria-hidden="true" data-playing={playing}><canvas ref={canvas} /></div>;
}

export function MotionButton({ playing, toggle }) {
  const label = playing ? "Pause animations" : "Play animations";
  return (
    <button type="button" className="lt-icon-button lt-motion" onClick={toggle} aria-label={label} title={label}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
        <path d={playing ? "M6 4h4v16H6zm8 0h4v16h-4z" : "M6 3v18l14-9z"} />
      </svg>
    </button>
  );
}

// A half sphere with a golden-angle spiral keeps the fibres evenly spaced
// in 3D. Project from the bottom of the panel, with nearer tips in focus.
function rays(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const count = 620;
  const fibres = Array.from({ length: count }, (_, i) => {
    const y = (i + .5) / count;
    const length = .72 + .28 * ((i * i * .618034) % 1);
    return { y, radius: Math.sqrt(1 - y * y), angle: i * 2.399963, length };
  });
  let targetX = 0, targetY = 0, tilt = 0, pitch = 0, sent = -10;
  function steer(event) {
    const box = canvas.getBoundingClientRect();
    targetX = (event.clientX - box.left) / box.width - .5;
    targetY = (event.clientY - box.top) / box.height - .5;
  }
  function reset() { targetX = targetY = 0; }
  canvas.addEventListener("pointermove", steer);
  canvas.addEventListener("pointerleave", reset);
  return {
    pulse(t) { sent = t; },
    draw(t) {
      const w = canvas.width, h = canvas.height;
      const scale = Math.min(w / 600, h / 400);
      ctx.clearRect(0, 0, w, h);
      tilt += (targetX - tilt) * .11;
      pitch += (targetY - pitch) * .11;
      const rotation = t * .085 + tilt * 1.7;
      const wave = (t - sent) * 1.1;
      const originX = w * (.5 + tilt * .12);
      const originY = h * 1.06;
      for (const f of fibres) {
        const a = f.angle + rotation;
        const depth = Math.cos(a) * f.radius;
        const x = Math.sin(a) * f.radius;
        const y = f.y + depth * pitch * .34;
        const spread = f.length / (1 - .22 * depth);
        const dx = (x + tilt * f.y * .42) * spread * w * .47;
        const dy = -y * spread * h * .91;
        const focus = (depth + 1) * .5;
        const pulse = Math.max(0, 1 - Math.abs(wave - spread) * 5);
        const hue = Math.round(238 - y * 31 + 7 * depth);
        ctx.strokeStyle = ctx.fillStyle = `hsl(${hue} 95% ${Math.round(51 + y * 12)}%)`;
        ctx.globalAlpha = .09 + .52 * focus;
        ctx.lineWidth = scale * (.56 + focus * .7);
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(originX + dx, originY + dy);
        ctx.stroke();
        ctx.globalAlpha = .28 + .72 * focus;
        ctx.beginPath();
        ctx.arc(originX + dx, originY + dy, scale * (.7 + focus * 2 + pulse * 2), 0, 2 * Math.PI);
        ctx.fill();
        if (wave < spread) {
          const front = wave / spread;
          const tail = Math.max(0, front - .11);
          ctx.strokeStyle = "white";
          ctx.lineWidth = scale * 1.6;
          ctx.beginPath();
          ctx.moveTo(originX + dx * tail, originY + dy * tail);
          ctx.lineTo(originX + dx * front, originY + dy * front);
          ctx.stroke();
        }
      }
    },
    dispose() {
      canvas.removeEventListener("pointermove", steer);
      canvas.removeEventListener("pointerleave", reset);
    },
  };
}

export function Signal({ playing, toggle }) {
  const [canvas, player] = useCanvas(rays, playing, 2);
  const [night, setNight] = useState(false);
  return (
    <div className={`lt-signal${night ? " is-night" : ""}`}>
      <button type="button" className="lt-field" onClick={() => player.current?.pulse()} disabled={!playing} aria-label="Send a pulse">
        <canvas ref={canvas} aria-hidden="true" />
        {playing && <span>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M1 12h6l3-8 4 16 3-8h6" />
          </svg>
          Send a pulse
        </span>}
      </button>
      <div className="lt-signal-controls">
        <MotionButton playing={playing} toggle={toggle} />
        <button type="button" className="lt-icon-button" onClick={() => setNight(!night)} aria-label="Dark background for light rays" aria-pressed={night}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            {night ? <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></> : <path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
