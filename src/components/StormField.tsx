import { useEffect, useRef } from 'react';

/**
 * Interactive storm control-room canvas:
 * - Sweeping vector wind field with live wave motion
 * - 80 drifting teal & lightning-yellow particles with glowing heads & trails
 * - Occasional brief lightning arcs between nearby storm particles & on click
 * - Pointer swirl vortex & electric wake on hover
 * - Expanding storm shockwave ring on click/tap
 */

const TAU = Math.PI * 2;
const GUST_MS = 1200;
const GUST_REACH = 720;
const GUST_BAND = 84;
const PARTICLE_COUNT = 80;

interface Gust {
  x: number;
  y: number;
  t0: number;
}

interface Particle {
  x: number;
  y: number;
  px: number;
  py: number;
  speed: number;
  size: number;
  isYellow: boolean;
}

interface ArcBolt {
  points: { x: number; y: number }[];
  t0: number;
  duration: number;
  isYellow: boolean;
}

const lerpAngle = (a: number, b: number, k: number) => {
  let d = b - a;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return a + d * k;
};

const flowAngle = (x: number, y: number, t: number) =>
  (Math.sin(x * 0.0052 + t * 0.0016) +
    Math.cos(y * 0.0064 - t * 0.0013) +
    Math.sin((x + y) * 0.0028 + t * 0.0009)) *
  0.88;

interface StormFieldProps {
  className?: string;
}

