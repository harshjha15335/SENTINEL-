// ACT 4–6: the real deployed SENTINEL site (recorded from https://sentinel-v2-staging.onrender.com via the
// read-only judge demo), framed with virtual camera moves, focus rings and callouts.
// Desktop recordings: 2160x1350 (1440x900 @1.5x). Mobile recordings: 1080x1920 (432x768 @2.5x).
import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { Bg, C, Callout, clamp, DesktopShot, Focus, FONT, Kinetic, MobileShot, MONO, WhipIn, WhipOut, ZoomIn, LightSweep, Flash, Glass } from './components';
import { CapGauge, Metrics, Models, PastOnly } from './Intel';

const s = (sec: number) => Math.round(sec * 30);

/** Small pill that tells the viewer this is the live deployed product. */
const LivePill: React.FC<{ text?: string; at?: number }> = ({ text = 'REAL PRODUCT · sentinel-v2-staging.onrender.com', at = 0 }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [at, at + 10], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', top: 58, width: '100%', display: 'flex', justifyContent: 'center', opacity: p }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 24px', borderRadius: 999, background: 'rgba(20,10,46,.72)', border: '1.5px solid rgba(201,182,255,.4)', fontFamily: MONO, fontSize: 21, letterSpacing: 2, color: '#efe8ff' }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: '#5ee0a8', boxShadow: '0 0 12px #5ee0a8' }} />{text}
      </div>
    </div>
  );
};

/** One shot with whip in/out so consecutive shots feel like one camera move. */
const Shot: React.FC<{ from: number; dur: number; children: React.ReactNode; inDir?: 1 | -1; outDir?: 1 | -1; inKind?: 'whip' | 'zoom' | 'none'; outKind?: 'whip' | 'none'; axis?: 'x' | 'y' }> = ({ from, dur, children, inDir = -1, outDir = -1, inKind = 'whip', outKind = 'whip', axis = 'x' }) => (
  <Sequence from={from} durationInFrames={dur}>
    <AbsoluteFill>
      {(() => {
        let el = <AbsoluteFill>{children}</AbsoluteFill>;
        if (outKind === 'whip') el = <WhipOut a={dur - 7} b={dur} dir={outDir} axis={axis}>{el}</WhipOut>;
        if (inKind === 'whip') el = <WhipIn a={0} b={8} dir={inDir} axis={axis}>{el}</WhipIn>;
        if (inKind === 'zoom') el = <ZoomIn a={0} b={12} from={1.5}>{el}</ZoomIn>;
        return el;
      })()}
    </AbsoluteFill>
  </Sequence>
);

