// Story acts built on the Gemini character footage (Ananya, Arjun) + reveal + finale.
import React from 'react';
import { AbsoluteFill, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { Bg, C, Caption, NameTag, clamp, easeInOut, easeOut, FONT, Footage, Glass, Kinetic, LightSweep, LogoTile, MONO, quadMatrix, Wordmark, Flash, kf } from './components';
import quad from './monitor_quad.json';
import TL from './timeline.json';

const F = TL.frames;
const sec = (s: number) => Math.round(s * 30);
// caption frames relative to scene start, derived from dialogue table
const cap = (id: string) => { const d = TL.dialogue.find((x) => x.id === id)!; const [a, b, text] = d.lines[0] as [number, number, string]; return { at: sec(a - d.srcStart), out: sec(b - d.srcStart) + 8, text, speaker: d.speaker }; };

const Hud: React.FC<{ text: string; at: number; out: number; y?: number; right?: boolean }> = ({ text, at, out, y = 120, right }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [at, at + 8, out - 6, out], [0, 1, 1, 0], clamp);
  const shown = text.slice(0, Math.floor(interpolate(f, [at, at + 18], [0, text.length], clamp)));
  return <div style={{ position: 'absolute', top: y, [right ? 'right' : 'left']: 70, fontFamily: MONO, fontSize: 26, letterSpacing: 3, color: 'rgba(239,232,255,.9)', opacity: p, textShadow: '0 2px 10px rgba(0,0,0,.6)' }}>{shown}</div>;
};

// ---------------- ACT 1: HOOK (flash-forward) ----------------
export const Hook: React.FC = () => {
  const f = useCurrentFrame(); const c = cap('hook');
  const expo = interpolate(f, [0, 10], [0, 1], clamp);
  const shake = f > 105 ? Math.sin(f * 2.3) * 4 : 0;
  const rgb = interpolate(f, [112, 132], [0, 14], clamp);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: expo, transform: `translateX(${shake}px)` }}>
        <Footage src="media/A_ananya_order.mp4" startFrom={sec(10.6)} push={[[0, 1.06], [132, 1.26]]} origin="52% 38%" />
        {rgb > 0 && <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: 0.55, transform: `translateX(${rgb}px)`, filter: 'sepia(1) hue-rotate(220deg) saturate(4)' }}>
          <Footage src="media/A_ananya_order.mp4" startFrom={sec(10.6)} push={[[0, 1.06], [132, 1.26]]} origin="52% 38%" />
        </AbsoluteFill>}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,4,20,.55) 0%, transparent 22%, transparent 70%, rgba(8,4,20,.7) 100%)' }} />
      <Hud text="PAYMENT / DEMO-0148" at={6} out={128} />
      <Hud text="$1,849.00 · SIMULATED" at={14} out={128} y={162} />
      <Hud text="10:43 UTC" at={10} out={128} right />
      <Caption at={c.at} out={c.out} text={c.text} speaker={c.speaker} y={1480} />
    </AbsoluteFill>
  );
};

// ---------------- REWIND ----------------
export const Rewind: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <OffthreadVideo src={staticFile('media/A_rewind.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.15) saturate(.7) hue-rotate(-12deg)', transform: `scale(${1.08 + Math.sin(f) * 0.01})` }} />
      <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 2px, transparent 2px 6px)', mixBlendMode: 'overlay' }} />
      <AbsoluteFill style={{ background: 'rgba(60,20,140,.25)' }} />
      <div style={{ position: 'absolute', top: 860, width: '100%', textAlign: 'center' }}>
        <div style={{ fontFamily: MONO, fontSize: 34, letterSpacing: 10, color: C.lav }}>◀◀ REWIND</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 92, letterSpacing: -3, color: '#fff', marginTop: 10 }}>8 minutes earlier</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- ACT 2a: THE ORDER ----------------
