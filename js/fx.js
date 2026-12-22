// Effekterna ovanpå allt (även rutorna): belöningar som flyger i en båge till sin räknare (K17), puffar när bubblor
// spricker, konfetti när en bana är klar (K18) och text som stiger.
import { puff, sparkle, icon } from './gfx.js';
import { text } from './font.js';
import { css, PAL } from './px.js';
const list = [];
export const fx = {
  // fly({ img | ikon, from: [x,y], to: [x,y] | () => [x,y], dur, delay, onArrive })
  fly(o) { list.push({ typ: 'fly', t: -(o.delay || 0), dur: o.dur || 0.7, ...o }); },
  burst(x, y, color, n = 7, speed = 60) { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, v = speed * (0.5 + Math.random() * 0.7); list.push({ typ: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t: 0, dur: 0.35 + Math.random() * 0.2, c: color }); } },
  glitter(x, y, n = 5) { for (let i = 0; i < n; i++) list.push({ typ: 'g', x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 14, t: -i * 0.06, dur: 0.5 }); },
  confetti(W, H) { const C = [PAL.rod[1], PAL.gul[1], PAL.vatten[1], PAL.gras[1], PAL.lila[1], PAL.rosa[1]]; for (let i = 0; i < 60; i++) list.push({ typ: 'k', x: Math.random() * W, y: -10 - Math.random() * H * 0.4, vx: (Math.random() - 0.5) * 30, vy: 40 + Math.random() * 50, t: 0, dur: 2.6, c: css(C[i % 6]), w: 1 + (i % 2) }); },
  // ring(x, y, från radie, till radie, tid, färg, tjocklek): en ring i hela bildpunkter som växer (glaset, bomben)
  ring(x, y, r0, r1, dur = 0.2, c = 0xfff8ec, w = 1) { list.push({ typ: 'r', x: Math.round(x), y: Math.round(y), r0, r1, t: 0, dur, c: css(c), w }); },
  // sot efter bomben: mörkbruna (aldrig svarta) moln som driver utåt och uppåt och krymper
  soot(x, y, n = 12) { const C = [0x46302a, 0x5e4038, 0x342220]; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, v = 5 + Math.random() * 42; list.push({ typ: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 8, t: 0, dur: 0.6 + Math.random() * 0.35, c: C[i % 3] }); } },
  rise(s, x, y, color = '#fff8ec', dur = 1) { list.push({ typ: 'txt', s, x, y, t: 0, dur, c: color }); },
  busy: () => list.some((p) => p.typ === 'fly'),
  clear() { list.length = 0; },
  draw(ctx, dt) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i]; p.t += dt;
      if (p.t >= p.dur) { list.splice(i, 1); if (p.typ === 'fly') p.onArrive?.(); continue; }
      if (p.t < 0) continue;
      const k = p.t / p.dur;
      if (p.typ === 'fly') {
        const to = typeof p.to === 'function' ? p.to() : p.to, e = 1 - (1 - k) * (1 - k) * (1 - k) * 0 - 0, ee = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; void e;
        const x = p.from[0] + (to[0] - p.from[0]) * ee, y = p.from[1] + (to[1] - p.from[1]) * ee - Math.sin(k * Math.PI) * (p.arc ?? 30);
        const im = p.img || icon(p.ikon || 'coin'), img = typeof im === 'function' ? im(p.t) : im;
        if (p.flip) { ctx.save(); ctx.translate(Math.round(x + img.width / 2), Math.round(y - img.height / 2)); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore(); }
        else ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height / 2));
      } else if (p.typ === 'p') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 140 * dt;
        ctx.drawImage(puff(p.c), Math.round(p.x - 2), Math.round(p.y - 2));
      } else if (p.typ === 'g') { ctx.globalAlpha = 1 - k; ctx.drawImage(sparkle(), Math.round(p.x - 2), Math.round(p.y - 2 - k * 6)); ctx.globalAlpha = 1; }
      else if (p.typ === 'r') {
        const r = p.r0 + (p.r1 - p.r0) * (1 - (1 - k) * (1 - k)); ctx.fillStyle = p.c;
        for (let j = 0; j < p.w; j++) { const rr = r - j; if (rr < 1) break; const n = Math.max(12, Math.round(rr * 7)); for (let a = 0; a < n; a++) { const v = (a / n) * Math.PI * 2; ctx.fillRect(Math.round(p.x + Math.cos(v) * rr), Math.round(p.y + Math.sin(v) * rr), 1, 1); } }
      }
      else if (p.typ === 's') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.5 * dt; p.vy = p.vy * (1 - 2.5 * dt) - 12 * dt;
        if (k < 0.55) ctx.drawImage(puff(p.c), Math.round(p.x - 2), Math.round(p.y - 2));
        else { const w = k < 0.8 ? 3 : 1; ctx.fillStyle = css(p.c); ctx.fillRect(Math.round(p.x - (w >> 1)), Math.round(p.y - (w >> 1)), w, w); }
      }
      else if (p.typ === 'k') { p.x += p.vx * dt + Math.sin(p.t * 6 + i) * 0.4; p.y += p.vy * dt; ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, 2); }
      else if (p.typ === 'txt') { ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; text(ctx, p.s, p.x, Math.round(p.y - k * 18), { align: 'center', bold: true, color: p.c, outline: '#2a1c1e' }); ctx.globalAlpha = 1; }
    }
  },
};