// ======================= ACT 4: PRODUCT (1185 frames) =======================
export const PRODUCT_CUTS = [0, 210, 390, 580, 790, 990, 1185];
export const Product: React.FC = () => {
  const P = PRODUCT_CUTS;
  return (
    <AbsoluteFill>
      <Bg />
      {/* P1 — the landing story: the same $1,849 payment, told by the product itself */}
      <Shot from={P[0]} dur={P[1] - P[0]} inKind="zoom">
        <DesktopShot src="media/d01_landing_story.mp4" startFrom={0} playbackRate={1.4} cam={[
          { f: 0, s: 1.0, x: 470, y: 620, ry: -10, rx: 4 }, { f: 50, s: 1.03, x: 470, y: 620, ry: -6 },
          { f: 64, s: 1.0, x: 1500, y: 600, ry: 6 }, { f: 96, s: 1.06, x: 1520, y: 620, ry: 4 },
          { f: 110, s: 1.0, x: 470, y: 640, ry: -4 }, { f: 150, s: 1.04, x: 480, y: 640, ry: -2 },
          { f: 164, s: 1.1, x: 1440, y: 630, ry: 3 }, { f: 210, s: 1.3, x: 1440, y: 640, ry: 0 }]} />
        <LivePill />
        <Callout at={168} x={540} y={1540} align="center" width={900} tag="The same $1,849 · in the product" title="The signal Ananya couldn’t see." />
      </Shot>
      {/* P2 — sign-in: one-click judge demo, read-only */}
      <Shot from={P[1]} dur={P[2] - P[1]}>
        <DesktopShot src="media/d02_login_to_app.mp4" startFrom={s(0.5)} playbackRate={1.47} cam={[
          { f: 0, s: 1.0, x: 1080, y: 675, ry: -12, rx: 6 }, { f: 45, s: 1.3, x: 1600, y: 640, ry: -5 },
          { f: 115, s: 2.0, x: 1590, y: 1000, ry: 0 }, { f: 160, s: 2.25, x: 1580, y: 1020 }, { f: 180, s: 1.4, x: 1300, y: 700 }]} />
        <LivePill />
        <Callout at={60} out={170} x={540} y={1500} align="center" width={880} tag="One-click judge demo" title="No account. No password." sub="Read-only workspace · synthetic data · no payments" />
      </Shot>
      {/* P3 — Command Center (mobile, full-bleed) */}
      <Shot from={P[2]} dur={P[3] - P[2]} axis="y" inDir={1} outDir={-1}>
        <MobileShot src="media/m02_command_center.mp4" startFrom={s(2.2)} playbackRate={1.6} zoom={[[0, 1.0], [100, 1.08], [190, 1.0]]} originY={30} />
        <Focus at={30} out={95} x={30} y={1525} w={1020} h={90} r={18} />
        <Callout at={36} out={100} x={540} y={300} align="center" width={900} tag="Review queue · synthetic demo" title="170 high-priority cases" sub="Highest priority and earliest due first" />
        <Callout at={120} x={540} y={1600} align="center" width={900} title="Every case starts with the evidence." />
      </Shot>
      {/* P4 — Transactions table → payment dossier risk assessment */}
      <Shot from={P[3]} dur={P[4] - P[3]}>
        <Sequence durationInFrames={84}>
          <DesktopShot src="media/d04_transactions.mp4" startFrom={s(1.5)} playbackRate={1.8} cam={[{ f: 0, s: 1.25, x: 900, y: 520, ry: -8 }, { f: 84, s: 1.6, x: 1700, y: 900, ry: 4 }]} />
          <Callout at={14} x={540} y={1530} align="center" width={860} tag="Transactions" title="Every payment, scored." sub="Sources disclosed, never mixed" />
        </Sequence>
        <Sequence from={84} durationInFrames={126}>
          <ZoomIn a={0} b={10} from={1.4}>
            <DesktopShot src="media/d04_transactions.mp4" startFrom={s(38.3)} playbackRate={1.1} cam={[
              { f: 0, s: 2.2, x: 600, y: 390 }, { f: 46, s: 2.15, x: 620, y: 390 }, { f: 80, s: 1.55, x: 1400, y: 520, ry: 3 }, { f: 126, s: 1.45, x: 1450, y: 560 }]} />
          </ZoomIn>
          <Callout at={10} out={60} x={540} y={1430} align="center" width={860} tag="Calibrated model score" title="46.8% · high risk" sub="Bands: medium from 5.6%, high from 10.4%" />
          <Callout at={74} x={540} y={1420} align="center" width={900} tag="Exact SHAP values" title="Why the score went up." sub="They explain the model, not the payer’s intent." />
        </Sequence>
      </Shot>
      {/* P5 — risk assessment on mobile: the explanation bars, legible */}
      <Shot from={P[4]} dur={P[5] - P[4]} axis="y" inDir={1}>
        <MobileShot src="media/m03_risk_assessment.mp4" startFrom={s(1.4)} playbackRate={1.0} zoom={[[0, 1.06], [200, 1.0]]} originY={40} />
         <Callout at={20} x={540} y={1620} align="center" width={900} tag="Shadow policy" title="Records the decision. Never blocks the payment." />
      </Shot>
      {/* P6 — the dossier: timeline + context */}
      <Shot from={P[5]} dur={P[6] - P[5]} outKind="none">
        <DesktopShot src="media/d12_dossier.mp4" startFrom={s(1.0)} playbackRate={1.4} cam={[
          { f: 0, s: 1.2, x: 430, y: 560, ry: -8 }, { f: 90, s: 1.3, x: 450, y: 720, ry: 0 }, { f: 195, s: 1.15, x: 560, y: 900, ry: 6 }]} />
        <Callout at={20} x={540} y={1520} align="center" width={880} tag="Payment dossier · simulated" title="Follow the facts. Find the context." />
      </Shot>
      <LightSweep at={P[5]} dur={14} />
    </AbsoluteFill>
  );
};

