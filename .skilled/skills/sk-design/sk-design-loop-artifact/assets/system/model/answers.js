// ───────────────────────────────────────────────────────────────────
// MODULE: Answers
// ───────────────────────────────────────────────────────────────────
'use strict';

// What the reader answers to the questions. Every answer is kept in this browser. A live page
// also keeps it in the store of the artifact, so it stands on every device of the owner and a
// session can read it. Without that store the page works the same and the answers are copied.

// ─────────────────────────────────────────────────────────────────────────────
// 1. STATE
// ─────────────────────────────────────────────────────────────────────────────

const ANSWER_KEY = 'board-answers';
const FOLLOW = 'Follow the advice';
const OTHERWISE = 'Do it differently';

// The answer of each question by its id: what was pressed, the advice it was pressed for, the
// notes, and whether the store still has to hear of it.
const answers = new Map();
let answerStore = null,
  canKeep = true;
// The questions whose answer the store refused.
const refused = new Set();

// Takes what this browser holds, also what another tab of the same page has just stored.
function readBrowser() {
  try {
    const kept = JSON.parse(localStorage.getItem(ANSWER_KEY)) || {};
    for (const q of D.need) {
      if (kept[q.id]) answers.set(q.id, kept[q.id]);
      else answers.delete(q.id);
    }
  } catch {
    canKeep = false;
  }
}
readBrowser();

// The choices a question offers. Without its own it offers to follow the advice or not.
const choicesOf = (q) => (q.options?.length ? q.options : q.advice ? [FOLLOW, OTHERWISE] : []);

// A question can be corrected while it is open. A choice it no longer offers, or a yes to
// advice that has changed, is no answer any more. The notes stay.
const answerOf = (q) => {
  const { choice = '', note = '', advice = q.advice } = answers.get(q.id) || {};
  const holds = choicesOf(q).includes(choice) && (choice !== FOLLOW || advice === q.advice);
  return { choice: holds ? choice : '', note };
};
const isAnswered = (q) => Boolean(answerOf(q).choice || answerOf(q).note.trim());

// Where the answers stand: browser, saving, saved or failed.
const savedWhere = () => {
  if (!answerStore) return canKeep ? 'browser' : 'failed';
  if (refused.size) return 'failed';
  return D.need.some((q) => answers.get(q.id)?.unsent) ? 'saving' : 'saved';
};

// The answer in words that stand without the page, so the advice is written out.
const answerWords = (q) => {
  const { choice } = answerOf(q);
  return choice === FOLLOW && q.advice ? choice + ': ' + q.advice : choice;
};

/**
 * All answers as a text for the chat. `note --answers` reads the same text.
 *
 * @returns {string} One block per answered question, then the ones without an answer
 */
function answersText() {
  const line = (s) => s.trim().replace(/\s*\n\s*/g, ' / ');
  const open = D.need.filter((q) => !isAnswered(q));
  return [
    'My answers on ' + D.title + ' (' + packet + '):',
    ...D.need.filter(isAnswered).flatMap((q) => [
      '- ' + q.title,
      answerWords(q) && '  Answer: ' + answerWords(q),
      answerOf(q).note.trim() && '  Notes: ' + line(answerOf(q).note),
    ]),
    open.length && 'No answer yet: ' + open.map((q) => q.title).join(' | '),
  ]
    .filter(Boolean)
    .join('\n');
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. SAVING
// ─────────────────────────────────────────────────────────────────────────────

// Touches only the given questions, because other boards and other tabs share this browser store.
function keepInBrowser(questions) {
  try {
    const kept = JSON.parse(localStorage.getItem(ANSWER_KEY)) || {};
    for (const q of questions) {
      if (answers.has(q.id)) kept[q.id] = answers.get(q.id);
      else delete kept[q.id];
    }
    localStorage.setItem(ANSWER_KEY, JSON.stringify(kept));
  } catch {
    canKeep = false;
  }
}

// One write at a time per question. A change during a write is written after it.
const writing = new Set();
async function sendAnswer(q) {
  if (!answerStore || writing.has(q.id)) return;
  const sent = answers.get(q.id);
  if (!sent?.unsent) return;
  writing.add(q.id);
  refused.delete(q.id);
  paintAnswers();
  try {
    const row = answerStore.doc(q.id);
    await (isAnswered(q)
      ? row.set({
          question: q.title,
          choice: sent.choice,
          answer: answerWords(q),
          advice: q.advice || '',
          note: sent.note.trim(),
          at: new Date().toISOString(),
        })
      : row.delete());
    if (answers.get(q.id) === sent) answers.set(q.id, { ...sent, unsent: false });
  } catch {
    // A reader who does not own the page may not write. The answers stay in this browser.
    refused.add(q.id);
  }
  writing.delete(q.id);
  keepInBrowser([q]);
  paintAnswers();
  if (!refused.has(q.id)) sendAnswer(q);
}

// Writing a note sends one answer per pause, not one per key.
const pauses = new Map();
/**
 * Takes an answer, keeps it in the browser and sends it to the store.
 *
 * @param {Object} q - Question
 * @param {Object} part - The choice or the note that changed
 * @param {number} [wait] - Milliseconds before it is sent
 */
function setAnswer(q, part, wait = 0) {
  answers.set(q.id, { ...answerOf(q), ...part, advice: q.advice, unsent: true });
  keepInBrowser([q]);
  paintAnswers();
  clearTimeout(pauses.get(q.id));
  pauses.set(
    q.id,
    setTimeout(() => sendAnswer(q), wait),
  );
}

/**
 * Connects the store of the artifact when this page has one. What the store holds wins from
 * the browser, except an answer that was given here and not sent yet.
 */
async function connectAnswers() {
  if (!D.need.length) return;
  addEventListener('storage', (e) => {
    if (e.key !== ANSWER_KEY || answerStore) return;
    readBrowser();
    paintAnswers();
  });
  let db = null;
  try {
    db = await window.claude?.use?.('db');
  } catch {}
  if (!db) return;
  const rows = db.collection('answers');
  rows.onSnapshot(
    (snap) => {
      if (snap.metadata.fromCache) return;
      const first = !answerStore;
      answerStore = rows;
      const stored = new Map(snap.docs.map((d) => [d.id, d.data()]));
      for (const q of D.need) {
        if (answers.get(q.id)?.unsent) continue;
        const row = stored.get(q.id);
        const text = (key) => String(row[key] || '');
        if (row) answers.set(q.id, { choice: text('choice'), note: text('note'), advice: text('advice') || undefined });
        else answers.delete(q.id);
      }
      if (first) D.need.forEach(sendAnswer);
      keepInBrowser(D.need);
      paintAnswers();
    },
    () => {
      answerStore = null;
      paintAnswers();
    },
  );
}
