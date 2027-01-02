---
title: "Feature Specification: Phase 23: answer-on-the-page"
description: "The owner answers the open questions on the page. A live page saves the answers, and one button copies them for the chat."
trigger_phrases:
  - "answer on the page"
  - "phase 23 answer on the page"
importance_tier: "normal"
contextType: "general"
---
<!-- SPECKIT_TEMPLATE_SOURCE: spec-core | v2.4 -->
# Feature Specification: Phase 23: answer-on-the-page

<!-- SPECKIT_LEVEL: 1 -->
---

<!-- ANCHOR:metadata -->
## 1. METADATA

| Field | Value |
|-------|-------|
| **Level** | 1 |
| **Priority** | P1 |
| **Status** | In Progress |
| **Created** | 2027-01-02 |
| **Branch** | `worktrees/839-answer-on-the-artifact` |
| **Parent Spec** | ../spec.md |
| **Phase** | 23 of 23 |
| **Predecessor** | 022-loop-progress-artifact-name |
| **Successor** | None |
| **Handoff Criteria** | The operator tried the trial page and said yes to the push |
<!-- /ANCHOR:metadata -->

---

<!-- ANCHOR:phase-context -->
## Phase Context

This is **Phase 23** of the loop progress artifact specification.

**Scope Boundary**: the open questions on the page and the way their answers reach a session. The rest of the page stays.

**Dependencies**:
- 022-loop-progress-artifact-name

**Deliverables**:
- Buttons and a field for notes at each question
- Answers saved by the live page itself, and one button that copies them all
- `note --answers`, which turns saved or copied answers into decisions
<!-- /ANCHOR:phase-context -->

---

<!-- ANCHOR:problem -->
## 2. PROBLEM & PURPOSE

### Problem Statement
The page listed the questions that wait for the owner, but it could not take an answer. The owner had to go back to the chat and type each answer with the question it belongs to. The operator wrote on 2027-01-02: "upgrade loop artifact so it supports the user to answer questions and make decisions from artifact and than copy answers to chat or that it persists just by updating artifact".

### Purpose
The owner answers a question where they read it, and the session gets the answer without retyping.
<!-- /ANCHOR:problem -->

<!-- ANCHOR:measured-behavior -->
### Measured Behavior
```text
controls that take an answer on the sample page, in the view Decisions
before: 0
after:  4 choices, 2 fields for notes, 1 copy button
```
<!-- /ANCHOR:measured-behavior -->

---

<!-- ANCHOR:scope -->
## 3. SCOPE

### In Scope
- The questions in Overview and Decisions, and the bar below them
- The store of a live artifact, with a rule that lets only the owner read and write answers
- `note --ask --option`, `note --answers`, `published --saves` and the `answers` line of `show`

### Out of Scope
- Waking a session when an answer is saved - the artifact store has no such signal
- Answers of other people - the questions are for the owner

### Files to Change

| File Path | Change Type | Description |
|---|---|---|
| `.skilled/skills/sk-design/sk-design-loop-artifact/assets/system/` | Modify | New `model/answers.js` and `organisms/questions` |
| `.skilled/skills/sk-design/sk-design-loop-artifact/scripts/` | Modify | Question ids, the new options and their tests |
| `.skilled/skills/sk-design/sk-design-loop-artifact/references/` | Modify | Commands, notes, publishing and the feature catalog |
| `.skilled/commands/design/board.md` | Modify | Read the answers and declare the store |
<!-- /ANCHOR:scope -->

---

<!-- ANCHOR:requirements -->
## 4. REQUIREMENTS

### P0 - Blockers (MUST complete)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-001 | The text a page copies and the rows it saves both turn their questions into decisions | The cases in `board.test.cjs` pass |
| REQ-002 | An old answer never counts for a question that is asked again | The case in `board.test.cjs` passes |
| REQ-003 | Only the owner of the artifact can read or save answers in its store | `show` prints the rule, and the trial page declares it |

### P1 - Required (complete OR user-approved deferral)

| ID | Requirement | Acceptance Criteria |
|---|---|---|
| REQ-004 | An answer saved on a live page stands there after a reload | A run on a real artifact |
| REQ-005 | A page without the store keeps answers in the browser and copies them | A run on a local page |
| REQ-006 | The controls work on a phone, with targets of 44 px and a 16 px field | A measurement at 390 px |
<!-- /ANCHOR:requirements -->

---

<!-- ANCHOR:success-criteria -->
## 5. SUCCESS CRITERIA

- **SC-001**: The operator answers the trial page and says yes
- **SC-002**: All board tests pass
<!-- /ANCHOR:success-criteria -->

---

<!-- ANCHOR:risks -->
## 6. RISKS & DEPENDENCIES

| Type | Item | Impact | Mitigation |
|---|---|---|---|
| Risk | A session forgets to fetch the saved answers | Medium | `show` prints an `answers` line while questions are open |
| Risk | Somebody else answers on a shared page | High | The rule of the store allows the owner only. Another reader can only copy |
| Dependency | The artifact tool can declare the capability `db` | Medium | Without it the page keeps answers in the browser and copies them |
<!-- /ANCHOR:risks -->

---

<!-- ANCHOR:questions -->
## 7. OPEN QUESTIONS

- None
<!-- /ANCHOR:questions -->

---