export const Order: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const c = cap('order');
  const dur = F.phone - F.order;
  const zoomOut = interpolate(f, [dur - 14, dur], [1, 2.9], { ...clamp, easing: Easing.in(Easing.cubic) });
  const blur = interpolate(f, [dur - 10, dur], [0, 18], clamp);
  const card = spring({ frame: f - 36, fps, config: { damping: 14, stiffness: 120 } });
  const cardOut = interpolate(f, [dur - 16, dur - 4], [1, 0], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoomOut})`, transformOrigin: '66% 57%', filter: `blur(${blur}px)` }}>
        <Footage src="media/A_ananya_order.mp4" startFrom={sec(0.8)} push={[[0, 1.0], [dur, 1.1]]} origin="55% 45%" />
      </AbsoluteFill>
      <NameTag at={4} out={70} name="Ananya" role="Runs a small online store" y={1180} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,4,20,.35) 0%, transparent 25%, transparent 72%, rgba(8,4,20,.6) 100%)' }} />
      <div style={{ position: 'absolute', top: 150, left: 90, right: 90, opacity: card * cardOut, transform: `translateY(${(1 - card) * -160}px) scale(${0.9 + 0.1 * card})` }}>
        <Glass style={{ padding: '28px 34px', display: 'flex', alignItems: 'center', gap: 26, borderRadius: 34 }}>
          <div style={{ width: 84, height: 84, borderRadius: 22, background: 'linear-gradient(135deg,#8c66ff,#5a34d6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, color: '#fff' }}>🛍</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: '#6b5a92' }}>NEW ORDER · NOW</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, letterSpacing: -2, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>$1,849.00</div>
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 26, color: '#4a3f63' }}>Studio equipment · Captured</div>
          </div>
          <div style={{ alignSelf: 'flex-start', fontFamily: MONO, fontSize: 18, letterSpacing: 2, color: C.brand, border: `1.5px solid ${C.brand}`, borderRadius: 999, padding: '6px 12px' }}>SIMULATED</div>
        </Glass>
      </div>
      <Caption at={c.at} out={c.out} text={c.text} speaker={c.speaker} y={1480} />
    </AbsoluteFill>
  );
};

// ---------------- ACT 2b: PHONE POV — the signals ----------------
const Signal: React.FC<{ at: number; k: string; v: string; sub: string; danger?: boolean }> = ({ at, k, v, sub, danger }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const p = spring({ frame: f - at, fps, config: { damping: 15 } });
  return (
    <div style={{ opacity: p, transform: `translateX(${(1 - p) * 120}px)`, padding: '22px 26px', borderRadius: 24, marginTop: 18, background: danger ? 'rgba(224,72,95,.14)' : 'rgba(117,71,235,.12)', border: `1.5px solid ${danger ? 'rgba(224,72,95,.55)' : 'rgba(117,71,235,.4)'}` }}>
      <div style={{ fontFamily: MONO, fontSize: 21, letterSpacing: 2, color: danger ? '#b3263d' : C.brand }}>{k}</div>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, letterSpacing: -1.5, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>{v}</div>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 24, color: '#5a4d78' }}>{sub}</div>
    </div>
  );
};
export const Phone: React.FC = () => {
  const f = useCurrentFrame(); const dur = F.receipts - F.phone;
  const enter = interpolate(f, [0, 12], [0, 1], { ...clamp, easing: easeOut });
  const out = interpolate(f, [dur - 12, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Bg intensity={1.2} />
      <Kinetic at={4} out={dur - 14} words="A good day…|or a bad payment?" hl={['bad', 'payment?']} y={120} size={84} stagger={4} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `scale(${1.8 - 0.8 * enter}) translateY(${120 - out * 1600}px)`, filter: `blur(${(1 - enter) * 16 + out * 20}px)` }}>
        <div style={{ width: 640, height: 1180, borderRadius: 90, background: 'linear-gradient(160deg,#9b7bff,#6a42e6)', padding: 18, boxShadow: '0 60px 140px rgba(5,2,25,.7), 0 0 100px rgba(117,71,235,.5)', marginTop: 230 }}>
          <div style={{ width: '100%', height: '100%', borderRadius: 74, background: 'linear-gradient(180deg,#faf7ff,#ece4ff)', padding: '70px 34px', overflow: 'hidden' }}>
            <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 2, color: '#6b5a92' }}>PAYMENT / DEMO-0148</div>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 70, letterSpacing: -2.5, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>$1,849.00</div>
            <Signal at={14} k="AMOUNT DEVIATION" v="8.4× median" sub="vs this merchant's typical order" danger />
            <Signal at={26} k="PAST 24 HOURS" v="7 payments" sub="from the same payer" danger />
            <Signal at={38} k="RISK · ILLUSTRATIVE" v="87 / 100" sub="High risk · not live inference" danger />
            <div style={{ marginTop: 34, opacity: interpolate(f, [52, 60], [0, 1], clamp), transform: `translateY(${interpolate(f, [52, 60], [30, 0], clamp)}px)`, background: C.brand, color: '#fff', borderRadius: 999, padding: '24px 0', textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 32 }}>Ship it? Or check first?</div>
          </div>
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 20, letterSpacing: 3, color: 'rgba(239,232,255,.6)' }}>VALUES FROM SENTINEL'S SIMULATED DEMO STORY</div>
    </AbsoluteFill>
  );
};

// ---------------- ACT 2c: RECEIPTS — the overload ----------------
const FlyRows: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 12 }).map((_, i) => {
        // slow, readable drift in two side columns (keeps Ananya's face clear); ~4 s per card
        const delay = i * 9; const p = interpolate(f, [delay, delay + 130], [0, 1], clamp);
        const y = 2000 - p * 2500; const x = i % 2 ? 1080 - 24 - 330 : 24;
        const fadeAll = interpolate(f, [130, 155], [1, 0], clamp);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 330, padding: '14px 20px', borderRadius: 16, background: 'rgba(255,255,255,.9)', boxShadow: '0 20px 50px rgba(20,8,60,.4)', fontFamily: MONO, fontSize: 22, color: C.ink, opacity: fadeAll * (1 - p * 0.3), transform: `rotate(${(i % 2 ? 1 : -1) * (2 + (i % 3))}deg)` }}>${[89.5, 57, 249, 1200, 19, 38, 1849, 410][i % 8].toFixed(2)} · <span style={{ color: ['low', 'low', 'medium', 'high', 'low', 'low', 'high', 'medium'][i % 8] === 'high' ? C.red : C.ink }}>{['low', 'low', 'medium', 'high', 'low', 'low', 'high', 'medium'][i % 8]}</span></div>;
      })}
    </AbsoluteFill>
  );
};
export const Receipts: React.FC = () => {
  const f = useCurrentFrame(); const c = cap('receipts'); const dur = F.arjun - F.receipts;
  return (
    <AbsoluteFill>
      <Footage src="media/B_ananya_receipts.mp4" startFrom={sec(0.3)} push={[[0, 1.12], [dur, 1.0]]} origin="50% 40%" />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 55%, rgba(8,4,20,.75) 100%)' }} />
      <Sequence durationInFrames={160}><FlyRows /></Sequence>
      <Caption at={c.at} out={c.out} text={c.text} speaker={c.speaker} y={1480} />
      <Kinetic at={c.out + 6} out={dur - 8} words="Flags aren't answers.|You need the why." hl={['why.']} y={1380} size={86} stagger={3} />
    </AbsoluteFill>
  );
};

// ---------------- ACT 3a: ARJUN ----------------
export const Arjun: React.FC = () => {
  const c = cap('arjun'); const dur = F.screen - F.arjun;
  return (
    <AbsoluteFill>
      <Footage src="media/C_arjun_sentinel.mp4" startFrom={58} push={[[0, 1.0], [dur, 1.06]]} origin="45% 35%" />
      <NameTag at={4} out={dur - 6} name="Arjun" role="Fraud analyst" y={1180} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 60%, rgba(8,4,20,.7) 100%)' }} />
      <Caption at={c.at} out={c.out} text={c.text} speaker={c.speaker} y={1480} />
    </AbsoluteFill>
  );
};

// ---------------- ACT 3b: SCREEN INSERT + ZOOM THROUGH ----------------
const ScreenContent: React.FC<{ on: number }> = ({ on }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ width: 1600, height: 1000, background: `radial-gradient(60% 70% at 50% 45%, #3a1f8f 0%, #170d33 70%)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: on }}>
      <LogoTile size={300} glow={0.9} style={{ transform: `scale(${0.9 + 0.1 * on})` }} />
      <div style={{ marginTop: 50 }}><Wordmark size={170} color="#fff" reveal={interpolate(f, [44, 70], [0, 1], clamp)} /></div>
      <div style={{ marginTop: 30, fontFamily: MONO, fontSize: 44, letterSpacing: 14, color: C.lav, opacity: interpolate(f, [60, 72], [0, 1], clamp) }}>FOLLOW THE MONEY</div>
    </div>
  );
};
export const ScreenInsert: React.FC = () => {
  const f = useCurrentFrame(); const dur = F.logo - F.screen;
  const t = 7.0 + f / 30; const fr = quad.frames; let qi = fr.findIndex((x) => x.t >= t); if (qi < 0) qi = fr.length - 1;
  const q = fr[qi].q;
  const on = interpolate(f, [30, 34, 36, 40], [0, 0.7, 0.35, 1], clamp);
  const cx = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, cy = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4;
  const z = interpolate(f, [dur - 22, dur], [1, 7], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${cx}px ${cy}px` }}>
        <Footage src="media/C_arjun_sentinel.mp4" startFrom={sec(7.0)} />
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1600, height: 1000, transformOrigin: '0 0', transform: quadMatrix(1600, 1000, q) }}>
          <ScreenContent on={on} />
        </div>
        {/* spill light from the screen onto the scene */}
        <AbsoluteFill style={{ background: `radial-gradient(40% 25% at ${cx}px ${cy}px, rgba(117,71,235,${0.35 * on}), transparent 70%)`, mixBlendMode: 'screen' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#170d33', opacity: interpolate(f, [dur - 6, dur], [0, 1], clamp) }} />
    </AbsoluteFill>
  );
};

// ---------------- ACT 3c: LOGO REVEAL ----------------
export const LogoReveal: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const dur = F.product - F.logo;
  const tile = spring({ frame: f - 2, fps, config: { damping: 11, stiffness: 90 } });
  const blob = interpolate(f, [0, 16], [0, 1], { ...clamp, easing: easeOut });
  const rad = interpolate(blob, [0, 1], [50, 0]);
  const slide = interpolate(f, [18, 34], [0, 1], { ...clamp, easing: easeInOut });
  const out = interpolate(f, [dur - 14, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <AbsoluteFill>
      <Bg intensity={1.4} />
      <Flash at={0} dur={14} color="#efe8ff" max={0.85} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + out * 3})`, opacity: 1 - out, filter: `blur(${out * 20}px)` }}>
        {/* liquid ring */}
        <div style={{ position: 'absolute', width: 900 * blob, height: 900 * blob, borderRadius: '50%', border: `3px solid rgba(201,182,255,${0.6 * (1 - blob)})`, boxShadow: `0 0 120px rgba(117,71,235,${0.6 * (1 - blob)})` }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 34 * slide, transform: `translateX(${0}px)` }}>
          <div style={{ transform: `scale(${tile}) rotate(${(1 - tile) * -30}deg)`, borderRadius: `${rad}%` }}><LogoTile size={190} glow={1} /></div>
          <div style={{ width: 640 * slide, overflow: 'hidden' }}><Wordmark size={128} color="#fff" reveal={interpolate(f, [24, 46], [0, 1], clamp)} /></div>
        </div>
        <div style={{ position: 'absolute', top: 1130, fontFamily: MONO, fontSize: 34, letterSpacing: 12, color: C.lav, opacity: interpolate(f, [40, 52], [0, 1], clamp) }}>PAYMENT TRUST & RECOVERY</div>
        <div style={{ position: 'absolute', top: 700, fontFamily: FONT, fontWeight: 600, fontSize: 40, color: 'rgba(239,232,255,.85)', opacity: interpolate(f, [44, 56], [0, 1], clamp) }}>Investigate payments. Decide with evidence.</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- ACT 7: RESOLUTION + END CARD ----------------
