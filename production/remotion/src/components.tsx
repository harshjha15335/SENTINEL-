// Reusable motion-design components for the SENTINEL reel.
// Brand values are taken from the live site DOM (logo tile #7547EB, radius 12px/3px, Manrope 700, -1px tracking).
import React from 'react';
import {
  AbsoluteFill, Easing, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';

export const C = {
  brand: '#7547EB', brandDeep: '#4b2bb8', lav: '#C9B6FF', lavSoft: '#EFE8FF', ink: '#201A2B',
  night: '#0B0717', night2: '#170D33', white: '#FFFFFF', red: '#E0485F', green: '#2E9E7A', amber: '#F2B84B',
};
export const FONT = 'Manrope, sans-serif';
export const MONO = '"JetBrains Mono", monospace';

export const FontFaces: React.FC = () => (
  <style>{`
    ${[400, 500, 600, 700, 800].map((w) => `@font-face{font-family:Manrope;font-weight:${w};src:url(${staticFile(`fonts/manrope-latin-${w}-normal.woff2`)}) format('woff2');}`).join('\n')}
    ${[400, 500].map((w) => `@font-face{font-family:'JetBrains Mono';font-weight:${w};src:url(${staticFile(`fonts/jetbrains-mono-latin-${w}-normal.woff2`)}) format('woff2');}`).join('\n')}
  `}</style>
);

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** Keyframe interpolation for camera-style values. kf: [[frame, value], ...] */
export const kf = (f: number, frames: [number, number][], ease = easeInOut) => {
  if (f <= frames[0][0]) return frames[0][1];
  for (let i = 0; i < frames.length - 1; i++) {
    const [f0, v0] = frames[i], [f1, v1] = frames[i + 1];
    if (f <= f1) return interpolate(f, [f0, f1], [v0, v1], { ...clamp, easing: ease });
  }
  return frames[frames.length - 1][1];
};

// ---------- Background: deep violet light field with slow drifting glows ----------
export const Bg: React.FC<{ hue?: number; intensity?: number }> = ({ intensity = 1 }) => {
  const f = useCurrentFrame();
  const a = Math.sin(f / 70) * 120, b = Math.cos(f / 90) * 140;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 80% at 50% 0%, ${C.night2} 0%, ${C.night} 60%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(45% 30% at ${30 + a / 20}% ${25 + b / 30}%, rgba(117,71,235,${0.55 * intensity}), transparent 70%)`, filter: 'blur(40px)' }} />
      <AbsoluteFill style={{ background: `radial-gradient(40% 28% at ${72 - a / 25}% ${78 - b / 25}%, rgba(201,182,255,${0.28 * intensity}), transparent 70%)`, filter: 'blur(50px)' }} />
      <AbsoluteFill style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)', backgroundSize: '90px 90px', maskImage: 'radial-gradient(70% 60% at 50% 50%, #000 0%, transparent 80%)', transform: `translateY(${(f * 0.6) % 90}px)` }} />
    </AbsoluteFill>
  );
};

// ---------- Film finishing: vignette + grain (applied globally) ----------
export const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: 'radial-gradient(85% 70% at 50% 50%, transparent 55%, rgba(8,4,20,.55) 100%)' }} />
      <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${f % 12}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")` }} />
    </AbsoluteFill>
  );
};

