# Sorting Arena — Homework 4 (Static Build)

A static rebuild of the Gradio "Sorting Arena" app from the mid-term project.
Because Gradio and Docker Spaces now require a paid Hugging Face plan, this
version ships as a plain **Static** Space (free): HTML, CSS and JavaScript only.

## What it does

Pick two sorting algorithms and race them side by side on the same random array:

- Bubble Sort
- Selection Sort
- Insertion Sort
- Merge Sort
- Quick Sort
- Heap Sort
- Shell Sort

Each step of both algorithms is rendered as a bar chart. Comparisons and swaps
are counted live, the active bars turn red, the finished array turns green, and
a banner announces the winner (or a tie).

## Files

| File         | Purpose                          |
| ------------ | -------------------------------- |
| `index.html` | Page structure and controls      |
| `style.css`  | Minimal light theme and responsive layout |
| `script.js`  | Algorithms, animation and logic  |

No build step, no dependencies, no server needed — open `index.html` directly.

## Run locally

Open `index.html` in any browser.

## Live demo

Hugging Face Space link is stored in [`../homework4.txt`](../homework4.txt).
