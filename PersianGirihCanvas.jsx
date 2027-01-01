import React, { useEffect, useRef } from 'react';

// Generative Animated Persian Girih / 8-Pointed Shamseh Geometric Pattern (60fps Canvas)
// Reacts smoothly to live microphone voiceLevel (0..1) and AI state ('idle' | 'listening' | 'thinking' | 'speaking').
export default function PersianGirihCanvas({ voiceLevel = 0, mode = 'idle' }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({ voiceLevel: 0, mode: 'idle', smoothVol: 0 });

  useEffect(() => {
    stateRef.current.voiceLevel = voiceLevel;
    stateRef.current.mode = mode;
  }, [voiceLevel, mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    function drawStar(cx, cy, rOuter, rInner, points, rot, stroke, alpha, lineWidth = 1) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const r = i % 2 === 0 ? rOuter : rInner;
        const a = (i * Math.PI) / points;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = stroke;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
      ctx.restore();
    }

    const render = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const st = stateRef.current;

      // Smooth voice amplitude
      st.smoothVol += (st.voiceLevel - st.smoothVol) * 0.16;
      const speed = st.mode === 'thinking' ? 0.014 : (st.mode === 'listening' ? 0.008 : 0.003);
      if (!reduced) t += speed;

      ctx.clearRect(0, 0, w, h);

      // Subtle radial glow at center (Plum when listening, Lapis when thinking/speaking)
      const cx = w * 0.5;
      const cy = h * 0.44;
      const baseR = Math.min(w, h) * (0.28 + st.smoothVol * 0.12);
      const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseR * 1.9);
      if (st.mode === 'listening') {
        grad.addColorStop(0, `rgba(184, 74, 98, ${0.22 + st.smoothVol * 0.25})`);
        grad.addColorStop(1, 'rgba(17, 21, 28, 0)');
      } else if (st.mode === 'thinking' || st.mode === 'speaking') {
        grad.addColorStop(0, 'rgba(94, 181, 217, 0.20)');
        grad.addColorStop(1, 'rgba(17, 21, 28, 0)');
      } else {
        grad.addColorStop(0, 'rgba(155, 61, 82, 0.10)');
        grad.addColorStop(1, 'rgba(17, 21, 28, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Background subtle Girih tiled 8-pointed stars
      const step = Math.max(120, Math.min(w, h) * 0.28);
      for (let gx = -step * 0.5; gx < w + step; gx += step) {
        for (let gy = -step * 0.5; gy < h + step; gy += step) {
          const dist = Math.hypot(gx - cx, gy - cy);
          const wave = Math.sin(t * 2 - dist * 0.006) * 0.5 + 0.5;
          const tileR = step * 0.34 * (0.92 + wave * 0.08 + st.smoothVol * 0.08);
          drawStar(gx, gy, tileR, tileR * 0.48, 8, t * 0.25, '#8FA7B8', 0.055 + wave * 0.03, 0.8);
        }
      }

      // Hero central Shamseh (3 counter-rotating concentric Persian geometric rings)
      const pulse = 1 + Math.sin(t * 2.2) * 0.025 + st.smoothVol * 0.26;
      const r1 = Math.min(w, h) * 0.27 * pulse;
      const r2 = Math.min(w, h) * 0.20 * (1 + st.smoothVol * 0.18);
      const r3 = Math.min(w, h) * 0.12 * (1 + st.smoothVol * 0.12);

      const primaryColor = st.mode === 'listening' ? '#D6657D' : '#5EB5D9';
      const secondaryColor = st.mode === 'listening' ? '#F2EFE9' : '#B84A62';

      drawStar(cx, cy, r1, r1 * 0.62, 12, t * 0.5, primaryColor, 0.16 + st.smoothVol * 0.22, 1.1);
      drawStar(cx, cy, r2, r2 * 0.54, 8, -t * 0.85, secondaryColor, 0.20 + st.smoothVol * 0.25, 1.2);
      drawStar(cx, cy, r3, r3 * 0.68, 8, t * 1.2, '#F2EFE9', 0.14 + st.smoothVol * 0.2, 0.9);

      // Subtle rotating architectural circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r1 * 1.06, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.08)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 7]);
      ctx.stroke();
      ctx.restore();

      if (!reduced) rafId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="girih-canvas" aria-hidden="true" />;
}

export function MuqarnasStagePattern() {
  return (
    <svg
      className="muqarnas-stage-bg"
      viewBox="0 0 260 220"
      preserveAspectRatio="xMaxYMid meet"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="#F4F1EA" strokeWidth="0.95" opacity="0.22">
        <circle cx="195" cy="110" r="56" strokeDasharray="3 5" />
        <circle cx="195" cy="110" r="96" strokeDasharray="2 6" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const e = i * (Math.PI / 4);
          const t = e + Math.PI / 8;
          const l = e + Math.PI / 4;
          const pt = (r, ang) => `${(195 + Math.cos(ang) * r).toFixed(1)},${(110 + Math.sin(ang) * r).toFixed(1)}`;
          return (
            <g key={i}>
              <polygon
                points={`${pt(22, e)} ${pt(42, e + 0.14)} ${pt(62, t)} ${pt(42, l - 0.14)} ${pt(22, l)}`}
                fill="rgba(94,181,217,0.12)"
              />
              <polygon
                points={`${pt(62, t)} ${pt(82, t + 0.14)} ${pt(102, l)} ${pt(82, l + 0.14)} ${pt(62, l + Math.PI / 8)}`}
              />
              <line
                x1={195 + Math.cos(t) * 22}
                y1={110 + Math.sin(t) * 22}
                x2={195 + Math.cos(t) * 62}
                y2={110 + Math.sin(t) * 62}
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}
