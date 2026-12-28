// Coded recreations of the Compare Models confusion matrix, from Anoushka's AutoML files (2024 design, her 2025
// explorations, and the live page). The two pet-photo models and every number are made up.
//   AutoMLMatrix.draw(el, view)  view: "stacked" (2024) | "better" | "diff" | "split" | "summary" | "live"
// Rows are the actual class, columns the predicted one, normalised by actual (each row adds up to 100%).
// On the diagonal (right answers) higher is better; everywhere else (mix-ups) lower is better.
(() => {
  const CLASSES = ["Cat", "Dog", "Bird", "Fish", "Other"];
  const A = { name: "pets-v3", key: "a" }, B = { name: "pets-v4", key: "b" };
  const DATA = {
    a: [[82, 10, 3, 1, 4], [12, 80, 2, 1, 5], [4, 3, 41, 40, 12], [1, 1, 6, 90, 2], [5, 6, 4, 3, 82]],
    b: [[83, 9, 3, 1, 4], [11, 82, 2, 1, 4], [3, 3, 88, 2, 4], [1, 1, 5, 91, 2], [6, 6, 4, 3, 81]],
  };
  const winner = (r, c) => {
    const a = DATA.a[r][c], b = DATA.b[r][c];
    if (a === b) return null;
    return (r === c ? b > a : b < a) ? B : A;
  };
  const wins = (m) => CLASSES.flatMap((_, r) => CLASSES.map((_, c) => winner(r, c))).filter((w) => w === m).length;
  const pct = (v) => v + "%";

  const cell = (view, r, c) => {
    const a = DATA.a[r][c], b = DATA.b[r][c], w = winner(r, c), top = w === B ? b : a;
    const label = `Actual ${CLASSES[r]}, predicted ${CLASSES[c]}: ${A.name} ${pct(a)}, ${B.name} ${pct(b)}` +
      (w ? `. ${w.name} did better by ${Math.abs(a - b)} points.` : ". A tie.");
    const el = document.createElement("div");
    el.className = "mx-cell";
    el.dataset.r = r; el.dataset.c = c;
    el.setAttribute("role", "gridcell");
    el.setAttribute("aria-label", label);
    if (view === "stacked") {
      el.style.setProperty("--t", 0.06 + 0.5 * ((a + b) / 200));
      el.classList.add("mx-blue");
      el.innerHTML = `<span class="mx-stack"><b>${pct(a)}</b><b>${pct(b)}</b></span>`;
    } else if (view === "better") {
      el.classList.add(w ? "mx-" + w.key : "mx-tie");
      el.style.setProperty("--t", w ? 0.55 : 0.16);
    } else if (view === "diff") {
      const gap = Math.abs(a - b);
      el.classList.add(w ? "mx-" + w.key : "mx-tie");
      el.style.setProperty("--t", w ? 0.08 + 0.3 * Math.min(1, gap / 40) : 0.08);
      el.innerHTML = `<span class="mx-mid">${w ? "+" + gap : "0"}</span>`;
    } else if (view === "split") {
      el.classList.add("mx-split");
      el.innerHTML = `<i class="mx-tri mx-a" style="--t:${0.06 + 0.4 * a / 100}"></i><i class="mx-tri mx-b" style="--t:${0.06 + 0.4 * b / 100}"></i>` +
        `<span class="mx-tl mx-ink-a">${pct(a)}</span><span class="mx-br mx-ink-b">${pct(b)}</span>`;
    } else {
      // live (and summary): the winner's colour fills the cell, stronger the higher its number; ties stay grey
      el.classList.add(w ? "mx-" + w.key : "mx-tie");
      el.style.setProperty("--t", 0.07 + 0.28 * top / 100);
      el.innerHTML = `<span class="mx-tl mx-ink-a">${pct(a)}</span><span class="mx-br mx-ink-b">${pct(b)}</span>`;
      el.tabIndex = 0;
      el.dataset.tip = `<b>Actual ${CLASSES[r]} · predicted ${CLASSES[c]}</b><span class="mx-ink-a">${A.name} ${pct(a)}</span><span class="mx-ink-b">${B.name} ${pct(b)}</span>`;
    }
    return el;
  };

  const LEGENDS = {
    stacked: `<p class="mx-legend">Top number: ${A.name} · bottom number: ${B.name}</p>`,
    better: `<p class="mx-legend"><i class="mx-sw mx-a"></i>${A.name} did better <i class="mx-sw mx-b"></i>${B.name} did better <i class="mx-sw mx-tie"></i>Tie</p>`,
    diff: `<p class="mx-legend">How many points the better model wins by, in its colour <i class="mx-sw mx-a"></i>${A.name} <i class="mx-sw mx-b"></i>${B.name}</p>`,
    split: `<p class="mx-legend"><i class="mx-sw mx-a"></i>${A.name}, top left <i class="mx-sw mx-b"></i>${B.name}, bottom right</p>`,
  };
  const pickers = () => `<div class="mx-pick"><span class="mx-sel"><i class="mx-sw mx-a"></i>${A.name}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span><span class="mx-vs">vs</span><span class="mx-sel"><i class="mx-sw mx-b"></i>${B.name}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></div>`;

  const draw = (root, view) => {
    root.classList.add("mx");
    root.dataset.view = view;
    const live = view === "live" || view === "summary";
    let head = live ? pickers() : LEGENDS[view];
    if (view === "summary") head += `<p class="mx-sum">Out of 25 cells, <b class="mx-ink-b">${B.name}</b> did better in ${wins(B)} and <b class="mx-ink-a">${A.name}</b> in ${wins(A)}. The other ${25 - wins(A) - wins(B)} are ties.</p>`;
    root.innerHTML = `${head}<div class="mx-wrap"><p class="mx-axis-x">Predicted</p><p class="mx-axis-y">Actual</p><div class="mx-grid" role="grid" aria-label="Confusion matrix, ${A.name} vs ${B.name}"></div></div>`;
    const grid = root.querySelector(".mx-grid");
    grid.append(Object.assign(document.createElement("span"), { className: "mx-corner" }));
    CLASSES.forEach((c) => grid.append(Object.assign(document.createElement("span"), { className: "mx-col", textContent: c })));
    CLASSES.forEach((rc, r) => {
      grid.append(Object.assign(document.createElement("span"), { className: "mx-row", textContent: rc }));
      CLASSES.forEach((_, c) => grid.append(cell(view, r, c)));
    });
    if (live) {
      const tip = Object.assign(document.createElement("div"), { className: "mx-tip", role: "status" });
      root.querySelector(".mx-wrap").append(tip);
      const show = (el) => {
        // (the hovered cell's row and column names light up, so you always see which pair it is)
        root.querySelectorAll(".mx-col.on, .mx-row.on").forEach((x) => x.classList.remove("on"));
        if (!el?.dataset.tip) return tip.classList.remove("on");
        root.querySelectorAll(".mx-col")[+el.dataset.c]?.classList.add("on");
        root.querySelectorAll(".mx-row")[+el.dataset.r]?.classList.add("on");
        tip.innerHTML = el.dataset.tip;
        // (in the wrap's own px: the matrix may be drawn scaled, in a hero or a scaled-down frame)
        const wrap = root.querySelector(".mx-wrap"), w = wrap.getBoundingClientRect(), b = el.getBoundingClientRect(), k = w.width / wrap.offsetWidth || 1;
        // (centred on the cell, but from its edge in the first and last columns, so it never covers the row names)
        const c = +el.dataset.c, edge = c === 0 ? b.left : c === CLASSES.length - 1 ? b.right : b.left + b.width / 2;
        tip.style.left = (edge - w.left) / k + "px";
        tip.style.setProperty("--x", c === 0 ? "0%" : c === CLASSES.length - 1 ? "-100%" : "-50%");
        // (above the cell, but below it on the top row, where above would cover the column names)
        const below = el.dataset.r === "0";
        tip.style.top = ((below ? b.bottom : b.top) - w.top) / k + "px";
        tip.className = "mx-tip on" + (below ? " below" : "");
      };
      grid.addEventListener("pointerover", (e) => show(e.target.closest(".mx-cell")));
      grid.addEventListener("pointerleave", () => show(null));
      grid.addEventListener("focusin", (e) => show(e.target.closest(".mx-cell")));
      grid.addEventListener("focusout", () => show(null));
    }
    return root;
  };
  window.AutoMLMatrix = { draw, CLASSES, DATA, A, B, winner };
})();