// ======================= ACT 5: INTELLIGENCE (660 frames) =======================
export const Intelligence: React.FC = () => (
  <AbsoluteFill>
    <Bg />
    <Shot from={0} dur={210} inKind="zoom" axis="y" outDir={-1}><PastOnly /></Shot>
    <Shot from={210} dur={150} axis="y" inDir={1} outKind="none"><Models /></Shot>
    <Sequence from={360} durationInFrames={80}>
      <ZoomIn a={0} b={10} from={1.5}>
        <DesktopShot src="media/d05_model.mp4" startFrom={s(9.4)} playbackRate={0.5} cam={[{ f: 0, s: 1.12, x: 1695, y: 560, ry: -4 }, { f: 80, s: 1.22, x: 1695, y: 580, ry: 2 }]} />
        <LivePill text="LIVE PAGE · RISK INTELLIGENCE" />
        <Callout at={12} x={540} y={1500} align="center" width={900} tag="Model selection · validation split" title="Chosen by the data, not by hand." sub="Platt calibration · chronological 60/20/20" />
      </ZoomIn>
    </Sequence>
    <Shot from={440} dur={120} axis="y" inDir={1}>
      <MobileShot src="media/m04_model.mp4" startFrom={s(1.4)} playbackRate={1.0} zoom={[[0, 1.1], [120, 1.0]]} originY={25} framed={60} />
      <Metrics at={14} />
    </Shot>
    <Shot from={560} dur={100} outKind="none">
      <DesktopShot src="media/d05_model.mp4" startFrom={s(0.5)} playbackRate={1.0} cam={[{ f: 0, s: 1.6, x: 830, y: 590, ry: -6 }, { f: 100, s: 1.7, x: 830, y: 590, ry: 0 }]} />
      <CapGauge at={6} />
    </Shot>
  </AbsoluteFill>
);

