import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { animate } from "motion/mini";
import { domAnimation, LazyMotion, m, useMotionValue, useSpring } from "motion/react";
import { Check, MoveUpRight } from "lucide-react";

const allowMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const spring = { stiffness: 310, damping: 33, mass: 0.5 };

function CustomCursor() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const ringX = useSpring(x, spring);
  const ringY = useSpring(y, spring);
  const [visible, setVisible] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    let shown = false;
    function hide() {
      shown = false;
      setVisible(false);
      document.body.classList.remove("studio-cursor-active");
    }
    function move(event) {
      if (event.pointerType !== "mouse" || !finePointer.matches || !allowMotion.matches ||
          event.target.closest?.("input, textarea, select, [contenteditable]")) {
        hide();
        return;
      }
      x.set(event.clientX);
      y.set(event.clientY);
      if (!shown) {
        ringX.jump(event.clientX);
        ringY.jump(event.clientY);
        shown = true;
        setVisible(true);
        document.body.classList.add("studio-cursor-active");
      }
      setInteracting(Boolean(event.target.closest?.("a, button, summary, label")));
    }
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    allowMotion.addEventListener("change", hide);
    finePointer.addEventListener("change", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      allowMotion.removeEventListener("change", hide);
      finePointer.removeEventListener("change", hide);
      hide();
    };
  }, [x, y, ringX, ringY]);

  return <div className={visible ? "studio-cursor is-visible" : "studio-cursor"} aria-hidden="true">
    <m.div className="studio-cursor-dot" style={{ x, y }} />
    <m.div className="studio-cursor-trail" style={{ x: ringX, y: ringY }}>
      <m.div className="studio-cursor-ring" animate={{ scale: interacting ? 1.55 : 1 }} transition={spring} />
    </m.div>
  </div>;
}

function MagneticButton(button) {
  function reset() {
    button.style.removeProperty("--magnet-x");
    button.style.removeProperty("--magnet-y");
  }
  button.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || !finePointer.matches || !allowMotion.matches) return;
    const bounds = button.getBoundingClientRect();
    const currentX = parseFloat(button.style.getPropertyValue("--magnet-x")) || 0;
    const currentY = parseFloat(button.style.getPropertyValue("--magnet-y")) || 0;
    const tiltX = (event.clientX - bounds.left - bounds.width / 2 + currentX) * 0.12;
    const tiltY = (event.clientY - bounds.top - bounds.height / 2 + currentY) * 0.2;
    button.style.setProperty("--magnet-x", Math.max(-6, Math.min(6, tiltX)) + "px");
    button.style.setProperty("--magnet-y", Math.max(-4, Math.min(4, tiltY)) + "px");
  }, { passive: true });
  button.addEventListener("pointerleave", reset);
  button.addEventListener("blur", reset);
}

function ServiceCard(card) {
  card.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || !finePointer.matches || !allowMotion.matches) return;
    const bounds = card.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    card.style.setProperty("--spot-x", x * 100 + "%");
    card.style.setProperty("--spot-y", y * 100 + "%");
    card.style.setProperty("--tilt-x", (0.5 - y) * 1.3 + "deg");
    card.style.setProperty("--tilt-y", (x - 0.5) * 1.3 + "deg");
    card.classList.add("has-spotlight");
  }, { passive: true });
  card.addEventListener("pointerleave", () => {
    card.classList.remove("has-spotlight");
    card.style.removeProperty("--tilt-x");
    card.style.removeProperty("--tilt-y");
  });
}

function TextReveal() {
  if (!("IntersectionObserver" in window)) return;
  const headings = document.querySelectorAll("main h1, .section-heading h2, .page-intro h1, .editorial-split h2");
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (allowMotion.matches) {
        animate(entry.target, { opacity: [0.65, 1], transform: ["translateY(9px)", "translateY(0)"] }, { duration: 0.42, ease: "easeOut" });
      }
    }
  }, { threshold: 0.25 });
  headings.forEach(heading => observer.observe(heading));
}

function EngineeringNetwork({ container }) {
  const ids = Array.from(container.querySelectorAll("[data-map-link]"), link => link.dataset.mapLink);
  const [active, setActive] = useState(() => container.querySelector(".is-current")?.dataset.mapLink);
  const [animated, setAnimated] = useState(allowMotion.matches);

  useEffect(() => {
    const update = event => setActive(event.detail);
    const preference = event => setAnimated(event.matches);
    container.addEventListener("studio:discipline", update);
    allowMotion.addEventListener("change", preference);
    return () => {
      container.removeEventListener("studio:discipline", update);
      allowMotion.removeEventListener("change", preference);
    };
  }, [container]);

  return <svg viewBox="0 0 600 52" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    {ids.map((id, index) => {
      const x = (index + 0.5) * 600 / ids.length;
      const d = `M 300 0 C 300 29, ${x} 20, ${x} 52`;
      return <g key={id}>
        <path className="network-wire" d={d} />
        {id === active && <m.path className="network-wire-active" d={d}
          initial={animated ? { pathLength: 0, opacity: 0.6 } : false}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: animated ? 0.42 : 0, ease: "easeOut" }} />}
      </g>;
    })}
  </svg>;
}

function ProjectSelector({ form }) {
  const [selection, setSelection] = useState("");
  useEffect(() => {
    function update() {
      const checked = form.querySelector(":checked");
      setSelection(checked?.closest("label")?.querySelector("strong")?.textContent || "");
    }
    update();
    form.addEventListener("change", update);
    return () => form.removeEventListener("change", update);
  }, [form]);
  return selection && <m.span key={selection} className="brief-choice-confirmation"
    initial={allowMotion.matches ? { opacity: 0, y: 4 } : false}
    animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
    <Check size={15} aria-hidden="true" /> Selection ready
  </m.span>;
}

function ProcessTimeline({ timeline }) {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (!allowMotion.matches || !("IntersectionObserver" in window)) {
      setStarted(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setStarted(true);
      observer.disconnect();
    }, { threshold: 0.3 });
    observer.observe(timeline);
    return () => observer.disconnect();
  }, [timeline]);
  return <m.div className="process-timeline-progress" aria-hidden="true"
    initial={false} animate={{ scaleX: started ? 1 : 0 }}
    transition={{ duration: allowMotion.matches ? 0.72 : 0, ease: "easeOut" }} />;
}

function ProjectImageLink() {
  return <span className="project-image-overlay">
    <span><strong>Client Desk</strong><small>React / FastAPI / PostgreSQL</small></span>
    <MoveUpRight size={18} aria-hidden="true" />
  </span>;
}

function mount(root, element) {
  createRoot(root).render(<LazyMotion features={domAnimation} strict>{element}</LazyMotion>);
}

const cursor = document.getElementById("studio-cursor");
if (cursor) mount(cursor, <CustomCursor />);
document.querySelectorAll("[data-magnetic]").forEach(MagneticButton);
document.querySelectorAll(".service-list article").forEach(ServiceCard);
TextReveal();

const network = document.querySelector("[data-network]");
if (network) mount(network, <EngineeringNetwork container={network.closest("[data-capability-map]")} />);
const briefStatus = document.querySelector("[data-brief-status]");
if (briefStatus) mount(briefStatus, <ProjectSelector form={briefStatus.closest("form")} />);
document.querySelectorAll("[data-timeline-progress]").forEach(root => {
  mount(root, <ProcessTimeline timeline={root.parentElement} />);
});
document.querySelectorAll("[data-image-caption]").forEach(root => {
  mount(root, <ProjectImageLink />);
});