// ---------- Authentic logo (tile + wordmark), rebuilt from live computed styles ----------
export const LogoTile: React.FC<{ size: number; style?: React.CSSProperties; glow?: number }> = ({ size, style, glow = 0 }) => {
  const k = size / 32; // live tile is 32x35 CSS px
  return (
    <div style={{
      width: 32 * k, height: 35 * k, background: C.brand, borderRadius: `${12 * k}px ${3 * k}px`, color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 20 * k,
      letterSpacing: -1 * k, boxShadow: glow ? `0 0 ${60 * glow}px rgba(117,71,235,${0.8 * glow}), 0 ${10 * k}px ${30 * k}px rgba(30,10,80,.35)` : undefined, ...style,
    }}>S</div>
  );
};
export const Wordmark: React.FC<{ size: number; color?: string; reveal?: number }> = ({ size, color = C.ink, reveal = 1 }) => {
  const letters = 'SENTINEL'.split('');
  return (
    <div style={{ display: 'flex', fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: -size / 20, color, lineHeight: 1 }}>
      {letters.map((l, i) => {
        const p = interpolate(reveal * letters.length - i, [0, 1], [0, 1], clamp);
        return <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * size * 0.35}px)`, filter: `blur(${(1 - p) * 8}px)`, display: 'inline-block' }}>{l}</span>;
      })}
    </div>
  );
};

// ---------- Glass panel ----------
export const Glass: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; dark?: boolean }> = ({ style, children, dark }) => (
  <div style={{
    background: dark ? 'linear-gradient(140deg, rgba(40,22,90,.72), rgba(18,10,40,.62))' : 'linear-gradient(140deg, rgba(255,255,255,.78), rgba(239,232,255,.62))',
    border: dark ? '1.5px solid rgba(201,182,255,.35)' : '1.5px solid rgba(255,255,255,.9)',
    boxShadow: dark ? '0 30px 80px rgba(5,2,20,.55), inset 0 1px 0 rgba(255,255,255,.18)' : '0 30px 80px rgba(40,15,110,.35), inset 0 1px 0 #fff',
    backdropFilter: 'blur(18px)', borderRadius: 28, ...style,
  }}>{children}</div>
);

// ---------- Desktop recording inside a floating glass browser-less frame with a virtual camera ----------
// cam: keyframes for zoom (s), focus x/y in SOURCE pixels (2160x1350), and 3D tilt.
export type Cam = { f: number; s: number; x: number; y: number; rx?: number; ry?: number }[];
export const camAt = (f: number, cam: Cam) => ({
  s: kf(f, cam.map((c) => [c.f, c.s])), x: kf(f, cam.map((c) => [c.f, c.x])), y: kf(f, cam.map((c) => [c.f, c.y])),
  rx: kf(f, cam.map((c) => [c.f, c.rx ?? 0])), ry: kf(f, cam.map((c) => [c.f, c.ry ?? 0])),
});
export const DesktopShot: React.FC<{ src: string; startFrom: number; cam: Cam; srcW?: number; srcH?: number; frameW?: number; frameH?: number; playbackRate?: number; cy?: number; chrome?: boolean }> = ({ src, startFrom, cam, srcW = 2160, srcH = 1350, frameW = 1040, frameH = 650, playbackRate = 1, cy = -60, chrome = true }) => {
  // Landscape "browser window": the whole page fits at s = 1. Camera zoom is a gentle push-in
  // (legacy keyframes authored for the old tall crop are compressed to 1–1.6) so content stays readable in context.
  const f = useCurrentFrame();
  const c = camAt(f, cam);
  // Never crop the page: content is always shown whole (s = 1). Legacy camera zoom only drives a
  // subtle whole-card scale (0.96–1.0), so motion stays without cutting off any part of the screen.
  const s = 1;
  const cardScale = 0.96 + 0.04 * Math.min(1, Math.max(0, (c.s - 1) / 0.8));
  const { x, y, rx, ry } = c;
  const base = Math.max(frameH / srcH, frameW / srcW);
  const scale = base * s;
  const tx = frameW / 2 - x * scale, ty = frameH / 2 - y * scale;
  const minTx = frameW - srcW * scale, minTy = frameH - srcH * scale;
  const bar = chrome ? 42 : 0;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', perspective: 2400 }}>
      <div style={{ width: frameW, height: frameH + bar, borderRadius: 22, overflow: 'hidden', position: 'relative', transform: `translateY(${cy}px) scale(${cardScale}) rotateX(${rx}deg) rotateY(${ry * 0.6}deg)`,
        boxShadow: '0 50px 120px rgba(6,2,24,.7), 0 0 0 1.5px rgba(201,182,255,.45), 0 0 80px rgba(117,71,235,.35)', background: '#f6f2ff' }}>
        {chrome && (
          <div style={{ height: bar, display: 'flex', alignItems: 'center', gap: 9, padding: '0 16px', background: '#1a1033', borderBottom: '1px solid rgba(201,182,255,.25)' }}>
            {['#ff5f57', '#febc2e', '#28c840'].map((col) => <div key={col} style={{ width: 12, height: 12, borderRadius: 6, background: col, opacity: 0.85 }} />)}
            <div style={{ marginLeft: 18, flex: 1, height: 24, borderRadius: 12, background: 'rgba(255,255,255,.08)', color: '#c9b6ff', fontFamily: MONO, fontSize: 14, letterSpacing: 0.5, display: 'flex', alignItems: 'center', paddingLeft: 14 }}>sentinel-v2-staging.onrender.com</div>
          </div>
        )}
        <div style={{ position: 'absolute', top: bar, left: 0, width: frameW, height: frameH, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: Math.min(0, Math.max(minTx, tx)), top: Math.min(0, Math.max(minTy, ty)), width: srcW * scale, height: srcH * scale }}>
            <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted playbackRate={playbackRate} style={{ width: '100%', height: '100%' }} />
          </div>
        </div>
        <AbsoluteFill style={{ background: 'linear-gradient(115deg, rgba(255,255,255,.14) 0%, transparent 28%, transparent 70%, rgba(255,255,255,.05) 100%)', pointerEvents: 'none' }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Mobile recording (exact 1080x1920) full-frame or framed ----------
export const MobileShot: React.FC<{ src: string; startFrom: number; zoom?: [number, number][]; framed?: number; playbackRate?: number; originY?: number }> = ({ src, startFrom, zoom = [[0, 1]], framed = 0, playbackRate = 1, originY = 50 }) => {
  const f = useCurrentFrame();
  // Never crop the screen: full-bleed recordings are exactly 1080x1920, so content scale stays 1.
  // The legacy zoom keyframes drive only a subtle whole-card scale (0.96–1.0) on framed shots.
  const z = kf(f, zoom); const s = 1;
  const inset = framed; // 0 = full-bleed; >0 = floating phone card margin in px
  const w = 1080 - 2 * inset, h = w * 16 / 9, top = (1920 - h) / 2;
  const cardScale = inset ? 0.96 + 0.04 * Math.min(1, Math.max(0, (z - 1) / 0.1)) : 1;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', left: inset, width: w, top, height: h, overflow: 'hidden', borderRadius: inset ? 54 : 0, transform: `scale(${cardScale})`,
        boxShadow: inset ? '0 50px 120px rgba(6,2,24,.7), 0 0 0 2px rgba(201,182,255,.5), 0 0 90px rgba(117,71,235,.35)' : undefined }}>
        <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted playbackRate={playbackRate}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`, transformOrigin: `50% ${originY}%` }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- Story footage (Gemini) with push-in and grade ----------
export const Footage: React.FC<{ src: string; startFrom: number; push?: [number, number][]; origin?: string; playbackRate?: number; filter?: string }> = ({ src, startFrom, push = [[0, 1]], origin = '50% 45%', playbackRate = 1, filter }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted playbackRate={playbackRate}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${kf(f, push)})`, transformOrigin: origin, filter }} />
    </AbsoluteFill>
  );
};

// ---------- Callout: glass label, optional pointer to a target ----------
export const Callout: React.FC<{ at: number; out?: number; x: number; y: number; title: string; sub?: string; tag?: string; align?: 'left' | 'right' | 'center'; dark?: boolean; width?: number; accent?: string }> = ({ at, out = 9999, x, y, title, sub, tag, align = 'left', dark = true, width = 620, accent = C.lav }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const pin = spring({ frame: f - at, fps, config: { damping: 16, stiffness: 140 } });
  const pout = interpolate(f, [out, out + 10], [1, 0], clamp);
  const p = pin * pout;
  const left = align === 'left' ? x : align === 'right' ? x - width : x - width / 2;
  return (
    <div style={{ position: 'absolute', left, top: y, width, opacity: p, transform: `translateY(${(1 - pin) * 40}px) scale(${0.92 + 0.08 * pin})`, transformOrigin: align === 'right' ? '100% 0' : '0 0' }}>
      <Glass dark={dark} style={{ padding: '30px 36px', borderRadius: 30 }}>
        {tag && <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: accent, marginBottom: 12, textTransform: 'uppercase' }}>{tag}</div>}
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 60, lineHeight: 1.06, letterSpacing: -1.8, color: dark ? '#fff' : C.ink }}>{title}</div>
        {sub && <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 34, lineHeight: 1.3, marginTop: 12, color: dark ? 'rgba(239,232,255,.82)' : '#4a3f63' }}>{sub}</div>}
      </Glass>
    </div>
  );
};

// ---------- Focus ring that highlights a UI area ----------
export const Focus: React.FC<{ at: number; out?: number; x: number; y: number; w: number; h: number; r?: number }> = ({ at, out = 9999, x, y, w, h, r = 24 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 14 } }) * interpolate(f, [out, out + 8], [1, 0], clamp);
  const pulse = 1 + Math.sin((f - at) / 6) * 0.01;
  return <div style={{ position: 'absolute', left: x - 8, top: y - 8, width: w + 16, height: h + 16, borderRadius: r, border: `4px solid ${C.brand}`, boxShadow: `0 0 0 9999px rgba(10,5,30,${0.35 * p}), 0 0 40px rgba(117,71,235,.9)`, opacity: p, transform: `scale(${(1.15 - 0.15 * p) * pulse})` }} />;
};

// ---------- Kinetic headline: word-by-word rise with highlight words ----------
export const Kinetic: React.FC<{ at: number; out?: number; words: string; y: number; size?: number; hl?: string[]; color?: string; align?: 'center' | 'left'; x?: number; stagger?: number; weight?: number }> = ({ at, out = 9999, words, y, size = 96, hl = [], color = '#fff', align = 'center', x = 70, stagger = 3, weight = 800 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const lines = words.split('|');
  const pout = interpolate(f, [out, out + 10], [1, 0], clamp);
  let idx = 0;
  return (
    <div style={{ position: 'absolute', top: y, left: align === 'center' ? 60 : x, right: 60, textAlign: align, opacity: pout, transform: `translateY(${(1 - pout) * -30}px)` }}>
      {lines.map((ln, li) => (
        <div key={li} style={{ fontFamily: FONT, fontWeight: weight, fontSize: size, lineHeight: 1.04, letterSpacing: -size / 28, color, textShadow: '0 8px 40px rgba(10,4,30,.55)' }}>
          {ln.split(' ').map((w, wi) => {
            const p = spring({ frame: f - at - (idx++) * stagger, fps, config: { damping: 15, stiffness: 160 } });
            const isHl = hl.includes(w.replace(/[.,!?]/g, ''));
            return (
              <span key={wi} style={{ display: 'inline-block', marginRight: size * 0.24, opacity: p, transform: `translateY(${(1 - p) * size * 0.6}px) rotate(${(1 - p) * 4}deg)`, filter: `blur(${(1 - p) * 10}px)`,
                color: isHl ? C.lav : undefined, background: isHl ? undefined : undefined }}>{w}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// ---------- Caption (dialogue subtitles, burned-in, mobile legible) ----------
export const Caption: React.FC<{ at: number; out: number; text: string; speaker?: string; y?: number }> = ({ at, out, text, speaker, y = 1460 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 6, out - 6, out], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
      {speaker && <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: C.lav, marginBottom: 12 }}>{speaker.toUpperCase()}</div>}
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 54, lineHeight: 1.2, color: '#fff', textAlign: 'center', padding: '14px 30px', borderRadius: 22, background: 'rgba(14,7,34,.55)', backdropFilter: 'blur(10px)', textShadow: '0 2px 12px rgba(0,0,0,.4)' }}>{text}</div>
    </div>
  );
};

/** Narrator subtitle: smaller and quieter than dialogue captions, so viewers can tell them apart. */
export const NarrationSub: React.FC<{ at: number; out: number; text: string; y?: number }> = ({ at, out, text, y = 1650 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 6, out - 6, out], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: y, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>
      <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: C.lav, marginBottom: 10, opacity: 0.85 }}>NARRATOR</div>
      <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 42, lineHeight: 1.25, color: '#f1ebff', textAlign: 'center', padding: '12px 26px', borderRadius: 18, background: 'rgba(14,7,34,.62)', backdropFilter: 'blur(10px)', border: '1px solid rgba(201,182,255,.25)' }}>{text}</div>
    </div>
  );
};
/** Lower-third that introduces a character by name and role. */
export const NameTag: React.FC<{ at: number; out: number; name: string; role: string; x?: number; y?: number }> = ({ at, out, name, role, x = 70, y = 1280 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 10, out - 8, out], [0, 1, 1, 0], { ...clamp, easing: easeOut });
  const bar = interpolate(f, [at, at + 14], [0, 1], { ...clamp, easing: easeOut });
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, padding: '20px 30px 22px', borderRadius: 24, background: 'rgba(14,7,34,.62)', backdropFilter: 'blur(12px)', border: '1px solid rgba(201,182,255,.25)' }}>
      <div style={{ width: 90 * bar, height: 6, borderRadius: 3, background: C.brand, marginBottom: 14 }} />
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, letterSpacing: -1.5, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.55)' }}>{name}</div>
      <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: '#e4d9ff', marginTop: 4, textShadow: '0 2px 12px rgba(0,0,0,.6)' }}>{role.toUpperCase()}</div>
    </div>
  );
};

// ---------- Transitions ----------
/** Purple light sweep used as a light-based transition; peak at `at`. */
export const LightSweep: React.FC<{ at: number; dur?: number; angle?: number }> = ({ at, dur = 16, angle = 115 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at - dur / 2, at + dur / 2], [-0.6, 1.6], clamp);
  const o = interpolate(f, [at - dur / 2, at, at + dur / 2], [0, 1, 0], clamp);
  if (o <= 0) return null;
  return <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen', opacity: o, background: `linear-gradient(${angle}deg, transparent ${p * 100 - 40}%, rgba(117,71,235,.9) ${p * 100 - 12}%, rgba(255,240,255,1) ${p * 100}%, rgba(117,71,235,.9) ${p * 100 + 12}%, transparent ${p * 100 + 40}%)` }} />;
};
/** Flash to white/lavender at `at` (impact frame). */
export const Flash: React.FC<{ at: number; dur?: number; color?: string; max?: number }> = ({ at, dur = 10, color = '#fff', max = 0.9 }) => {
  const f = useCurrentFrame(); const o = interpolate(f, [at - 2, at, at + dur], [0, max, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: 'none' }} /> : null;
};
/** Whip: wraps children, translating + blurring out (dir) between [a,b]. */
export const WhipOut: React.FC<{ a: number; b: number; dir?: 1 | -1; axis?: 'x' | 'y'; children: React.ReactNode }> = ({ a, b, dir = -1, axis = 'x', children }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const d = p * 1400 * dir;
  return <AbsoluteFill style={{ transform: axis === 'x' ? `translateX(${d}px)` : `translateY(${d}px)`, filter: `blur(${p * 28}px)` }}>{children}</AbsoluteFill>;
};
export const WhipIn: React.FC<{ a: number; b: number; dir?: 1 | -1; axis?: 'x' | 'y'; children: React.ReactNode }> = ({ a, b, dir = -1, axis = 'x', children }) => {
  const f = useCurrentFrame(); const p = 1 - interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const d = -p * 1400 * dir;
  return <AbsoluteFill style={{ transform: axis === 'x' ? `translateX(${d}px)` : `translateY(${d}px)`, filter: `blur(${p * 28}px)` }}>{children}</AbsoluteFill>;
};
/** Zoom-blur in from a scaled state (whip zoom). */
export const ZoomIn: React.FC<{ a: number; b: number; from?: number; children: React.ReactNode; origin?: string }> = ({ a, b, from = 1.6, children, origin = '50% 50%' }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [a, b], [0, 1], { ...clamp, easing: easeOut });
  return <AbsoluteFill style={{ transform: `scale(${from + (1 - from) * p})`, transformOrigin: origin, filter: `blur(${(1 - p) * 20}px)`, opacity: interpolate(p, [0, 0.25], [0.3, 1], clamp) }}>{children}</AbsoluteFill>;
};
/** Circular liquid mask reveal centered at (cx, cy). */
export const IrisReveal: React.FC<{ a: number; b: number; cx?: number; cy?: number; children: React.ReactNode }> = ({ a, b, cx = 540, cy = 960, children }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [a, b], [0, 1], { ...clamp, easing: easeInOut });
  const r = p * 2300; const wob = Math.sin(f / 3) * 3 * (1 - p);
  return <AbsoluteFill style={{ clipPath: `circle(${r + wob}px at ${cx}px ${cy}px)` }}>{children}</AbsoluteFill>;
};

// ---------- Perspective-mapped content onto a tracked quad (screen insert) ----------
// Computes a CSS matrix3d mapping a w x h rect to quad [TL,TR,BR,BL].
const adj = (m: number[]) => [m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
const mul = (a: number[], b: number[]) => { const c = Array(9).fill(0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) c[3 * i + j] += a[3 * i + k] * b[3 * k + j]; return c; };
const mulv = (m: number[], v: number[]) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const basis = (p: number[][]) => { const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1]; const v = mulv(adj(m), [p[3][0], p[3][1], 1]); return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
export const quadMatrix = (w: number, h: number, q: number[][]) => {
  // src order TL,TR,BL,BR for basis; q is TL,TR,BR,BL
  const s = basis([[0, 0], [w, 0], [0, h], [w, h]]); const d = basis([q[0], q[1], q[3], q[2]]);
  const t = mul(d, adj(s)); const n = t.map((x) => x / t[8]);
  return `matrix3d(${n[0]},${n[3]},0,${n[6]},${n[1]},${n[4]},0,${n[7]},0,0,1,0,${n[2]},${n[5]},0,1)`;
};
