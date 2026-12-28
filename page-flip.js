// A case study opens as its own page of paper (desktop): the Work sheet turns away, the case study turns in from the same
// spot and lands as a full page of paper. Back plays it in reverse. Like side-nav.js, it runs outside the app: the app
// still opens and closes the case study (its reader, [data-modal-scroll]); this only restyles it and moves it.
//   - opened from a Work card: the flip. Opened any other way (a link, Tino, a refresh): the page is simply there.
//   - Esc or the browser's back close it at once (the app does that); the Work sheet then turns back in.
//   - reduced motion: a short fade.
(() => {
  const wide = matchMedia("(min-width: 1024px)"), still = matchMedia("(prefers-reduced-motion: reduce)");

  // Lighter motion on lighter machines (a hot MacBook Air, an integrated-graphics PC): the case study fades in and out
  // instead of turning. Decided once per visit (sessionStorage pf_lite, its reason in pf_lite_why):
  //   - ?lite=1 or ?lite=0 forces it either way, for the visit (to see what such a visitor gets);
  //   - 4 CPU cores or fewer, or 4 GB of memory or less (Chrome and Edge only report memory), starts light;
  //   - otherwise the landing note's unfold is timed as it plays, and if it stutters the visit goes light;
  //   - and if the first turn stutters anyway, the ones after it fade.
  // A frame slower than 34 ms is under 30 a second; "stutters" is a quarter of the frames that slow, or the typical
  // frame slower than 25 ms.
  const LITE = "pf_lite";
  const saved = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
  const store = (on, why) => { try { sessionStorage.setItem(LITE, on ? "1" : "0"); sessionStorage.setItem(LITE + "_why", why); } catch {} };
  const ask = new URLSearchParams(location.search).get("lite");
  if (ask === "1" || ask === "0") store(ask === "1", "forced by ?lite=" + ask);
  const forced = () => (saved(LITE + "_why") || "").startsWith("forced");
  let lite = saved(LITE) === "1";
  if (saved(LITE) === null) {
    const cores = navigator.hardwareConcurrency || 8, mem = navigator.deviceMemory || 8;
    if (cores <= 4 || mem <= 4) { lite = true; store(true, `${cores} cores, ${mem} GB`); }
  }
  const verdict = (gaps, why, min = 20) => {
    if (gaps.length < min || forced()) return;
    const slow = gaps.filter((g) => g > 34).length / gaps.length, mid = [...gaps].sort((a, b) => a - b)[gaps.length >> 1];
    const weak = slow > 0.25 || mid > 25, note = `${why}: ${Math.round(slow * 100)}% slow frames, typical ${Math.round(mid)} ms`;
    if (weak) { lite = true; store(true, note); } else if (saved(LITE) === null) store(false, note);
  };
  // (the unfold: its WebGL layer is showing; the first 250 ms are left out, when the browser is still setting it up)
  if (wide.matches && location.pathname === "/") {
    // (the address turns to /work as the unfold starts, so it's the layer that says when it's playing; Skip intro
    // leaves / without it, and then nothing is timed)
    let gaps = [], last = 0, since = 0, left = 0;
    const tick = (t) => {
      const s = document.querySelector(".webgl-fold-stage")?.style, on = s && s.visibility === "visible" && parseFloat(s.opacity || "0") > 0.5;
      if (on) { since ||= t; if (t - since > 250 && last) gaps.push(t - last); last = t; }
      else if (gaps.length) return verdict(gaps, "intro");
      else { last = since = 0; if (location.pathname !== "/" && t - (left ||= t) > 1500) return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  window.__pfMotion = () => ({ lite, why: saved(LITE + "_why") });
  const P = "perspective(2200px)", EASE_IN = "cubic-bezier(.5,0,.9,.6)", EASE_OUT = "cubic-bezier(.1,.5,.2,1)";
  // the case study's column (the bar above it, with Back and the switch, is 1040px wide too, but has no min-height)
  const SHEET = '[data-modal-scroll] [class*="max-w-[1040px]"][class*="min-h-"]';
  // (the reader of a case study or blog post: the app marks its other pop-ups, like the full Work log, the same way)
  const READER = '[data-modal-scroll]:has([class*="max-w-[1040px]"][class*="min-h-"])';
  // the reader's buttons: Back and Ask Tino, and the TL;DR / Full story switch
  const BTN = '[data-modal-scroll] :is(button[title^="Back"], button[title="Ask Tino about this project"])';
  const SWITCH = '[data-modal-scroll] div[class*="shadow-[0_12px_32px"][class*="p-1"]';
  // the paper clip on the Work sheet's corner (the app's own element, drawn above the sheet)
  const CLIP = ".wclip";
  // the page's paper: a warm off-white, with the site's grain at about a third of its strength (a wash of the same
  // colour over it). At full strength the grain turned the page grey: rgb(250 249 246) showed as 237 236 233.
  const PAPER = "linear-gradient(rgb(255 251 243 / .65), rgb(255 251 243 / .65)), var(--paper-grain-layer, none) 0 0 / 96px 96px, rgb(255 251 243)";

  const css = document.createElement("style");
  css.textContent = `@media all {
    /* the reader is the page, at every width: the paper to every edge, no dimmed backdrop, no sheet edge or shadow */
    ${READER} { background: ${PAPER} !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
      transition: none !important; }
    /* (the app's own unfold of the sheet is off: the page arrives by the flip, or is simply there) */
    ${SHEET} { transform: none !important; }
    /* (no border at all: a transparent one still showed the grain under it as a 1px line. The grain is the page's
       (on [data-modal-scroll]), so the sheet doesn't paint it a second time, which read as a slightly lighter panel.
       The 1px padding keeps the content where the border had it.) */
    /* (a case study's sheet only: a blog post's (border-0) keeps its navy paper and shadow, a sheet on the page,
       its white text unreadable on the cream otherwise) */
    ${SHEET} > div:not(.border-0) { box-shadow: none !important; border: 0 !important; padding: 1px !important; background-color: transparent !important; background-image: none !important; }
    /* while it turns, the page's paper (.pf-paper) turns with the case study, so the reader itself is see-through */
    ${READER}.pf-flip { background: transparent !important; }
    /* (side-nav.js's own fade-in would bring the section nav in after the page: it turns in with the page instead) */
    .an-nav { transition: none !important; }
    .pf-wait .an-nav { visibility: hidden !important; }
    /* (the sheet's paper grain covers the whole page) */
    ${SHEET} > div:not(.border-0) > .mix-blend-multiply { position: fixed !important; inset: 0 !important; }
    /* Back, the TL;DR / Full story switch and Ask Tino rest lightly on the paper (their deep shadows were made for the dark
       backdrop), on a warm white (the app paints them its old, cooler paper) */
    ${BTN} { box-shadow: 0 6px 20px rgba(18, 18, 18, .05), 0 1px 4px rgba(18, 18, 18, .03) !important; }
    /* (frosted: the case study scrolls under them on narrower windows, and through a plain .55 white its words
       showed through Back's own) */
    [data-modal-scroll] button[title^="Back"], ${SWITCH} { background: rgba(255, 253, 249, .82) !important; -webkit-backdrop-filter: blur(14px) saturate(1.2); backdrop-filter: blur(14px) saturate(1.2); }
  }
  /* One quiet hover for the reader's buttons, at every width: only the fill changes, eased. Nothing grows, slides or
     tilts (Back's chevron used to slide away from its word, and Back and Ask Tino grew, Tino's without easing, so it
     jumped). A press dips them a little; the keyboard gets a plum ring. */
  ${BTN} { transition: background-color .16s ease, border-color .16s ease, color .16s ease, scale .12s ease !important; }
  ${BTN}:hover { scale: none !important; }
  ${BTN}:active { scale: .97 !important; }
  [data-modal-scroll] :is(button[title^="Back"] svg, button[title="Ask Tino about this project"] > span) { translate: none !important; rotate: none !important; }
  :is(${BTN}, ${SWITCH} > button):focus-visible { outline: 2px solid #8E2F6B; outline-offset: 2px; }
  /* Back deepens to a warm tint on hover (white on the near-white paper hardly showed); Ask Tino stays black, its rim
     brightens; where Ask Tino is a blue circle (its drawer open, or a narrower window), the blue deepens */
  [data-modal-scroll] button[title^="Back"]:hover { background: #EEE9E0 !important; }
  [data-modal-scroll] button[title="Ask Tino about this project"]:hover { background-color: #141414 !important; border-color: rgba(255, 255, 255, .45) !important; }
  [data-modal-scroll][class*="lg:pr-[430px]"] button[title="Ask Tino about this project"]:hover { background-color: #2C539E !important; }
  @media (max-width: 1023px) { [data-modal-scroll] button[title="Ask Tino about this project"]:hover { background-color: #2C539E !important; } }

  /* The TL;DR / Full story switch, as one calm control. The app's version turned the chosen label bold (both halves
     changed width, so the switch twitched), slid its black pill over the labels (unreadable for a moment) and
     cross-faded two pills (the switch went grey). Here: two equal halves in the same weight, and one pill that slides
     under the labels while they only change colour. */
  ${SWITCH} { position: relative; isolation: isolate; }
  ${SWITCH} > button { position: relative; z-index: 1; background: transparent !important; box-shadow: none !important;
    font-weight: 500 !important; color: rgba(18, 18, 18, .6) !important; transition: color .2s ease !important; }
  ${SWITCH} > button:hover { color: #121212 !important; }
  ${SWITCH} > button[class*="bg-[#141414]"] { color: #FAF9F6 !important; }
  ${SWITCH} > button > span.absolute { display: none !important; }
  ${SWITCH}::before { content: ""; position: absolute; z-index: 0; top: 4px; bottom: 4px; left: 4px; width: calc(50% - 4px);
    border-radius: 999px; background: #141414; transition: transform .24s cubic-bezier(.3, .7, .2, 1); }
  ${SWITCH}:has(> button[title="Full story"][class*="bg-[#141414]"])::before { transform: translateX(100%); }
  [data-modal-scroll]:not([class*="lg:pr-[430px]"]) div[class*="shadow-[0_12px_32px"][class*="p-1"] > button { width: 92px; padding: 0 !important; justify-content: center; }
  @media (max-width: 639px) { [data-modal-scroll]:not([class*="lg:pr-[430px]"]) div[class*="shadow-[0_12px_32px"][class*="p-1"] > button { width: 78px; } }
  /* (with Tino's drawer open the switch stands upright, two icons: the pill slides down instead) */
  [data-modal-scroll][class*="lg:pr-[430px]"] div[class*="shadow-[0_12px_32px"][class*="p-1"]::before { right: 4px; width: auto; bottom: auto; height: calc(50% - 4px); }
  [data-modal-scroll][class*="lg:pr-[430px]"] div[class*="shadow-[0_12px_32px"][class*="p-1"]:has(> button[title="Full story"][class*="bg-[#141414]"])::before { transform: translateY(100%); }
  /* (pressed, the pill and the labels move at once, ahead of the app: see the pointerdown below) */
  ${SWITCH}[data-pf-on="full"]::before { transform: translateX(100%) !important; }
  ${SWITCH}[data-pf-on="tldr"]::before { transform: none !important; }
  [data-modal-scroll][class*="lg:pr-[430px]"] div[class*="shadow-[0_12px_32px"][class*="p-1"][data-pf-on="full"]::before { transform: translateY(100%) !important; }
  ${SWITCH}[data-pf-on="full"] > button[title="Full story"], ${SWITCH}[data-pf-on="tldr"] > button[title="TL;DR"] { color: #FAF9F6 !important; }
  ${SWITCH}[data-pf-on="full"] > button[title="TL;DR"], ${SWITCH}[data-pf-on="tldr"] > button[title="Full story"] { color: rgba(18, 18, 18, .6) !important; }
  @media (prefers-reduced-motion: reduce) { ${SWITCH}::before { transition: none; } }`;
  document.head.append(css);

  // The switch's pill moves the moment it's pressed, and the app only hears the click once the pill has arrived. The app
  // redraws the whole case study in the other version, freezing the page for a moment; started together, the pill
  // stalled mid-slide (or, waiting for the app, jumped). After a while the app's own state takes over again.
  const choose = (b) => {
    const sw = b.parentElement; sw.dataset.pfOn = b.title === "Full story" ? "full" : "tldr";
    clearTimeout(sw.pfT); sw.pfT = setTimeout(() => delete sw.dataset.pfOn, 1500);
  };
  addEventListener("pointerdown", (e) => { const b = e.target.closest?.(SWITCH + " > button"); if (b && e.button === 0) choose(b); }, true);
  addEventListener("click", (e) => {
    const b = e.target.closest?.(SWITCH + " > button");
    if (!b || b.pfLetGo) return;
    e.preventDefault(); e.stopImmediatePropagation();
    choose(b);   // (also for a keyboard press, which has no pointerdown)
    setTimeout(() => { b.pfLetGo = true; b.click(); b.pfLetGo = false; }, still.matches ? 0 : 240);
  }, true);

  const workSheet = () => {
    const h = [...document.querySelectorAll("h2")].find((e) => e.textContent.trim() === "Work" && e.getBoundingClientRect().width);
    for (let n = h; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).transform !== "none") return n;
    return null;
  };

  const o = (el, kf, opts) => el.animate(kf, { fill: "both", ...opts });

  // The Work sheet turns away the moment a card is pressed. The app then takes a few hundred ms to draw the case study,
  // with the page frozen; started first, the turn runs on the GPU right through that, so the press answers at once.
  const turnAway = (ws, card) => {
    const wr = ws.getBoundingClientRect(), tilt = getComputedStyle(ws).transform;
    const shade = Object.assign(document.createElement("div"), { style: "position:absolute;inset:0;pointer-events:none;z-index:99;opacity:0;background:linear-gradient(90deg,rgba(0,0,0,.05),rgba(0,0,0,.3))" });
    ws.append(shade);
    // the shadow the turning sheet casts on the desk: a soft blurred copy of its outline behind it, faded in
    const cast = Object.assign(document.createElement("div"), { style: `position:fixed;left:${wr.left - 24}px;top:${wr.top + 28}px;width:${wr.width}px;height:${wr.height}px;`
      + "pointer-events:none;background:rgba(20,22,28,.22);filter:blur(36px);opacity:0;z-index:0" });
    ws.parentElement.insertBefore(cast, ws);
    const specs = [
      // the stamp lifts, then the Work sheet turns edge-on and casts its shadow on the desk
      [card, [{ transform: "none" }, { transform: "translateY(-4px) scale(1.02)" }], { duration: 140, easing: "cubic-bezier(.2,.8,.2,1)" }],
      [ws, [{ transform: `${P} rotateY(0deg) ${tilt}` }, { transform: `${P} rotateY(90deg) ${tilt}` }], { delay: 80, duration: 300, easing: EASE_IN }],
      [cast, [{ opacity: 0 }, { opacity: 1 }], { delay: 80, duration: 300, easing: "ease-out" }],
      [shade, [{ opacity: 0 }, { opacity: 1 }], { delay: 80, duration: 300, easing: "ease-in" }],
    ];
    // and back again, after `wait` ms: the Work sheet turns back in, the stamp settling as it turns, so it's one movement.
    // (Fresh animations played in reverse, not the old ones rewound: a rewound animation can show its start, a missing
    // page, for a frame or two.)
    // (each lets go of its element the moment it ends: held, the Work sheet stays a 3D layer until the app has finished
    // closing, and letting go then redraws it a pixel sharper, a visible twitch half a second after it has settled)
    const back = (wait) => specs.map(([el, kf, t], k) => o(el, kf, { ...t, delay: wait + (k ? 0 : 160), direction: "reverse", fill: "backwards" }));
    // (edgeOn: when the Work sheet is edge-on, and the case study can start to turn in)
    return { wr, shade, cast, anims: specs.map(([el, kf, t]) => o(el, kf, t)), back, edgeOn: performance.now() + 370,
      clip: document.querySelector(CLIP) && { real: document.querySelector(CLIP), parent: document.querySelector(CLIP).parentElement } };
  };
  // a press that didn't open anything (a drag off the card, a right click) turns the Work sheet back
  const drop = (pk) => {
    if (picked === pk) picked = null;
    const a = pk.away; if (!a) return;
    a.anims.forEach((x) => x.cancel());
    const r = a.back(0);
    Promise.all(r.map((x) => x.finished)).then(() => { r.forEach((x) => x.cancel()); a.shade.remove(); a.cast.remove(); }).catch(() => {});
  };

  let picked = null;
  addEventListener("pointerdown", (e) => {
    if (picked) drop(picked);
    const ws = workSheet(), card = e.target.closest?.('[class*="cursor-pointer"]');
    // (a Work card: a project, with its title; not the list / grid switch or the paper clip. And only with the Work
    // sheet in front: with the Blog sheet or the log in front, a click on the Work sheet behind brings it forward,
    // so no case study opens, and turning it away left it gone, and its clip astray, until the timeout put it back)
    picked = e.button === 0 && location.pathname.replace(/\/$/, "") === "/work" && ws && card && ws.contains(card) && card.querySelector("h3") && !card.closest("button") ? { card, ws, at: performance.now() } : null;
    if (picked && wide.matches && !still.matches && !lite) { picked.away = turnAway(ws, card); if (!timed) time(); }
  }, true);
  addEventListener("click", (e) => { if (picked?.card.contains(e.target)) picked.clicked = true; }, true);
  addEventListener("pointerup", () => {
    const pk = picked; if (!pk) return;
    setTimeout(() => { if (picked === pk && !pk.clicked) drop(pk); }, 0);
    setTimeout(() => { if (picked === pk) drop(pk); }, 1500);
  }, true);

  let flip = null;   // the open page's animations, while it's open
  // (the first turn of the visit is timed, from the press until the page has landed, or 2 s: if it stuttered, or the
  // app took so long to draw the case study that the turn gave up and the page simply appeared, the next ones fade)
  let timed = false;
  const time = () => {
    timed = true; const gaps = [], t0 = performance.now(); let last = 0, began = false;
    const tick = (t) => {
      if (last) gaps.push(t - last); last = t;
      if (flip?.inn) began = true;
      // (a press that opened nothing, a drag off the card, doesn't count: the next press is timed instead)
      if ((began && !flip?.inn) || t - t0 > 2000) return began || seen ? verdict(gaps, "first turn", 3) : (timed = false);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const open = (ov) => {
    // (narrower than 1024px there's no Work sheet to turn: the page fades in, as with reduced motion)
    if (!wide.matches || lite) { picked = null; if (!still.matches) ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); return; }
    const pk = picked, from = pk && performance.now() - pk.at < 1500 ? pk : null;
    picked = null;
    // (a case study that took longer than 1.5 s to arrive, or a long press, opens without the turn: the Work sheet,
    // already turned away, turns back behind it, or it stayed gone, its shadow on the desk, after closing)
    if (pk?.away && !from) drop(pk);
    if (still.matches) { ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }); return; }
    if (!from?.away || !from.ws.isConnected) { if (from?.away) drop(from); return; }
    // the page waits hidden for one frame, until side-nav.js has drawn the section nav (it turns in with the page)
    ov.style.visibility = "hidden"; document.documentElement.classList.add("pf-wait");
    requestAnimationFrame(() => { ov.style.visibility = ""; document.documentElement.classList.remove("pf-wait"); if (ov.isConnected) start(ov, from); else drop(from); });
  };

  const start = (ov, from) => {
    const ws = from.ws, { wr, shade, cast } = from.away, sheet = ov.querySelector(SHEET + " > div");
    if (!sheet) return drop(from);
    // The new page turns in as one sheet of paper: its paper, the case study, the bar above it (Back, the switch, Ask Tino)
    // and the section nav all move together, so nothing arrives after it lands. It starts at the Work sheet's width and
    // place, edge-on, and grows to fill the screen.
    const vw = innerWidth, vh = innerHeight, O = [vw / 2, vh / 2];
    const s = wr.width / vw, dx = wr.left + wr.width / 2 - O[0], dy = wr.top + Math.min(wr.height, vh - wr.top) / 2 - O[1];
    // the page's paper, under the case study, for the turn
    const paper = Object.assign(document.createElement("div"), { className: "pf-paper", style: "position:absolute;inset:0;pointer-events:none;background:" + PAPER });
    const bar = ov.querySelector('[class*="inset-x-0"][class*="top-0"]');
    // (edge-on but off to one side it would show as a sliver, so it's hidden until it starts to turn)
    const KF = [{ transform: `${P} translate(${dx}px, ${dy}px) scale(${s}) rotateY(-90deg)`, opacity: 0 }, { opacity: 1, offset: .02 }, { transform: P, opacity: 1 }];
    const parts = () => [paper, sheet, bar, document.querySelector(".an-nav.on")].filter(Boolean);
    const turnIn = (delay, direction = "normal") => {
      ov.prepend(paper); ov.classList.add("pf-flip");
      // each part turns about the same point on screen (the centre), so together they turn as one rigid page
      const at = parts().map((el) => [el, el.getBoundingClientRect()]);
      return at.map(([el, r]) => { el.style.transformOrigin = `${O[0] - r.left}px ${O[1] - r.top}px`; return o(el, KF, { delay, duration: 340, easing: EASE_OUT, direction }); });
    };
    const anims = from.away.anims;
    const unturn = () => { paper.remove(); ov.classList.remove("pf-flip"); parts().forEach((el) => (el.style.transformOrigin = "")); };
    // (it starts as the Work sheet goes edge-on, or at once if the app took longer than that to draw the case study)
    const inn = turnIn(Math.max(0, from.away.edgeOn - performance.now()));
    flip = { ov, ws, sheet, shade, cast, anims: [...anims, ...inn], inn, turnIn, unturn, back: from.away.back, clip: from.away.clip, closing: false };
    // landed: the page is left exactly as a page opened from a link (no transform left on the sheet: one would
    // confine its paper grain, a fixed layer, to the old sheet's edges)
    inn[0].finished.then(() => {
      if (flip?.inn !== inn || flip.closing) return;
      inn.forEach((a) => a.cancel()); unturn();
      flip.anims = anims; flip.inn = null;
    }).catch(() => {});
  };

  // the end of a flip: everything back as the app drew it
  const settle = (f) => { f.anims.forEach((a) => a.cancel()); [f.shade, f.cast].forEach((x) => x.remove()); f.unturn(); };

  // Back plays the flip in reverse first (the page turns out, then the Work sheet turns back and the stamp settles),
  // then lets the app close the case study
  addEventListener("click", (e) => {
    const b = e.target.closest?.('[data-modal-scroll] button[title^="Back"]');
    if (!b || !flip || flip.closing) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const f = flip; f.closing = true;
    if (!f.inn) {
      // landed: the page turns out, and the Work sheet turns back in once it's edge-on
      f.anims.forEach((a) => a.cancel());
      f.anims = [...f.turnIn(0, "reverse"), ...f.back(330)];
    } else f.anims.forEach((a) => a.updatePlaybackRate(-1));   // (mid-turn, it plays back from where it is)
    // the app closes the case study as soon as the page has turned out (told any earlier, it hides the page before it
    // has turned out), so the open row's highlight goes while the Work sheet is still turning back in
    const out = f.anims.filter((a) => a.effect.target.closest?.("[data-modal-scroll], .an-nav"));
    // (the Back button as it is then: the app may have drawn it again while the page turned)
    Promise.all(out.map((a) => a.finished)).then(() => { ([...document.querySelectorAll('[data-modal-scroll] button[title^="Back"]')].find((x) => x.getClientRects().length) || b).click(); }).catch(() => {});
    // The app takes the Work sheet's paper clip away while a case study is open, and only puts it back about 600ms after
    // closing, long after the sheet has settled, so it popped on late. A copy comes back with the sheet instead, fading
    // in as it lands, and gives way to the app's own clip when that arrives (same place, same look).
    const c = f.clip;
    if (c && !c.real.isConnected && c.parent.isConnected) {
      const copy = c.real.cloneNode(true);
      copy.dataset.pfCopy = ""; copy.style.pointerEvents = "none"; copy.style.opacity = "0";
      c.parent.append(copy);
      copy.animate([{ opacity: 0 }, { opacity: 1 }], { delay: (f.inn ? 0 : 330) + 180, duration: 140, fill: "forwards" });
      // The app adds its clip back early but in the wrong spot (placed from the sheet mid-turn), and when it finishes
      // closing it places it again, a few px off (measured at the wrong moment; a resize puts it right). For 3s, whenever
      // its clip is out of place it stays hidden, the copy shows, and it's asked to measure again; once it's in place,
      // it shows instead of the copy. So the clip never visibly moves.
      const t0 = performance.now();
      const near = (x) => { const p = x.getBoundingClientRect(), q = copy.getBoundingClientRect(); return Math.abs(p.x - q.x) < 1 && Math.abs(p.y - q.y) < 1; };
      const watch = () => {
        const real = [...document.querySelectorAll(CLIP)].find((x) => x !== copy);
        if (performance.now() - t0 > 3000) { if (real) real.style.visibility = ""; copy.remove(); return; }
        if (real && near(real)) { real.style.visibility = ""; copy.style.visibility = "hidden"; }
        else if (real) { real.style.visibility = "hidden"; copy.style.visibility = ""; if (landed) dispatchEvent(new Event("resize")); }
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    }
    // landed: the app places its clip from the sheet's position, so it's asked to measure again now the sheet is still
    const wsBack = f.anims.find((a) => a.effect.target === f.ws);
    let landed = false;
    wsBack?.finished.then(() => { landed = true; dispatchEvent(new Event("resize")); }).catch(() => {});
  }, true);

  const gone = () => {
    const f = flip; flip = null;
    if (!f) return;
    // (closed by Back: the rest of the turn plays out first)
    if (f.closing) return Promise.all(f.anims.map((a) => a.finished)).then(() => settle(f)).catch(() => settle(f));
    // closed by Esc or the browser's back: the Work sheet turns back in on its own
    f.anims.forEach((a) => a.cancel());
    const back = f.anims = f.back(0);
    Promise.all(back.map((a) => a.finished)).then(() => settle(f)).catch(() => settle(f));
  };

  let seen = null, last = [];
  new MutationObserver(() => {
    // (it runs at every change to the page, hundreds while a case study is drawn: the readers' styles are asked for
    // only when a reader has come or gone, as asking forces the browser to work out the whole page's styles mid-turn)
    const all = [...document.querySelectorAll("[data-modal-scroll]")];
    if (all.length === last.length && all.every((x, i) => x === last[i])) return;
    last = all;
    // (the app keeps a second reader for phones, not displayed on desktop)
    const ov = all.find((x) => getComputedStyle(x).display !== "none");
    if (ov && ov !== seen) { seen = ov; open(ov); }
    else if (!ov && seen) { seen = null; gone(); }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
