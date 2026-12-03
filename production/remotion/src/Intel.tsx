// ACT 5 motion graphics. Every claim is verified against ml/sentinel_ml/train_operational.py and the live /app/model page.
import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { Bg, C, clamp, easeInOut, easeOut, FONT, Glass, Kinetic, MONO } from './components';

const Tag: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = C.lav }) => (
  <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: 4, color, textTransform: 'uppercase' }}>{children}</div>
);

// I1: past-only features + chronological 60/20/20 split
export const PastOnly: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const now = interpolate(f, [20, 90], [0.25, 0.62], { ...clamp, easing: easeInOut });
  const split = interpolate(f, [120, 170], [0, 1], { ...clamp, easing: easeOut });
  const dots = Array.from({ length: 34 }).map((_, i) => ({ x: 0.03 + i * 0.0285, h: 30 + ((i * 53) % 70), bad: i % 9 === 4 }));
  const segs = [{ k: 'TRAIN', p: 60, c: C.brand }, { k: 'VALIDATE', p: 20, c: '#a98bff' }, { k: 'TEST', p: 20, c: '#e7dcff' }];
  return (
    <AbsoluteFill>
      <Bg intensity={0.9} />
      <Kinetic at={2} words="No peeking|at the future." hl={['future.']} y={170} size={100} />
      <div style={{ position: 'absolute', top: 470, left: 70, right: 70 }}>
        <Tag>01 · Past-only features</Tag>
        <Glass dark style={{ marginTop: 22, height: 330, position: 'relative', overflow: 'hidden' }}>
          {dots.map((d, i) => {
            const past = d.x < now; const p = spring({ frame: f - i * 0.8, fps, config: { damping: 18 } });
            return <div key={i} style={{ position: 'absolute', left: `${d.x * 100}%`, bottom: 60, width: 16, height: d.h * 2 * p, borderRadius: 8, background: past ? (d.bad ? C.red : C.lav) : 'rgba(201,182,255,.15)', boxShadow: past ? `0 0 18px ${d.bad ? 'rgba(224,72,95,.6)' : 'rgba(201,182,255,.45)'}` : undefined }} />;
          })}
          <div style={{ position: 'absolute', left: `${now * 100}%`, top: 0, bottom: 0, width: 4, background: '#fff', boxShadow: '0 0 30px #fff' }} />
          <div style={{ position: 'absolute', left: `calc(${now * 100}% + 16px)`, top: 22, fontFamily: MONO, fontSize: 24, color: '#fff' }}>PAYMENT BEING SCORED</div>
          <div style={{ position: 'absolute', left: `calc(${now * 100}% + 16px)`, right: 20, bottom: 18, height: 230, background: 'repeating-linear-gradient(135deg, rgba(255,255,255,.05) 0 10px, transparent 10px 20px)', borderRadius: 12 }} />
          <div style={{ position: 'absolute', right: 26, top: 70, fontFamily: FONT, fontWeight: 700, fontSize: 30, color: 'rgba(239,232,255,.55)' }}>future = hidden</div>
        </Glass>
      </div>
      <div style={{ position: 'absolute', top: 920, left: 70, right: 70, opacity: interpolate(f, [100, 115], [0, 1], clamp) }}>
        <Tag>02 · Chronological split</Tag>
        <div style={{ marginTop: 22, display: 'flex', height: 150, borderRadius: 26, overflow: 'hidden', boxShadow: '0 20px 60px rgba(5,2,25,.5)' }}>
          {segs.map((s, i) => (
            <div key={i} style={{ width: `${s.p * split + (1 - split) * 33.3}%`, background: s.c, display: 'flex', flexDirection: 'column', justifyContent: 'center', paddingLeft: 26, color: i === 2 ? C.ink : '#fff', borderRight: '3px solid #0b0717' }}>
              <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 62, letterSpacing: -2, fontVariantNumeric: 'tabular-nums' }}>{Math.round(s.p * split + (1 - split) * 33)}%</div>
              <div style={{ fontFamily: MONO, fontSize: 21, letterSpacing: 2 }}>{s.k}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 18, fontFamily: MONO, fontSize: 24, color: 'rgba(239,232,255,.75)' }}>ordered by time → oldest ............ newest</div>
      </div>
      <div style={{ position: 'absolute', top: 1290, left: 70, right: 70, opacity: interpolate(f, [175, 190], [0, 1], clamp) }}>
        <Glass dark style={{ padding: '30px 36px' }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 42, color: '#fff', lineHeight: 1.2 }}>Thresholds and calibration are fit on validation only. Test stays untouched.</div>
        </Glass>
      </div>
    </AbsoluteFill>
  );
};

