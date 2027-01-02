// ───────────────────────────────────────────────────────────────────
// MODULE: Questions
// ───────────────────────────────────────────────────────────────────
'use strict';

// A question with its advice, the buttons and the notes that answer it, and the bar below the
// questions that says what is saved and copies every answer.

/**
 * One question that waits for the reader, with the controls to answer it.
 *
 * @param {Object} q - Question with id, title, detail, group, advice and options
 * @returns {HTMLElement} The question
 */
const question = (q) =>
  h(
    'div',
    { class: 'ask', 'data-question': q.id },
    q.group && h('span', { class: 'kicker' }, h('span', { class: 'mono' }, q.group)),
    h('h3', {}, q.title),
    h('p', { class: 'muted' }, q.detail),
    q.advice &&
      h('p', { class: 'adv' }, h('span', { class: 'flag' }, 'Advice'), h('span', {}, q.advice)),
    choicesOf(q).length > 0 &&
      h(
        'div',
        { class: 'choices', role: 'group', 'aria-label': 'Answer: ' + q.title },
        choicesOf(q).map((c) =>
          h(
            'button',
            {
              class: 'btn',
              value: c,
              'aria-pressed': String(answerOf(q).choice === c),
              onclick: () => setAnswer(q, { choice: answerOf(q).choice === c ? '' : c }),
            },
            c,
          ),
        ),
      ),
    noteField(q),
  );

// The notes of one answer. The field grows with its text.
function noteField(q) {
  const field = h('textarea', {
    rows: 1,
    placeholder: choicesOf(q).length ? 'Add a note' : 'Write your answer',
    'aria-label': 'Notes: ' + q.title,
    oninput: (e) => setAnswer(q, { note: e.target.value }, 700),
    // A note of another device waits while somebody stands in the field.
    onblur: paintAnswers,
  });
  field.value = answerOf(q).note;
  return field;
}

const SAVED_WORDS = {
  browser: 'Saved in this browser',
  saving: 'Saving',
  saved: 'Saved on this page',
  failed: 'Not saved online, so copy your answers',
};

const answerCount = () => D.need.filter(isAnswered).length + ' of ' + D.need.length + ' answered';

/**
 * The bar below the questions: how many are answered, where they are saved and the copy button.
 *
 * @returns {HTMLElement} The bar
 */
const answerBar = () =>
  h(
    'div',
    { class: 'answers' },
    h(
      'p',
      { role: 'status' },
      h('b', { class: 'many' }, answerCount()),
      h('span', { class: 'saved' }, whereSaved()),
    ),
    h('button', { class: 'btn strong', disabled: !D.need.some(isAnswered), onclick: copyAnswers }, 'Copy answers'),
    h(
      'label',
      { class: 'plain', hidden: true },
      'The browser did not allow copying. Copy this text yourself.',
      h('textarea', { readonly: true }),
    ),
  );

// Nothing is said about saving before there is something to save, except that it went wrong.
const whereSaved = () =>
  D.need.some(isAnswered) || savedWhere() === 'failed' ? SAVED_WORDS[savedWhere()] : '';

/**
 * Brings the open view in line with the answers. Only what changed is touched, and never the
 * field somebody writes in.
 */
function paintAnswers() {
  for (const q of D.need) {
    const box = $(`[data-question="${q.id}"]`);
    if (!box) continue;
    const { choice, note } = answerOf(q);
    box
      .querySelectorAll('.choices button')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.value === choice)));
    const field = box.querySelector('textarea');
    if (field !== document.activeElement && field.value !== note) field.value = note;
  }
  const bar = $('.answers');
  if (!bar) return;
  const say = (at, words) => {
    const e = bar.querySelector(at);
    if (e.textContent !== words) e.textContent = words;
  };
  say('.many', answerCount());
  say('.saved', whereSaved());
  bar.querySelector('button').disabled = !D.need.some(isAnswered);
  // The text to copy by hand follows every later answer.
  if (!bar.querySelector('.plain').hidden) bar.querySelector('.plain textarea').value = answersText();
}

/**
 * Copies every answer. Where the browser refuses, the text stands selected below the button.
 *
 * @param {Event} e - Press on the button
 */
async function copyAnswers(e) {
  const button = e.currentTarget,
    plain = button.parentElement.querySelector('.plain');
  try {
    await navigator.clipboard.writeText(answersText());
    plain.hidden = true;
    button.textContent = 'Copied';
    setTimeout(() => (button.textContent = 'Copy answers'), 2000);
  } catch {
    const text = plain.querySelector('textarea');
    text.value = answersText();
    plain.hidden = false;
    text.focus();
    text.select();
  }
}
