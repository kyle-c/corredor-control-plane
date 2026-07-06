# Corredor Control Plane

The runnable companion to [*Conversational Design Systems*](https://kylecooney.com/conversational-design-systems) — a minimum viable **experience control plane** for one high-risk workflow: a first-time remittance transfer over WhatsApp.

The book's claim is that AI products should adapt language, interface, and flow freely while the commitments they must defend — disclosures, permissions, action preconditions, evidence — stay in versioned, inspectable artifacts. This repo is that claim at its smallest useful size: one intent, one graph, one conversation contract, one action contract, one authority graph, one profile, one eval pack, and a runtime that emits a replayable trace for every turn.

```
npm install
npm run demo    # three scenarios: happy path, misbehaving model, adaptive planner
npm run evals   # the eval pack grading two expression engines, with a release gate
```

## What the demo shows

1. **A governed turn.** María sends $900 to Oaxaca. Context is compiled with provenance, authority gates the confirm button, policy flags the verification threshold, the planner keeps the full graph for a first-time sender, and the whole turn lands in `traces/*.json`.
2. **A contract catching a model.** An "overly warm" expression engine promises same-day delivery and softens the verification requirement. Validators fail it, and the output degrades to the approved template — a stiff, accurate sentence instead of a fluent omission.
3. **Bounded adaptation.** A returning sender gets the collapsed graph — optional education skipped, required disclosures untouchable.

## Where things live

| Concern | Artifact | Runtime |
|---|---|---|
| Reusable behavior | `artifacts/components/` | selected by the graph |
| Composition | `artifacts/graphs/` | `src/runtime.ts` |
| Language bounds | `artifacts/contracts/conversation/` | `src/validators.ts` |
| Side effects | `artifacts/contracts/actions/` | `src/gates.ts` |
| Who may act | `artifacts/authority/` | `src/gates.ts` |
| Admitted facts | — | `src/contextCompiler.ts` |
| Locale behavior | `artifacts/profiles/` | applied at expression |
| Quality gate | `artifacts/eval-packs/` | `src/evals.ts` |
| Evidence | — | `traces/` |

## About the "model"

`src/expression.ts` is a deterministic template, on purpose. It proves the book's first law in code: **the model is replaceable; the commitments are not.** Swap `templateEngine` for a real model call and nothing else changes — the contract, the validators, the authority gates, and the trace are exactly as strict either way. The second engine in that file exists to be caught.

This is teaching code: ~400 lines, three dependencies, no framework. Production concerns the book covers but this repo skips include durable task state, real policy engines (OPA), renderer salience testing, memory write policies, and online trace sampling.
