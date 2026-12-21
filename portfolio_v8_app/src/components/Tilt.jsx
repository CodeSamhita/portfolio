import { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

const canHover = () => typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;

// Hook: pointer-driven 3D tilt + moving glare for a card. Inert on touch and with reduced motion.
export function useTilt(max = 9) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 220, damping: 20, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,.55), rgba(255,255,255,0) 55%)`;

  const enabled = !reduce;
  const handlers = enabled ? {
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse' || !canHover()) return;
      const r = ref.current.getBoundingClientRect();
      px.set((e.clientX - r.left) / r.width);
      py.set((e.clientY - r.top) / r.height);
    },
    onPointerLeave: () => { px.set(0.5); py.set(0.5); },
  } : {};

  return {
    ref,
    handlers,
    style: enabled ? { rotateX, rotateY, transformPerspective: 900 } : undefined,
    Glare: () => (enabled ? (
      <motion.span aria-hidden="true" style={{ background: glare }}
        className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    ) : null),
  };
}
