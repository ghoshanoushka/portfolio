// Anoushka's project section nav, in the case study reader: the sections of the case study, the one being read in
// blue, following the scroll; picking one scrolls to it. Desktop only, as on her site. It sits outside the app (the app
// draws the sections as <section id="reader-block-…">), so the app isn't changed.
// A stepper: dots joined by a line, like Guided Setup's steps; read sections filled, the current one a ring.
(() => {
  const ACCENT = "#3462BA", INK = "#666", FONT = `"General Sans", "Inter Tight", ui-sans-serif, system-ui, sans-serif`;
  const EASE = "cubic-bezier(.22, 1, .36, 1)";
  const look = "stepper";
  // (the work cards' thumbnail look, for media/stamp.html: kept from ?thumb=live|still|duotone|type|plain)
  try { const t = new URLSearchParams(location.search).get("thumb"); if (t) localStorage.setItem("an-thumb", t); } catch (e) {}

  // (the app owns <body> and redraws it after loading, so the nav and its style live in their own box, put back if removed)
  const box = document.createElement("div");
  box.innerHTML = `<style>
    /* A case study's details (Role, Timeline, Skills): the label in the serif, each item on its own line beneath it */
    [data-modal-scroll] dl[class*="border-y"] > div { gap: 8px; }
    [data-modal-scroll] dl[class*="border-y"] dt { font-family: "Redaction 10", "Iowan Old Style", Georgia, serif; font-size: 18px; line-height: 1.2;
      letter-spacing: -0.01em; color: #121212; }
    [data-modal-scroll] dl[class*="border-y"] dd { font-weight: 400; white-space: pre-line; color: #4d4d4a; line-height: 1.55; }
    /* Work list rows: the title sits right under its meta line, both at the top of the row (the app spread them apart) */
    div.flex.flex-col.justify-between.items-start.min-w-0.flex-1 { justify-content: flex-start; }
    .an-nav { position: fixed; z-index: 2147483000; font: 13.5px/1.3 ${FONT}; letter-spacing: -0.005em;
      opacity: 0; pointer-events: none; transition: opacity .3s; }
    .an-nav.on { opacity: 1; pointer-events: auto; }
    .an-nav button { font: inherit; letter-spacing: inherit; border: 0; background: none; padding: 0; color: inherit; cursor: pointer; }
    .an-paper, .an-nav button.an-paper { background-color: rgb(250, 249, 246); border: 1px solid rgba(18, 18, 18, .12); border-radius: 2px;
      box-shadow: 0 12px 30px rgba(6, 8, 12, .26), 0 2px 8px rgba(6, 8, 12, .12); }
    @media (max-width: 1023px) { .an-nav { display: none; } }

    /* the sections, listed on paper */
    .an-list { display: flex; flex-direction: column; gap: 2px; padding: 12px 0; position: relative; }
    .an-list button { text-align: left; padding: 5px 20px 5px 18px; color: ${INK}; transition: color .2s; white-space: nowrap; }
    .an-list button:hover { color: #121212; }
    .an-list button[data-active] { color: ${ACCENT}; font-weight: 500; }
    .an-list .an-bar { position: absolute; left: -1px; width: 2px; background: ${ACCENT}; transition: top .35s ${EASE}, height .35s ${EASE}; }

    /* stepper: dots joined by a line, like Guided Setup's steps: read ones filled, the current one a ring, the rest hollow */
    /* (halfway down the page, just its dots and labels on the paper: the case study is a full page now, page-flip.js) */
    .an-stepper { top: 50%; translate: 0 -50%; width: max-content; max-width: 184px; }
    .an-stepper .an-list { padding: 14px 0; gap: 0; }
    .an-stepper .an-list button { position: relative; padding: 6px 18px 6px 36px; white-space: normal; }
    .an-stepper .an-list button::before { content: ""; position: absolute; left: 16px; top: 11px; width: 8px; height: 8px; border-radius: 50%;
      background: rgb(249, 245, 238); box-shadow: inset 0 0 0 1.5px rgba(18, 18, 18, .25); transition: background-color .25s, box-shadow .25s, transform .25s; z-index: 1; }
    .an-stepper .an-list button[data-done]::before { background: ${ACCENT}; box-shadow: none; }
    .an-stepper .an-list button[data-active]::before { background: rgb(249, 245, 238); box-shadow: inset 0 0 0 2.5px ${ACCENT}; transform: scale(1.3); }
    .an-stepper .an-line { position: absolute; left: 19.5px; width: 1px; background: rgba(18, 18, 18, .15); }
    .an-stepper .an-line b { position: absolute; left: 0; top: 0; width: 1px; background: ${ACCENT}; transition: height .35s ${EASE}; }
    .an-stepper .an-bar { display: none; }

    /* stills drawn at her pages' size sit centred on a light backdrop, like her figure boxes */
    div:has(> img[src*="#w="]) { background: rgba(18, 22, 27, .045); padding: 28px 20px; }
    iframe[src*="pick="] { background: transparent !important; color-scheme: light; }
    /* a work card's live stamp is only a picture: clicks go to the card */
    iframe[src*="stamp.html"] { pointer-events: none; background: transparent !important; color-scheme: light; }
    /* on hover the stamp stays put (no zoom, no fade to a still): it turns to full colour itself, still playing */
    iframe[src*="stamp.html"] { opacity: 1 !important; scale: none !important; transform: none !important; }
    iframe[src*="stamp.html"] + img { display: none !important; }
    img[src*="#w="] { box-shadow: 0 1px 2px rgba(18, 22, 27, .06), 0 6px 20px rgba(18, 22, 27, .08); }
    /* the reader's Back, TL;DR / Full story and Ask AI sit in the margins beside the sheet when there's room,
       instead of on its edges (the bar is the 1040px row the sheet uses) */
    @media (min-width: 1440px) {
      div:has(> div[class*="max-w-[1040px]"][class*="justify-between"]) { padding-left: 0 !important; padding-right: 0 !important; }
      div[class*="max-w-[1040px]"][class*="justify-between"] { max-width: none; padding: 0 24px 0 var(--an-back-left, 24px); align-items: flex-start; }
      div[class*="max-w-[1040px]"][class*="justify-between"] > div:last-child { flex-direction: column; align-items: flex-end; gap: 10px; }
      div[class*="max-w-[1040px]"][class*="justify-between"] div[class*="rounded-full"][class*="p-1"] > button { padding: 0 14px; }
      /* (and the sheet's top edge lines up with their tops, the bar's pt-11) */
      #inplace-casestudy-content { padding-top: 44px !important; }
    }
    /* with Tino's pane open (the reader makes room for it) the buttons above the sheet are icons only: Back keeps its
       chevron, Ask Tino its sparkle, TL;DR and Full story turn into Lucide zap and book-open; their titles still say what they are */
    @media (min-width: 1024px) {
      /* and they stand in the margins beside the sheet, the switch and Ask Tino stacked on the right, so the
         case study never scrolls under them */
      [data-modal-scroll][class*="lg:pr-[430px]"] div:has(> div[class*="max-w-[1040px]"][class*="justify-between"]) { padding-left: 0 !important; padding-right: 0 !important; }
      [data-modal-scroll][class*="lg:pr-[430px]"] div[class*="max-w-[1040px]"][class*="justify-between"] { max-width: none; padding: 0 24px !important; align-items: flex-start; }
      [data-modal-scroll][class*="lg:pr-[430px]"] div[class*="max-w-[1040px]"][class*="justify-between"] > div:last-child { flex-direction: column; align-items: center; gap: 10px; }
      [data-modal-scroll][class*="lg:pr-[430px]"] div[class*="max-w-[1040px]"][class*="justify-between"] div[class*="rounded-full"][class*="p-1"] { flex-direction: column; }
      /* (the sheet's top edge lines up with the tops of Back and the switch: the bar's own top padding, pt-11) */
      [data-modal-scroll][class*="lg:pr-[430px]"] #inplace-casestudy-content { padding-top: 44px !important; }
      /* Opening or closing Tino, the sheet eases up or down with his pane (300ms, the app's curve), and the buttons
         fade in where they now stand once the pane has slid, instead of jumping there (data-tw: Tino has been open, so a project opening
         doesn't fade its buttons) */
      #inplace-casestudy-content { transition: padding-top .3s cubic-bezier(0.22,1,0.36,1); }
      [data-modal-scroll][class*="lg:pr-[430px]"] div[class*="max-w-[1040px]"][class*="justify-between"] > * { animation: tw-in .5s ease-out both; }
      [data-modal-scroll][data-tw]:not([class*="lg:pr-[430px]"]) div[class*="max-w-[1040px]"][class*="justify-between"] > * { animation: tw-out .5s ease-out both; }
      /* (no growing or shrinking: they're hidden while the pane slides, then fade in at their new size) */
      @keyframes tw-in { 0%, 55% { opacity: 0; } }
      @keyframes tw-out { 0%, 55% { opacity: 0; } }
      [data-modal-scroll][class*="lg:pr-[430px]"] button[title^="Back to work"] { width: 40px; padding: 0; justify-content: center; }
      [data-modal-scroll][class*="lg:pr-[430px]"] button[title^="Back to work"] > span,
      [data-modal-scroll][class*="lg:pr-[430px]"] button[title="Ask Tino about this project"] > span.whitespace-nowrap { display: none; }
      [data-modal-scroll][class*="lg:pr-[430px]"] button[title="Ask Tino about this project"] { width: 44px; padding: 0; justify-content: center; }
      [data-modal-scroll][class*="lg:pr-[430px]"] :is(button[title="TL;DR"], button[title="Full story"]) { width: 40px; padding: 0 !important; font-size: 0 !important; display: inline-flex; align-items: center; justify-content: center; }
      [data-modal-scroll][class*="lg:pr-[430px]"] :is(button[title="TL;DR"], button[title="Full story"])::after {
        content: ""; position: relative; width: 16px; height: 16px; background: currentColor;
        -webkit-mask: var(--ic) center / contain no-repeat; mask: var(--ic) center / contain no-repeat;
      }
      [data-modal-scroll][class*="lg:pr-[430px]"] button[title="TL;DR"] { --ic: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z'/%3E%3C/svg%3E"); }
      [data-modal-scroll][class*="lg:pr-[430px]"] button[title="Full story"] { --ic: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 7v14'/%3E%3Cpath d='M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'/%3E%3C/svg%3E"); }
    }
  </style>`;

  // (her section names, as in her page's contents; nothing is listed until they've loaded, so a heading never stands
  // in for a name; subsections aren't listed)
  const names = {}, subs = new Set(), play = new Set();
  let loaded = false;
  fetch("/api/projects").then((r) => r.json()).then((d) => (d.projects || []).forEach((p) => {
    // (a playground project is short: no nav)
    if (p.kind === "play") play.add(p.slug);
    [...(p.blocks || []), ...(p.quickBlocks || [])].forEach((b) => {
      // (projects share section ids like "problem", so names are kept per project)
      if (b.id) names[p.slug + "/" + b.id] = b.navLabel || "";
      if (b.navSub) subs.add(p.slug + "/" + b.id);
    });
  }))
    .catch(() => {}).finally(() => { loaded = true; key = ""; build(); });
  const idOf = (sec) => new URLSearchParams(location.search).get("project") + "/" + sec.id.replace("reader-block-", "");
  const label = (sec) => (loaded ? names[idOf(sec)] || "" : "");

  const el = (tag, cls, html) => Object.assign(document.createElement(tag), cls ? { className: cls } : {}, html ? { innerHTML: html } : {});
  const nav = el("nav", "an-nav an-" + look);
  nav.setAttribute("aria-label", "Sections");
  box.append(nav);
  const attach = () => { if (!box.isConnected) document.documentElement.append(box); };
  attach();
  let sections = [], scroller = null, key = "", at = -1;

  const scrollerOf = (e) => { for (let x = e.parentElement; x; x = x.parentElement) if (x.scrollHeight > x.clientHeight + 20 && /auto|scroll/.test(getComputedStyle(x).overflowY)) return x; return null; };
  const top = (sec) => sec.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
  const go = (k) => { if (sections[k]) scroller.scrollTo({ top: top(sections[k]) - 24, behavior: "smooth" }); };
  const sheetOf = () => sections[0]?.closest("article")?.closest('[class*="rounded-[2px]"]');
  const CHEV = (d) => `<svg viewBox="0 0 16 16"><path d="${d}"/></svg>`;

  // the sections, listed on paper
  const list = () => {
    const wrap = el("div", "an-list"), bar = el("span", "an-bar");
    wrap.append(bar, ...sections.map((s, k) => { const b = el("button"); b.type = "button"; b.textContent = label(s); b.onclick = () => go(k); return b; }));
    return { wrap, bar, buttons: () => [...wrap.querySelectorAll("button")], update: (i) => { const bs = wrap.querySelectorAll("button");
      bs.forEach((b, k) => { b.toggleAttribute("data-active", k === i); b.toggleAttribute("data-done", k < i);
        if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      if (bs[i]) Object.assign(bar.style, { top: bs[i].offsetTop + "px", height: bs[i].offsetHeight + "px" }); } };
  };
  // draws the list, marks section i, and sits beside the sheet (place returns false when there's no room)
  const LOOKS = {
    stepper() {
      const l = list();
      const line = el("span", "an-line"), fill = el("b"); line.append(fill); l.wrap.prepend(line); nav.append(l.wrap);
      const dotY = (b) => b.offsetTop + 15;
      return { update: (i) => { l.update(i); const bs = l.buttons(); if (!bs.length) return;
          Object.assign(line.style, { top: dotY(bs[0]) + "px", height: dotY(bs[bs.length - 1]) - dotY(bs[0]) + "px" });
          fill.style.height = dotY(bs[i]) - dotY(bs[0]) + "px"; },
        place: (r) => { const w = nav.offsetWidth; if (r.left - 28 < Math.min(w, 140)) return false; nav.style.right = innerWidth - r.left + 12 + "px"; nav.style.left = "auto"; return true; } };
    },
  };
  let view = null;

  // (Back, in the bar above, lines up with the nav's left edge)
  const place = () => {
    // (measured from the layout, not the screen: while a case study turns in (page-flip.js) the sheet and the nav are
    // mid-turn, but their column and the nav's own position don't move)
    const sh = sheetOf(), ok = !!(sh && view && view.place(sh.parentElement.getBoundingClientRect()));
    if (ok) document.documentElement.style.setProperty("--an-back-left", Math.round(innerWidth - parseFloat(nav.style.right) - nav.offsetWidth) + "px");
    else document.documentElement.style.removeProperty("--an-back-left");
    return ok;
  };
  addEventListener("resize", () => nav.classList.toggle("on", place()));

  const mark = () => {
    if (!scroller || !view) return;
    const line = scroller.scrollTop + scroller.clientHeight * .35;
    let i = 0;
    sections.forEach((s, k) => { if (top(s) <= line) i = k; });
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) i = sections.length - 1;
    if (i !== at) { at = i; view.update(i); }
  };

  const sheetWatch = new ResizeObserver(() => nav.classList.toggle("on", !!scroller && place()));
  const build = () => {
    attach();
    const found = play.has(new URLSearchParams(location.search).get("project")) ? []
      : [...document.querySelectorAll('section[id^="reader-block-"]')].filter((s) => s.offsetParent && label(s) && !subs.has(idOf(s)));
    const k = found.map((s) => s.id + ":" + label(s)).join("|");
    if (k === key) return;
    key = k;
    scroller?.removeEventListener("scroll", mark);
    sections = found;
    scroller = found.length > 1 ? scrollerOf(found[0]) : null;
    nav.replaceChildren(); nav.className = "an-nav an-" + look; at = -1; view = null;
    if (scroller) { view = LOOKS[look](); scroller.addEventListener("scroll", mark, { passive: true }); mark(); }
    // (the sheet moves and narrows when Ask Tino's drawer opens: the nav follows it, and steps away if there's no room)
    sheetWatch.disconnect();
    if (sheetOf()) sheetWatch.observe(sheetOf());
    nav.classList.toggle("on", !!scroller && place());
  };
  // (once a frame at most, however many changes came in it; and not while a case study turns in or out (page-flip.js),
  // as reading the sections' layout then stalled the turn: it runs again just after)
  let due = 0;
  const kick = () => { due ||= requestAnimationFrame(() => {
    due = 0;
    if (document.querySelector(".pf-flip")) { setTimeout(kick, 120); return; }
    build();
  }); };
  new MutationObserver(kick).observe(document.documentElement, { childList: true, subtree: true });

  // a work card under the pointer tells its stamp, which turns to full colour (media/stamp.html)
  let hovered = null;
  const stampOf = (card) => card?.querySelector('iframe[src*="stamp.html"]')?.contentWindow;
  addEventListener("pointerover", (e) => {
    const card = e.target.closest?.('[role="button"]');
    const next = stampOf(card) ? card : null;
    if (next === hovered) return;
    stampOf(hovered)?.postMessage({ stampHover: false }, "*");
    stampOf(next)?.postMessage({ stampHover: true }, "*");
    hovered = next;
  });

  // live figures from her pages report their height; size their frame to it (dropping the first guess's cap)
  addEventListener("message", (e) => {
    const h = e.data && e.data.onlyHeight;
    if (!h) return;
    const f = [...document.querySelectorAll("iframe")].find((f) => f.contentWindow === e.source);
    if (f) { f.dataset.live = f.getAttribute("src"); Object.assign(f.style, { aspectRatio: "auto", maxHeight: "none", height: h + "px" }); }
  });

  // Phones: under 520px a part takes her page's phone layout (only.js), so it's taller than w/ar says, by an amount that
  // depends on its width, and the page grew under you as each part loaded. Each part's height at every width from 240px
  // (media/picks/phone.json, from content/tools/fit-picks.mjs) sizes its frame from the start, until the part itself
  // says. Its type scales with the width, so the heights don't reduce to a rule: 28 KB, fetched only on narrow screens.
  let PHONE = {};
  const pickName = (src) => decodeURIComponent(src).replace(/^.*\/projects\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
  // (the reader reuses a frame for the other layout by changing its address, so "it has said" is for one address)
  const fit = (f) => {
    const src = f.dataset.parked || f.getAttribute("src") || "";
    if (f.dataset.live === src) return;
    const steps = PHONE[pickName(src)], w = Math.round(f.getBoundingClientRect().width);
    if (!steps || !w) return;
    let h = null;
    for (const [from, at] of steps) if (w >= from) h = at;
    if (w < 520 && h) { f.dataset.ph = 1; Object.assign(f.style, { aspectRatio: "auto", maxHeight: "none", height: h + "px" }); }
    // (turned to landscape before it loaded: back to w/ar, which is right from 520px up)
    else if (f.dataset.ph) {
      delete f.dataset.ph;
      const ar = +(src.match(/[?&]ar=([\d.]+)/) || [])[1] || 1.6, cap = +(src.match(/[?&]w=(\d+)/) || [])[1];
      Object.assign(f.style, { height: "auto", aspectRatio: String(ar), maxHeight: cap ? Math.round(cap / ar) + "px" : "none" });
    }
  };
  const sized = new ResizeObserver((es) => es.forEach((e) => fit(e.target)));
  const narrow = matchMedia("(max-width: 1023px)");
  const load = () => {
    if (!narrow.matches || load.done) return; load.done = true;
    fetch("/media/picks/phone.json?v=1").then((r) => r.json()).then((t) => { PHONE = t; document.querySelectorAll("iframe[data-ro]").forEach(fit); }).catch(() => {});
  };
  narrow.addEventListener("change", load); load();
  const watch = () => document.querySelectorAll('iframe[src*="pick="]:not([data-ro]), iframe[data-parked*="pick="]:not([data-ro])').forEach((f) => { f.dataset.ro = 1; sized.observe(f); });
  new MutationObserver((ms) => { watch(); ms.forEach((m) => m.type === "attributes" && m.target.dataset.ro && fit(m.target)); })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  watch();
})();

// The playground canvas repeats every card around its endless board, so only the moving phones in view play
(() => {
  const seen = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { rootMargin: "200px" });
  const watch = () => document.querySelectorAll('video[src*="-live.mp4"]:not([data-seen])').forEach((v) => { v.dataset.seen = 1; v.pause(); seen.observe(v); });
  new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
  watch();
})();

// Playground preview: the videos with a soundtrack get a sound button (they start muted, as autoplay needs), and every
// project video gets an Expand button beside it that plays the video full screen, with controls
(() => {
  const PLAY = /\/(images\/play\/[a-z]+|media\/fun\/[a-z]+\/[a-z]+)\.mp4(\?|$)/;
  const HAS_SOUND = /\/(images\/play\/(ctrlz|bumpy|somnia)|media\/fun\/(candle\/candle|tower\/tower|floe\/floe))\.mp4(\?|$)/;
  // Lucide volume-x and volume-2
  const OFF = '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>';
  // Lucide maximize-2
  const EXP = '<path d="M15 3h6v6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/><path d="M9 21H3v-6"/>';
  const ON = '<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>';
  const st = document.createElement("style");
  // (the button sits just above the frame's top-right corner, quiet like "Back to playground", so it never covers the
  // game; .snd.on-video is the old overlay, only for a video with no frame around it)
  st.textContent = `.snd{position:absolute;right:0;bottom:calc(100% + 10px);z-index:5;display:flex;align-items:center;gap:6px;padding:4px 0;border:0;
    background:none;color:rgba(18,22,27,.55);font:500 11px/1 var(--font-sans,system-ui);letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:color .2s}
    .snd:hover{color:#12161B}.snd svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    .snd.snd-icon{justify-content:center;min-width:32px;min-height:32px;padding:0}.snd.snd-icon svg{width:16px;height:16px;stroke-width:1.5}
    @media (max-width:640px){.snd.snd-icon{min-width:44px;min-height:44px}}
    .snd.on-video{right:12px;bottom:12px;height:32px;padding:0 12px 0 10px;border-radius:999px;background:rgba(18,22,27,.72);color:#fff;font-size:12px;letter-spacing:.01em;text-transform:none;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
    .snd.on-video.snd-icon{width:32px;padding:0}`;
  document.head.append(st);
  const sync = (v, b) => {
    const show = HAS_SOUND.test(v.currentSrc || v.src);
    b.hidden = !show;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${v.muted ? OFF : ON}</svg>${v.muted ? "Sound off" : "Sound on"}`;
    b.setAttribute("aria-label", v.muted ? "Turn sound on" : "Turn sound off");
  };
  const add = (v) => {
    if (v.dataset.snd || !v.loop || /-live\.mp4/.test(v.src)) return;
    v.dataset.snd = 1;
    const box = v.parentElement; if (!box) return;
    // above the white frame: the first wrapper out from the video that doesn't clip
    let holder = box.parentElement;
    for (let k = 0; holder && k < 4 && getComputedStyle(holder).overflow !== "visible"; k++) holder = holder.parentElement;
    const over = !holder || getComputedStyle(holder).overflow !== "visible";
    if (over) holder = box;
    if (getComputedStyle(holder).position === "static") holder.style.position = "relative";
    const b = document.createElement("button"); b.type = "button"; b.className = over ? "snd on-video" : "snd"; b._v = v;
    b.addEventListener("click", (e) => { e.stopPropagation(); v.muted = !v.muted; if (!v.muted) v.play().catch(() => {}); sync(v, b); });
    ["loadstart", "volumechange"].forEach((ev) => v.addEventListener(ev, () => { if (ev === "loadstart") v.muted = true; sync(v, b); }));
    const e = document.createElement("button"); e.type = "button"; e.className = b.className; e._v = v;
    e.classList.add("snd-icon");
    e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${EXP}</svg>`; e.setAttribute("aria-label", "Play the video full screen"); e.title = "Play full screen";
    e.addEventListener("click", (ev) => {
      ev.stopPropagation(); v.controls = true; v.play().catch(() => {});
      const go = v.requestFullscreen || v.webkitRequestFullscreen;
      if (go) go.call(v).catch?.(() => { v.controls = false; }); else v.webkitEnterFullscreen?.();   // (iPhone: its own player)
    });
    const back = () => { if (!(document.fullscreenElement || document.webkitFullscreenElement)) v.controls = false; };
    ["fullscreenchange", "webkitfullscreenchange"].forEach((n) => v.addEventListener(n, back));
    v.addEventListener("webkitendfullscreen", () => { v.controls = false; v.play().catch(() => {}); });
    holder.append(e, b); sync(v, b);
    // Expand sits on the same line, just left of the sound button (or in its place when the video has no sound)
    const pair = () => { e.style.top = b.style.top; e.style.bottom = b.style.bottom; e.style.right = b.hidden ? "" : b.offsetWidth + 18 + "px"; };
    new MutationObserver(pair).observe(b, { attributes: true, attributeFilter: ["style", "hidden"] });
    pair();
    // on the same line as "Back to playground" (still over the frame's right edge); if that link is far above the
    // frame, the button goes under the video on the right instead
    const align = () => {
      if (over || !b.isConnected) return;
      const back = [...document.querySelectorAll("button")].find((e) => e.textContent.trim() === "←Back to playground" && e.offsetParent);
      if (!back) return;
      const br = back.getBoundingClientRect(), hr = holder.getBoundingClientRect();
      const top = br.top + br.height / 2 - hr.top - b.offsetHeight / 2;
      Object.assign(b.style, top > -60 ? { top: top + "px", bottom: "auto" } : { top: "calc(100% + 10px)", bottom: "auto" });
    };
    addEventListener("resize", align); v.addEventListener("loadstart", () => setTimeout(align, 50));
    [0, 300, 800, 1500].forEach((t) => setTimeout(align, t));
  };
  const scan = () => {
    document.querySelectorAll(".snd").forEach((b) => b._v && !b._v.isConnected && b.remove());   // (its video was swapped out)
    document.querySelectorAll("video").forEach((v) => PLAY.test(v.getAttribute("src") || "") && add(v));
  };
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
  scan();
})();

// Embedded frames from her pages: a hidden copy (the reader keeps one for another layout) never loads, and the heavy
// 3D Coverflow prototype waits until the window has finished opening. Two live copies of that WebGL scene loading
// during the open animation made it stutter and could crash the tab.
(() => {
  const HEAVY = /coverflow\.html/;
  const park = (f) => { if (f.dataset.parked) return; f.dataset.parked = f.getAttribute("src"); f.setAttribute("src", "about:blank"); };
  const wake = (f) => { const s = f.dataset.parked; if (!s) return; delete f.dataset.parked; f.setAttribute("src", s); };
  // (while a case study's page turns in or out (page-flip.js) the frames in view wait for it to land: three whole
  // pages loading mid-turn made it stutter; their pictures stand in meanwhile)
  const turning = () => !!document.querySelector(".pf-flip, html.pf-wait");
  const soon = (f) => turning() ? setTimeout(() => soon(f), 120) : f.isConnected && f.getBoundingClientRect().width && wake(f);
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.boundingClientRect.width === 0) park(e.target);
    else if (e.isIntersecting) soon(e.target);
  }), { rootMargin: "800px" });
  const watch = () => document.querySelectorAll('iframe[src*="pick="]:not([data-io])').forEach((f) => {
    f.dataset.io = 1;
    if (HEAVY.test(f.getAttribute("src") || "")) { park(f); setTimeout(() => io.observe(f), 900); } else io.observe(f);
  });
  new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
  watch();
})();

