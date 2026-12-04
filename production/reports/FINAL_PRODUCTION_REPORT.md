# SENTINEL vertical reel: final production report

## Deliverables (all in `production/exports/` unless noted)
| File | Status |
|---|---|
| `SENTINEL_Final_Reel.mp4` | **30,376,443 bytes (30.4 MB / 29.0 MiB) ≤ 32 MB** · 123.067 s · 1080×1920 · 30/1 fps · 3692 frames · H.264 High · yuv420p · AAC-LC 48 kHz stereo 160 kb/s · two-pass 1800 kb/s video · faststart |
| `SENTINEL_Final_Reel_Master.mp4` | 167,003,313 bytes · 123.067 s · 1080×1920 · 30 fps · H.264 High CRF 12 · yuv420p (TV range) · AAC 48 kHz 320 kb/s |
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

**Website recordings (own captures of the staging site via the read-only judge demo):** d01 landing story, d02 login → app, d04 transactions + drawer, d05 model page, d06 investigation workbench, d07 Policy Lab, d09 refunds/disputes, d11 settings (redacted), d12 payment dossier, d13 AI investigation panel, m02 command center, m03 risk assessment, m04 model. Not used: d03 and m05 (covered by other shots). See `website-feature-map.md`.

**Audio:** original procedural score + SFX (`scripts/score.py`, numpy/scipy, 100 BPM, cue-locked to `timeline.json`), mixed with the original Gemini dialogue (`scripts/mix.py`). No stock music. Narrator voiceover added at the client's request (Kokoro-82M, Apache-2.0; see Revision 5).
**Fonts:** Manrope and JetBrains Mono (SIL OFL). **Logo:** captured from the live site DOM. No new logo was generated.

