# Decisions

What waits for your answer, what is decided and what was found.

## 1. OVERVIEW

![Decisions](./decisions.png)

| Fact | Value |
|---|---|
| Layer | Page |
| Code | [`decisions.css`](./decisions.css), [`decisions.js`](./decisions.js) |
| Address | `#decisions` |

---

## 2. WHAT YOU CAN DO

- Read each question with its advice, answer it with a button or a note and copy all answers.
- Look up what is decided.
- Read what was found on the way.

---

## 3. LAYOUT

| Area | Holds | Built from |
|---|---|---|
| Questions for you | One box per question and the answer bar | [Questions](../../organisms/questions/README.md) |
| Decided | The answer and its date | [Line](../../molecules/line/README.md) |
| Found on the way | Findings from the work | [Line](../../molecules/line/README.md) |

---

## 4. IN LIGHT AND ON A PHONE

| Light | Phone |
|---|---|
| ![Decisions in light](./decisions-light.png) | ![Decisions on a phone](./decisions-phone.png) |

---

## 5. STATES

- The filter row is left out here.
- A part without content is left out. With nothing at all the page says so.

---

## 6. KEYBOARD AND SCREEN READER

- The questions take the keys of [Questions](../../organisms/questions/README.md). The rest is text.

---

## 7. WHERE IT IS USED

- [Router](../router/README.md)
