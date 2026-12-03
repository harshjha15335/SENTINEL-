# SENTINEL vertical reel: final production report

## Deliverables (all in `production/exports/` unless noted)
| File | Status |
|---|---|
| `SENTINEL_Final_Reel.mp4` | **30,373,097 bytes (30.4 MB / 29.0 MiB) ≤ 32 MB** · 120.000 s · 1080×1920 · 30/1 fps · 3600 frames · H.264 High · yuv420p · AAC-LC 48 kHz stereo 160 kb/s · two-pass 1850 kb/s video · faststart |
| `SENTINEL_Final_Reel_Master.mp4` | 182,660,771 bytes · 120.000 s · 1080×1920 · 30 fps · H.264 High CRF 12 · yuv420p (TV range) · AAC 48 kHz 320 kb/s |
| `SENTINEL_Reel_Thumbnail.png` | 1080×1920, frame at 13.4 s ("A good day… or a bad payment?" phone POV) |
| `SENTINEL_Reel_Captions.srt` | 4 dialogue cues (speaker-labelled); the same captions are burned into the video |
| Editable project | `production/remotion/` (Remotion 4.0.380; `npm i && npm run studio`; media in `public/media/` is gitignored, rebuilt from `assets/processed` + `website-recordings/raw`) |
| Also | `asset_manifest.csv`, `clip_analysis.md`, `contact_sheets/`, `website-feature-map.md`, `website-recordings/selected/`, `reports/SKILL_AUDIT.md` |

All values above were measured with `ffprobe` / `ls` on the delivered files (not planned values).

## Sources
**Used (Gemini, originals untouched; md5 of the uploads equals the byte copies in `assets/raw/`):**
- `865740b7` (Ananya, order + doubt), `36290253` (Ananya, receipts), `bec6a50d` (Arjun, monitor push-in).
- Processing: delogo of the Gemini sparkle, Lanczos upscale to 1080×1920, per-clip grade (warm skin/violet shadows), trimmed dialogue lines.

**Excluded:** `9bc7bbe6` (duplicate take of 865740b7, PSNR 43.8 dB); AI echo/repeat lines at 865740b7 18.3–19.9 s and bec6a50d 5.64–6.9 s.

**Website recordings (own captures of the staging site via the read-only judge demo):** d01 landing story, d02 login → app, d04 transactions + drawer, d05 model page, d06 investigation workbench, d07 Policy Lab, d09 refunds/disputes, d11 settings (redacted), d12 payment dossier, m02 command center, m03 risk assessment, m04 model. Not used: d03 and m05 (covered by other shots). See `website-feature-map.md`.

**Audio:** original procedural score + SFX (`scripts/score.py`, numpy/scipy, 100 BPM, cue-locked to `timeline.json`), mixed with the original Gemini dialogue (`scripts/mix.py`). No stock music, no TTS or AI narration.
**Fonts:** Manrope and JetBrains Mono (SIL OFL). **Logo:** captured from the live site DOM. No new logo was generated.

## Scene timeline (30 fps)
| Time | Frames | Act | Content |
|---|---|---|---|
| 0:00–0:04.4 | 0–132 | Hook | Ananya's doubt close-up, "Wait… why does this feel off?" (flash-forward) |
| 0:04.4–0:05.4 | 132–161 | Rewind | Reversed stutter of the same take |
| 0:05.4–0:11.6 | 161–347 | Problem | Order arrives, "Another order? Today's looking good!", $1,849 SIMULATED notification |
| 0:11.6–0:14.6 | 347–437 | Problem | Phone POV: "A good day… or a bad payment?" with illustrative signals |
| 0:14.6–0:22.6 | 437–677 | Problem | Receipts overload, "Wait, how am I supposed to check all of this?" plus "Flags aren't answers. You need the why." |
| 0:22.6–0:29.6 | 677–887 | Reveal | Arjun, "That's where Sentinel comes in." |
| 0:29.6–0:32.6 | 887–977 | Reveal | Tracked monitor insert (homography), zoom through the screen |
| 0:32.6–0:35.5 | 977–1065 | Reveal | SENTINEL logo reveal |
| 0:35.5–1:15 | 1065–2250 | Product | Landing story → judge-demo login → Command Center (170 cases) → transactions + 46.8% risk + SHAP → shadow-policy note → payment dossier |
| 1:15–1:37 | 2250–2910 | Intelligence | Past-only features + 60/20/20 split → three models (val PR-AUC) + Platt calibration → live model card → held-out test metrics → 8% review cap vs 9.4% |
| 1:37–1:52 | 2910–3360 | Investigation/Control | Workbench (evidence, approvals) → Policy Lab (shadow only) → refunds need approval / disputes disabled + sandbox-only settings |
| 1:52–1:55.5 | 3360–3465 | Final | Ananya smiles: "Every payment has a story." |
| 1:55.5–2:00 | 3465–3600 | End card | Logo, "Follow the money." "Decision support. Human judgment." "PayPal AI Hackathon 2026 · sandbox & synthetic demo data" |

