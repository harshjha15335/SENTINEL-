# SENTINEL website feature map (as recorded)

Source: https://sentinel-v2-staging.onrender.com/ (staging). Everything was recorded through the
**read-only "One-click judge demo"** session (role VIEWER, isolated synthetic workspace). No credentials
were typed, no form was submitted, no payment, refund, dispute or policy action was triggered.
The deployed site was not modified.

Capture method: Playwright + Chromium, deterministic frame-by-frame capture (scroll and cursor set per
frame, two rAFs, screenshot) at 30 fps. Desktop 1440×900 @1.5× (2160×1350) or @1× (1440×900); mobile
432×768 @2.5× (1080×1920). Scripts: `scripts/landing_frames.js`, `scripts/frame_rec.js`
(older `scripts/record_all.js` / `reclib.js` for d02, d03, d04, d07 and m02).

| Route | What it shows (on screen, verbatim where quoted) | Recording(s) | Used in reel |
|---|---|---|---|
| `/` landing | Scroll story: wallet → $1,849.00 receipt "escapes" → "One transaction doesn't add up" → scanner "The signal was always there"; CTA "Explore simulated demo", "One-click judge demo" | `d01_landing_story` | Product P1 |
| `/login` | "Sign in to your workspace"; "Evaluating SENTINEL? … No account or password needed"; One-click judge demo button | `d02_login_to_app` | Product P2 (fields left empty) |
| `/app` Command Center | "Investigate flagged payments", "170 open high-priority cases", SYNTHETIC DEMO badges, high-risk case cards | `d03_command_center`, `m02_command_center` | Product P3 (m02) |
| `/app/transactions` | Transactions table with risk badges (low/medium/high) and calibrated scores; origin filter; transaction drawer with **Risk assessment 46.8% · high risk · Model-generated**, bands "medium from 5.6%, high from 10.4%", SHAP contribution bars, shadow-policy note "records this decision only; it never blocks, captures or reverses a payment" | `d04_transactions`, `m03_risk_assessment` | Product P4, P5 |
| `/demo-payment` dossier | "Payment dossier." $1,849.00 / $249.00 simulated payments, "The payment's story" timeline, "Behind the classification" 87/100 illustrative score, Overview/Timeline tabs | `d12_dossier` | Product P6 |
| `/app/model` Risk Intelligence | Model selection on validation split (Rules baseline 0.085, Logistic regression 0.305, XGBoost 0.378 chosen), sigmoid (Platt) calibration fitted on validation, chronological 60/20/20, held-out test results (PR-AUC 0.348, ROC-AUC 0.841, recall 61.5%…), "review capacity exceeded on the test window: 9.4% flagged vs 8.0% planned", "tested on synthetic data only" | `d05_model`, `m04_model` | Intelligence act |
| `/app/investigations/:id` workbench | "High risk payment needs review", tabs Investigation / Evidence & packets / Decision & approvals / Notes & activity; evidence checklist; approvals require a second person; refund and dispute workflows | `d06_investigation`, `m05_investigation` | Control V1 |
| `/app/cases/:id` Investigation panel (AI agent) | "Investigation · AI agent: google · gemini-3.1-flash-lite" (`/api/v1/ai/status` → configured: true). The agent reads the case through read-only tools and cannot refund, contact anyone or change the case (app code); output = summary, verified facts, risk/counter-indicators, evidence referenced, missing information, limitations, "Recommended next step", "A person must approve any action. SENTINEL has not acted on this." **All 50 judge-demo cases hold only the rule-based fallback run ("Deterministic summary — AI not used"); the VIEWER role cannot start a run.** | `d13_ai_investigation` | Control V1b (labelled "Shown: rule-based fallback run · judge demo is view-only") |
| `/app/policy` Policy Lab | Shadow policy proposals, review capacity 0.08, investigation cost per flag, frozen threshold; "approval never activates a serving threshold" | `d07_policy` | Control V2 |
| `/app/refunds`, `/app/disputes` | "Refund review" – financial safety card, refunds require independent approval, execution disabled by default; "Dispute Copilot" – preparation only, external submission disabled | `d09_refunds_disputes` | Control V3 (top) |
| `/app/settings` | "Live PayPal mode is intentionally not available", Gateway "PayPal REST (sandbox host) · LIVE SANDBOX", credentials/OAuth2/webhook status | `d11_settings_redacted` (Client ID row and signed-in email **blurred** in the derivative; unredacted capture deleted) | Control V3 (bottom) |

## Claims policy used in the reel
- Every metric on screen is copied from the live model page / `ml/sentinel_ml/train_operational.py` and
  labelled as synthetic ("SYNTHETIC SCENARIO · 1,811 TEST PAYMENTS · NOT REAL PAYPAL TRAFFIC").
- Shadow policies are shown as proposals ("Shadow policies only"), never as executed actions.
- Refunds: "need approval"; disputes: "submission disabled"; PayPal: "Sandbox only".
- Story-scene phone overlays (8.4× median, 7 payments, 87/100) are labelled SIMULATED / illustrative.
