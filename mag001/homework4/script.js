"use strict";

/* =========================================================
   Sorting Arena - static build
   Every algorithm is a generator that yields one animation
   frame at a time, so two algorithms can race fairly.
   ========================================================= */

const VALUE_MAX = 100;

/* ---------- Frame helper ---------- */
function frame(values, active, comparisons, swaps, done = false) {
  return {
    values: values.slice(),
    active,
    comparisons,
    swaps,
    done,
  };
}

/* ---------- Algorithms ---------- */

function* bubbleSort(input) {
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;

  for (let end = arr.length - 1; end > 0; end--) {
    let swapped = false;
    for (let j = 0; j < end; j++) {
      comparisons++;
      yield frame(arr, [j, j + 1], comparisons, swaps);
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swapped = true;
        yield frame(arr, [j, j + 1], comparisons, swaps);
      }
    }
    if (!swapped) break;
  }

  yield frame(arr, [], comparisons, swaps, true);
}

function* selectionSort(input) {
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < n; j++) {
      comparisons++;
      yield frame(arr, [minIndex, j], comparisons, swaps);
      if (arr[j] < arr[minIndex]) minIndex = j;
    }
    if (minIndex !== i) {
      [arr[i], arr[minIndex]] = [arr[minIndex], arr[i]];
      swaps++;
      yield frame(arr, [i, minIndex], comparisons, swaps);
    }
  }

  yield frame(arr, [], comparisons, swaps, true);
}

function* insertionSort(input) {
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0) {
      comparisons++;
      yield frame(arr, [j - 1, j], comparisons, swaps);
      if (arr[j - 1] > arr[j]) {
        [arr[j - 1], arr[j]] = [arr[j], arr[j - 1]];
        swaps++;
        yield frame(arr, [j - 1, j], comparisons, swaps);
        j--;
      } else {
        break;
      }
    }
  }

  yield frame(arr, [], comparisons, swaps, true);
}

function* mergeSort(input) {
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;

  function* merge(low, mid, high) {
    const left = arr.slice(low, mid);
    const right = arr.slice(mid, high);
    let i = 0;
    let j = 0;
    let write = low;

    while (i < left.length && j < right.length) {
      comparisons++;
      yield frame(arr, [low + i, mid + j], comparisons, swaps);

      let source;
      if (left[i] <= right[j]) {
        source = low + i;
        arr[write] = left[i];
        i++;
      } else {
        source = mid + j;
        arr[write] = right[j];
        j++;
      }
      swaps++;
      yield frame(arr, [write, source], comparisons, swaps);
      write++;
    }

    while (i < left.length) {
      const source = low + i;
      arr[write] = left[i];
      i++;
      swaps++;
      yield frame(arr, [write, source], comparisons, swaps);
      write++;
    }

    while (j < right.length) {
      const source = mid + j;
      arr[write] = right[j];
      j++;
      swaps++;
      yield frame(arr, [write, source], comparisons, swaps);
      write++;
    }
  }

  function* mergeRanges(low, high) {
    if (high - low <= 1) return;
    const mid = Math.floor((low + high) / 2);
    yield* mergeRanges(low, mid);
    yield* mergeRanges(mid, high);
    yield* merge(low, mid, high);
  }

  yield* mergeRanges(0, arr.length);
  yield frame(arr, [], comparisons, swaps, true);
}

function* quickSort(input) {
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;

  function* partition(low, high) {
    const pivot = arr[high];
    let i = low - 1;

    for (let j = low; j < high; j++) {
      comparisons++;
      yield frame(arr, [j, high], comparisons, swaps);
      if (arr[j] <= pivot) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          yield frame(arr, [i, j], comparisons, swaps);
        }
      }
    }

    const pivotIndex = i + 1;
    if (pivotIndex !== high) {
      [arr[pivotIndex], arr[high]] = [arr[high], arr[pivotIndex]];
      swaps++;
      yield frame(arr, [pivotIndex, high], comparisons, swaps);
    }
    return pivotIndex;
  }

  function* quicksort(low, high) {
    if (low >= high) return;
    const pivotIndex = yield* partition(low, high);
    yield* quicksort(low, pivotIndex - 1);
    yield* quicksort(pivotIndex + 1, high);
  }

  yield* quicksort(0, arr.length - 1);
  yield frame(arr, [], comparisons, swaps, true);
}

