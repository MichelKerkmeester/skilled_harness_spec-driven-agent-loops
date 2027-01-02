# Line

Rows for a box: one item per row.

## 1. OVERVIEW

![Line](./line.png)

| Fact | Value |
|---|---|
| Layer | Molecule |
| Code | [`line.css`](./line.css), [`line.js`](./line.js) |
| Row padding | 10 px and 18 px |

---

## 2. WHEN TO USE IT

### Use it for

- A short list of items in a box.

### Use something else

- An item on the board: [Card](../card/README.md).
- A question for the reader: [Questions](../../organisms/questions/README.md).

---

## 3. ANATOMY

| Slot | Holds | Class |
|---|---|---|
| Box | A title, a second line and the rows | `.box` |
| Row | State icon, the folder name as the caption, the description as the larger text, a last line and a date | `.line` |
| Empty | One line of words | `.none` |

---

## 4. STATES

| State | What changes |
|---|---|
| Hover | `--hover` fills a row that can be pressed |
| No rows | The box says so in words |

---

## 5. KEYBOARD AND SCREEN READER

- `Return`: opens the detail panel of a row.

---

## 6. FUNCTIONS

| Function | Gives |
|---|---|
| `panel` | The box |
| `itemLine` | One item as a row |
| `partHead` | The head of a part of a page |
| `emptyLine` | The words of an empty box |

---

## 7. MORE CLASSES

| Class | Use it for |
|---|---|
| `.page` | The title of a page without a filter |

---

## 8. WHERE IT IS USED

- [Overview](../../pages/overview/README.md)
- [Decisions](../../pages/decisions/README.md)