// The visual diary's film strips pause on hover. A tap on a phone leaves the strip "hovered" until the next tap
// elsewhere, so it stayed frozen: on touch screens a strip pauses while a finger is on it, or while one of its photos
// is tapped open in colour.
(() => {
  const css = document.createElement("style");
  css.textContent = "@media (hover: none){.visual-diary-marquee-left:hover:not(:active):not([style*=paused]),.visual-diary-marquee-right:hover:not(:active):not([style*=paused]),.visual-diary-marquee-left-slow:hover:not(:active):not([style*=paused]){animation-play-state:running!important}}";
  document.head.append(css);
})();

// Case study parts (iframes of projects/<slug>.html?pick=...) each load a whole page, so a fast scroll outran them and
// left gaps. On desktop each frame shows a picture of itself (content/tools/bake-picks.mjs) until its live part has
// loaded; the two look the same, so the swap doesn't show.
(() => {
  if (!matchMedia("(min-width: 1024px)").matches) return;
  const name = (src) => decodeURIComponent(src).replace(/^.*\/projects\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
  fetch("/media/picks/index.json?v=1").then((r) => r.json()).then((list) => {
    const have = new Set(list);
    const cover = (f) => {
      // (the reader reuses a frame for the other layout by changing its address: a new address wins over a parked one)
      const cur = f.getAttribute("src") || "";
      if (/pick=/.test(cur) && f.dataset.parked && f.dataset.parked !== cur) delete f.dataset.parked;
      const src = /pick=/.test(cur) ? cur : f.dataset.parked || "";
      if (f.dataset.pk === src || !/pick=/.test(src)) return;
      f.style.removeProperty("background");
      f.dataset.pk = src;
      const n = name(src);
      if (!have.has(n)) return;
      try { if (f.contentDocument?.readyState === "complete" && /pick=/.test(f.contentWindow.location.href)) return; } catch (e) {}
      const url = `/media/picks/${n}.webp?v=1`;
      const im = new Image(); im.fetchPriority = "high"; im.src = url;
      // (at its own proportions, from the left: the live part is drawn w= px wide from the frame's left edge whatever
      // the frame's width, so a picture stretched to a narrower frame than it was taken in jumped when it went)
      f.style.setProperty("background", `url("${url}") 0 0 / auto 100% no-repeat`, "important");
      // (the live part says when it's ready to fade in, content/only.js: the picture goes then, so the two never
      // show at once; the load is only a late fallback)
      const done = () => { if ((f.getAttribute("src") || "") === src) setTimeout(() => f.style.removeProperty("background"), 3000); };
      f.addEventListener("load", done);
      // (the live part loads only once it's within about a screen of view, so ten whole pages don't all load at once)
      if (!f.dataset.parked) { f.dataset.parked = src; f.setAttribute("src", "about:blank"); }
      f.dataset.near = 1;
    };
    addEventListener("message", (e) => {
      if (!e.data || !e.data.onlyReady) return;
      const f = [...document.querySelectorAll("iframe")].find((x) => x.contentWindow === e.source);
      if (f) f.style.removeProperty("background");
    });
    let ask = 0;
    // (not while a case study's page is turning in or out, content/page-flip.js: measuring the frames and starting
    // whole pages loading then made the turn stutter; their pictures stand in until it lands)
    const near = () => { ask = 0; if (document.querySelector(".pf-flip, html.pf-wait")) return; document.querySelectorAll("iframe[data-near][data-parked]").forEach((f) => {
      const r = f.getBoundingClientRect();
      if (!r.width || r.top > innerHeight + 1000 || r.bottom < -1000) return;
      const s = f.dataset.parked; delete f.dataset.parked; f.setAttribute("src", s);
    }); };
    const soon = () => { ask ||= requestAnimationFrame(near); };
    addEventListener("scroll", soon, { capture: true, passive: true });
    setInterval(soon, 500);
    const scan = () => document.querySelectorAll('iframe[src*="pick="], iframe[data-parked*="pick="]').forEach(cover);
    new MutationObserver(() => { scan(); soon(); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    scan(); soon();
  }).catch(() => {});
})();

// Blog stamp strips (content/blog/*/make.py): each stamp opens its picture large, in a faded stamp frame (translucent
// paper, perforated edge), and it sticks down and peels off like a real stamp: a fold line sweeps diagonally across;
// past the fold the stamp is turned back over itself (its paper back showing, lit at the fold), and the curl shades the
// part still stuck down. Sticking starts at the top-left corner; peeling starts at the bottom-right. Arrows (or ← →)
// stick the next one down on top of the last; a click outside, the ×, or Esc just fades it out.
(() => {
  const STRIPS = {
    "collages-strip": ["5343", "5344", "5346", "5349", "5353", "5354", "5360", "5361", "5362"],
    "butterflies-strip": ["5357", "5358", "5359"],
    // (the cover stamp at the top of Little treasures: one picture, so no arrows)
    "cover-stamp": ["5356"],
  };
  const svg = (d) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const PERF = "linear-gradient(#000 0 0) content-box,radial-gradient(circle 6.5px,#0000 96%,#000) -10px -10px/20px 20px";
  const css = document.createElement("style");
  css.textContent = `img[src*="-strip.png"],img[src*="cover-stamp.png"]{cursor:pointer}
.lb{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(8,12,28,.84);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .4s ease}
.lb.on{opacity:1}
.lb .stage{position:relative;width:var(--W);height:var(--W)}
.lb .st{position:absolute;inset:0;filter:drop-shadow(0 22px 30px rgba(0,0,0,.42))}
.lb .front,.lb .shade,.lb .flap{position:absolute;left:0;top:0;width:var(--W);height:var(--W);box-sizing:border-box}
.lb .front{margin:0;padding:22px}
.lb .front::before{content:"";position:absolute;inset:0;padding:14px;background:rgba(246,244,238,.4);-webkit-mask:${PERF};mask:${PERF}}
.lb .front img{position:relative;display:block;width:100%;height:100%;object-fit:cover}
.lb .shade{pointer-events:none}
.lb .flap{transform-origin:0 0;pointer-events:none}
.lb .flap::before{content:"";position:absolute;inset:0;padding:14px;background:#ECE6D8;-webkit-mask:${PERF};mask:${PERF}}
.lb .flap::after{content:"";position:absolute;inset:0;background:var(--lit)}
.lb button{position:absolute;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;transition:background .2s}
.lb button:hover{background:rgba(255,255,255,.24)}
.lb .x{top:20px;right:20px}.lb .p{left:20px;top:50%;margin-top:-22px}.lb .n{right:20px;top:50%;margin-top:-22px}`;
  document.head.append(css);
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)");
  // the square cut by the half-plane x + y <= c (keep = -1) or x + y >= c (keep = 1), as a clip-path polygon
  const half = (W, c, keep) => {
    const sq = [[0, 0], [W, 0], [W, W], [0, W]], out = [];
    const inside = (p) => keep * (p[0] + p[1] - c) >= 0;
    for (let i = 0; i < 4; i++) {
      const a = sq[i], b = sq[(i + 1) % 4];
      if (inside(a)) out.push(a);
      if (inside(a) !== inside(b)) { const t = (c - a[0] - a[1]) / (b[0] + b[1] - a[0] - a[1]); out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
    }
    return out.length < 3 ? "polygon(0 0,0 0,0 0)" : `polygon(${out.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(",")})`;
  };
  // fold at x + y = c: W = half lifted (folded corner to corner), 2W = flat on the page
  const pose = (st, c) => {
    const W = +st.dataset.w, f = c / Math.SQRT2, flat = c >= 2 * W - 0.5;
    st.querySelector(".front").style.clipPath = flat ? "none" : half(W, c, -1);
    const sh = st.querySelector(".shade"), fl = st.querySelector(".flap");
    sh.style.display = fl.style.display = flat ? "none" : "";
    if (flat) return;
    sh.style.clipPath = half(W, c, -1);
    sh.style.background = `linear-gradient(135deg,transparent ${f - 46}px,rgba(10,12,24,.34) ${f}px)`;
    fl.style.clipPath = half(W, c, 1);
    fl.style.transform = `matrix(0,-1,-1,0,${c},${c})`;     // mirrored across the fold
    fl.style.setProperty("--lit", `linear-gradient(135deg,rgba(255,255,255,.55) ${f}px,rgba(255,255,255,0) ${f + 34}px,rgba(0,0,0,0) ${f + 140}px,rgba(40,30,10,.14) ${f + 420}px)`);
  };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // stick on: from half lifted (LIFT) to flat, fading in as it touches down; peel off: the reverse, fading as it leaves
  // (fully turned over, the stamp would swing far off to the top left)
  const LIFT = 0.85;
  const run = (st, dir, ms) => new Promise((done) => {
    const W = +st.dataset.w, from = dir > 0 ? LIFT * W : 2 * W, to = dir > 0 ? 2 * W : LIFT * W;
    if (REDUCE.matches) { pose(st, 2 * W); st.style.opacity = dir > 0 ? 1 : 0; return done(); }
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      pose(st, from + (to - from) * ease(t));
      st.style.opacity = dir > 0 ? Math.min(1, t / 0.2) : Math.min(1, (1 - t) / 0.3);
      t < 1 ? requestAnimationFrame(tick) : done();
    };
    requestAnimationFrame(tick);
  });
  let box = null, list = [], at = 0, base = "", busy = false;
  const src = (i) => `${base}/full/${list[i]}.jpg`;
  const load = (u) => { const im = new Image(); im.src = u; return im.decode().catch(() => {}).then(() => u); };
  const STAMP = (w) => `<div class="st" data-w="${w}" style="opacity:0"><figure class="front"><img alt=""></figure><div class="shade"></div><div class="flap"></div></div>`;
  // the next stamp sticks down on top of the one showing, which is then cleared away underneath
  const step = async (d) => {
    if (busy || !box || list.length < 2) return; busy = true;
    at = (at + d + list.length) % list.length;
    const b = box, stage = b.querySelector(".stage"), old = stage.querySelector(".st:last-child");
    const u = await load(src(at)); if (box !== b) return (busy = false);
    stage.insertAdjacentHTML("beforeend", STAMP(old.dataset.w));
    const st = stage.lastElementChild; st.querySelector("img").src = u;
    await run(st, 1, 820); old.remove(); busy = false;
  };
  const close = async () => {
    if (!box || busy) return; busy = true; const b = box;
    b.classList.remove("on"); const g = b.querySelector(".stage"); g.style.transition = "opacity .4s ease"; g.style.opacity = 0;
    await new Promise((r) => setTimeout(r, 420)); box = null; b.remove(); busy = false;
  };
  const open = async (name, i, dir) => {
    list = STRIPS[name]; base = dir; at = i; busy = true;
    // (a whole number of perforations along each side)
    const w = Math.max(200, Math.floor(Math.min(innerWidth * 0.76, innerHeight * 0.8) / 20) * 20);
    box = document.createElement("div"); box.className = "lb"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    box.innerHTML = `<div class="stage" style="--W:${w}px">${STAMP(w)}</div>
      <button class="x" aria-label="Close">${svg('<path d="M18 6 6 18"/><path d="m6 6 12 12"/>')}</button>
      <button class="p" aria-label="Previous">${svg('<path d="m15 18-6-6 6-6"/>')}</button>
      <button class="n" aria-label="Next">${svg('<path d="m9 18 6-6-6-6"/>')}</button>`;
    box.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target.closest(".p")) step(-1); else if (e.target.closest(".n")) step(1); else if (!e.target.closest(".stage")) close();
    });
    if (list.length < 2) box.querySelectorAll(".p, .n").forEach((x) => x.remove());
    const b = box; document.body.append(b);
    b.querySelector("img").src = await load(src(at)); if (box !== b) return;
    b.classList.add("on"); await run(b.querySelector(".st"), 1, 950); busy = false;
  };
  document.addEventListener("click", (e) => {
    const img = e.target.closest && e.target.closest('img[src*="-strip.png"], img[src*="cover-stamp.png"]'); if (!img) return;
    const m = img.getAttribute("src").match(/^(.*)\/([\w-]+-strip|cover-stamp)\.png/); if (!m || !STRIPS[m[2]]) return;
    e.preventDefault(); e.stopPropagation();
    const r = img.getBoundingClientRect(), n = STRIPS[m[2]].length;
    open(m[2], Math.min(n - 1, Math.floor((e.clientX - r.left) / (r.width / n))), m[1]);
  }, true);
  document.addEventListener("keydown", (e) => {
    if (!box) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowLeft") step(-1); else if (e.key === "ArrowRight") step(1); else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
})();

// Blog rows: a picture beside the paragraph it belongs to, both centred on each other (stacked on a phone). The cover
// sits left of the first paragraph (the reader draws it above the text); a picture marked in ROW_RIGHT sits right of
// the paragraph before it (the reader draws it below). Each picture is copied into its paragraph's block and the
// original hidden.
(() => {
  const ROW_RIGHT = /\/images\/blog\/[^"]*\/penny\.png/;
  const css = document.createElement("style");
  css.textContent = `.bw{display:flex!important;flex-direction:row;align-items:center;gap:36px}.bw.right{flex-direction:row-reverse}
.bw>p{flex:1;min-width:0}
.bw-fig{flex:0 0 min(260px,40%);margin:0}.bw-fig img{display:block;width:100%;height:auto}
.bw-fig figcaption{margin-top:10px;text-align:center;font-size:12px;line-height:1.45;color:rgba(255,255,255,.62)}
@media (max-width:640px){.bw,.bw.right{flex-direction:column;align-items:stretch;gap:20px}.bw-fig{flex:none;width:100%;max-width:340px;margin:0 auto}}`;
  document.head.append(css);
  const place = (fig, block, right) => {
    const f = fig.cloneNode(true); f.className = "bw-fig";
    f.querySelectorAll("[class]").forEach((e) => e.removeAttribute("class"));
    block.classList.add("bw"); if (right) block.classList.add("right");
    block.prepend(f);
  };
  const rows = () => document.querySelectorAll('article img[src*="/images/blog/"]').forEach((img) => {
    if (img.closest(".bw-fig")) return;                          // (one of the copies placed here)
    const fig = img.closest("figure"), holder = fig?.parentElement;
    if (!holder || holder.dataset.bw) return;
    if (/\bmt-10\b/.test(holder.className)) {                   // the cover: beside the first paragraph after it
      const p = [...img.closest("article").querySelectorAll("p")]
        .find((x) => holder.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING && x.textContent.trim().length > 80);
      if (!p) return;
      holder.dataset.bw = 1; holder.style.display = "none"; place(fig, p.parentElement, false);
    } else if (ROW_RIGHT.test(img.getAttribute("src"))) {      // beside the paragraph before it
      const block = holder.previousElementSibling;
      if (!block || !block.querySelector("p")) return;
      holder.dataset.bw = 1; holder.style.display = "none"; place(fig, block, true);
    }
  });
  new MutationObserver(rows).observe(document.documentElement, { childList: true, subtree: true });
  rows();
})();

// The blue Blog sheet gets the Work sheet's rough paper edge: its colour and grain move to a layer behind the content
// with the site's #deckle-paper-filter on it (text and binder holes stay crisp), and the frame's square shadow and
// clipping give way to a drop shadow that follows the rough edge.
(() => {
  const SHEET = '[class*="border-[#0A2252]/40"]';
  const css = document.createElement("style");
  css.textContent = `${SHEET}.dk{background:transparent!important;border-color:transparent!important;overflow:visible!important}
.dk-paper{position:absolute;inset:0;z-index:0;pointer-events:none;filter:url(#deckle-paper-filter);border-radius:2px}
.dk-frame{overflow:visible!important;box-shadow:none!important;filter:drop-shadow(3px 6px 7px rgba(18,22,27,.06)) drop-shadow(1px 2px 2px rgba(18,22,27,.04))}`;
  document.head.append(css);
  const go = () => document.querySelectorAll(`${SHEET}:not(.dk)`).forEach((s) => {
    const cs = getComputedStyle(s), paper = document.createElement("div");
    paper.className = "dk-paper";
    Object.assign(paper.style, { backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage, backgroundSize: cs.backgroundSize,
      backgroundRepeat: cs.backgroundRepeat, backgroundBlendMode: cs.backgroundBlendMode });
    s.classList.add("dk"); s.prepend(paper);
    if (/overflow-hidden/.test(s.parentElement?.className || "")) s.parentElement.classList.add("dk-frame");
  });
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
  go();
})();

// While Coverflow's prototype, or any expanded figure, is out full screen (its frame marks the page html.cz-out), the reader's Back and
// Ask Tino buttons step aside, and come back when it shrinks into the page
(() => {
  const css = document.createElement("style");
  // (the case study's section list steps aside too, so nothing sits on top of the prototype, and so does the TL;DR /
  // Full story bar: on a phone it's faded out while you scroll but still on top, and took taps meant for the Close below)
  css.textContent = ".cz-aside{opacity:0!important;pointer-events:none!important;transition:opacity .2s}html.cz-out :is(.an-nav,div[class*='max-w-[1040px]'][class*='justify-between'],button[aria-label*='Tino' i],button[title*='Tino' i]){opacity:0!important;pointer-events:none!important}html.cz-out div.fixed.top-0.pointer-events-none:has(button[aria-label='Full story']){visibility:hidden!important}";
  document.head.append(css);
  const floating = () => [...document.querySelectorAll("button.pointer-events-auto.rounded-full")]
    .filter((b) => /^(Back|Ask Tino)$/.test(b.textContent.trim()));
  new MutationObserver(() => {
    const out = document.documentElement.classList.contains("cz-out");
    floating().forEach((b) => b.classList.toggle("cz-aside", out));
    if (!out) document.querySelectorAll(".cz-aside").forEach((b) => b.classList.remove("cz-aside"));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
})();

// Once Tino's pane has opened over a project (the reader takes lg:pr-[430px]), the reader is marked data-tw, so its
// buttons fade back into place when he closes (side-nav css); a project opening without him doesn't fade them
new MutationObserver(() => {
  const m = document.querySelector("[data-modal-scroll]");
  if (m && !m.dataset.tw && m.className.includes("lg:pr-[430px]")) m.dataset.tw = "1";
}).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["class"] });

// On phones the landing note's Flip sits just above the card's top-right corner, on the sky, so it doesn't cover the
// stamp in that corner
(() => {
  const css = document.createElement("style");
  css.textContent = "@media (max-width:1023px){button[aria-label^='Flip card']{top:auto!important;bottom:calc(100% + 4px);right:-6px!important;color:rgba(255,255,255,.82)!important}}";
  document.head.append(css);
})();

// Ask Tino, straight from the page to Valentino's worker (no server in between, so it works on GitHub Pages). The
// app calls window.__askTino instead of POSTing to /api/ask (make-mine.py); this answers in the app's shape,
// { text, suggestions }. Tino keeps the conversation (his last few turns) for follow-up questions, and his links
// to her pages open them here.
(() => {
  const WORKER = "https://valentino.anoushka.workers.dev";
  const WORK = ["mensio", "deploy-design-system", "denials"];   // (AutoML is off the site for now: data.py HIDDEN)
  const PLAY = ["ctrlz", "bumpy", "coverflow", "somnia", "candle", "portfolio", "tower", "floe", "wishes"];
  const history = [];
  const link = (href) => {
    const slug = href.match(/^(?:\.\.\/|\/)?projects\/([a-z0-9-]+)\.html/)?.[1];
    if (WORK.includes(slug)) return `/work?project=${slug}`;
    if (PLAY.includes(slug)) return `/play?project=${slug}`;
    const photo = href.match(/^(?:\.\.\/|\/)?about\.html\?photo=([\w-]+)/)?.[1];   // a visual diary photo, opened on arrival
    if (photo) return `/about?photo=${photo}`;
    if (/^(?:\.\.\/|\/)?about\.html/.test(href)) return "/about";
    if (/^(?:\.\.\/|\/)?fun\.html/.test(href)) return "/play";
    if (/^(?:\.\.\/|\/)?(index\.html)?(#.*)?$/.test(href)) return "/";
    return href;
  };
  // When he can't answer (the worker is down, errs or takes over 20s), he says so and offers the same question again,
  // instead of the app's stock bio, which would read as his answer
  const failed = (query) => ({ ok: true, json: async () => ({
    text: "Tino couldn't reach his notes just now. Try again in a moment, or email Anoushka at [anoushkaghosh.official@gmail.com](mailto:anoushkaghosh.official@gmail.com).",
    suggestions: [query],
  }) });
  window.__askTino = async ({ query, contextSlug, selectedText }) => {
    const page = WORK.includes(contextSlug) || PLAY.includes(contextSlug) ? `projects/${contextSlug}.html` : "index.html";
    try {
      const r = await fetch(WORKER, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query, quote: selectedText || undefined, page, history: history.slice(-8) }),
        // (Safari before 16 has no AbortSignal.timeout: there, no time limit rather than every question failing)
        signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined,
      });
      if (!r.ok) return failed(query);
      const { reply, chips } = await r.json();
      if (!reply) return failed(query);
      const text = (reply || "").replace(/\]\(([^)\s]+)\)/g, (all, href) => { const h = link(href); return `](${h.startsWith("/") ? location.origin + h : h})`; });   // (the app reads a bare path as a domain)
      history.push({ role: "user", text: query }, { role: "assistant", text });
      return { ok: true, json: async () => ({ text, suggestions: Array.isArray(chips) ? chips : [] }) };
    } catch (e) {
      return failed(query);
    }
  };
})();