// I2: three candidates -> XGBoost -> Platt calibration
export const Models: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const cards = [{ n: 'Rules baseline', d: '2+ of 4 simple red flags', v: '0.085' }, { n: 'Logistic regression', d: 'balanced, standardized', v: '0.305' }, { n: 'XGBoost', d: 'small grid search', v: '0.378' }];
  const pick = interpolate(f, [48, 62], [0, 1], { ...clamp, easing: easeOut });
  const cal = interpolate(f, [78, 138], [0, 1], { ...clamp, easing: easeInOut });
  const W = 860, H = 420;
  const curve = (k: number) => { let d = ''; for (let i = 0; i <= 40; i++) { const x = i / 40; const raw = 1 / (1 + Math.exp(-11 * (x - 0.5))); const y = raw * (1 - k) + x * k; d += `${i ? 'L' : 'M'}${x * W},${H - y * H}`; } return d; };
  return (
    <AbsoluteFill>
      <Bg intensity={1.0} />
      <Kinetic at={2} words="Three models compete.|One earns the score." hl={['earns']} y={150} size={84} />
      <div style={{ position: 'absolute', top: 440, left: 70, right: 70, display: 'flex', flexDirection: 'column', gap: 20 }}>
        {cards.map((c, i) => {
          const p = spring({ frame: f - 10 - i * 8, fps, config: { damping: 15 } }); const win = i === 2;
          const dim = win ? 1 : 1 - pick * 0.6;
          return (
            <div key={i} style={{ opacity: p * dim, transform: `translateX(${(1 - p) * 200}px) scale(${win ? 1 + pick * 0.04 : 1})` }}>
              <Glass dark style={{ padding: '26px 34px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: win ? `2px solid rgba(201,182,255,${0.35 + pick * 0.6})` : undefined, boxShadow: win ? `0 0 ${70 * pick}px rgba(117,71,235,.8)` : undefined }}>
                <div>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 50, color: '#fff', letterSpacing: -1.5 }}>{c.n}</div>
                  <div style={{ fontFamily: MONO, fontSize: 22, color: 'rgba(239,232,255,.7)', letterSpacing: 1 }}>{c.d}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, color: win ? C.lav : 'rgba(239,232,255,.8)', fontVariantNumeric: 'tabular-nums' }}>{c.v}</div>
                  <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: 2, color: win ? C.ink : 'rgba(239,232,255,.55)', background: win ? `rgba(201,182,255,${pick})` : undefined, borderRadius: 999, padding: win ? '6px 12px' : 0 }}>{win ? 'CHOSEN · ' : ''}VAL PR-AUC</div>
                </div>
              </Glass>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', top: 1030, left: 70, right: 70, opacity: interpolate(f, [68, 80], [0, 1], clamp) }}>
        <Tag>Platt calibration · fit on validation</Tag>
        <Glass dark style={{ marginTop: 20, padding: 30, position: 'relative' }}>
          <svg width={W} height={H} style={{ overflow: 'visible' }}>
            <line x1={0} y1={H} x2={W} y2={0} stroke="rgba(239,232,255,.35)" strokeWidth={3} strokeDasharray="10 10" />
            <path d={curve(cal)} stroke={C.lav} strokeWidth={8} fill="none" style={{ filter: 'drop-shadow(0 0 12px rgba(201,182,255,.8))' }} />
            <text x={0} y={H + 44} fill="rgba(239,232,255,.7)" fontFamily="JetBrains Mono" fontSize={22}>raw model score →</text>
            <text x={W} y={-14} textAnchor="end" fill="rgba(239,232,255,.7)" fontFamily="JetBrains Mono" fontSize={22}>observed rate</text>
          </svg>
          <div style={{ position: 'absolute', right: 40, bottom: 80, fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#fff', opacity: cal }}>scores mean<br />probabilities</div>
        </Glass>
      </div>
    </AbsoluteFill>
  );
};

// I3 overlay: animated counters + review-cap gauge (numbers from live /app/model page; synthetic benchmark)
export const Counter: React.FC<{ at: number; to: number; dec?: number; suffix?: string; style?: React.CSSProperties }> = ({ at, to, dec = 3, suffix = '', style }) => {
  const f = useCurrentFrame(); const v = interpolate(f, [at, at + 24], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{v.toFixed(dec)}{suffix}</span>;
};
export const Metrics: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const p = spring({ frame: f - at, fps, config: { damping: 16 } });
  const row = (k: string, a: number, b: number, dec: number, suf: string, i: number) => (
    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', padding: '16px 0', borderTop: i ? '1px solid rgba(201,182,255,.2)' : undefined }}>
      <div style={{ fontFamily: MONO, fontSize: 26, color: 'rgba(239,232,255,.8)', width: 260 }}>{k}</div>
      <Counter at={at + 6 + i * 4} to={a} dec={dec} suffix={suf} style={{ fontFamily: FONT, fontWeight: 800, fontSize: 60, color: '#fff', width: 250, textAlign: 'right' }} />
      <Counter at={at + 6 + i * 4} to={b} dec={dec} suffix={suf} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: 'rgba(239,232,255,.55)', width: 220, textAlign: 'right' }} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1060, opacity: p, transform: `translateY(${(1 - p) * 80}px)` }}>
      <Glass dark style={{ padding: '28px 36px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 21, letterSpacing: 2, color: C.lav }}>
          <span style={{ width: 260 }}>HELD-OUT TEST</span><span style={{ width: 250, textAlign: 'right' }}>XGBOOST</span><span style={{ width: 220, textAlign: 'right' }}>RULES</span>
        </div>
        {row('PR-AUC', 0.348, 0.136, 3, '', 0)}
        {row('ROC-AUC', 0.841, 0.758, 3, '', 1)}
        {row('Recall', 61.5, 38.5, 1, '%', 2)}
        <div style={{ fontFamily: MONO, fontSize: 19, color: 'rgba(239,232,255,.6)', marginTop: 8 }}>SYNTHETIC SCENARIO · 1,811 TEST PAYMENTS · NOT REAL PAYPAL TRAFFIC</div>
      </Glass>
    </div>
  );
};
export const CapGauge: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const p = spring({ frame: f - at, fps, config: { damping: 16 } });
  const fill = interpolate(f, [at + 8, at + 40], [0, 9.4], { ...clamp, easing: Easing.out(Easing.cubic) });
  const max = 12; const W = 900;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1080, opacity: p, transform: `translateY(${(1 - p) * 80}px)` }}>
      <Glass dark style={{ padding: '34px 36px' }}>
        <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: C.lav }}>REVIEW CAPACITY CAP</div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, color: '#fff', letterSpacing: -2, marginTop: 8 }}>At most <span style={{ color: C.lav }}>8%</span> of payments</div>
        <div style={{ position: 'relative', height: 56, marginTop: 28, borderRadius: 28, background: 'rgba(255,255,255,.08)', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: (fill / max) * W, borderRadius: 28, background: fill > 8 ? `linear-gradient(90deg, ${C.brand} ${(8 / fill) * 100}%, ${C.amber} ${(8 / fill) * 100}%)` : C.brand }} />
          <div style={{ position: 'absolute', left: (8 / max) * W, top: -4, bottom: -4, width: 5, background: '#fff' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontFamily: MONO, fontSize: 24, color: 'rgba(239,232,255,.85)' }}>
          <span>planned 8.0%</span><span style={{ color: C.amber }}>test window <Counter at={at + 8} to={9.4} dec={1} suffix="%" /></span>
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 32, color: '#fff', marginTop: 18, opacity: interpolate(f, [at + 40, at + 52], [0, 1], clamp) }}>When the cap is exceeded, SENTINEL says so.</div>
      </Glass>
    </div>
  );
};