export const Resolution: React.FC = () => {
  const dur = F.endcard - F.final;
  return (
    <AbsoluteFill>
      <Footage src="media/A_ananya_order.mp4" startFrom={sec(7.0)} push={[[0, 1.16], [dur, 1.02]]} origin="52% 38%" filter="saturate(1.05) brightness(1.03)" />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 50%, rgba(8,4,20,.8) 100%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(60% 40% at 80% 20%, rgba(117,71,235,.25), transparent 70%)', mixBlendMode: 'screen' }} />
      <Kinetic at={10} words="Every payment|has a story." hl={['story.']} y={1360} size={98} stagger={4} />
    </AbsoluteFill>
  );
};
export const EndCard: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const dur = F.end - F.endcard;
  const p = spring({ frame: f, fps, config: { damping: 14, stiffness: 100 } });
  const fade = interpolate(f, [dur - 18, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <Bg intensity={1.1} />
      <Flash at={0} dur={12} color="#efe8ff" max={0.6} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, transform: `scale(${0.85 + 0.15 * p})`, opacity: p }}>
          <LogoTile size={150} glow={0.8} />
          <Wordmark size={112} color="#fff" reveal={interpolate(f, [6, 26], [0, 1], clamp)} />
        </div>
        <div style={{ marginTop: 60, fontFamily: FONT, fontWeight: 800, fontSize: 64, letterSpacing: -2, color: '#fff', opacity: interpolate(f, [20, 32], [0, 1], clamp) }}>Follow the money.</div>
        <div style={{ marginTop: 18, fontFamily: FONT, fontWeight: 500, fontSize: 34, color: 'rgba(239,232,255,.8)', opacity: interpolate(f, [28, 40], [0, 1], clamp) }}>Decision support. Human judgment.</div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', bottom: 120, width: '100%', textAlign: 'center', fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: 'rgba(239,232,255,.6)', opacity: interpolate(f, [36, 48], [0, 1], clamp) }}>
        PAYPAL AI HACKATHON 2026 · SANDBOX & SYNTHETIC DEMO DATA
      </div>
    </AbsoluteFill>
  );
};