// On wide screens the Work and Blog sheets stay put (still running off the bottom of the screen, as before) and only
// their lists scroll inside the paper, so the sheets' edges, their headings and the "behind the scenes" log with its
// paper clip don't slide away as you scroll.
(() => {
  const css = document.createElement("style");
  css.textContent = `@media (min-width:1024px){
[data-ws~=scroll]{overflow:hidden!important;padding-bottom:0!important}
[data-ws~=scroll]>[data-ws~=fit]{height:calc(100vh - 48px)!important}
[data-ws~=scroll] [data-ws~=fit]{height:100%!important;min-height:0!important}
[data-ws~=scroll] [data-ws~=col]{display:flex!important;flex-direction:column}
[data-ws~=scroll] [data-ws~=list]{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
[data-ws~=scroll] [data-ws~=list]::-webkit-scrollbar{display:none}}`;
  document.head.append(css);
  const go = () => {
    const on = !new URLSearchParams(location.search).has("project");   // (not tied to /work: the note opens onto the Work sheet before the address changes)
    document.querySelectorAll("[data-ws~=scroll]").forEach((s) => { if (!on) delete s.dataset.ws; });
    if (!on) return;
    // (every Work sheet: the live page's, and the hidden copy the app photographs for the note's unfold; and the Blog
    // sheet, whose paper is a row beside its binder holes, so its parts keep their own layout and only get the height)
    [...document.querySelectorAll("h1,h2")].forEach((h) => {
      const name = h.textContent.trim(), work = name === "Work";
      if (!work && name !== "Blog") return;
      const head = work ? h.closest(".shrink-0") : h.parentElement, list = head?.nextElementSibling, box = head?.parentElement;
      const scroller = box?.closest('[class*="overflow-y-auto"]');
      if (!list || !scroller) return;
      // (data attributes, not classes: the app rewrites class names when it re-renders, e.g. as the Blog comes forward)
      const fit = work ? "fit col" : "fit", sc = work ? "scroll work" : "scroll";
      for (let e = box; e && e !== scroller; e = e.parentElement) if (e.dataset.ws !== fit) e.dataset.ws = fit;
      if (list.dataset.ws !== "list") list.dataset.ws = "list";
      if (scroller.dataset.ws !== sc) { scroller.dataset.ws = sc; scroller.scrollTop = 0; }
    });
  };
  new MutationObserver(go).observe(document.documentElement, { childList: true, subtree: true });
  go();
})();