function* heapSort(input) {
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  function* siftDown(root, end) {
    while (2 * root + 1 <= end) {
      const child = 2 * root + 1;
      let largest = root;

      comparisons++;
      yield frame(arr, [largest, child], comparisons, swaps);
      if (arr[largest] < arr[child]) largest = child;

      if (child + 1 <= end) {
        comparisons++;
        yield frame(arr, [largest, child + 1], comparisons, swaps);
        if (arr[largest] < arr[child + 1]) largest = child + 1;
      }

      if (largest === root) return;
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      swaps++;
      yield frame(arr, [root, largest], comparisons, swaps);
      root = largest;
    }
  }

  for (let start = Math.floor((n - 2) / 2); start >= 0; start--) {
    yield* siftDown(start, n - 1);
  }

  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    yield frame(arr, [0, end], comparisons, swaps);
    yield* siftDown(0, end - 1);
  }

  yield frame(arr, [], comparisons, swaps, true);
}

function* shellSort(input) {
  const arr = input.slice();
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  let gap = Math.floor(n / 2);
  while (gap > 0) {
    for (let i = gap; i < n; i++) {
      let j = i;
      while (j >= gap) {
        comparisons++;
        yield frame(arr, [j - gap, j], comparisons, swaps);
        if (arr[j - gap] > arr[j]) {
          [arr[j - gap], arr[j]] = [arr[j], arr[j - gap]];
          swaps++;
          yield frame(arr, [j - gap, j], comparisons, swaps);
          j -= gap;
        } else {
          break;
        }
      }
    }
    gap = Math.floor(gap / 2);
  }

  yield frame(arr, [], comparisons, swaps, true);
}

const ALGORITHMS = {
  "Bubble Sort": bubbleSort,
  "Selection Sort": selectionSort,
  "Insertion Sort": insertionSort,
  "Merge Sort": mergeSort,
  "Quick Sort": quickSort,
  "Heap Sort": heapSort,
  "Shell Sort": shellSort,
};

/* ---------- DOM ---------- */
const dom = {
  algo1: document.getElementById("algo1"),
  algo2: document.getElementById("algo2"),
  size: document.getElementById("size"),
  sizeOut: document.getElementById("sizeOut"),
  speed: document.getElementById("speed"),
  start: document.getElementById("start"),
  stop: document.getElementById("stop"),
  winner: document.getElementById("winner"),
  chart1: document.getElementById("chart1"),
  chart2: document.getElementById("chart2"),
  title1: document.getElementById("title1"),
  title2: document.getElementById("title2"),
  counters1: document.getElementById("counters1"),
  counters2: document.getElementById("counters2"),
};

/* ---------- Helpers ---------- */
function randomValues(size) {
  // Same values on both sides, drawn without replacement (like random.sample).
  const pool = Array.from({ length: VALUE_MAX }, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, size);
}

