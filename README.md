# AiIC2026 — live pipeline demonstration

A single-file, offline, keyboard-driven walkthrough of the governance-constrained
Knowledge Graph–LLM pipeline from *From Hallucination to Compliance* (Sairi &
Admodisastro, AiIC2026, paper JPID-26).

Five scenarios from the paper's Table II, each stepped through the full gate:
**Query → Retrieve → Jurisdiction → Temporal → Provenance → Validate → Respond**,
plus a closing comparison against the two ungoverned baselines.

The claim it makes visible: `V(r) = J(r) ∧ T(r) ∧ P(r)` runs *before* generation,
and when the validated set is empty the model is never invoked.

Open `index.html`. That is the whole thing — no server, no build, no network.

---

## Where this came from, and what changed

Extracted from the four-tab AiIC2026 artifact (`PROJECTS/aiic2026-live-demo-master/`),
which bundled a proprietary runtime and 22 embedded fonts into 624 KB. Tabs 1, 2
and 4 restated slides the deck already has; only the live demonstration was unique,
so only that was kept.

Rewritten as plain HTML, CSS and JavaScript. No dependencies, no framework,
no build step. 174 KB including four embedded font subsets.

Deliberate changes from the original:

| | Original | Here |
|---|---|---|
| Layout | scrolling web page, 12.5–14 px type | fixed 1600×900 canvas, scaled to fit, 16.5–25 px type |
| Control | mouse only | keyboard first; mouse still works |
| Graph labels | dark type on dark nodes — **1:1 contrast, invisible** | ≥ 4.5:1 everywhere, both themes |
| Traversal log | 10.5 px monospace panel | dropped — unreadable past the second row of seats |
| Baselines | cramped panel under the chat | their own full-width step |
| Theme | light only | dark by default, light on `D` or `?dark=0` |
| Fonts | Google Fonts CDN | embedded, works with no network |

The contrast defect was verified on the original by computed style, not inferred
from a screenshot — see `aiic2026-demo-stills-plan-2026-08-10.md` in the vault.

---

## Keys

| Key | Does |
|---|---|
| `→` `Space` `PgDn` | next step |
| `←` `PgUp` | previous step |
| `1`–`5` | scenario S1–S5 |
| `A` | autoplay / pause |
| `R` `Home` | reset to the query |
| `T` | technical detail — the RDF, SHACL and PROV-O behind the current step |
| `D` | light / dark |
| `F` | fullscreen |
| `?` | key help |

`PgDn`/`PgUp` are what a presenter remote sends, so the clicker drives the
pipeline without touching the laptop.

## Deep links

`index.html?s=S4&step=4&tech=1&dark=1&auto=1`

| Param | |
|---|---|
| `s` | `S1`…`S5` |
| `step` | `0`–`7` |
| `tech` | `1` opens the technical panel |
| `dark` | `0` for the cream/navy palette; dark is the default |
| `auto` | `1` starts autoplay |

Useful for jumping straight to one frame during Q&A instead of stepping there
in front of the room.

---

## Scenarios

| | Name | Outcome | Fails on |
|---|---|---|---|
| S1 | Valid Federal EIS | grounded, 3 cited rules | — |
| S2 | Expired Policy | abstain | `T(r)` — all 8 rules |
| S3 | Jurisdiction Conflict | abstain | `J(r)` — all 8 rules |
| S4 | Missing Provenance | abstain | `P(r)` — all 8 rules |
| S5 | Valid State Zakat | grounded, 4 cited rules | — |

**S4 is the one to show.** It is where the paper's sharpest number lives — the RAG
baseline gates only 66.7% of provenance traps against 100% here — and it is the
hardest result to picture, because the rule text reads perfectly and only the
metadata is absent. On screen it is a column of red under `P(r)` with `J(r)` and
`T(r)` all green, which is exactly why a text-only retriever cannot catch it.

---

## Building deck assets

```bash
node make-clip.mjs --scenario S4
```

Writes `dist/stills/*.png` (eight 1920×1080 frames, one per step) and
`dist/s4-pipeline.mp4` (~22 s, silent, H.264 yuv420p, faststart — plays natively
in PowerPoint and Keynote).

No npm install. It uses the Chrome already on the machine and `ffmpeg` on PATH.
Set `CHROME_PATH` if it cannot find a browser.

| Flag | Default | |
|---|---|---|
| `--scenario` | `S1` | `S1`…`S5` |
| `--hold` | `2500` | ms per step; `--hold 1800` gives a ~16 s clip |
| `--width` | `1920` | output width, 16:9 is derived |
| `--light` | off | cream/navy palette instead of dark |
| `--stills-only` | off | skip the video |

---

## Using it in the talk

AiIC2026 is a **10 + 5** slot and the measured script already runs 10:25 at
120 wpm against a 10:00 cap, so there is no room to alt-tab, run a scenario and
come back.

The way this earns its place without costing time:

1. **On S8** ("The gate in motion: two runs", 0:45) put the S4 clip in and set it
   to play automatically. It runs while you say the words you already say. Nothing
   to switch to, nothing that can fail on an unfamiliar projector.
2. **Keep this page open in a second window for Q&A.** Five minutes of questions is
   where an interactive demo actually pays — a question answered by stepping through
   S4 live reads as depth in a way a monologue never does.
3. **Put the URL on the closing slide** so anyone in the room can check the stills
   are real.

Stills also drop straight into the backup slides — `05-s4-provenance.png` answers
"how is this different from filtering retrieval results?" better than a sentence can.

---

## Files

```
index.html      the demonstration — open this
make-clip.mjs   stills + MP4 for the deck
dist/           generated, not tracked
```

## Editing

Scenario text, rules and the technical snippets are plain objects at the top of the
`<script>` block in `index.html` (`RULES`, `SCEN`, `TECH`). They are verbatim from
the artifact and trace to the paper — check Table II before changing wording, since
the slide implies they are the same.

## Licence and citation

Research prototype accompanying:

> M. H. Sairi and N. I. Admodisastro, "From Hallucination to Compliance: A
> Governance-Constrained Hybrid Knowledge Graph–LLM Architecture for
> Citizen-Centric Digital Government," AiIC2026, paper JPID-26.

Universiti Putra Malaysia.