// The Work sheet's paper clip. The log's own clip sits under the Work sheet, so on wide screens it's always hidden
// (from the first frame, so it never flashes in while the note opens) and this one takes its place over the sheet's top-left corner: the wire slides
// over the top edge and its back leg disappears behind the paper, so it grips the Work sheet, the studio log and
// the welcome note's stamp tucked under it. A click still goes to the original clip.
(() => {
  const css = document.createElement("style");
  css.textContent = `.wclip{position:absolute;width:80px;height:100px;pointer-events:none;display:none}
.wclip .hit{pointer-events:auto;cursor:pointer}
.wclip .stamp{transform-box:fill-box;transform-origin:50% 0;transform:rotate(-7deg);transition:transform .4s cubic-bezier(.3,1.5,.5,1)}
.wclip:has(.hit:hover) .stamp{transform:rotate(-2deg)}
@media (prefers-reduced-motion:reduce){.wclip .stamp{transition:none}}`;
  document.head.append(css);
  // the stamp is the welcome note's (make-mine.py swaps in the picture itself, so photos of the page include it)
  const STAMP = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAF0AAAB4CAYAAACQEP5GAAAAAXNSR0IArs4c6QAAAERlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAXaADAAQAAAABAAAAeAAAAADS74uYAAAz3klEQVR4Ae19e5BlR3lfn8e9d177mJ2ZfYx2V9pF7ycISZAgClMqjAwpHEJUSjAQYhLbSVQWoeKY4g9Y+IOU/3CMXQqFXSYB/ChjV6DKTiCUY5sYDAitEdIqK8FK2tU+tTs7M7uj2Zm5r3Py+33dX58+5547OytBFU65d+f09+6vv+7Tp0+fPudGp04+n0cmNmmCv1brB0kefXDL1Pb/ZZAuXDi7P8vyT0YmerDX7ZkkTY5lvd7Hpnfs/gL5J08e2T3WnPjVPDYP9bpdM9IaOZNF0a9PTs78OvmnT5+eHm1F/8ZE0Sd63b4xkXm22+59fHbP1b9P/sr8/O7l7srH8jz/+SiK4iRJz2Qm/sT09PbfBp4vLCxsyfqrH8n6+cMQbyVJvBTl5tcmZ3b9Z/DXoDeyOH/232d59uE8yzZnWdYxcf6plZXsP+3bt+8C+NHi+TO/GMXxR/v9bFduUBsT/deJZOTjY1NTJ+nD3NkTP2ei+ABsXJtEsYny+GON0fzTmzfPnid/af7sh/Io+g+dXmdXmqQmjuJHennn16amdov++bMn35c2mx9vt9euaTaaJk7iL+am+ZGtW7c+T/2L8+fuj9LoN9rtzo39Xo8xQLRRUNpIEJcYLvVn1jprb0Gwxo4cOdLKsvimvJe9jgGFU6bf701D8M0nTpzYhgqlSWvkVXmcvylHVXIU0Ol2JqMse8PK+RNXgR+DshcBe0sOZj9H0I2ZbY027p4/eXL3gQMH4m6U3dFopLcjKDHkTZ73Z6Ko//qluZPXUtiY3u1JlNyFALf6WZ8+TMDju8+ff+Fmcs+ceeFmuH0POsUE+ahRM4mTu7aMt24jf2lp7loE7PW9fn+m1+/Rx7iZpLd30+wOlj8/f3I36n0PGLNoTAM3jEnNfe1ls5f+n0c9Oln/jdCdRBVR/77p9Xpv6vfj/az/xYsntkHrPtCnGc2sn5H/uizr3sT4MY6Zyd/S73Z3oNHhP4xALnrxzAuIDgKOf4gre/NymiaPZ5m5EOXZnRC8ioVRWFopilbRI59ChE72sv6r4eg+tiDNxREMJnEbyA8RwiONJL0Jve8mqTC8ThsNSJkV9JZDOL3msl52a276V6P/RaKLCBqTt4EcTuPG8V6/ezPKfxVsxSwA1tHmaD9jnkGPejbr9a8F4cbI5Em315egJUmSwdPnkkb6tOlne/p5Rhstdgzqx0mU498L0H8KMZhB3W6L42iM50CGjhGjN6dx9DRkn+5m/evg6/WoawvBRJabBHVIo/goOsL3+3lvN87PW/u9bLTf78LB2KDOyPNTEP1eM0239rLsNdCdyBBDyNJ/E11YPJejB5vOWgcBQ1GIRnO0afo9OMHeAW26m6NFIsDolaaBghEY02mjIHDZgrBloGqASHDTJDE9tG6/RxkklIbKScURGBLA7yIutAs6uhqtoJIMDPJEgtBDMBlwCEkB7IxxjNMcAH3C2Ynehd6CThNBh5VCQMUHNCrPTlFnPVA8dFAWbDTSBmD0Xp4hPItRjgSFnR08yuIMkQFJ6gdh62EEPspHGUz0j50SnQtDNOoFB2i3kSZS3w6GZQx9oGHQabVEJ1pYOPMf+93+u0C7h7VjAdSiM2nSkIqThJYVOoMuiacFvQeZoeSpBW2wEDAccVpLQQ040gfHxUxsiBOUk0ZgJ7aNJiOuVaYFsW1bEhJwgvIIKTgMNnSAspHUZ0YK4yXdF54NABAmJSKnp5Qjn2eYdiyxjvL7sM3hgNe5qg3WX3yBSXY8iNI4MQISYHakFL0apxTKsaMIzyCU9Sg685fQefP43Onj/yBpNj4L+IZV9Pj5i6tScGGKjjGg1rwGlRXB1Q8B53jLILDHQpaeMCCQj1E4hiFxyfMZAPIgy0rZUxuXUFGCDfBZcWGzkQFLw7CRCcEVwYGx4kwMBAsVHXA5BkkjISeLZw+uL5CwftJfXJilm/DApmCTJZDr4qKfprGcqRgicK3qC13KgS/s5ezh7M3ktVpWpplGZrXdw4QiNWudzIw3YzO5ddSMNVscRX7Q7WUf2L599tspApEtzc2d7yW9o1Ge3GBM14xjeNk5NQ5nWSFWRpOtoGCexepLjP3R6rhgsJL452lqwgVJbLkyrKRas2FlEJkYVLWjEixVYHcaaUNQkuVRV4YTSoWw6AV86FflYtBwqYGNgBeUJ/Lk4QqCaQA6DmSRezp0L7y0Ih2EjYQL9tEkyecZ7xSVaZ0/e/oGSN+WZ5jSoMVTtDbHJzltpQKs9rDkolJihzSFNVfBEK+DQxp1FNdc7QzjhXJ18OVpPK/qy1Vd5CLEwJdleVZ3uplpNWLTxUUYgb8tzuPr8vzIUcxjz34eI+RPYQayl1forkxtYrN9G3s6+9Hfp5cTAZ5lCxfX0CYYxjAMcSjCUHg8ieOvR4uLZ3NcSDGO2ZlID+MeT8+prWN/H/SXE22nw56+sLQi16MGrg8Ipokx6+PEIu3iwik3Prg6Jbwo2YGwtjg7gtayhKjnhZ58wyWvgLNBYxsUu4KCNy7KenMsryZeg9iFpRsjrjlGka7MbNJ0DvOjGUxwDG+DM3cxqBpg729nIxzx7egalBGAJTVOYiS5YcrOf0ABXRx1bI+rPOgiG+LhUOf0qS525GCNsYJKF7sWddQ6eUtTARYTWBBYiibRVVTry97MNNbMzLbRNqaJgvrDCu5jRhqIF+LKmVksPd7MpVHP/BTWBt6fxukv42aixYk+haqJLYlJkunkmP6AiQu3OCEwhQFYF+C0c5wiAuNAmEkawiESWBw4b9aEjiDJBx0she2FHWzQqDFgi7LCc+U53Fos5H15AV/LUN9ZgMiJPWcBsIszcotgrcZsxk3e1pGOdUxFYUhvkDC1wfpDcy2Nkt/C3evn46lduw4j0F/AXeJjXIOR2qhl9TbIecJU/6wSnBDlIrdynP/yJsHSmROnbEFjg1VpFTlUktM40ZEWtzinaewBSo9jVNDhkoPPXHwgXXBOOizd4lafconKRxhuKU+a+1NZK4MlE3Y0kQsC5EB2wCYunhy6E9zhogEOYhT5PcZbunQjb2C4YRtHcsMgRKL/n6ewhnqWapXtPQGDqhRGB8nhyi+4FQhynP0lMMBhBfI5lk+kyPjcuRPX5Un+bvSEu2SdA0K8jVXjFVMbQgM/NyRvhXxt1tWpXq/CwK2rGDDVP80DloBykwumBpaB93+QED3hrx8m6rMvd9sdztXv6re772a8Uyz0fBPLs9u5xiEjob/6VV25PM4AiENVURKD6ASgVSgRKsoVXc91dMnqZEI+lBg0PXlDHQ9TBn6oK0qXwEORdNLkCMDCniic8EC9tQ5uijD8cA0HQ/hoFmUfwXrAv8LyRLydJuiUJBp06xmhkR83rJUtlaM+KZG+KVzNA0YAWilH8HQBLOZplAwQ6dlaBhCZqThiIFbETWVdzqHFLjfbZxVsNq4xIbTb40YTTztgzN990rBEIDQdWrThqQ1SKLYOXGd5ozQ1q/Kak+5hAAprrnqaV+mKay72gBCv/nkbju8LU4YoG6xhNXBhVn27VMBl7RiL6V/EcuUpWbJF63ANfHm1WzRCaOhlwXT58ulyUoOT2EGb1sZwSwMcdjAktS0YDqGcdG4Sgj+lqZwzI7bCA5edZfkXvRhPtHi2nMJSyxfjpUud92NC+hCEz7AVaIg9f5ih0CjhjfR4dU51q7jSNd8IP5QJYW+DRMfwfAAKS+AorDKaOxpRlVUxpWmuAqEcZTXJlQABcg83ziRx46FlxDvet2/fWqfffgaP6J7gfJJjV4PnhFpUC3X5sIgHXnjQA2VDZbLFQlq58Qf5tCZUHryiB6Qwzw9FCAcMglqWJwMgTXhOV2QcgZmmEFaaBB0KXJPHSPIknjE9sw/xjvmAdrw1uhXz9H3dTttO5jnrv9I0rAECO3VWtaIUE35FqI5WikJg39twtNCUhwF42JdpKTyqPwJ7vgOcovJA9fKEq4kzGE6ZOny+mvWvbkTxVsY7evHFF365kTQfwIPVe+V5H++HcYndtnnUT7FoLMPt7mo2bnpYChBjoIkPOEhOoQBGWX7o4UVa2gSHgdttsY2DazS99Q5nrgI7e3rKUlzK8HrOBnApwxks6xYyog+UyfoKirPlslL9rWRx1Mah/c2tvtm9eQUjhGraxpjXpV10Yg7drUbjm+1e50/SZtr8TU5l/OMx50RhvgLRro9yhRegFAlcgIoLvJMp8wPFdfhWp9AUyKEcECXYwO182zIc27vsb64K52xv5X2Km6hTR5IHlDCY643UIMc+9mvgER6vlHwujJvOe7HGdW+6srYKElbB4LU8e0TBvOrWpWoF6mQ22CZBg9g2DGIwYFbL9QwlIA9vaCSyMKRsyrNHim1HJ4249FQAwiNRbPFAmqXS9tAEOUmQUbAsi3k6Fg+564B83pl2+MwCedzAIN/E8iMTn+BzlWDdgcpKyvHlHNRBzb0NR5Chq+KCBMjzvcYA4G1SX7jB0TElUxi5AyXXcuiD+mEZMEbB4E/BYsJZdodDFh+E23bDghuMN/EQA3uGGOPoXdiQ86dJnOZ8et6HNJd3N5LEoLW6EfFCpvBYaFLZgushitWnwoDIOMEB2CnTvhMRSkluPR60in9hzGnB/SGTcYFoJY1iVwBHEO7hwVJAzjinzehd8Y4de74U95MD2HrwBHt9H61jb44qFtZBfdw9AGE4oX7YoFpMaTRXB4e0sEilV/OwnJJNCNpBUjWKAkkRqmNpo6ik8HEQuiBq2TXBAI/8cpKpN7crohPLXX8aPwHwwOTk7JfEr17UXUNrzHEPC/eCjDQhbCNVtuSwMLZ1Asqnv+uly/IDAXHH4XTagu7IzPEEdHDYIBrYkhydUz3kKqPqZDMRF54AQrI0x7OU6tFGgXGkLq6Xc71ed41S8dzcM5taaev1uLa+ttvp4naV2+Y4xmvoqsZqWOuIqna1IkIPiHTMB4CA4wUi1pQSChGh215tReRY0idiKy9yAU8a0OHU0+D6XDStO9aKlRH/QBBaoE8bPnFgR+I8HeP2a7Fd7/V5fm4i7fXGvtJI89sx6G/mUw5ObWQdxmuuD9BsqcwBgtNXIfAJytTN+jRQgPADNRUL6WRXcSWQziR6QKozHMEDZZF3eFiWGAFdaYK7g+iEhDoYLcd4csshdnhtw3TxU4sLvZ/nMsu9uHBu5g0MZy7c8sqR6/Kp7EoZc9pia9BSaD3soSEsWhQMbEjvC80Jz1kL5CgiVGV5niV4O47vTVLOy3qq2KJo+Eeu4I7IrJokjsLALAbxxXbxzejX98ay0R3SulcRE0rTkdlLnZmq2eG4NkJoRaajTkXoIZN04o4WNnxVjDIMDhMzlZWABcKloYQ6oQYQP7Q4HvkiQ3wDf86gZmI9POiEUfxDQGS7NOxyB+VhTBDb3AHAnbqY1phOh1NGDVthJqQMg0U6ZIIgFSGDgEdIQAIekhRmLrAHRNr3xJAnsGWLjjYISV6OMBAJtMgC4X+bSW6VrQ7Iioq0HkI64VohJ8ygcwMtXnaQIRtz9Db21B+Om6PmTZiyfxgzlyWO5Zw2jo7YmyUtqDaXwAbRDcCSvHhWUHyvLEjit6ISMKejsuSFQ48G1ZsG4M8iwKSHMr5H05DyCbuISeADuuKObRuGfDHsbDhcSWKucqD/Mmxznp4mS5ikfLg5lrwp5rs1eWq+BvbBptyy4q6Ull5Gqsa9ildNSjHO62FFSuCdzFB9x/CNBHmxVzGqDUGmBBZ6VsQdHV3LIXXYX1VG8bq82WqyvINY6Poa4y0dCBdSvJeST9hNOLxlBbkmYjWkujIGaFpBMqTito6uwlbckQQRp2pkhG7FrR3aI84D/pwKKYLU2ZHyrUTZhhpBLv7SXtWm03PmLX/YiheCxU7AffHcXYGbzk0rK6vy/g/m6WfejFvUD2LYuZO3/xTgRveNBNhOQ62kHHHweh6wnoYB8T0SLE8PK6iwY4o8YUeXbQ14tUXexqjY4DDj1ES+GngxQztOyAfY2RG+WLAQBe0NTjkXuivLmYKFauKsBTv+8QoQhpnX4H7ogxJvhOl/YmP7KN//4UKBFeLWOjseVc0QZzyHF1TWqJNlRaVNcKAdnbML7NSHwexYfMuBSxVjrQauP7orDXa0MBi0+rYAbgJjGbaTuDJZh5BGBSSaYFp3hdGKeENDFmVtAbSI/9jqksbN6F/C23+GfS+9UU4X6ZC8yAVPuFAzNNEr5yBlKqioeZoHrA4rbx8w0AQaVbStOQk8xSBDNZYR3sTYewjhyMNzPGPEQwGuVHPrq7VBHakH/XNGpAxnS/i0DR5FJCkAmrdDhtKt1JUfoW+n4Rhi2JlhoYNNR5iwjMajIyMyrbHv53DPH8q7kgJpzdbQHgUnbf0kRbhywuJKcIjAHFHeza22++b8hbbk4rcrSsRVBzlBRQkoHtZPacJ3Ms7chjJvi4ZqEjuLDQl2BGBtawRv2MX9bu+ToD+ZYKooj7YgwhcDNJA1dgZIl4uz54eVErjwVCAehF4UUR6TOa7yVcPMrKz1JCfuKw41yntcbPGcAsAUyIqMIzuWSKm9jeZid8iBTyfs40e85imvYUZP4qW3T8Z45fujeC/zYbTHc/Y9Izxm4rub6mhg0AcPtBAe6OJger4DFA/qaYNTxMOXFMpIoMhRIqKxuoaevriGwMNP0MmSIDoLJVz5kCKdSQKKXBtIdJVJ/hX8Sadw8sjKiWXDOO/6kT+H/cQPT07u+CjO1gieZ2cw1hzBPFLm6KO4QAVhKxsiphEc5NSzQnk6EugVobBB0BqXZAKE4EsrXXN6bkVyYeHAfN3Ai0y511NJG0D1BReEBgNHQ9DxpTzADHxYRStqJyJc8OKSOZZvj7RMeobxxjv5Bxt4b/IavHl8Mx5t4HZ1eFk0FhpfFwYz5Ie6WifSbCWL2gmEgwaDMkw6HUYdzOLFtjl+9pJZXMKWERkKIUAdZmKAGgGuNMrwz/+zcqIrdIerLnPVCXPHL6TrIb5FzcSpOLZg3LyarV6DqWMjnTu34zeivP/WrBft7ef48AIq0cWr3ZdNjCgc8UnwKtFzywD1qi3iaCFLAgg5FWWw2riHmEewzy2s4u21NtaqM2zmcS/hQlmmesjD6aEUHtJcIZw2FHMoSFFfPdVCh7iqYqLglTwV5dsXiNHH8aJvl6+278XrRY/Mz5/+WtpqNv/dataWJ9esJNuGCrb4oGRnTzkOHZoNyDmC0tVPwYlgzjgwhQRTWK4UvNhg5i50zIvzq+bCcldybAs02yexRwezANqSwLlCwsBrOSLj+NYHHD3RFiSoZQohAK1AcCRvGJ9vXmO7qMwO+Z0BrGtd22g0r40vrazizg7jDs5fVptvDvA1640mcdAJ20oGFIABVjYJT0NnBZaubemeB8BfrMDnWH787DJO2cycOLcMHFtI3JAY6hCmOWdSyiKNtkI6nbI46g9A/iAt+uSt++e44iDhcrKvh9I+IosY8860jS0v2ILRWOJXLWzJaBWsFdgih4arCKQTGZS0FDni4PkO8Dj89K4CCH0nncGQhJyOt/He/dHTL5mzC2vy7j7z50+9hKVoPu2ytlSFhqlPXHLPKOSUHrBscdQD8/J/RYewjtYfOXLwCxt8/hwnjaUYG2LuwwX009gN0GWwue5yaY0v8lZdqTdYpfqAVhmKVwRKpbCy1XKdQAOd4fi5S+bJI4vm0iq+soQzk/mh5xbNSVxU+WyXqhR3KrZERyOijWAZgVyNXsmGKgR5yA/hQER8ZMPxVdFmM0V840+3O5374tnZvQfTKP8MttcdlAfSOA2afMuuLuk9fMirBJHdOiQprLmqetxVWOkMjESHmfvj0LeGXv79Hy6YHx5fkrtSyvPu9Ajwx48smDaWBWR1lPbwx7OG+pJIAyA4YY8UdKUxL8FOT1Ukd4jIuTPMFlQcKaJ3y/jgD/yJD+KDO59hvOmbwSQGD42yDk8DngL8IEM5dJSySYOluVCBVPESpcSEhsOVLBV19pmJU3QBiRl3bh8+etF868lz0rulsuSBeQl3pt8G/fCxi/LyLHuWJGSEHOYRpUmOg4pTp8RTvEKkfIVE1aIcwUigFC7urpJZlHfGEWey40uX5mYxvLwTj+nu5vcBOI3Cd0moRf5gghENVpUZ0sOLqtCrek5YdbQyYlMqZsdUfnflKMbtP/vmCfPsiWV0irJfHGaeO7VsvgI+x3vurbeBFyNSdzYitUTTAVqeoDgIHuRh9Z1KSBJjqiMMrYgPCiKJYYXXSPkGWi+7u404M97p6krnW9ixuxuTxYQ7d3Wt2uuuA7AcOiSphCixyIWNA1cTh+koXWSBMKBHTy+bP/jaMfPY4fMumIVNhVj5g0+f59Y188/fus9cvWuTrMv4aSj4YpuGXRJQiGWeigjL8VXnynIoo+fhDWm8+o8y8mwMlI+vLK/96xTz26u53wVfmcPpyfceMby0hozpNaVKgGroJFneehJW0UuwkkDghgxzz55aMr//1aPm24fOgcGeb+WrR1ED8ztPnZMy3/3T+8w1V00g8JDESavzf0Zel47VFMuW5AiSeaKtg4pUc8rqX5VncZaMCyku8twJALN4Np1ejTUuPq3GXSj+WFlWjBeouuK8LwBKPVZLrNKpQFMSCt4FuEqzHJKZnAwzDgMNfJSGH6f5xvfPmj/5i2PmmWNL0sPFJcoPSdZjBB4NtLC0Zt715mvMXTdNi70ePgLHOrIMRr1Udo09XdsX8Rp+lTTUNzAYU/lCBgB8RgpnI54BnD197KtR2rgbd0hTXF3ksmkXTu6ameDZ4RPPgOXeOBrH7rem5955SHnYAR4nTxBL8XQASuaUCivLEuynnr9gvvKtU+bRp+bM8gq/peU1vC+XA3hTMj6amLtvmjFvff2sufGaraaF/ZmYPaDHofP7ihUV9KTLGa/w2YStpGM2pyvo0cX0jl6fPv+SPGjhbFA+HRibedyZPobXX54YT8z0O/AWAt/ImOGnj9gyU/jgV+iIBr2DoLNHStLAASmFxiFKY9A5fZILGk41zkY08YHEWdzWH0Kwv31ozjyFeffSJbxkw/fp1YAKX0FO39mBJsZSc8u+SXPPLTPmlv1b8MWmUTOKBhDjEOJ1jKFHe6C+9tH8FRQDXQQ97phNDQQdb0eH6eQ5BB2dZmwEm1zSxhxkH8Yo86fpzp13XDp//vTjWOD9ftJM3iLfm+I5MSzBQz+0BDAd91ohAngNN1xtDBkvIZgXXmrjr2POzK+Y53GRPHF2BXeYq+jV9vuJnH00McS80sQGY8OttTPz6P+dk79NaIAZrNPs3j5m9s1OoAHGzOSmptky0TSbxhrYrcx9P9yxbEe9y/mg9R24oXOK3MOI8cR+jzHP8fHM7PGdO2cvFYsssCAvm0rAeHjlSazALntRF0HH3EiMWuvq8isv54osBMUKKAf2eL4ThKCjvWWlcqNGqR/YVDU23MQ49rvgbOJHRTF3NE3HTF984olxvFV3ZxrHr5atAhC2A4Gq1+fSNmQB0J7vaY5OZ+jPGHaMTYzy6QnKngWN81fAbAyeBVw15Fj+nR/18ILp2qZxDi9T5p5bZ8ytbngZweyMvZPdQFYn4Qe7A/0nrn6zGkykVxPrxaS5xcIjllTwQQaeOXy7Jc2yV2MkvRPD+Yno3JkTX4XRuzHmTq11OrJ6x/27M5PjoQUoxuYSLqSdrP5CGjrqHXFAiHvYucvg82k5P1HLhavDvJD+DS6kh1/5hZTj+P24kN6MC2kT47jb9FO6Vg0EFIQBWikSg0gz7pqJ9BI6kj2TKcF6Lr6EFVD0NHRo1BF282ges6jHooXzZ3J964uXlDU0Bx8U7N6xpWSdQV/ujeHDXzhllAOgFnaFipgTqJezVOXhBJA7Sk4ZOQ7/8RVMGVkWL56cGt5w9WbzwH3XmLtvmTb4zDSeFaBmZLpUQFSyxBJNBTeQU68Z1QQdlZpb5MUVQcfF1C58YQxB70r5xWeeajI3xcDPU45X9PUSuRooDwPQYaak6wRCOa8sNXbzdyhh8oBvhHFt35h7X73DzM6Mmt/7ylHzLcy9OaPi8DQs2Zjm5h/evt383M/sM6+a3STB5ncmmUSXTlQTbHrflFcnp7yafJhbpLNcXQ/iMMM5K6oXHQOxz8BTwn6UYZgZLdF5tY5zdSylBZ1ODWqHE5xtzi9F70fg3vu2/RJIhqZOjwo+4LdtN+/9mf0ScLuNBFXyJQAgwmo6UFmKM5cUEjYCI4p1icsSvCqz3uzxiG0f17Nj8fhE6w0YUz+Gz5Ku8EuZvuA6Kxo18AKwgEEcRi8xqO8FPWBFHMqMgduP2/n33L/P3HPztNuXM+gYG4n896CHUz4MOHuZ9Dao+bq5QAodsKc7Gcf2jXM5fNAjS+E0mZMFaz9awfbFj42ON94Qj4/PnMb7MF/G90i+y2+SyNhHb4YlH6MgOpANyR6usRHyyoG3HDnygD9mvIXff9Um87Nv2mOu31MEVE0zwNfvnRA+5fhKpgZTZXgW2+CXG8DXEoDqDOQwQrnSXyDPiQB5gwlfE8HkgDzOYNChH0sa0ZcZbzkxut1egi0YLfuil6vxoJUBCiUleaDAlVSy5ojKo3QReMHEgOcDIMzdubfsnzT33rHdbMLUU3WYEyf9VvDl9t4FgZXVAIpRdwgbgAIiQ9ngL5QvMVSoJIDZVwVXlBMS+i6FxNg+ijiTF+N3G+7ClOaXUD35Wh0Xu+yCl6qWc7ksMRKS7HjlwKK3kwAZL2ZREVNiiVeStRweBcKBfo+0YnPnjVMyM9G1E+Y3XLPZvBb0UfCpwLhooDRGGnwNsHVExYqzQFtJ5bx+YVJN2zwUUKM+x0u7WNxK+FVpvCqKNfW7sjT+pTnGu5nmf4khZRPnsEz8/JE+ZvL6dQAjIjVk4Nl/bPLkOh2lOaGS7BBEyDhw2Lh654S54/pJ8wwe0fH56Dh6+auvmzR7QSdfk/eFAMgepwAQwUEvNKymyhVCls4jZQt+QbfU4RzOyPA1QN50NfBW3b/N0+y9MbYySMC5RYCjPsd0jkHrpaqz3n3H8HwAHobBEFYkpOmwYcsuOITofAtrI6/avdnsmhqV2Q3z/cBH0Jt4NhQa1gJDwV4r0UIegIJUzwDyh6X1eLU6cEYfwOmUEcM4t2FsimXrLifGTLxzgid2Mm9J4bFaqbCWfqBxQl4WQBhMT6fhqixJAwKWwCMDv3tmzOzdMS4POfbuHBfc60CIsNVgATb5YHug3ABCdrxSQ4C2EZylUK6UgHPhjpHlsgfXnfgwY3R0zMTtdvsR9O5n+VMyTHymxz3VA54LtyD7inmg4NXpBmJltmMwU5nBwFkOb9o2YxFpFoGf3NQws9NjskIoNx3OP8kgLjbUYMBjbOQPBwmUEpR+hbkENbBfgPwYJl8n4iNQ3vDJLy88iy0vj8QzO3d/CF87fgg9/DjXCOiSjO90JkxaAc3B8+AgIExPph0gIR7CJYaWSfmKEFH+3MHUlqbZgXVx5hxytJFK4s6O8tRsNdeYlxpAiVXhOhyyA73cyfGHSWiKq7eILH63KXtoamrnhxDrqIuvHR/DjdNh9nYZJsR7itensHIhTGk/zFikHE8Ih/IhrAzSQno18NwNsG1zCw+fx5GPyJ0ei9JU1Rc6iBJ8zVW4kmusfQ6AAV33r2IjRFkmRkQM1xg70uTwRCM5xnjz58v4HGsXbpCu58NTLCfKDCZUHoDpfEAUOCCUAg+5gCVIiIdwKBjSq71183jDXIUhhrnI8RAqOLRCKjwGwzfCoGohtwFoaBnQlZcrMLTwIh9l+fVtE+9ivFP84N4n8BGGfxT1s/18asQFL7Z0XSoVQMfZC5wgebL47wgMvJxcwrAxUVkGSMhe1hoRlAwmIAEoCHHOrsYwVdyxbQS5vYP2ch4QC3JQklK8D0pwAlU5YQ8Iq1KQQ1F0B2Rz3FtwGRyvE/HbXY3GfnyL/TcR7/+Bn2GLPkJ5YXD2wtoOG6QgxwK8fRZI8cCHUKAUeMqUBBnAclFV2yof0qnDhSQ+d+SyLXmu2oBtAf7JT6W8QlKU1LxF6o7WeB1nAzS7L5Rfq+PzAv6+X9Js3o4ddLena238vp/dk2Fid4MkWwbWMRsGgWKKa+4JAS+UI6zJ6zhCCQ8QBRn0MTz5mZls4S6UPV0tMbfIRoJfSFv9mvaxjJd7hGOy5sLFGY4f6Micp+OXLDnGx6tRko7ybQGeunZ4KdWktlhKiKMesGIeDQA30EhM6s4MitKYVtyrki5MyyfICxMfOI/y/ShcVBl0CXygr0oDwYeuJC1IceRaTEDaEEg9zvkGEsrgmS58HhD0BrZi4MHdKm7lkrfjIvq5ZrPZ4yR+3TTMM9BDlocDwBYP65T19KA00stoCVeEHYPO8wk+X971xpzd0Ia1aKtOuv55QAllpcCLVwZy27nsCMDwgvcAevjZ0P+G6frb05ldu/5q4ezZ+aiZ34wtX/dEGGrsbeugJ0LhwfWUAJQahb3Y8zxAEd/na3qnjYqIBz2ROJOQHMLbCflNJtAHGhAyqhOePQHV8YNCaN8rsbQrTDRF/bJJbOnAw3g4yF1dmJt/r9PpfgpfB3xStmBg6yiWwfJlBpv/eAe1XmJF9VqrvmpQriTwdDSU1zIlkDAY1qFUJ7hHvTBVUMuifSek/hY6ylHRWguF+BBIrTAvW+Du5548lJZvqEdmGTsC5A26eGnp9DR4b4V3d/HdIxkGJOZlE0PKHCSjdHWETA97gLQSEmKFPYgEUkIn7mkesCoVtLDjIDak/A1wlEALw/5UJsxVlsEiPJi48snhUH5fO8/vwi/T/jTjHZ178eRhsPYjxHiIwSc13GmFu74t5d+u40aci90xfN+LW2ZsIdXeU2omICEucEgQH+1tsgNL8qUqVGyFPG/SA5ZbQUOVQXgd+4PCZQoj0cBugJGosgUDNi9gIysrxYkt3znCWNPGKu/z3Eh6E0cT2cjL3ZVItWM6lFkA/wBKYs8JAx/yKBgOHcIrCdAE+7wLPOVJgnG1T1QSeXV0MEUHuR+TnbLSqT9gj8Qw0X6IK7yeolPwejWydlcFdhFhro6Xdxn4Fh5g3IQ3qN3ePRD5o6e2dJqqsUKyL8V6xsCHqYQCCXHCVXlK8J9PFZ0SnbxA1PMAkCwsBQK5kBSQQ/V6uKoY4vUaAZU3R7jDx/Bhr5VkoabAeQP6DcwUl/hj2RJmf6h3TypdYVUDUWIDIR7Sam3QIXWZOvxTvJLX6asIdfTPAxVDytdcdX/UOZcB7PtbfBuArzTy43TRN+J+dvHtUdx6GF9TW+DtNR0JRtrAD+e5ngwBh+DlAl8RtwF1JgteEHgxuk7gtcwBG6G1QJ9y+leICKTkl5PTgMw7KjaDkmUtHS/sLrTixsOT23a+LZ6ZufGlTmflUWzM/9u0iQcZKJn7vIYnugYxm5XEqrSSCBDyQ5rAIcFahkxABFjVCwulpJQbqIR8wiIT5AMEFagqviKcHwPqyi4zztPx44F/2zG9RzHULMs8HU6PdPvdGflwIwrq4J1NqUhNofSPK2dyRBZeSClOPT9CERdJclwCIbwokk+hUMeSrKbQnYzIguBppLukdohWbamM5iKriMoTrzICmXXBOodgDKOHbL1mfXHPOZNk+QjtpHgh4J/g60b/AsG6Q36KHnN1fllivUTfSoGncFCwBkAbROviRUCgI6FaVcdytc8HAx51Q0XA3q5VsnwRunwDUMWJOu0ry6hbqw9ik5MU3D1zhRG/W3cHHD1w/vyJz6cI+H/nR2D4TRIbau5MwvUVNant7SyBPJuJhyEshI0cauxQTc6UahRRmhUfYEhJ5DHVcYXnBIRfJ2TVf7RHlEOv+RPHfUQerzRG+JT3O7CC+w60A5ccscjOZV3UmHte5D37ShW0YlJ7h2g/pLd1DVSleRtaPRLwV6WLXpUoolINK+90Q2UlqflqLnwcaN+XQeKPJdmXoLkhio/6Gc4ulnU5hUybmNb0e9iFhMDrfHK9zUb0UTqLAxgG23nsMqvAliBVkcpRx9G8flhREIcON5QL7Fk1W6on06gmECuocgZyL+eBAZHLEkSVQwTiWkqoOFcZ+R4TtiyKU60R/Dgj7kzjdqf7MIL9TV5hmTgGybp7yUIZ8T46wGbFUQMdaoU0SjrVQsQRq3QhO14hTCjo9SFDZZ2hEHWkUPrHB6Px+SuN/GA0O1wDM0PGGV/BeBg/RPLZR/Ag41fwtPoZ9hzZ8LgB77yIA2zmqUOHm40EnzKFJRsX4kIXgIilF8FnI1TSgKxVC8kDOhUTLxuFYbn8I6jNBnt49Awuq7/ymc989hEs8x7Iuu3sAtYujkXo7RzPsVcdZdW4UyF51AE289TawLMSYeAF56GaYIaWCmuFgKcPMIveX8MaalDtVfOixEHoSmTlbjSOXujm2YUDBw5k8dGjR7F5xNyI8f0OjQbH9rpUN5H0lXOAdcZT1eSAuY0GnlEvrJXNSFnkCxDyLME2QY2+ytflgZk6ttICsXoQIWT5jCTX1fu9HA+lzY2Mdzox0fgcNo/eC2O7OJ/k7i5utK8GRSyzRCTywnYhWZrJA1qgbTy1FeqoHeZKd+brrps28DBnLVKrnEQXB8/3gLWqtq2WZXqR0FRZMOQMh2sNcaecbXZ++RLjy668Gz2yeWIE1884eVD2u3B9F7XnmM73fdjbuQA/LNUFnrKyxOqc0JbWUFR11LbQRdlStNSBuoAhPDAGeM6Y6lpBJzcgbKW8rDoi+YBwiVuH0M6gLc5e8B4phuoW7nt4H4T7oatarcaDaQ8vmMoeAASbPY4/0TDSqjNtaTSubtUFUfjqAQStfKFVDbCWJCo4iG1XgNCC8lSWRnWKSZr64/kBoHaV5GU9oBzNtVTFL5fT0KAO68lXMxl0hFYSO3QHv/mKH/KKz/Iqy+d4dJ+bSLk5ps6QVS0fabxapMcdwIy9XpPgBapkyYVc4Yl8SQpIQKyIVyVLuKrRb2/jSgyUrK2P8JfRuPeS5mUTKcOambN4epS9ER/2+iS+kMnfyIQA/olHNV0B2rX+1dC9nAes7dBNKSYkOJgqPigBX+gBLqAjUl75zDeSQnnRp43gr2SwJAzrDpdeTLiSOGpwNwCXWPg6I97CWMW90CfzKHtjvH37niMYv/8QHR1fq8OGTJQq3/CqMSR2uVpQKUBQEOlwmIgKyQPEwz5vdap6akPUAt0S3dkW+zUMCZ6TUfaV5lr0evl6NsU3XCvtA4z0IHZ5/SHjzQ7PJQDsM8KUHZ7yGyn8qxsotXBG0sOVUusCKIWX5Kqhv4LgDxob6osywgZQv2vMlDx8xQgK4LDNTszysXkUfZv9H0u782fO3IKfjX4fVhvv5pd/sNgur7/UFSoO4wrG+brOUtT5cDAizeMOEDltS2lq23Bezmn4RgOj4FlvvF0tVJ0MyqjqqIg0gEcKe57kFIfqe8EyQFd09anEgSF2LcaZS+Z4Jf1uE+fvm58/87kI6+nn8CtTM1IPHPghXsKTAz/sbcxydwRbMPhYtZJAGKBBRGh1jEDdsocL2b5RKIifarsgD4WGWx6qMsioM+IcYdbARHwk5axEvUPdobPILRgYXvgwg+M6GydO47kU670z8p1vDOr8Z2+OBsvl5GZLa3WQ8XIphX8v18JPlF5tb3cecoiR96LYEt18JuWvwkZY1uWPUHNvhu2f9RG53Bbqn6go/EQ4wzi6m0wEnCu57PX44eP+FzDuHOdCF0W4MXPot3Z/Iiryd8kJOy5xXMeUHME2x/FxzC/EWxeXfwEv3D0E+ilZU8epoD8r8Hepej+JvnK45ootbzgR/lNZnDw0NXPpF9Louuvap08fPdJImofSRnqV3TZg116K+YU9TcoVC2nD4LJGYU/p1GOyPWKQT956tkMeZcNUZ5t8LUtlq3Ih/UplC3+oKbMXlMefM8Kk75BpZ7gnuq6dYpCPFxdPT2FOs08WZSDNVcbjL17E1RhtBZxbwXjnJUsFOBP4KgefM8ndGPi8LstUj8JIfhEBOiyYRixH2HLgxUWmrWSInA0HaXZuS5t8ZoteAhrPvoInJq0+rUE/LEBscylDnCqYRJ2L1BL7rBP/yUceRN6aYh1lMqJmWAT4WDbBFJA2+YfE+ksRkKeftEE5sOCxfDCONJjZ10vyKfgW8xtevwriOzGLeR0/LaUOSw4jtMGgshzOYOi0XZC0BZDGK7O4Tj4d4fWBD7pdog02oLQGyGwIOkIneeLZV25oAQkHytsEZ/n8EIn+kMc3G8jmXZ5YQstz8Uvs0xbK1We8lJWOgnIYGGtWjywbJlEBUkRWyoAx+mr/S7muaMhSg8Mv6wst2sWf4A6WekOXBuwallRYhhlsXXwUywJfjhYXzuJa2pcn1fIOO0po4ae+aKyL31pjhfRO1fYKzEuxXMA1BS4J9/CEm0IQt04g404xXpCxcI9l4g54fNcGTsK2/aFZPC+E/9yWza8us09Ii7h5rvwEM+wzgPihPaixl9O+bUwGnD6wk3SxSip9Cg98pQyYamDNgzJ8PmDf5WRYGQSGjLsdMIvAqzN2GRt7UngHTh9gn8VI/TDLwP0LXjXH783B7xhDBG3wV3RFn/4BZ/0YaD5w5nSbfpKPH3iRz8x2+CId6w7z3ARAO2l7ze6hlnpjSy+21y3Dm8dR1QtJI7kT9b1KPq4GY+5UX0UQnup181NomDtw8d3HwEmvRa2Qt9Erf4B3Dp5FI2FbcHoTK8/KsKHg+Eq/3zuU5Mkc7oxvxctaV2d9ni8MBzL89AVO38MwdRxBvxn0V1GVtaENnPb8DtbTCNiz6C3XoYwb2e+pLztioxgvkmTP5VFyGB1yL3y+GZGyHxDCF/eSNGY/egEd7SmYncGZdBsWocYQLwmY9M4oehr8p9FM12JWdwPkW4wb5DDt44Pm6Choj+d5bw98uRUDxqj7arQ0Ni6epzq97vdQo62w9xqc1RPU5fp6hFihMug90pK4a8qjBTB/Bz+Jcf/ihZUHorjxizhVj7HX0Bn8LePO6ouNdn7/9PbZB+DH+3GROISXxOgITMVrcOIr0Vr2tm0zux7IOu33wOm/Zs9hD0dvWMFe7d+NkpF3/dZ/+e2fjRvxQ42k8Rhf42a0MUb0kjj9o1bSfHDb9M5/jJdcP4BX57/O6Rb5KD8D/Gfop+8D/52I4PsEjxOGTCqM9zS/joB/gPomaj6IXvdH0JOX2KQeUfwYviv80NT07DuiuP9P4fbvouFW9AyEzF+34ffU1K4H8qj7NtT3q+g4azzLeVeJAB7q5733b5na+WCjmd+PF7i+iE3+y7wGsJ7ohMcYN8YPtz/34yz/nWajsYBVRokRVnoRdNwQ2XETPSXO50bSkT+fnZ1duQ6zmjhuPI1APWr7IU6PtHEeMn+1Zc+eBQS5hy8kPYdW/T9ycUEL4OPgizg7/mZ6zx6eBVnXNI/D+P/mtEl6eZSf7nd6j01PT586gAe0ed58Al/9eRKnZYY2YQ+Yw1nxnc0zM88iyvyY5JOrq5cOYmmiDR6HmWV8cPKx5Xb7GfKnp3ehN2ffJZ1BQU/vZFn34KVL7UPkz8AOvm/7HXSEOe5IRkKHzp8cHx99Av7lU1O7T4L/XXQX+a4WOw4c/YuJieZx+j89vefU6NjYN3BDs0hNGRrQKJ1O/Dz4vS1b9izgZ+n/Erf259mg/HI0gv8o+sbTjB/j2EzTP0fHPEfb3O3FH+76fy7IdfJqaXtwAAAAAElFTkSuQmCC";
  const WIRE = "M 13.5 27 V 12 A 3.5 3.5 0 0 0 6.5 12 V 31.5 A 5 5 0 0 0 16.5 31.5 V 8.5 A 7 7 0 0 0 2.5 8.5 V 29";
  const EDGE = 9; // where the paper's top edge crosses the clip, in clip units
  const svg = `<svg width="80" height="100" viewBox="-22 -28 64 80" fill="none" overflow="visible" aria-hidden="true"><defs>
<filter id="wc-sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx=".5" dy="1" stdDeviation=".7" flood-color="#12161B" flood-opacity=".35"/></filter>
<linearGradient id="wc-wire" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="22%" stop-color="#D8DCE0"/><stop offset="48%" stop-color="#878F98"/><stop offset="72%" stop-color="#F5F7F8"/><stop offset="100%" stop-color="#636A72"/></linearGradient>
<clipPath id="wc-above"><rect x="-30" y="-40" width="80" height="${EDGE + 40}"/></clipPath>
</defs>
<g transform="translate(-1.5 13)"><g class="stamp"><image href="${STAMP}" width="22" height="28.2" filter="url(#wc-sh)"/></g></g>
<g class="hit" filter="url(#wc-sh)">
<path d="${WIRE}" stroke="url(#wc-wire)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" clip-path="url(#wc-above)"/>
<path d="M 13.5 27 V 12 A 3.5 3.5 0 0 0 6.5 12 V 31.5 A 5 5 0 0 0 16.5 31.5 V ${EDGE}" stroke="url(#wc-wire)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M -1 ${EDGE} H 20" stroke="transparent" stroke-width="22"/></g></svg>`;
  // (the same drawing for the app's clip, in its own 20 x 42 box: the whole wire shows, as it isn't over the edge yet)
  const early = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/ id="wc-/g, ' id="wce-').replace(/url\(#wc-/g, "url(#wce-")
    .replace(' clip-path="url(#wce-above)"', "").replace(/ class="(hit|stamp)"/g, "");
  const twins = new Map();   // each Work sheet's scroller -> its clip
  const place = () => {
    // the app's own clip is redrawn in this design the moment it appears (and again whenever the app redraws it)
    document.querySelectorAll("svg #clip-wire-shadow-tab").forEach((d) => { const o = d.closest("svg"); o.dataset.wc = 1; o.innerHTML = early; });
    const sheets = [...document.querySelectorAll("[data-ws~=work] > [data-ws~=fit]")];
    twins.forEach((c, sc) => { if (!sc.isConnected || !sheets.some((s) => s.parentElement === sc)) { c.remove(); twins.delete(sc); } });
    sheets.forEach((sheet) => {
      const scroller = sheet.parentElement, host = scroller.parentElement, orig = host.querySelector("svg[data-wc]");
      const show = !!(orig && innerWidth >= 1024);
      if (orig) orig.style.visibility = show ? "hidden" : "";
      let clip = twins.get(scroller);
      if (!clip) {
        clip = document.createElement("div"); clip.className = "wclip"; clip.innerHTML = svg;
        clip.querySelector(".hit").addEventListener("click", () => host.querySelector("svg[data-wc]")?.parentElement?.click());   // (a click still goes to the app's clip)
        twins.set(scroller, clip);
      }
      clip.style.display = show ? "block" : "none";
      if (!show) return;
      // it lives beside the Work sheet's scroller and copies its z-index, so the Blog sheet covers it when it comes forward
      if (clip.previousElementSibling !== scroller) scroller.after(clip);
      const z = getComputedStyle(scroller).zIndex; if (clip.style.zIndex !== z) clip.style.zIndex = z;
      const r = sheet.getBoundingClientRect(), h = host.getBoundingClientRect(), k = 80 / 64; // px per clip unit
      clip.style.left = r.left - h.left - (9.5 + 22) * k + "px";
      clip.style.top = r.top - h.top + 8 - (EDGE + 28) * k + "px"; // the torn top edge sits ~8px below the sheet box
    });
  };
  // (once a frame, before it's drawn: it measured the sheet at every change to the page, dozens a frame while a case
  // study opens or closes, each one making the browser lay the whole page out again)
  // (and once more as things settle, 0.3 s and 0.9 s after the last change: a sheet coming forward eases into place
  // for a while after its last change, which left the clip a couple of px off)
  let due = 0, tail = 0;
  const soon = () => {
    due ||= requestAnimationFrame(() => { due = 0; place(); });
    clearTimeout(tail); tail = setTimeout(() => { place(); tail = setTimeout(place, 600); }, 300);
  };
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", place);
  place();
})();