const AiChip: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [at, at + 10], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', top: 1268, width: '100%', display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>
      <div style={{ padding: '10px 20px', borderRadius: 999, background: 'rgba(20,10,46,.78)', border: '1.5px solid rgba(201,182,255,.35)', fontFamily: MONO, fontSize: 19, letterSpacing: 1.5, color: '#d9ccff' }}>
        SHOWN: RULE-BASED FALLBACK RUN · JUDGE DEMO IS VIEW-ONLY
      </div>
    </div>
  );
};
// ======================= ACT 6: INVESTIGATION & CONTROL (600 frames) =======================
const Split: React.FC<{ a: React.ReactNode; b: React.ReactNode }> = ({ a, b }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [0, 14], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 960, transform: `translateX(${(1 - p) * -1080}px)` }}>{a}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 960, height: 960, transform: `translateX(${(1 - p) * 1080}px)` }}>{b}</div>
      <div style={{ position: 'absolute', top: 957, left: 60, right: 60, height: 6, borderRadius: 3, background: `linear-gradient(90deg, transparent, ${C.lav}, transparent)`, opacity: p }} />
    </AbsoluteFill>
  );
};
export const Control: React.FC = () => (
  <AbsoluteFill>
    <Bg />
    {/* V1 — investigation workbench: evidence, approvals, activity */}
    <Shot from={0} dur={180} inKind="zoom">
      <DesktopShot src="media/d06_investigation.mp4" startFrom={s(2.0)} playbackRate={1.6} cam={[
        { f: 0, s: 1.15, x: 700, y: 520, ry: -8 }, { f: 90, s: 1.3, x: 900, y: 560, ry: 0 }, { f: 180, s: 1.25, x: 1000, y: 620, ry: 6 }]} />
      <Callout at={14} x={540} y={1500} align="center" width={900} tag="Investigation workbench" title="Investigate. Then decide." sub="Evidence, approvals and an audit trail. Financial actions only through an approval workflow." />
    </Shot>
    {/* V1b — Gemini investigation agent (configured on staging; the judge demo shows the rule-based run) */}
    <Shot from={180} dur={150} inDir={1}>
      <LivePill text="LIVE PAGE · AI INVESTIGATION · GEMINI" />
      <DesktopShot src="media/d13_ai_investigation.mp4" startFrom={s(0)} playbackRate={1.4} cam={[
        { f: 0, s: 1.0, x: 1080, y: 675, ry: -6 }, { f: 34, s: 2.2, x: 1500, y: 300, ry: -2 }, { f: 80, s: 2.2, x: 1450, y: 320, ry: 0 }, { f: 112, s: 2.0, x: 900, y: 560, ry: 2 }, { f: 150, s: 1.9, x: 900, y: 600, ry: 4 }]} />
      <AiChip at={30} />
      <Callout at={16} x={540} y={1420} align="center" width={940} tag="Gemini investigation agent" title="Gemini gathers the facts. A person decides." sub="gemini-3.1-flash-lite · read-only tools · it can’t refund, contact anyone or change the case" />
    </Shot>
    {/* V2 — Policy Lab: shadow policies only */}
    <Shot from={330} dur={150}>
      <Sequence durationInFrames={70}><DesktopShot src="media/d07_policy.mp4" startFrom={s(0.3)} playbackRate={1} cam={[{ f: 0, s: 1.9, x: 700, y: 170 }, { f: 70, s: 1.7, x: 760, y: 200, ry: -3 }]} /></Sequence>
      <Sequence from={70} durationInFrames={80}><ZoomIn a={0} b={10} from={1.3}><DesktopShot src="media/d07_policy.mp4" startFrom={s(49.5)} playbackRate={1} cam={[{ f: 0, s: 1.6, x: 1100, y: 380 }, { f: 80, s: 1.45, x: 1150, y: 560, ry: 4 }]} /></ZoomIn></Sequence>
      <Callout at={14} x={540} y={1500} align="center" width={900} tag="Policy Lab" title="Shadow policies only." sub="Approval never activates a serving threshold." />
    </Shot>
    {/* V3 — guarded actions + sandbox gateway */}
    <Shot from={480} dur={120} outKind="none">
      <Split
        a={<DesktopShot src="media/d09_refunds_disputes.mp4" frameW={1000} frameH={625} cy={-40} startFrom={s(1.5)} playbackRate={1.3} cam={[{ f: 0, s: 1.55, x: 760, y: 420, ry: -4 }, { f: 120, s: 1.65, x: 780, y: 440, ry: 2 }]} />}
        b={<DesktopShot src="media/d11_settings_redacted.mp4" frameW={1000} frameH={625} cy={-20} startFrom={s(0.8)} playbackRate={1} cam={[{ f: 0, s: 1.65, x: 900, y: 500, ry: 4 }, { f: 120, s: 1.75, x: 880, y: 520, ry: -2 }]} />}
      />
      <Callout at={10} x={60} y={790} width={700} tag="Guarded" title="Refunds need approval. Dispute submission disabled." />
      <Callout at={22} x={1020} y={1690} align="right" width={640} tag="PayPal" title="Sandbox only." sub="Live PayPal mode intentionally unavailable" />
    </Shot>
  </AbsoluteFill>
);
