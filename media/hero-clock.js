// The clock a hero's loop waits on, instead of setTimeout, so the loop can be started partway through.
// Opened from its landing card, the project page starts its hero from wherever the card's recording of it
// was when the card flew over (window.heroStart, set by the page's head script), so the picture carries on
// rather than starting again. To get there it runs the loop through instantly, with transitions off, then
// carries on in real time.
(() => {
  let gen = 0, now = 0, skipTo = 0, loop = null, offset = 0, t0 = 0;
  const NO_MOTION = "html.hero-skip *, html.hero-skip *::before, html.hero-skip *::after { transition: none !important; }";
  // (this page, and the prototype it may be driving in a frame of its own)
  const docs = () => [document, ...[...document.querySelectorAll("iframe")].map((f) => { try { return f.contentDocument; } catch { return null; } })].filter(Boolean);
  const skipping = (on) => docs().forEach((d) => {
    if (on && !d.getElementById("hero-skip")) d.head?.append(Object.assign(d.createElement("style"), { id: "hero-skip", textContent: NO_MOTION }));
    if (!on) {
      // land the skipped-to state before transitions come back, with anything that plays once already played
      void d.documentElement.offsetWidth;
      d.getAnimations?.().forEach((a) => { if (a.effect?.getComputedTiming().endTime !== Infinity) try { a.finish(); } catch {} });
    }
    d.documentElement.classList.toggle("hero-skip", on);
  });
  const wait = (ms) => {
    const g = gen;
    if (window.heroTrace && !skipTo) heroTrace.push([Date.now(), now]);   // (for recording the loop on its own clock)
    if (now + ms <= skipTo) { now += ms; return Promise.resolve(); }
    const real = now + ms - Math.max(now, skipTo);
    now += ms;
    if (skipTo) { skipTo = 0; skipping(false); }
    // (a loop that's been restarted elsewhere just stops here)
    return new Promise((r) => setTimeout(() => g === gen && r(), real));
  };
  const start = (at) => {
    gen++; now = 0; skipTo = Math.max(0, at); t0 = Date.now();
    if (skipTo) skipping(true);
    loop().catch((e) => { console.error("hero loop", e); setTimeout(() => start(0), 1000); });
  };
  // Where the card's recording was, given how long ago it was handed over (ms of the loop)
  const fromCard = () => {
    try {
      const h = parent !== window && parent.heroStart;
      if (h && Date.now() - h.at < 4000) return h.vt * 1000 + (Date.now() - h.at) + offset;
    } catch {}
    return 0;
  };
  window.heroClock = {
    wait,
    started: () => t0,   // (when the loop last started from the top, for recording it)
    restart: () => start(0),
    now: () => now,
    // Run the loop, from the card's moment if there is one. (offset: how far into the loop, in ms, the recording starts)
    run(fn, opts = {}) {
      loop = fn; offset = opts.offset || 0;
      start(fromCard());
      try { parent !== window && parent.addEventListener("herostart", () => start(fromCard())); } catch {}
    },
  };
})();