// /about?photo=<file> (Tino links here) opens that visual diary photo as its colour polaroid, the same as tapping it.

(() => {
  let done = "";
  const open = () => {
    const id = location.pathname.replace(/\/$/, "") === "/about" && new URLSearchParams(location.search).get("photo");
    if (!id || done === location.search) return;
    done = location.search;
    const t0 = Date.now();
    const phone = innerWidth < 1024;
    const tryOpen = () => {
      const copies = [...document.querySelectorAll(`img[src*="/visualdiary/${id}."]`)], cap = copies[0]?.alt;
      const box = copies[0]?.closest('[class*="overflow-y-auto"]') || document.scrollingElement;   // (the phone page scrolls inside a div)
      const near = (el) => box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - innerHeight * 0.3, behavior: "instant" });
      if (!phone) {
        // wide screens: tapping any copy, even one off screen, brings the diary forward and opens its polaroid
        if (cap && [...document.querySelectorAll("p,span,div")].some((e) => !e.children.length && e.textContent.trim() === cap && e.getClientRects().length)) return;
        copies[0]?.closest(".cursor-pointer")?.click();
      } else if (copies[0]) {
        // phones: scroll to the strip, wait for the photo to slide into view, then tap it (it stops and shows in colour)
        near(copies[0]);
        const seen = copies.find((i) => { const r = i.getBoundingClientRect(); return r.left > 0 && r.right < innerWidth; });
        if (seen) { seen.closest(".cursor-pointer")?.click(); setTimeout(() => near(seen), 300); return; }
      }
      if (Date.now() - t0 < 20000) setTimeout(tryOpen, 250);
    };
    setTimeout(tryOpen, 600);
  };
  new MutationObserver(open).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener("popstate", open);
  open();
})();

