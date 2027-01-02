# Questions

What waits for the reader, with the buttons and the notes to answer it.

## 1. OVERVIEW

![Questions](./questions.png)

| Fact | Value |
|---|---|
| Layer | Organism |
| Code | [`questions.css`](./questions.css), [`questions.js`](./questions.js) |
| Where answers live | [`answers.js`](../../model/answers.js) |

---

## 2. WHEN TO USE IT

### Use it for

- A question only the reader can answer.

### Use something else

- What is already decided: a row of [Line](../../molecules/line/README.md).

---

## 3. ANATOMY

| Slot | Holds | Class |
|---|---|---|
| Question | Group, title, detail and advice | `.ask` |
| Advice | What the session recommends | `.adv` |
| Choices | One button per choice. Without own choices: Follow the advice, Do it differently | `.choices` |
| Notes | A field that grows with its text | `.ask textarea` |
| Answer bar | How many are answered, where they are saved and Copy answers | `.answers` |

---

## 4. STATES

| State | What changes |
|---|---|
| Chosen | The button is filled. A second press takes the answer back |
| No advice and no choices | Only the field stands, with "Write your answer" |
| Nothing answered | Copy answers is off |
| Live page with a store | The bar says "Saved on this page" |
| Local page | The bar says "Saved in this browser" |
| Somebody else opens the page | The answer stays in their browser and the bar asks to copy it |
| The browser refuses to copy | The text stands selected below the button |

---

## 5. KEYBOARD AND SCREEN READER

- `Tab`: moves through the choices, the notes and the copy button. `Space` or `Return` presses one.
- The choices are a group with the question as its name, and each button says whether it is pressed.
- The bar is a status, so a screen reader hears that an answer is saved.

---

## 6. FUNCTIONS

| Function | Gives |
|---|---|
| `question` | One question with its controls |
| `noteField` | The notes of one answer |
| `answerCount`, `whereSaved` | The two texts of the bar |
| `answerBar` | The bar |
| `paintAnswers` | The open view in line with the answers, without touching a field somebody writes in |
| `copyAnswers` | Every answer on the clipboard |

---

## 7. WHERE IT IS USED

- [Overview](../../pages/overview/README.md)
- [Decisions](../../pages/decisions/README.md)