export function StormField({ className }: StormFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const css = getComputedStyle(host);
    const teal = css.getPropertyValue('--accent-teal').trim() || '#0e9f8f';
    const yellow = '#d49400';

    let width = 0;
    let height = 0;
    let cell = 34;
    let cols = 0;
    let rows = 0;
    let radius = 220;
    let raf = 0;
    let visible = true;
    let nx = 0;
    let ny = 0;
    let lastTime = performance.now();
    let nextBoltAt = lastTime + 1400;

    const pointer = { tx: 0, ty: 0, x: 0, y: 0, influence: 0, active: false };
    const gusts: Gust[] = [];
    const bolts: ArcBolt[] = [];
    const hot: number[] = [];
    const particles: Particle[] = [];

    const spawnParticle = (): Particle => {
      const x = Math.random() * (width || 1200);
      const y = Math.random() * (height || 700);
      return {
        x,
        y,
        px: x,
        py: y,
        speed: 55 + Math.random() * 90,
        size: 1.5 + Math.random() * 1.8,
        isYellow: Math.random() < 0.25,
      };
    };

    const spawnBolt = (x1: number, y1: number, x2: number, y2: number, now: number, isYellow: boolean) => {
      const segments = 6;
      const points: { x: number; y: number }[] = [{ x: x1, y: y1 }];
      for (let i = 1; i < segments; i++) {
        const t = i / segments;
        const jitter = 22;
        points.push({
          x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter,
          y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter,
        });
      }
      points.push({ x: x2, y: y2 });
      bolts.push({ points, t0: now, duration: 260, isYellow });
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = width < 640 ? 28 : 34;
      radius = width < 640 ? 160 : 230;
      cols = Math.ceil(width / cell) + 1;
      rows = Math.ceil(height / cell) + 1;

      if (particles.length === 0 && width > 0 && height > 0) {
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          particles.push(spawnParticle());
        }
      }
    };

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';

      for (let i = gusts.length - 1; i >= 0; i--) {
        if (t - gusts[i].t0 > GUST_MS) gusts.splice(i, 1);
      }
      for (let i = bolts.length - 1; i >= 0; i--) {
        if (t - bolts[i].t0 > bolts[i].duration) bolts.splice(i, 1);
      }

      if (t >= nextBoltAt && width > 0 && height > 0) {
        nextBoltAt = t + 1600 + Math.random() * 2200;
        const bx = Math.random() * width;
        const by = Math.random() * height * 0.7;
        spawnBolt(
          bx,
          by,
          bx + (Math.random() - 0.5) * 180,
          by + 60 + Math.random() * 120,
          t,
          Math.random() < 0.6,
        );
      }

      const r2 = radius * radius;
      const baseLen = cell * 0.54;
      const influence = pointer.influence;
      hot.length = 0;

      // 1. Vector wind field
      ctx.globalAlpha = 0.34;
      ctx.strokeStyle = teal;
      ctx.lineWidth = 1.5;
      ctx.beginPath();

      for (let r = 0; r < rows; r++) {
        const y = r * cell;
        for (let c = 0; c < cols; c++) {
          const x = c * cell;
          let a = flowAngle(x, y, t);
          let len = baseLen;
          let heat = 0;

          if (influence > 0.01) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < r2 * 4) {
              const k = Math.exp(-d2 / r2) * influence;
              if (k > 0.02) {
                const swirl = Math.atan2(dy, dx) + Math.PI / 2;
                a = lerpAngle(a, swirl, Math.min(1, k * 1.5));
                len *= 1 + k * 1.65;
                heat = k;
              }
            }
          }

          for (let g = 0; g < gusts.length; g++) {
            const gu = gusts[g];
            const gx = x - gu.x;
            const gy = y - gu.y;
            const age = (t - gu.t0) / GUST_MS;
            const ring = Math.abs(Math.sqrt(gx * gx + gy * gy) - age * GUST_REACH);
            if (ring < GUST_BAND) {
              const w = (1 - ring / GUST_BAND) * (1 - age);
              a = lerpAngle(a, Math.atan2(gy, gx), w);
              len *= 1 + w * 1.85;
              if (w > heat) heat = w;
            }
          }

          const hx = Math.cos(a) * len * 0.5;
          const hy = Math.sin(a) * len * 0.5;
          if (heat < 0.05) {
            ctx.moveTo(x - hx, y - hy);
            ctx.lineTo(x + hx, y + hy);
          } else {
            hot.push(x - hx, y - hy, x + hx, y + hy, heat);
          }
        }
      }
      ctx.stroke();

      // 2. Highlighted swirl & gust strokes
      for (let i = 0; i < hot.length; i += 5) {
        const h = hot[i + 4];
        ctx.globalAlpha = Math.min(1, 0.35 + h * 0.65);
        ctx.strokeStyle = h > 0.42 ? yellow : teal;
        ctx.lineWidth = 1.6 + h * 1.6;
        ctx.beginPath();
        ctx.moveTo(hot[i], hot[i + 1]);
        ctx.lineTo(hot[i + 2], hot[i + 3]);
        ctx.stroke();
      }

      // 3. Expanding gust rings on click
      for (let g = 0; g < gusts.length; g++) {
        const gu = gusts[g];
        const age = (t - gu.t0) / GUST_MS;
        const ringRadius = age * GUST_REACH;
        ctx.globalAlpha = Math.max(0, (1 - age) * 0.55);
        ctx.strokeStyle = yellow;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(gu.x, gu.y, ringRadius, 0, TAU);
        ctx.stroke();
      }

      // 4. Brief lightning arc flashes
      for (let b = 0; b < bolts.length; b++) {
        const bolt = bolts[b];
        const alpha = 1 - (t - bolt.t0) / bolt.duration;
        ctx.globalAlpha = Math.max(0, alpha * 0.75);
        ctx.strokeStyle = bolt.isYellow ? yellow : teal;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
        for (let i = 1; i < bolt.points.length; i++) {
          ctx.lineTo(bolt.points[i].x, bolt.points[i].y);
        }
        ctx.stroke();
      }

      // 5. Drifting storm particles with motion streaks + glowing node
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;

        let a = flowAngle(p.x, p.y, t);
        let speedBoost = 1;

        if (influence > 0.01) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < r2 * 3) {
            const k = Math.exp(-d2 / r2) * influence;
            const swirl = Math.atan2(dy, dx) + Math.PI / 2;
            a = lerpAngle(a, swirl, Math.min(1, k * 1.45));
            speedBoost += k * 2.4;
          }
        }

        p.x += Math.cos(a) * p.speed * speedBoost * dt;
        p.y += Math.sin(a) * p.speed * speedBoost * dt;

        if (p.x < -20 || p.x > width + 20 || p.y < -20 || p.y > height + 20) {
          p.x = Math.random() * width;
          p.y = Math.random() * height;
          p.px = p.x;
          p.py = p.y;
        }

        const color = p.isYellow ? yellow : teal;
        ctx.globalAlpha = p.isYellow ? 0.78 : 0.62;
        ctx.strokeStyle = color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.px - Math.cos(a) * 6, p.py - Math.sin(a) * 6);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.75, 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      pointer.influence += ((pointer.active ? 1 : 0) - pointer.influence) * 0.1;
      pointer.x += (pointer.tx - pointer.x) * 0.22;
      pointer.y += (pointer.ty - pointer.y) * 0.22;

      const tnx = pointer.active && width ? Math.max(-1, Math.min(1, (pointer.tx / width) * 2 - 1)) : 0;
      const tny = pointer.active && height ? Math.max(-1, Math.min(1, (pointer.ty / height) * 2 - 1)) : 0;
      const dnx = (tnx - nx) * 0.09;
      const dny = (tny - ny) * 0.09;
      if (Math.abs(dnx) > 0.0005 || Math.abs(dny) > 0.0005) {
        nx += dnx;
        ny += dny;
        host.style.setProperty('--px', nx.toFixed(3));
        host.style.setProperty('--py', ny.toFixed(3));
      }

      draw(now, dt);
    };

    const start = () => {
      if (!raf && visible && !document.hidden) {
        lastTime = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const ro = new ResizeObserver(() => {
      resize();
    });
    ro.observe(host);
    resize();

    const toLocal = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const onMove = (e: PointerEvent) => {
      const p = toLocal(e);
      pointer.tx = p.x;
      pointer.ty = p.y;
      if (!pointer.active) {
        pointer.x = p.x;
        pointer.y = p.y;
        pointer.active = true;
      }
    };
    const onDown = (e: PointerEvent) => {
      const p = toLocal(e);
      const now = performance.now();
      gusts.push({ x: p.x, y: p.y, t0: now });
      if (gusts.length > 5) gusts.shift();
      for (let i = 0; i < 2; i++) {
        const angle = Math.random() * TAU;
        const dist = 80 + Math.random() * 90;
        spawnBolt(p.x, p.y, p.x + Math.cos(angle) * dist, p.y + Math.sin(angle) * dist, now, true);
      }
      onMove(e);
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') onLeave();
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    host.addEventListener('pointermove', onMove, { passive: true });
    host.addEventListener('pointerdown', onDown, { passive: true });
    host.addEventListener('pointerleave', onLeave);
    host.addEventListener('pointercancel', onLeave);
    host.addEventListener('pointerup', onUp);
    document.addEventListener('visibilitychange', onVisibility);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(host);
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerdown', onDown);
      host.removeEventListener('pointerleave', onLeave);
      host.removeEventListener('pointercancel', onLeave);
      host.removeEventListener('pointerup', onUp);
      document.removeEventListener('visibilitychange', onVisibility);
      host.style.removeProperty('--px');
      host.style.removeProperty('--py');
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