// Keyboard and screen readers. An open case study is a dialog: what's behind it (the desk, its sheets, the hidden
// Work list) goes inert, focus moves to Back, and on close it returns to the card that opened it. Tino's panel takes
// focus when it opens, reads its answers out, and Esc closes him before the case study under him. Each page names its
// browser tab.
(() => {
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const open = () => [...document.querySelectorAll("[data-modal-scroll]")].find(vis);
  const tinoInput = () => [...document.querySelectorAll('input[placeholder^="Ask anything"]')].find(vis);
  const tinoClose = () => [...document.querySelectorAll('button[aria-label="Close Assistant"]')].find(vis);
  const tinoPanel = (i) => i && (i.closest("aside") || i.closest('[class*="fixed"]') || i.parentElement);
  const parked = new Set();
  let opener = null, wasOpen = null, wasTino = null, base = null;

  const release = () => { parked.forEach((e) => e.removeAttribute("inert")); parked.clear(); };
  const park = (ov, keep) => {
    const now = new Set();
    for (let a = ov; a && a !== document.body; a = a.parentElement)
      for (const s of a.parentElement.children)
        // (a blog stamp's lightbox, .lb, is a dialog over the case study: inert, its × fell through to the case study
        // under it and closed that instead)
        if (s !== a && !/^(SCRIPT|STYLE|NEXT-ROUTE-ANNOUNCER)$/.test(s.tagName) && !s.classList.contains("lb") && !keep.some((k) => k && s.contains(k))) now.add(s);
    parked.forEach((e) => { if (!now.has(e)) { e.removeAttribute("inert"); parked.delete(e); } });
    now.forEach((e) => { if (!e.hasAttribute("inert")) e.setAttribute("inert", ""); parked.add(e); });
  };
  // (only when it changes: setting the same title still rewrites it, a change to the page that ran this again 120ms
  // later, about 8 times a second for as long as the page was open, waking every other watcher on the page too)
  const name = (s) => { if (document.title !== s) document.title = s; };
  const titleOf = () => {
    const p = location.pathname.replace(/\/$/, "");
    return { "/about": "About", "/play": "Playground", "/blog": "Blog" }[p] || (p === "/work" ? "Work" : "");
  };

  const tick = () => {
    const ov = open();
    // the stamps on the Work cards are pictures: off the Tab order and out of the reading
    document.querySelectorAll('iframe[src*="stamp.html"]:not([tabindex])').forEach((f) => { f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); });
    document.querySelectorAll('[role="button"]:not([aria-label])').forEach((c) => { const h = c.querySelector("h3"); if (h) c.setAttribute("aria-label", "Open case study: " + h.textContent.trim()); });
    if (ov) {
      const h1 = ov.querySelector("h1");
      if (h1 && !h1.id) h1.id = "pf-case-title";
      ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
      if (h1) ov.setAttribute("aria-labelledby", h1.id);
      ov.querySelectorAll('button[title^="Back"]:not([aria-label])').forEach((b) => b.setAttribute("aria-label", "Back to work"));
      // (TL;DR / Full story says which one is on)
      ov.querySelectorAll('div[class*="shadow-[0_12px_32px"][class*="p-1"]').forEach((sw) => {
        if (!sw.hasAttribute("role")) { sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Story length"); }
        sw.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.className.includes("bg-[#141414]"))));
      });
      park(ov, [ov, tinoPanel(tinoInput())]);
      if (wasOpen !== ov) {
        const a = document.activeElement;
        if (!wasOpen) opener = a && a !== document.body && !ov.contains(a) ? (a.closest('[role="button"]')?.getAttribute("aria-label") || a) : null;
        wasOpen = ov;
        // (phones: her name on the page behind showed through beside Back)
        if (innerWidth < 1024) document.querySelectorAll("h1,h2,a,span,p").forEach((e) => { if (!e.dataset.pfName && !e.children.length && e.textContent.trim() === "Anoushka Ghosh" && !ov.contains(e)) e.dataset.pfName = "1"; });
        // (only when it was opened from the page: a deep link leaves focus alone, and Tab still starts inside it)
        const back = [...ov.querySelectorAll('button[title^="Back"]')].find(vis);
        if (back && opener && !ov.contains(document.activeElement)) back.focus({ preventScroll: true });
      }
      if (h1) name(h1.textContent.trim() + " | Anoushka Ghosh");
    } else if (wasOpen) {
      wasOpen = null; release();
      document.querySelectorAll('[data-modal-scroll][role="dialog"]').forEach((o) => { o.removeAttribute("role"); o.removeAttribute("aria-modal"); });
      const card = typeof opener === "string" ? [...document.querySelectorAll('[role="button"]')].find((c) => c.getAttribute("aria-label") === opener && vis(c)) : opener;
      if (card?.isConnected) card.focus({ preventScroll: true });
      opener = null;
    }
    if (!ov) { const t = titleOf(); base ??= document.title; name(t ? t + " | Anoushka Ghosh" : base); }

    // Tino
    const inp = tinoInput();
    if (inp) {
      if (!inp.hasAttribute("aria-label")) inp.setAttribute("aria-label", "Ask Tino a question");
      const panel = tinoPanel(inp);
      if (panel && !panel.hasAttribute("role")) { panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Ask Tino"); }
      const log = panel?.querySelector('[class*="overflow-y-auto"]');
      if (log && !log.hasAttribute("role")) { log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite"); }
      // (on a computer; a phone would open its keyboard over his suggestions)
      if (wasTino !== inp) { wasTino = inp; if (innerWidth >= 1024) inp.focus({ preventScroll: true }); }
    } else if (wasTino) {
      wasTino = null;
      const ask = [...document.querySelectorAll('button[title="Ask Tino about this project"], button[aria-label="Open AI assistant"]')].find(vis);
      if (ask && (!document.activeElement || document.activeElement === document.body)) ask.focus({ preventScroll: true });
    }
  };
  // (batched, a little after the page settles: the case study's turn-in changes classes on every frame)
  let queued = 0, first = 0;
  const run = () => { first = 0; tick(); };
  new MutationObserver(() => { clearTimeout(queued); first ||= performance.now(); queued = setTimeout(run, performance.now() - first > 600 ? 0 : 120); })
    .observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
  addEventListener("popstate", () => requestAnimationFrame(tick));
  tick();

  // Esc closes the top layer first: Tino, then the case study under him
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const x = tinoClose();
    if (!x) return;
    e.preventDefault(); e.stopImmediatePropagation();
    x.click();
    // (focus goes back to the button that opened him, once his pane has slid away)
    setTimeout(() => [...document.querySelectorAll('button[title="Ask Tino about this project"], button[aria-label="Open AI assistant"]')].find(vis)?.focus({ preventScroll: true }), 400);
  }, true);
})();

