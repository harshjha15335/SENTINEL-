# Skill security & quality audit (NVIDIA SkillEvaluator Tier 1)

Tool: `skillevaluator` installed via `uv tool install --python 3.13 skillevaluator` (CLI vskillevaluator, version 1.3.1). Command per skill: `skillevaluator tier1 <skill> --no-llm -r json,markdown`.

LLM-assisted checks were not run (`--no-llm`; no evaluator model configured). SkillSpector static scanning ran inside the `security` check.

| Skill | Source | Tier 1 | Failed checks | HIGH findings (summary) | Decision |
|---|---|---|---|---|---|
| product-launch-motion | AbubakrChan/product-launch-motion | failed (incomplete: skillspector) | Schema & Repository Governance: failed, Security Scan: failed | Folder 'AbubakrChan_product-launch-motion' must be kebab-cas; Directory name 'AbubakrChan_product-launch-motion' doesn't m; analysis-evasion: examples/film-preview.webp (18350620 bytes; Prompt Injection: <!-- | REJECTED – HIGH prompt-injection/anti-refusal flags, incomplete SkillSpector |
| remotion-best-practices | remotion-dev/skills | failed (incomplete: skillspector) | Schema & Repository Governance: failed, Security Scan: failed, PII Scan: failed | Privilege Escalation: access token ×6; analysis-evasion: remotion-markup/REFERENCE.md (partial) ×2; Missing top-level heading (# Title) in SKILL.md body; Personal macOS user path: /Users/me/ — 2 occurrences (remoti | REJECTED – unresolved HIGH security findings / incomplete SkillSpector |
| remotion-captions | remotion-dev/skills | failed | Schema & Repository Governance: failed | Missing top-level heading (# Title) in SKILL.md body | NOT INSTALLED – security passed, only structural HIGH; read as reference |
| remotion-create | remotion-dev/skills | failed | Schema & Repository Governance: failed | Missing top-level heading (# Title) in SKILL.md body | NOT INSTALLED – security passed, only structural HIGH; read as reference |
| remotion-docs | remotion-dev/skills | failed | Schema & Repository Governance: failed | Missing top-level heading (# Title) in SKILL.md body | NOT INSTALLED – security passed, only structural HIGH; read as reference |
| remotion-markup | remotion-dev/skills | failed (incomplete: skillspector) | Schema & Repository Governance: failed, Security Scan: failed | Privilege Escalation: access token ×3; Missing top-level heading (# Title) in SKILL.md body; analysis-evasion: transitions.md (partial); analysis-evasion: audio-visualization.md (partial) | REJECTED – unresolved HIGH security findings / incomplete SkillSpector |
| remotion-render | remotion-dev/skills | failed | Schema & Repository Governance: failed, PII Scan: failed | Missing top-level heading (# Title) in SKILL.md body; Personal macOS user path: /Users/me/ — 2 occurrences (openti | NOT INSTALLED – PII HIGH is a doc example path (/Users/me); read as reference |
| remotion-studio | remotion-dev/skills | failed | Schema & Repository Governance: failed | Missing top-level heading (# Title) in SKILL.md body | NOT INSTALLED – security passed, only structural HIGH; read as reference |
| skillevaluator | NVIDIA/SkillEvaluator | passed | — | — | ACCEPTED (used to audit the others) |
| video-toolkit | digitalsamba/claude-code-video-toolkit | failed (incomplete: skillspector) | Schema & Repository Governance: failed, Semantic Version Validation: failed, Security Scan: failed | Invalid YAML syntax in frontmatter: mapping values are not a; analysis-evasion: SKILL.md (partial) | REJECTED – invalid frontmatter, incomplete SkillSpector, HIGH analysis-evasion |

## Conclusions

- Only **SkillEvaluator** itself passed Tier 1. No other skill was installed into `~/.claude/skills` or the project; INCOMPLETE/FAILED results were not treated as passes.
- The four Remotion skills whose `security` check passed (create, captions, studio, docs) fail only on a missing `# Title` heading (structure). Their markdown was consulted read-only as API reference; no scripts from any skill were executed.
- remotion-best-practices / remotion-markup: SkillSpector flagged 'Privilege Escalation: access token' (Remotion Lambda credential docs) and 'analysis-evasion' (files only partially inspected). Likely benign documentation, but unresolved HIGH → rejected per policy.
- video-toolkit and product-launch-motion: rejected (invalid YAML frontmatter; prompt-injection/anti-refusal heuristics in HTML comments; large binary partially inspected).
- Production therefore used: Remotion 4.0.380 (npm, direct), FFmpeg 6.1.1 (system), Playwright + preinstalled Chromium (system), Python (numpy/scipy/OpenCV/faster-whisper) — all invoked directly by scripts in `production/scripts`.

Full per-skill JSON/Markdown reports and logs are in this folder.