## Skills and security audit
Detail: `reports/SKILL_AUDIT.md` and the per-skill JSON/Markdown in `reports/skill-audit/`. Tool: NVIDIA SkillEvaluator 1.3.1, `tier1 --no-llm` (SkillSpector static scan inside the security check; LLM checks not run).
- **Inspected (10):** skillevaluator, remotion-best-practices, remotion-create, remotion-captions, remotion-studio, remotion-docs, remotion-render, remotion-markup, video-toolkit, product-launch-motion.
- **Accepted:** skillevaluator only (passed).
- **Rejected (unresolved HIGH and/or INCOMPLETE SkillSpector):** remotion-best-practices, remotion-markup, video-toolkit, product-launch-motion.
- **Not installed:** remotion-create, -captions, -studio, -docs and -render. Security passed, but they failed the schema check (render also a PII example path). Their docs were read as reference only.
- No skill scripts were executed. Production ran on Remotion (npm), FFmpeg, Playwright/Chromium and Python directly.

## Accuracy and safety
- Metrics on screen come from the live model page and `ml/sentinel_ml/train_operational.py` (val PR-AUC 0.085/0.305/0.378; test PR-AUC 0.348 vs 0.136, ROC-AUC 0.841 vs 0.758, recall 61.5% vs 38.5%; cap 8.0% vs 9.4%). Each is labelled synthetic ("NOT REAL PAYPAL TRAFFIC").
- Story overlays (8.4× median, 7 payments, 87/100) are labelled SIMULATED / illustrative / "not live inference".
- Shadow policies are shown as proposals only. Refunds: approval required, execution disabled. Disputes: submission disabled. PayPal: sandbox only.
- Recordings used only the read-only judge demo. No credentials were typed, no forms were submitted, and no payment, refund, dispute or policy action was taken. The deployed site and app code were not modified.
- Settings page: the PayPal Client ID and signed-in email are blurred in `d11_settings_redacted.mp4`. The unredacted capture was deleted, and the earlier exploration screenshot stays gitignored.

## QA performed
- Stills QA sheets for every act (`exports/qa/story1.jpg`, `product1/2.jpg`, `control.jpg`, `control2.jpg`) and a final 1-frame-per-4-s contact sheet (`exports/qa/final_contact.jpg`). Issues fixed in iterations:
  - P1 headline crop, P3 focus/callout placement, P4 zoom target, model-card and cap-gauge framing, dossier camera on empty space;
  - kinetic text over white UI, a blank frame at the Policy Lab cut, split-screen panes too small;
  - expired session that recorded the login page instead of Settings (re-recorded);
  - full-range `yuvj420p` master (re-encoded to yuv420p).
- `blackdetect` (d ≥ 0.25 s) and `freezedetect` (≥ 1.5 s) on the final: **no events**.
- Loudness of the final: **−15.7 LUFS integrated, −1.1 dBTP true peak, LRA 6.9 LU** (mix target I −14 / TP −1.5; AAC encoding raised the peak by about 0.4 dB).
- Earlier issues fixed: corrupted count-up counters from the slowed screencast, which was replaced by deterministic frame capture, and monitor-track leakage, fixed with robust line fits and quadratic smoothing.

## Known limitations
- `m02_command_center` was captured at 432×768 and upscaled, so it is softer than the other mobile shots. d02/d04/d07 are 1440×900 captures (upscaled about 1.5×).
- Dialogue lines are Gemini-generated voice performances, not recorded actors.
- Kinetic captions in the Intelligence act are on-screen design text, not spoken narration.