## Scene timeline (30 fps)
| Time | Frames | Act | Content |
|---|---|---|---|
| 0:00–0:04.4 | 0–132 | Hook | Ananya's doubt close-up, "Wait… why does this feel off?" (flash-forward) |
| 0:04.4–0:05.4 | 132–161 | Rewind | Reversed stutter of the same take |
| 0:05.4–0:11.6 | 161–347 | Problem | Order arrives, "Another order? Today's looking good!", $1,849 SIMULATED notification |
| 0:11.6–0:14.6 | 347–437 | Problem | Phone POV: "A good day… or a bad payment?" with illustrative signals |
| 0:14.6–0:22.6 | 437–677 | Problem | Receipts overload, "Wait, how am I supposed to check all of this?" plus "Flags aren't answers. You need the why." |
| 0:22.6–0:27.6 | 677–829 | Reveal | Arjun, "That's where Sentinel comes in." (source from 1.93 s, after Gemini's built-in jump cut at 1.92 s) |
| 0:27.6–0:30.6 | 829–919 | Reveal | Tracked monitor insert (homography), zoom through the screen |
| 0:30.6–0:33.6 | 919–1007 | Reveal | SENTINEL logo reveal |
| 0:33.6–1:13.1 | 1007–2192 | Product | Landing story → judge-demo login → Command Center (170 cases) → transactions + 46.8% risk + SHAP → shadow-policy note → payment dossier |
| 1:13.1–1:35.1 | 2192–2852 | Intelligence | Past-only features + 60/20/20 split → three models (val PR-AUC) + Platt calibration → live model card → held-out test metrics → 8% review cap vs 9.4% |
| 1:35.1–1:55.1 | 2852–3452 | Investigation/Control | Workbench (evidence, approvals) → **Gemini investigation agent panel** ("AI agent: google · gemini-3.1-flash-lite"; labelled "Shown: rule-based fallback run · judge demo is view-only") → Policy Lab (shadow only) → refunds need approval / disputes disabled + sandbox-only settings |
| 1:55.1–1:58.6 | 3452–3557 | Final | Ananya smiles: "Every payment has a story." |
| 1:58.6–2:03.1 | 3557–3692 | End card | Logo, "Follow the money." "Decision support. Human judgment." "PayPal AI Hackathon 2026 · sandbox & synthetic demo data" |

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
- Loudness of the final: **−16.2 LUFS integrated, −0.9 dBTP true peak** (mix target I −14 / TP −1.5; AAC encoding raised the peak by about 0.6 dB).
- Earlier issues fixed: corrupted count-up counters from the slowed screencast, which was replaced by deterministic frame capture, and monitor-track leakage, fixed with robust line fits and quadratic smoothing.

## Revision 2 (review feedback)
- **Arjun jump cut removed.** The Gemini source `bec6a50d` contains its own hard cut at 1.92 s (a turning shot, then a new angle). The reel now starts the clip at 1.93 s; the scene detector finds no cut inside the shot.
- **Website shown in landscape.** Every desktop recording now plays as a full 16:10 browser window (1040×650 with a browser bar) inside the 9:16 frame, so the whole page is visible, with gentle push-ins (≤1.6×) instead of tall crops.
- **Revision 3 (no cropping):** a 1-frame-per-second sweep of every website shot found content cut off wherever the camera pushed in: the landing headline, the login hero, the 46.8% drawer, the dossier, the Gemini panel, the Policy Lab sidebar and mobile titles. Website content is now never zoomed. Every desktop and mobile screen shows the full page, and motion scales the whole card (0.96–1.0) instead. Split-screen cards were reduced to 900×562 so both labels fit inside the frame. A re-sweep of the final file confirmed no screen is cropped. `freezedetect` reports one 1.57 s still at 63.9 s; this is the mobile recording's own pause on the risk-assessment page, not a render fault.
- **Gemini feature added.** The case page's Investigation panel shows "AI agent: google · gemini-3.1-flash-lite", and the AI status API reports configured: true. The agent works through read-only tools and cannot refund, contact anyone or change the case (app code). However, none of the 50 judge-demo cases holds a Gemini-generated run, only the rule-based fallback, and the read-only judge account cannot start one. The reel therefore labels the run shown honestly and never claims Gemini wrote it. No run was triggered and no credentials were used.
- The duration grew from 120.0 s to 123.1 s: −58 frames from the Arjun trim, +150 frames for the Gemini shot. The score, mix and SRT were regenerated against the new timeline (Arjun caption now 23.85–25.90 s).

## Revision 4 (character context + slower payments)
- **Narrator voiceover (requested by the client, overriding the original "no AI narration" rule).** Five short lines introduce the characters and the problem. Each sits in a gap between dialogue lines and never overlaps one:
  - 4.4 s "This is Ananya. She runs a small online store."
  - 11.0 s "A big order just came in. But something about this payment looks unusual."
  - 19.6 s "And she cannot check every payment by hand."
  - 26.0 s "Arjun is a fraud analyst. He uses SENTINEL to find out why a payment looks risky."
  - 1:55.3 "Now she knows which payments to check, and why."
  Each line is shown as a NARRATOR subtitle and added to the SRT.
- **Voice and licence:** offline Piper TTS (MIT) with the `en_US-ljspeech-high` voice, trained on the **public-domain** LJ Speech dataset. The Lessac voice was tried first and rejected: its data licence is research-only and excludes commercial use. The Ryan voice was rejected for being CC BY-NC-SA. Pronunciation was verified by transcribing every take with faster-whisper. "Arjun" is respelled "Arjune" for the voice. The last line says "she" because the voice mispronounces "Ananya" mid-sentence. A take that said "can check" instead of "can't" was caught and replaced with "cannot".
- **Mix:** narration ducks the music the same way dialogue does. Measured levels are about −15 to −19.5 dB mean during narration against −15 to −19 dB during dialogue.
- **Name and role tags:** "Ananya · Runs a small online store" appears as she is introduced; "Arjun · Fraud analyst" appears when he appears.
- Final file after revision 4: 123.067 s, 3692 frames, 1080×1920, 30 fps, yuv420p, AAC 48 kHz, 30.4 MB; −17.0 LUFS integrated, −1.1 dBTP true peak; blackdetect clean.
- **Payments overlay slowed:** during "Wait, how am I supposed to check all of this?" the 16 cards that crossed the frame in about 1 s are now 12 cards. They drift slowly (about 4 s each) in two side columns that keep Ananya's face clear, then fade before the "Flags aren't answers" line.

## Revision 5 (new narrator voice, narration through the website demo)
- **Client feedback:** the Piper voice sounded too synthetic, said "Ananya" oddly, and went silent during the website demo.
- **New voice:** Kokoro-82M, run offline through `kokoro-onnx`, voice `af_heart`. The model weights and voice packs are Apache-2.0 (hexgrad/Kokoro-82M model card; ONNX export from onnx-community/Kokoro-82M-v1.0-ONNX). It replaces Piper/LJSpeech entirely.
- **Names given as phonemes.** espeak rendered "Ananya" as /ænˈænjə/ ("an-AN-ya"). The script swaps in /ənˈʌnjɑː/ ("uh-NUN-yaa"), and Arjun becomes /ˈɑːɹdʒʊn/. The previous workarounds ("Arjune", "she" instead of the name, "cannot") were removed, and the final line now says "Now Ananya knows…".
- **18 lines (was 5).** 13 new lines narrate the website demo, one or two per scene, and every one restates what the screen or the app code shows:
  - Product: same payment in SENTINEL; one-click demo; Command Center ordering; risk score + SHAP; score never blocks a payment; payment dossier.
  - Intelligence: past-only training; three models compared on validation; synthetic data, and the review-cap warning.
  - Control: approvals for financial actions; Gemini's read-only limits; Policy Lab shadow mode; refunds need approval and PayPal stays in sandbox.
  - No line overlaps dialogue or another line; the smallest gap is 0.28 s.
- **Clarity check:** every take was transcribed with faster-whisper (small) and matched its script word for word, both names included.
- **Level:** each take was compressed, then loudness-normalised (ffmpeg loudnorm, −14 LUFS, −1.5 dBTP) and mixed at gain 1.0. Narration RMS is about 0.22, against about 0.20 for the Gemini dialogue.
- **Captions:**
  - On-screen NARRATOR captions move above the browser card in desktop scenes, so they never cover the callouts.
  - Three callouts were moved up to make room: Command Center, Shadow policy and PayPal sandbox.
  - The SRT is generated from `timeline.json` by `scripts/make_srt.py` (22 cues).
- Final file after revision 5 (verified with ffprobe): 123.067 s, 3692 frames, 1080×1920, 30 fps, yuv420p, AAC 48 kHz, 30.4 MB (30,392,169 bytes); −14.6 LUFS integrated, −1.4 dBTP true peak; blackdetect clean. A faster-whisper transcript of the final file’s audio (0–32 s and 88–119 s) matches the script, names included. The master is 168 MB and stays local (over the GitHub file limit).

## Known limitations
- `m02_command_center` was captured at 432×768 and upscaled, so it is softer than the other mobile shots. d02/d04/d07 are 1440×900 captures (upscaled about 1.5×).
- Dialogue lines are Gemini-generated voice performances, not recorded actors.
- Landscape website cards trade text size for full-page context (no zoom). Fine print is not legible on a phone, but headings, scores and badges are, and callouts carry the key message.
- Kinetic captions in the Intelligence act are on-screen design text, not spoken narration.
