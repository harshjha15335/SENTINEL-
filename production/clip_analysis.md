# Clip analysis — Gemini source footage

All four uploads are 720×1280 (9:16), 24 fps, H.264 + AAC 48 kHz stereo with spoken dialogue.
Originals are preserved untouched (uploads dir + byte copies in `assets/raw/`). Contact sheets: `contact_sheets/`.
Dialogue was transcribed locally with faster-whisper (small, int8) — `scripts/transcribe.py`.

| Clip | Dur | Character | What happens | Dialogue (src s) |
|---|---|---|---|---|
| `865740b7` | 20.0 s | Ananya | Typing at laptop in a warm stockroom → picks up her purple phone → delighted → smile fades to doubt | 3.16–5.92 "Another order? Today's looking good!" · 11.26–14.5 "Wait, why does this feel off?" · 18.3–19.9 echo (artifact) |
| `9bc7bbe6` | 10.0 s | Ananya | **Same take** as 865740b7 0–10 s (PSNR 43.8 dB vs 16.1 dB for an unrelated clip) | same as above |
| `36290253` | 10.0 s | Ananya | Same stockroom, desk buried in receipts; sifts, gestures in frustration, head in hand, then refocuses on laptop | 2.38–4.9 "Wait, how am I supposed to check all of this?" |
| `bec6a50d` | 10.0 s | Arjun | Studio office; turns from his monitor to camera, gestures at it; camera dollies into the blank monitor | 3.2–4.98 "That's where Sentinel comes in." · 5.64–6.9 echo (artifact) |

## Which clips belong together
- 865740b7 + 36290253 share set, wardrobe (mustard overshirt, lilac tee, curly top-knot) and lighting → one continuous Ananya storyline.
- bec6a50d is a second location (Arjun) whose final 3 s are a push into a blank screen — the natural bridge into the product.

## Narrative use
- **Opening (hook):** 865740b7 11.0–14.6 — doubt close-up with "Wait… why does this feel off?" as a flash-forward, then a stylised rewind built from the same take.
- **Problem:** 865740b7 0.8–7.0 (the order arrives) → motion-graphic phone POV of the signals → 36290253 0.3–8.3 (overload).
- **Transition into the website:** bec6a50d 7.0–10.0 — monitor corners tracked per frame (`scripts/track_monitor.py`, quadratic-smoothed from 8.0 s), SENTINEL powered on in the screen, zoom through the glass into the brand reveal.
- **Ending:** 865740b7 7.0–10.5 — her unused smile beat becomes the resolution shot.
- **Discarded:** 9bc7bbe6 (duplicate take — nothing it offers is missing from 865740b7); echo lines at 865740b7 18.3–19.9 and bec6a50d 5.64–6.9 (AI repetition artifacts).

## Artifacts & fixes
- Gemini sparkle watermark at (≈576–626, 1136–1186) in every clip → removed with `delogo` before upscaling.
- Ananya clips are very warm (mean RGB ≈ 136/84/56, chroma ≈ 83); Arjun is cool/lavender (≈ 103/76/73, chroma ≈ 37). Graded per clip toward one world: warm skin, violet shadows (`assets/processed/*`).
- Slight background shelving drift between Ananya shots — hidden by the rewind/phone/light-sweep transitions rather than direct cuts.
