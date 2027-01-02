---
title: "Tasks: Phase 23: answer-on-the-page"
description: "The tasks of phase 23 in order, each with the command that proves it."
trigger_phrases:
  - "answer on the page tasks"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: tasks-core | v2.4 -->
# Tasks: Phase 23: answer-on-the-page

<!-- SPECKIT_LEVEL: 1 -->

---

<!-- ANCHOR:notation -->
## Task Notation

| Prefix | Meaning |
|--------|---------|
| `[ ]` | Pending |
| `[x]` | Completed |
| `[P]` | Parallelizable |
| `[B]` | Blocked |

**Task Format**: `T### [P?] Description (file path). Verify: <command> prints <expected output>`. When `spec.md` declares a Watch Set, a `[x]` task appends `[VERIFIED_AT:<sha>]` naming the commit its Verify ran at, plus `:<digest12>` copied from the `expected_digest` detail EVIDENCE_STATE_FINGERPRINT prints with `--digests`.
<!-- /ANCHOR:notation -->

---

<!-- ANCHOR:phase-1 -->
## Phase 1: Setup

- [x] T001 Read the proposal page the operator named and what an artifact can store. Verify: its answers live in one browser, and the service offers the capability `db`.
<!-- /ANCHOR:phase-1 -->

---

<!-- ANCHOR:phase-2 -->
## Phase 2: Implementation

- [x] T002 Keep, save and copy answers (`assets/system/model/answers.js`). Verify: the browser run passes.
- [x] T003 Draw the controls and the bar (`assets/system/organisms/questions`). Verify: the pictures in dark, light and on a phone.
- [x] T004 Add ids, choices, `note --answers` and the hints of `show` (`scripts/board.cjs`). Verify: `board.test.cjs` passes.
- [x] T005 Write the docs, catalog and changelog. Verify: the changelog check prints `fail=0`.
<!-- /ANCHOR:phase-2 -->

---

<!-- ANCHOR:phase-3 -->
## Phase 3: Verification

- [x] T006 Answer on a real private artifact, reload it and read the answers from a session. Verify: both rows come back.
- [x] T007 Let a fresh reader review the design and repair what it finds. Verify: the table in `implementation-summary.md`.
- [x] T008 Validate this folder. Verify: `RESULT: PASSED`.
- [x] T009 Get the yes of the operator and land. Verify: the operator answered "Yes, push and update (Recommended)" on 2027-01-02.
<!-- /ANCHOR:phase-3 -->

---

<!-- ANCHOR:completion -->
## Completion Criteria

- [x] All tasks marked `[x]`
- [x] No `[B]` blocked tasks remaining
- [x] Manual verification passed
<!-- /ANCHOR:completion -->

---

<!-- ANCHOR:cross-refs -->
## Cross-References

- **Specification**: See `spec.md`
- **Plan**: See `plan.md`
<!-- /ANCHOR:cross-refs -->

---



