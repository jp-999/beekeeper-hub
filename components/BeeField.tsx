'use client';

import { useEffect, useRef } from 'react';
import { beeMarkup } from './Icons';

type Bounds = [number, number, number, number];

/**
 * Bees that wander inside their parent element, stay within `bounds` (fractions of
 * its width and height) and swarm toward the pointer anywhere in the closest `.hero`.
 * Phones get fewer, smaller bees. Nothing moves for people who prefer reduced motion.
 */
export default function BeeField({
  n = 3, bounds = [0.08, 0.05, 0.92, 0.42], size = 32,
  phone = { n: 2, bounds: [0.08, 0.06, 0.92, 0.32] as Bounds, size: 24 },
}: { n?: number; bounds?: Bounds; size?: number; phone?: { n: number; bounds: Bounds; size: number } }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = layer.current;
    const box = el?.parentElement;
    if (!el || !box) return;
    const host = (box.closest('.hero') as HTMLElement) || box;
    const narrow = host.clientWidth < 700;
    const N = narrow ? phone.n : n, B = narrow ? phone.bounds : bounds, S = narrow ? phone.size : size;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = box.clientWidth, H = box.clientHeight;
    const measure = () => { W = box.clientWidth; H = box.clientHeight; };

    type BeeState = { el: HTMLSpanElement; x: number; y: number; a: number; s: number; t: number; w: number; sc: number };
    const bees: BeeState[] = [];
    for (let i = 0; i < N; i++) {
      const s = document.createElement('span');
      s.className = 'flyer';
      s.style.width = S + 'px';
      s.style.height = Math.round(S * 0.78) + 'px';
      s.style.marginLeft = -S / 2 + 'px';
      s.style.marginTop = -S * 0.39 + 'px';
      s.innerHTML = beeMarkup();
      el.appendChild(s);
      bees.push({
        el: s, x: W * (B[0] + Math.random() * (B[2] - B[0])), y: H * (B[1] + Math.random() * (B[3] - B[1])),
        a: Math.random() * 6.283, s: 30 + Math.random() * 28, t: Math.random() * 10, w: 0, sc: 0.8 + Math.random() * 0.4,
      });
    }
    const place = (b: BeeState) => {
      const face = Math.cos(b.a) >= 0 ? 1 : -1;
      let r = face > 0 ? b.a : b.a - Math.PI;
      r = Math.atan2(Math.sin(r), Math.cos(r));
      r = Math.max(-0.45, Math.min(0.45, r));
      b.el.style.transform = `translate(${b.x.toFixed(1)}px,${b.y.toFixed(1)}px) rotate(${r.toFixed(3)}rad) scale(${(face * b.sc).toFixed(3)},${b.sc.toFixed(3)})`;
    };
    bees.forEach(place);
    if (reduce) return () => { el.innerHTML = ''; };

    let ptr: { x: number; y: number } | null = null;
    let last = 0, vis = true, raf = 0;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!vis || document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const x0 = W * B[0], x1 = W * B[2], y0 = H * B[1], y1 = H * B[3];
      bees.forEach((b, i) => {
        b.t += dt; b.w += (Math.random() - 0.5) * 7 * dt; b.w *= 0.97;
        let tx: number | null = null, ty: number | null = null;
        if (ptr) {
          tx = Math.max(x0, Math.min(x1, ptr.x + Math.cos(b.t * 1.3 + i * 2.1) * 48));
          ty = Math.max(y0, Math.min(y1, ptr.y + Math.sin(b.t * 1.7 + i) * 34));
        } else if (b.x < x0 + 18 || b.x > x1 - 18 || b.y < y0 + 14 || b.y > y1 - 14) {
          tx = (x0 + x1) / 2 + Math.sin(b.t + i) * 30; ty = (y0 + y1) / 2;
        }
        if (tx !== null && ty !== null) {
          const d = Math.atan2(ty - b.y, tx - b.x);
          b.a += Math.atan2(Math.sin(d - b.a), Math.cos(d - b.a)) * Math.min(1, dt * (ptr ? 4 : 2.4));
        }
        b.a += b.w * dt * 2 + Math.sin(b.t * 1.9 + i) * dt * 0.7;
        const sp = b.s * (ptr ? 1.7 : 1);
        b.x += Math.cos(b.a) * sp * dt;
        b.y += Math.sin(b.a) * sp * dt + Math.sin(b.t * 8 + i) * 0.25;
        place(b);
      });
    };
    raf = requestAnimationFrame(step);
    const io = new IntersectionObserver((es) => { vis = es[0].isIntersecting; });
    io.observe(box);
    const onMove = (e: PointerEvent) => { const r = box.getBoundingClientRect(); ptr = { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const onLeave = () => { ptr = null; };
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', measure);
      el.innerHTML = '';
    };
    // The props are fixed for the page's lifetime: set the bees up once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div className="beelayer" ref={layer} aria-hidden="true" />;
}