function buildBars(chart, values) {
  chart.innerHTML = "";
  chart.classList.toggle("no-labels", values.length > 24);

  return values.map((value) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${(value / VALUE_MAX) * 100}%`;
    bar.title = String(value);

    const label = document.createElement("span");
    label.className = "value";
    label.textContent = String(value);
    bar.appendChild(label);

    chart.appendChild(bar);
    return bar;
  });
}

function paint(bars, values, active, done) {
  const activeSet = new Set(active);

  for (let i = 0; i < bars.length; i++) {
    const bar = bars[i];
    bar.style.height = `${(values[i] / VALUE_MAX) * 100}%`;
    bar.classList.toggle("active", !done && activeSet.has(i));
    bar.classList.toggle("done", done);

    const label = bar.firstElementChild;
    const text = String(values[i]);
    if (label && label.textContent !== text) label.textContent = text;
  }
}

function setCounters(element, comparisons, swaps, statusText, statusClass) {
  const [compared, swapped, status] = element.children;
  compared.textContent = `Comparisons: ${comparisons}`;
  swapped.textContent = `Swaps: ${swaps}`;
  status.textContent = statusText;
  status.className = `status${statusClass ? ` ${statusClass}` : ""}`;
}

function updateTitles() {
  dom.title1.textContent = dom.algo1.value;
  dom.title2.textContent = dom.algo2.value;
}

function currentDelay() {
  // Slider left (1) = slow, right (100) = fast.
  return Math.round(1 + (100 - Number(dom.speed.value)) * 2.2);
}

/* ---------- Race state ---------- */
let session = null;

function startRace() {
  stopRace(false);

  const name1 = dom.algo1.value;
  const name2 = dom.algo2.value;
  const values = randomValues(Number(dom.size.value));

  const bars1 = buildBars(dom.chart1, values);
  const bars2 = buildBars(dom.chart2, values);

  paint(bars1, values, [], false);
  paint(bars2, values, [], false);

  dom.title1.textContent = name1;
  dom.title2.textContent = name2;
  dom.winner.hidden = true;
  dom.winner.textContent = "";
  dom.winner.className = "winner";
  dom.start.disabled = true;
  dom.stop.disabled = false;

  setCounters(dom.counters1, 0, 0, "Sorting", "running");
  setCounters(dom.counters2, 0, 0, "Sorting", "running");

  session = {
    running: true,
    timer: null,
    name1,
    name2,
    gen1: ALGORITHMS[name1](values),
    gen2: ALGORITHMS[name2](values),
    bars1,
    bars2,
    frame1: null,
    frame2: null,
    done1: false,
    done2: false,
    winnerDeclared: false,
    stopped: false,
  };

  session.timer = setTimeout(tick, 100);
}

function tick() {
  if (!session || !session.running) return;
  const race = session;

  if (!race.done1) {
    const result = race.gen1.next();
    if (result.done) race.done1 = true;
    else race.frame1 = result.value;
  }

  if (!race.done2) {
    const result = race.gen2.next();
    if (result.done) race.done2 = true;
    else race.frame2 = result.value;
  }

  const f1 = race.frame1;
  const f2 = race.frame2;

  if (f1) {
    paint(race.bars1, f1.values, f1.active, f1.done);
    setCounters(
      dom.counters1,
      f1.comparisons,
      f1.swaps,
      f1.done ? "Finished" : "Sorting",
      f1.done ? "done" : "running"
    );
  }

  if (f2) {
    paint(race.bars2, f2.values, f2.active, f2.done);
    setCounters(
      dom.counters2,
      f2.comparisons,
      f2.swaps,
      f2.done ? "Finished" : "Sorting",
      f2.done ? "done" : "running"
    );
  }

  const finished1 = Boolean(f1 && f1.done);
  const finished2 = Boolean(f2 && f2.done);

  if (!race.winnerDeclared) {
    if (finished1 && finished2) {
      race.winnerDeclared = true;
      showWinner("It's a tie", "tie");
    } else if (finished1) {
      race.winnerDeclared = true;
      showWinner(`${race.name1} wins`, "win");
    } else if (finished2) {
      race.winnerDeclared = true;
      showWinner(`${race.name2} wins`, "win");
    }
  }

  if (finished1 && finished2) {
    race.running = false;
    race.timer = null;
    dom.start.disabled = false;
    dom.stop.disabled = true;
    return;
  }

  race.timer = setTimeout(tick, currentDelay());
}

function showWinner(text, variant) {
  dom.winner.textContent = text;
  dom.winner.className = `winner ${variant}`;
  dom.winner.hidden = false;
}

function stopRace(showStopped = true) {
  if (!session) return;

  if (session.timer) clearTimeout(session.timer);
  session.running = false;
  session.timer = null;

  if (showStopped) {
    session.stopped = true;
    if (!(session.frame1 && session.frame1.done)) {
      setCounters(
        dom.counters1,
        session.frame1 ? session.frame1.comparisons : 0,
        session.frame1 ? session.frame1.swaps : 0,
        "Stopped",
        "stopped"
      );
    }
    if (!(session.frame2 && session.frame2.done)) {
      setCounters(
        dom.counters2,
        session.frame2 ? session.frame2.comparisons : 0,
        session.frame2 ? session.frame2.swaps : 0,
        "Stopped",
        "stopped"
      );
    }
  }

  dom.start.disabled = false;
  dom.stop.disabled = true;
}

/* ---------- Preview (idle state) ---------- */
function updatePreview() {
  if (session && session.running) return;

  const values = randomValues(Number(dom.size.value));
  buildBars(dom.chart1, values);
  buildBars(dom.chart2, values);
  setCounters(dom.counters1, 0, 0, "Ready", "");
  setCounters(dom.counters2, 0, 0, "Ready", "");
  dom.winner.hidden = true;
  updateTitles();
}

/* ---------- Events ---------- */
dom.start.addEventListener("click", startRace);
dom.stop.addEventListener("click", () => stopRace(true));

dom.size.addEventListener("input", () => {
  dom.sizeOut.textContent = dom.size.value;
  updatePreview();
});

dom.algo1.addEventListener("change", updateTitles);
dom.algo2.addEventListener("change", updateTitles);

/* ---------- Boot ---------- */
dom.sizeOut.textContent = dom.size.value;
updatePreview();
