// Anoushka's project section nav, in the case study reader: the sections of the case study, the one being read in
// blue, following the scroll; picking one scrolls to it. Desktop only, as on her site. It sits outside the app (the app
// draws the sections as <section id="reader-block-…">), so the app isn't changed.
// A stepper: dots joined by a line, like Guided Setup's steps; read sections filled, the current one a ring.
(() => {
  const ACCENT = "#3462BA", INK = "#666", FONT = `"Inter Tight", Inter, ui-sans-serif, system-ui, sans-serif`;
  const EASE = "cubic-bezier(.22, 1, .36, 1)";
  const look = "stepper";
  // (the work cards' thumbnail look, for media/stamp.html: kept from ?thumb=live|still|duotone|type|plain)
  try { const t = new URLSearchParams(location.search).get("thumb"); if (t) localStorage.setItem("an-thumb", t); } catch (e) {}

  // (the app owns <body> and redraws it after loading, so the nav and its style live in their own box, put back if removed)
  const box = document.createElement("div");
  box.innerHTML = `<style>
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
    .an-stepper { top: 112px; width: max-content; max-width: 184px; }
    .an-stepper .an-list { padding: 14px 0; gap: 0; }
    .an-stepper .an-list button { position: relative; padding: 6px 18px 6px 36px; white-space: normal; }
    .an-stepper .an-list button::before { content: ""; position: absolute; left: 16px; top: 11px; width: 8px; height: 8px; border-radius: 50%;
      background: rgb(250, 249, 246); box-shadow: inset 0 0 0 1.5px rgba(18, 18, 18, .25); transition: background-color .25s, box-shadow .25s, transform .25s; z-index: 1; }
    .an-stepper .an-list button[data-done]::before { background: ${ACCENT}; box-shadow: none; }
    .an-stepper .an-list button[data-active]::before { background: rgb(250, 249, 246); box-shadow: inset 0 0 0 2.5px ${ACCENT}; transform: scale(1.3); }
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
  const paper = (node) => { const sh = sheetOf(); if (sh) node.style.backgroundImage = getComputedStyle(sh).backgroundImage; };
  const CHEV = (d) => `<svg viewBox="0 0 16 16"><path d="${d}"/></svg>`;

  // the sections, listed on paper
  const list = () => {
    const wrap = el("div", "an-list"), bar = el("span", "an-bar");
    wrap.append(bar, ...sections.map((s, k) => { const b = el("button"); b.type = "button"; b.textContent = label(s); b.onclick = () => go(k); return b; }));
    return { wrap, bar, buttons: () => [...wrap.querySelectorAll("button")], update: (i) => { const bs = wrap.querySelectorAll("button");
      bs.forEach((b, k) => { b.toggleAttribute("data-active", k === i); b.toggleAttribute("data-done", k < i); });
      if (bs[i]) Object.assign(bar.style, { top: bs[i].offsetTop + "px", height: bs[i].offsetHeight + "px" }); } };
  };
  // draws the list, marks section i, and sits beside the sheet (place returns false when there's no room)
  const LOOKS = {
    stepper() {
      const l = list(); nav.classList.add("an-paper"); paper(nav);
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
    const sh = sheetOf(), ok = !!(sh && view && view.place(sh.getBoundingClientRect()));
    if (ok) document.documentElement.style.setProperty("--an-back-left", Math.round(nav.getBoundingClientRect().left) + "px");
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
  new MutationObserver(() => requestAnimationFrame(build)).observe(document.documentElement, { childList: true, subtree: true });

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

  // live figures from her pages report their height; size their frame to it
  addEventListener("message", (e) => {
    const h = e.data && e.data.onlyHeight;
    if (!h) return;
    const f = [...document.querySelectorAll("iframe")].find((f) => f.contentWindow === e.source);
    if (f) Object.assign(f.style, { aspectRatio: "auto", height: h + "px" });
  });
})();

// The playground canvas repeats every card around its endless board, so only the moving phones in view play
(() => {
  const seen = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause())), { rootMargin: "200px" });
  const watch = () => document.querySelectorAll('video[src*="-live.mp4"]:not([data-seen])').forEach((v) => { v.dataset.seen = 1; v.pause(); seen.observe(v); });
  new MutationObserver(watch).observe(document.documentElement, { childList: true, subtree: true });
  watch();
})();

// Playground preview: the videos with a soundtrack get a sound button (they start muted, as autoplay needs), and every
// project video gets an Enlarge button beside it that plays the video full screen, with controls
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
    .snd.on-video{right:12px;bottom:12px;height:32px;padding:0 12px 0 10px;border-radius:999px;background:rgba(18,22,27,.72);color:#fff;font-size:12px;letter-spacing:.01em;text-transform:none;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}`;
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
    e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${EXP}</svg>Enlarge`; e.setAttribute("aria-label", "Play the video full screen");
    e.addEventListener("click", (ev) => {
      ev.stopPropagation(); v.controls = true; v.play().catch(() => {});
      const go = v.requestFullscreen || v.webkitRequestFullscreen;
      if (go) go.call(v).catch?.(() => { v.controls = false; }); else v.webkitEnterFullscreen?.();   // (iPhone: its own player)
    });
    const back = () => { if (!(document.fullscreenElement || document.webkitFullscreenElement)) v.controls = false; };
    ["fullscreenchange", "webkitfullscreenchange"].forEach((n) => v.addEventListener(n, back));
    v.addEventListener("webkitendfullscreen", () => { v.controls = false; v.play().catch(() => {}); });
    holder.append(e, b); sync(v, b);
    // Enlarge sits on the same line, just left of the sound button (or in its place when the video has no sound)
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
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.boundingClientRect.width === 0) park(e.target);
    else if (e.isIntersecting) wake(e.target);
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
      f.style.setProperty("background", `url("${url}") 0 0 / 100% 100% no-repeat`, "important");
      const done = () => { if ((f.getAttribute("src") || "") === src) setTimeout(() => f.style.removeProperty("background"), 400); };
      f.addEventListener("load", done);
      // (the live part loads only once it's within about a screen of view, so ten whole pages don't all load at once)
      if (!f.dataset.parked) { f.dataset.parked = src; f.setAttribute("src", "about:blank"); }
      f.dataset.near = 1;
    };
    let ask = 0;
    const near = () => { ask = 0; document.querySelectorAll("iframe[data-near][data-parked]").forEach((f) => {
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
  };
  const svg = (d) => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const PERF = "linear-gradient(#000 0 0) content-box,radial-gradient(circle 6.5px,#0000 96%,#000) -10px -10px/20px 20px";
  const css = document.createElement("style");
  css.textContent = `img[src*="-strip.png"]{cursor:pointer}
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
    if (busy || !box) return; busy = true;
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
    const b = box; document.body.append(b);
    b.querySelector("img").src = await load(src(at)); if (box !== b) return;
    b.classList.add("on"); await run(b.querySelector(".st"), 1, 950); busy = false;
  };
  document.addEventListener("click", (e) => {
    const img = e.target.closest && e.target.closest('img[src*="-strip.png"]'); if (!img) return;
    const m = img.getAttribute("src").match(/^(.*)\/([\w-]+-strip)\.png/); if (!m || !STRIPS[m[2]]) return;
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

// While Coverflow's prototype is out full screen (its frame marks the page html.cz-out), the reader's Back and
// Ask Tino buttons step aside, and come back when it shrinks into the page
(() => {
  const css = document.createElement("style");
  css.textContent = ".cz-aside{opacity:0!important;pointer-events:none!important;transition:opacity .2s}";
  document.head.append(css);
  const floating = () => [...document.querySelectorAll("button.pointer-events-auto.rounded-full")]
    .filter((b) => /^(Back|Ask Tino)$/.test(b.textContent.trim()));
  new MutationObserver(() => {
    const out = document.documentElement.classList.contains("cz-out");
    floating().forEach((b) => b.classList.toggle("cz-aside", out));
    if (!out) document.querySelectorAll(".cz-aside").forEach((b) => b.classList.remove("cz-aside"));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
})();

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
  const WORK = ["mensio", "deploy-design-system", "denials", "automl"];
  const PLAY = ["ctrlz", "bumpy", "coverflow", "somnia", "candle", "portfolio", "tower", "floe"];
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
  window.__askTino = async ({ query, contextSlug, selectedText }) => {
    const page = WORK.includes(contextSlug) || PLAY.includes(contextSlug) ? `projects/${contextSlug}.html` : "index.html";
    try {
      const r = await fetch(WORKER, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: query, quote: selectedText || undefined, page, history: history.slice(-8) }),
      });
      if (!r.ok) return { ok: false, json: async () => ({}) };
      const { reply, chips } = await r.json();
      const text = (reply || "").replace(/\]\(([^)\s]+)\)/g, (all, href) => { const h = link(href); return `](${h.startsWith("/") ? location.origin + h : h})`; });   // (the app reads a bare path as a domain)
      history.push({ role: "user", text: query }, { role: "assistant", text });
      return { ok: true, json: async () => ({ text, suggestions: Array.isArray(chips) ? chips : [] }) };
    } catch (e) {
      return { ok: false, json: async () => ({}) };
    }
  };
})();