// Fixes from the Dec 24 design audit (refactoring-ui, web-typography, iOS HIG, microinteractions): reading width,
// headline breaks, one focus ring, contrast on small text, and on phones 16px in Tino's input (iOS zooms into anything
// smaller), 44pt touch areas on small controls and an 11px floor for the small caps labels.
(() => {
  const css = document.createElement("style");
  css.textContent = `
section[id^="reader-block-"] p[class*="leading-[1.68]"]{max-width:62ch}
[data-modal-scroll] :is(h1,h2,h3){text-wrap:balance}
:focus-visible{outline:2px solid #8E2F6B;outline-offset:3px}
input[placeholder^="Ask anything"]:focus-visible{outline:none}
input[placeholder^="Ask anything"]::placeholder{color:rgba(18,22,27,.68)!important;opacity:1}
.pf-disc{color:rgba(18,22,27,.68)!important}
.pf-num{color:#55595F}.group:hover .pf-num{color:#12161B}
.pf-sub{color:#70706C!important}
.pf-read{color:rgba(255,255,255,.78)!important}
.pf-skip{color:#fff!important;background:rgba(20,40,90,.55)!important;border-color:rgba(255,255,255,.3)!important}
.pf-skip:hover{background:rgba(20,40,90,.72)!important}
.pf-tap{display:inline-block;padding-block:4px}
html:has(.will-change-transform.pf-fade:not(.pf-off)),html:has(.will-change-transform.pf-fade:not(.pf-off)) body{overscroll-behavior:none}
@media (min-width:1024px){div:has(> button.fixed.top-5.left-5):has(> div .will-change-transform.pf-fade:not(.pf-off))::before{content:"";position:absolute;inset:0 0 auto;height:112px;z-index:70;pointer-events:none;background:linear-gradient(180deg,rgb(255 255 255/.96) 0%,rgb(255 255 255/.88) 45%,rgb(255 255 255/0) 100%)}}
@media (max-width:1023px){
input[placeholder^="Ask anything"]{font-size:16px!important}
button[aria-label="Open AI assistant"]{min-width:44px!important;min-height:44px!important}
:is(button[aria-label="Close Assistant"],button[aria-label="Send query"],[data-modal-scroll] button[title^="Back"],[data-modal-scroll] div[class*="shadow-[0_12px_32px"][class*="p-1"] button){position:relative}
:is(button[aria-label="Close Assistant"],button[aria-label="Send query"])::after{content:"";position:absolute;inset:-10px}
:is(button[aria-label^="Flip card"],.pf-skip)::after{content:"";position:absolute;inset:-13px -4px}
.pf-skip{right:72px!important;bottom:calc(env(safe-area-inset-bottom,0px) + 22px)!important}
div:has(> button.fixed.top-5.left-5):has(> div .will-change-transform.pf-fade:not(.pf-off))::before{content:"";position:fixed;inset:0 0 auto;height:96px;z-index:84;pointer-events:none;background:linear-gradient(180deg,rgb(255 255 255/.96) 0%,rgb(255 255 255/.88) 45%,rgb(255 255 255/0) 100%)}
[data-modal-scroll] button[title^="Back"]::after{content:"";position:absolute;inset:-3px -2px}
[data-modal-scroll] div[class*="shadow-[0_12px_32px"][class*="p-1"] button::after{content:"";position:absolute;inset:-9px 0}
:is([class*="text-[9px]"],[class*="text-[9.5px]"],[class*="text-[10px]"],[class*="text-[10.5px]"]){font-size:11px!important}
html:has([data-modal-scroll][role="dialog"]) [data-pf-name]{visibility:hidden}
}`;
  document.head.append(css);
})();

// Addresses for the Blog and the Playground's open projects, so a link, a refresh and the browser's Back all work.
// The app already opens the Blog at /blog and brings Work back at /work; it just didn't change the address when the
// Blog came forward from "scribbled thoughts". A Playground project's lightbox gets /play?open=<slug>: Back closes it,
// and the address opens it.
(() => {
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const path = () => location.pathname.replace(/\/$/, "");
  const PLAY = { coverflow: "Coverflow", wishes: "A little box of wishes", floe: "Floe", tower: "The Tower", ctrlz: "ctrl z", candle: "Candle onboarding", somnia: "Somnia", bumpy: "Bumpy AI" };

  // Blog (computers: on phones it's a tab)
  const blogFront = () => {
    const h = [...document.querySelectorAll("h1,h2")].find((x) => x.textContent.trim() === "Blog" && vis(x));
    if (!h) return null;
    const r = h.getBoundingClientRect(), t = document.elementFromPoint(r.x + 5, r.y + 5);
    return !!t && h.contains(t);
  };
  let settle = 0;
  const blog = () => {
    if (innerWidth < 1024 || new URLSearchParams(location.search).has("project")) return;
    const p = path(), on = blogFront();
    if (on === null) return;
    if (on && p === "/work") history.pushState(history.state, "", "/blog");
    else if (!on && p === "/blog") history.pushState(history.state, "", "/work");
  };

  // Playground lightbox
  const box = () => [...document.querySelectorAll("button, a")].filter((b) => /back to playground/i.test(b.textContent) && b.textContent.length < 40 && vis(b))[0];
  const shown = () => {
    const b = box();
    if (!b) return null;
    let c = b; for (let i = 0; i < 6 && c.parentElement; i++) c = c.parentElement;
    const text = c.innerText || "";
    return Object.keys(PLAY).find((s) => new RegExp(`(^|\\n)${PLAY[s].replace(/ /g, "\\s+")}(\\n|$)`, "i").test(text)) || null;
  };
  const card = (slug) => {
    const t = PLAY[slug];
    const hits = [...document.querySelectorAll("h2,h3,p,span,div")].filter((e) => e.children.length === 0 && e.textContent.trim() === t && vis(e) && !e.closest('[aria-hidden="true"],.pf-off'));
    // (the canvas repeats every card; the one nearest the middle of the screen)
    hits.sort((a, b) => { const d = (e) => { const r = e.getBoundingClientRect(); return Math.hypot(r.x - innerWidth / 2, r.y - innerHeight / 2); }; return d(a) - d(b); });
    return hits[0];
  };
  let mine = false;   // (the address entry for the open project is one this pushed, so closing can step back over it)
  let arriving = 0;   // (while a project named in the address is opening, the address stays as it is)
  const play = () => {
    if (path() !== "/play" || new URLSearchParams(location.search).has("project")) return;
    const want = new URLSearchParams(location.search).get("open"), now = shown();
    if (arriving && Date.now() < arriving && now !== want) return;
    if (now && now !== want) {
      if (want) history.replaceState(history.state, "", `/play?open=${now}`);   // (← → moved to another project)
      else { history.pushState(history.state, "", `/play?open=${now}`); mine = true; }
    } else if (!now && want && mine) { mine = false; history.back(); }
    else if (!now && want && !mine) history.replaceState(history.state, "", "/play");
  };
  // (once the page settles, or every 600 ms while something on it keeps changing)
  let first = 0;
  const run = () => { first = 0; blog(); play(); };
  const tick = () => { clearTimeout(settle); first ||= performance.now(); settle = setTimeout(run, performance.now() - first > 600 ? 0 : 350); };
  new MutationObserver(tick).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

  // arriving at /play?open=<slug> (a link, a refresh, or Forward): open it once the cards are there
  const arrive = () => {
    if (path() !== "/play") return;
    const want = new URLSearchParams(location.search).get("open");
    const now = shown();
    if (!want) { if (now) dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); return; }   // (Back closes it)
    if (now === want || !PLAY[want]) return;
    const t0 = Date.now();
    arriving = t0 + 8000;
    // (and again until it's open: the app may not be listening yet)
    const go = () => { if (shown() === want) { arriving = 0; return; } card(want)?.click(); if (Date.now() - t0 < 8000) setTimeout(go, 700); };
    go();
  };
  addEventListener("popstate", () => { mine = false; setTimeout(arrive, 50); });
  if (path() === "/play" && new URLSearchParams(location.search).get("open")) arriving = Date.now() + 9000;
  setTimeout(arrive, 900);
})();

// The visual diary's film strips play only on About. On a computer the About sheet stays on the desk under Work and
// Playground, so the strips kept running there unseen: three layers up to 5,500 px wide, moved and re-planned every
// frame, which a lighter laptop (a MacBook Air, an integrated-graphics PC) feels in every other animation. Phones only
// draw the diary on About.
(() => {
  const css = document.createElement("style");
  css.textContent = `@media (min-width:1024px){html:not([data-pf-about]) [class*="visual-diary-marquee"]{animation-play-state:paused!important}}`;
  document.head.append(css);
  const mark = () => document.documentElement.toggleAttribute("data-pf-about", location.pathname.replace(/\/$/, "") === "/about");
  for (const k of ["pushState", "replaceState"]) { const o = history[k]; history[k] = function (...a) { const r = o.apply(this, a); mark(); return r; }; }
  addEventListener("popstate", mark);
  // (the app's start-up rewrites <html>'s attributes, which dropped the mark on a page opened straight onto About)
  new MutationObserver(() => { const on = location.pathname.replace(/\/$/, "") === "/about"; if (on !== document.documentElement.hasAttribute("data-pf-about")) mark(); })
    .observe(document.documentElement, { attributes: true });
  mark();
})();