// On wide screens the Work sheet stays put (still running off the bottom of the screen, as before) and only its
// list scrolls inside the paper, so the sheet's edges,
// its heading and the "behind the scenes" log with its paper clip don't slide away as you scroll.
(() => {
  const css = document.createElement("style");
  css.textContent = `@media (min-width:1024px){
[data-ws~=scroll]{overflow:hidden!important;padding-bottom:0!important}
[data-ws~=scroll]>[data-ws~=fit]{height:calc(100vh - 48px)!important}
[data-ws~=scroll] [data-ws~=fit]{height:100%!important;min-height:0!important}
[data-ws~=scroll] [data-ws~=fit]{display:flex!important;flex-direction:column}
[data-ws~=scroll] [data-ws~=list]{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}
[data-ws~=scroll] [data-ws~=list]::-webkit-scrollbar{display:none}}`;
  document.head.append(css);
  const go = () => {
    const on = !new URLSearchParams(location.search).has("project");   // (not tied to /work: the note opens onto the Work sheet before the address changes)
    document.querySelectorAll("[data-ws~=scroll]").forEach((s) => { if (!on) delete s.dataset.ws; });
    if (!on) return;
    const head = [...document.querySelectorAll("h1,h2")].find((h) => h.textContent.trim() === "Work")?.closest(".shrink-0");
    const list = head?.nextElementSibling, box = head?.parentElement;
    const scroller = box?.closest('[class*="overflow-y-auto"]');
    if (!list || !scroller) return;
    // (data attributes, not classes: the app rewrites class names when it re-renders, e.g. as the Blog comes forward)
    for (let e = box; e && e !== scroller; e = e.parentElement) if (e.dataset.ws !== "fit") e.dataset.ws = "fit";
    if (list.dataset.ws !== "list") list.dataset.ws = "list";
    if (scroller.dataset.ws !== "scroll") { scroller.dataset.ws = "scroll"; scroller.scrollTop = 0; }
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
  const WIRE = "M 13.5 27 V 12 A 3.5 3.5 0 0 0 6.5 12 V 31.5 A 5 5 0 0 0 16.5 31.5 V 8.5 A 7 7 0 0 0 2.5 8.5 V 29";
  const EDGE = 9; // where the paper's top edge crosses the clip, in clip units
  const svg = `<svg width="80" height="100" viewBox="-22 -28 64 80" fill="none" overflow="visible" aria-hidden="true"><defs>
<filter id="wc-sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx=".5" dy="1" stdDeviation=".7" flood-color="#12161B" flood-opacity=".35"/></filter>
<linearGradient id="wc-wire" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#FFFFFF"/><stop offset="22%" stop-color="#D8DCE0"/><stop offset="48%" stop-color="#878F98"/><stop offset="72%" stop-color="#F5F7F8"/><stop offset="100%" stop-color="#636A72"/></linearGradient>
<clipPath id="wc-above"><rect x="-30" y="-40" width="80" height="${EDGE + 40}"/></clipPath>
</defs>
<g transform="translate(-1.5 13)"><g class="stamp"><image href="/media/note-stamp.png?v=5" width="22" height="28.2" filter="url(#wc-sh)"/></g></g>
<g class="hit" filter="url(#wc-sh)">
<path d="${WIRE}" stroke="url(#wc-wire)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" clip-path="url(#wc-above)"/>
<path d="M 13.5 27 V 12 A 3.5 3.5 0 0 0 6.5 12 V 31.5 A 5 5 0 0 0 16.5 31.5 V ${EDGE}" stroke="url(#wc-wire)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M -1 ${EDGE} H 20" stroke="transparent" stroke-width="22"/></g></svg>`;
  const clip = document.createElement("div");
  clip.className = "wclip"; clip.innerHTML = svg;
  // (the same drawing for the app's clip, in its own 20 x 42 box: the whole wire shows, as it isn't over the edge yet)
  const early = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/ id="wc-/g, ' id="wce-').replace(/url\(#wc-/g, "url(#wce-")
    .replace(' clip-path="url(#wce-above)"', "").replace(/ class="(hit|stamp)"/g, "");
  let orig = null;
  clip.querySelector(".hit").addEventListener("click", () => orig?.parentElement?.click());
  const place = () => {
    const sheet = document.querySelector("[data-ws~=scroll] > [data-ws~=fit]");
    // the app's own clip is redrawn in this design the moment it appears (and again whenever the app redraws it), so
    // the loading moments show it too
    const fresh = document.querySelector("svg #clip-wire-shadow-tab")?.closest("svg");
    if (fresh) { fresh.dataset.wc = 1; fresh.innerHTML = early; }
    if (!orig?.isConnected || fresh) orig = fresh || document.querySelector("svg[data-wc]") || null;
    const show = !!(sheet && orig && innerWidth >= 1024);
    if (orig) orig.style.visibility = show ? "hidden" : "";
    clip.style.display = show ? "block" : "none";
    if (!show) return;
    // it lives beside the Work sheet's scroller and copies its z-index, so the Blog sheet covers it when it comes forward
    // (added only after the app has rendered, never during hydration)
    const scroller = sheet.parentElement, host = scroller.parentElement;
    if (clip.previousElementSibling !== scroller) scroller.after(clip);
    const z = getComputedStyle(scroller).zIndex; if (clip.style.zIndex !== z) clip.style.zIndex = z;
    const r = sheet.getBoundingClientRect(), h = host.getBoundingClientRect(), k = 80 / 64; // px per clip unit
    clip.style.left = r.left - h.left - (9.5 + 22) * k + "px";
    clip.style.top = r.top - h.top + 8 - (EDGE + 28) * k + "px"; // the torn top edge sits ~8px below the sheet box
  };
  new MutationObserver(place).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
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

// While the note fades into the page (make-mine.py), the unused 3D fold layer stays hidden, so it can't flash for a frame,
// and the page fades in over its own light paper colour instead of the app's near-black backdrop
(() => {
  const css = document.createElement("style");
  css.textContent = "[data-note-out] .webgl-fold-stage{visibility:hidden!important}" +
    "[data-note-out] .bg-\\[\\#07070A\\]{background:#F5F5F5!important;transition:none!important}";
  document.head.append(css);
})();
