// The laptop mascot from Mac With Feelings, plus a few small enhancements.
// Everything degrades gracefully: with JavaScript off the page still reads fine.
(() => {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  // ---------- The face ----------
  const SCREEN = {
    happy: "#8fe3b5", content: "#a9d9f5", sleepy: "#7d8cd6", overwhelmed: "#c9a7f5",
    worried: "#f5b8cf", starving: "#f7d488", talking: "#a9d9f5",
  };
  const INK = "#1c1f24";
  const faceSVG = `
<svg viewBox="0 0 100 74" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g class="bob">
    <rect x="12" y="4" width="76" height="58" rx="7" fill="${INK}"/>
    <rect class="screen" x="16" y="8" width="68" height="50" rx="4"/>
    <path d="M6 63h88q2 7-4 7H10q-6 0-4-7Z" fill="#c8ccd4"/>
    <rect x="42" y="63" width="16" height="2.2" rx="1" fill="#9fa3ad"/>
    <g fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <g class="eyes-open" data-m="content talking"><ellipse cx="38" cy="28" rx="3" ry="4.2" fill="${INK}" stroke="none"/><ellipse cx="62" cy="28" rx="3" ry="4.2" fill="${INK}" stroke="none"/></g>
      <g data-m="happy"><path d="M33.8 30.5a4.5 4.5 0 0 1 8.4 0M57.8 30.5a4.5 4.5 0 0 1 8.4 0"/></g>
      <g data-m="sleepy"><path d="M33.6 27.5a4.5 4.5 0 0 0 8.8 0M57.6 27.5a4.5 4.5 0 0 0 8.8 0"/></g>
      <g data-m="overwhelmed">
        <circle cx="38" cy="28" r="6" fill="#fff" stroke-width="1.6"/><circle cx="62" cy="28" r="6" fill="#fff" stroke-width="1.6"/>
        <circle class="pupil" cx="38" cy="28" r="1.7" fill="${INK}" stroke="none"/><circle class="pupil" cx="62" cy="28" r="1.7" fill="${INK}" stroke="none"/>
        <path d="M22 18l3 2.5M78 18l-3 2.5M20 34l3.6-.6M80 34l-3.6-.6" stroke-width="1.6"/>
      </g>
      <g data-m="worried">
        <ellipse cx="38" cy="28.5" rx="4.5" ry="5.5" fill="${INK}" stroke="none"/><ellipse cx="62" cy="28.5" rx="4.5" ry="5.5" fill="${INK}" stroke="none"/>
        <circle cx="37" cy="26.5" r="1.6" fill="#fff" stroke="none"/><circle cx="61" cy="26.5" r="1.6" fill="#fff" stroke="none"/>
        <path d="M34 20l8-3M66 20l-8-3" stroke-width="2"/>
      </g>
      <g data-m="starving">
        <circle cx="38" cy="29.5" r="3.5" fill="${INK}" stroke="none"/><circle cx="62" cy="29.5" r="3.5" fill="${INK}" stroke="none"/>
        <path d="M33 27h10M57 27h10"/>
        <rect x="21" y="12" width="12" height="6" rx="1.2" stroke-width="1.2"/><rect x="22.2" y="13.2" width="2" height="3.6" fill="#dc3333" stroke="none"/>
      </g>
      <!-- mouths -->
      <path data-m="content" d="M43 43q7 5 14 0"/>
      <path data-m="happy" d="M41 41q9 12 18 0Z" fill="${INK}"/>
      <ellipse data-m="sleepy" cx="50" cy="44" rx="3" ry="2.6" fill="${INK}" stroke="none"/>
      <ellipse data-m="overwhelmed" cx="50" cy="44" rx="3.5" ry="4" stroke-width="2.4"/>
      <path data-m="worried" d="M44 45c4-5 8 3 12-1" stroke-width="2.2"/>
      <path data-m="starving" d="M43 46q7-7 14 0"/>
      <g data-m="talking" class="mouth-talk"><ellipse cx="50" cy="43" rx="5" ry="4" fill="${INK}" stroke="none"/><ellipse cx="50" cy="45" rx="3" ry="1.5" fill="#ec6b78" stroke="none"/></g>
    </g>
    <g data-m="happy worried" fill="#f27390" opacity=".45"><ellipse cx="30" cy="36" rx="4" ry="2"/><ellipse cx="70" cy="36" rx="4" ry="2"/></g>
    <g data-m="sleepy" class="zzz" fill="${INK}" font-family="system-ui, sans-serif" font-weight="800">
      <text x="70" y="22" font-size="8">z</text><text x="74" y="18" font-size="10">z</text><text x="78" y="14" font-size="12">z</text>
    </g>
  </g>
</svg>`;

  const faces = $$(".face");
  faces.forEach((el) => { el.innerHTML = faceSVG; paint(el); });
  function paint(el) { $(".screen", el).setAttribute("fill", SCREEN[el.dataset.mood] || SCREEN.content); }
  function setMood(el, mood) {
    if (el.dataset.mood === mood) return;
    el.dataset.mood = mood;
    paint(el);
  }

  const heroFace = $('[data-face="hero"]');
  const buddyFace = $('[data-face="buddy"]');

  // ---------- The visitor's situation ----------
  const hour = new Date().getHours();
  const night = hour < 5;
  let battery = null;
  if (navigator.getBattery) {
    navigator.getBattery().then((b) => {
      battery = b;
      const update = () => { baseMood = moodNow(); setMood(heroFace, baseMood); };
      b.addEventListener("levelchange", update);
      b.addEventListener("chargingchange", update);
      update();
    }).catch(() => {});
  }
  function moodNow() {
    if (battery && !battery.charging && battery.level <= 0.2) return "starving";
    if (night) return "sleepy";
    return "content";
  }
  let baseMood = moodNow();
  setMood(heroFace, baseMood);

  // ---------- Speech ----------
  const LINES = [
    "Hi! I'm the laptop from Mac With Feelings. Nipuna taught me to complain out loud.",
    "Fun fact: plain BM25 almost beat bge-m3 on Sinhala. I still haven't recovered.",
    "I run on a local LLM. No cloud, no secrets, just vibes and 8 GB of RAM.",
    "Nipuna's own Mac has 3% disk space left. Hire him so he can buy a bigger SSD.",
    "ආයුබෝවන්! It means 'may you live long'. I say it to every battery I meet.",
    "Click the projects, not me. Okay, you can click me too.",
    "No 99% skill bars on this page. Nobody is 99% at CSS.",
  ];
  function contextualLine() {
    if (battery && !battery.charging && battery.level <= 0.2) {
      return `Your battery is at ${Math.round(battery.level * 100)}%. I know that feeling. Plug in, then hire Nipuna.`;
    }
    if (night) {
      const h = hour === 0 ? 12 : hour;
      return `It's ${h} AM where you are. Why are we both awake?`;
    }
    return null;
  }

  let voiceOn = store.get("voice") === "on";
  const voiceBtn = $("#voice");
  const speechOK = "speechSynthesis" in window;
  if (!speechOK) voiceBtn.parentElement.firstChild.textContent = "Click the laptop";
  if (!speechOK) voiceBtn.remove();
  function renderVoice() { if (voiceBtn.isConnected) voiceBtn.textContent = voiceOn ? "voice on" : "voice off"; }
  renderVoice();
  voiceBtn && voiceBtn.addEventListener("click", () => {
    voiceOn = !voiceOn;
    store.set("voice", voiceOn ? "on" : "off");
    renderVoice();
    if (!voiceOn) speechSynthesis.cancel();
  });

  const timers = new WeakMap();
  function say(face, bubble, text) {
    clearTimeout(timers.get(bubble));
    bubble.textContent = text;
    bubble.style.setProperty("--mood", SCREEN[face.dataset.mood] || SCREEN.content);
    bubble.classList.add("show");
    const before = face.dataset.mood === "talking" ? baseMood : face.dataset.mood;
    setMood(face, "talking");

    // Flap the mouth: on real word boundaries when speaking aloud, else on a timer.
    let flapTimer = null;
    const flap = () => { face.classList.add("flap"); setTimeout(() => face.classList.remove("flap"), 120); };
    const words = text.split(/\s+/).length;
    let ms = Math.min(9000, Math.max(3200, words * 330));

    const done = () => {
      clearInterval(flapTimer);
      face.classList.remove("flap");
      setMood(face, before);
      timers.set(bubble, setTimeout(() => bubble.classList.remove("show"), 1600));
    };

    if (voiceOn && speechOK && face === heroFace) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/ආයුබෝවන්/g, "Ayubowan"));
      u.rate = 1.02;
      u.onboundary = flap;
      u.onend = done;
      u.onerror = done;
      speechSynthesis.speak(u);
      timers.set(bubble, setTimeout(done, 15000));
    } else {
      if (!reduceMotion) flapTimer = setInterval(flap, 240);
      timers.set(bubble, setTimeout(done, ms));
    }
  }

  let lineIndex = 0;
  const heroBubble = $("#hero-bubble");
  $("#mascot").addEventListener("click", () => {
    const ctx = lineIndex === 0 ? contextualLine() : null;
    say(heroFace, heroBubble, ctx || LINES[lineIndex % LINES.length]);
    lineIndex++;
    resetIdle();
  });
  $("#mascot").addEventListener("mouseenter", () => { if (heroFace.dataset.mood !== "talking") setMood(heroFace, "happy"); });
  $("#mascot").addEventListener("mouseleave", () => { if (heroFace.dataset.mood === "happy") setMood(heroFace, baseMood); });

  // Say hello once, shortly after the page loads.
  setTimeout(() => {
    if (window.scrollY < 200) say(heroFace, heroBubble, contextualLine() || "Hi! Click me. I have opinions.");
  }, 1400);

  // ---------- Idle: fall asleep ----------
  let idleTimer;
  function resetIdle() {
    clearTimeout(idleTimer);
    if (heroFace.dataset.mood === "sleepy" && !night) setMood(heroFace, baseMood);
    if (buddyFace.dataset.mood === "sleepy") setMood(buddyFace, "content");
    idleTimer = setTimeout(() => {
      setMood(heroFace, "sleepy");
      setMood(buddyFace, "sleepy");
    }, 30000);
  }
  ["pointermove", "keydown", "scroll", "touchstart"].forEach((e) => addEventListener(e, resetIdle, { passive: true }));
  resetIdle();

  // ---------- The buddy in the corner ----------
  const buddy = $("#buddy");
  const buddyBubble = $("#buddy-bubble");
  const SECTION_LINES = {
    work: "These are the good ones. The 2023 C++ calculators are in the archive.",
    "lanka-rag": "Singlish search tops out at 0.31. Even I could do better. Probably.",
    mwf: "Hey, that's me! Nine moods and counting.",
    path: "From console calculators to retrieval benchmarks. Character development!",
    skills: "No 99% skill bars here. Honest numbers only.",
    contact: "Go on, send the email. I'll keep this tab open.",
  };
  const said = new Set();
  const heroSection = $(".hero");
  new IntersectionObserver(([e]) => buddy.classList.toggle("on", !e.isIntersecting), { threshold: 0.15 }).observe(heroSection);

  const sectionObserver = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const key = e.target.dataset.buddy;
      if (!e.isIntersecting || said.has(key) || !buddy.classList.contains("on")) continue;
      said.add(key);
      say(buddyFace, buddyBubble, SECTION_LINES[key]);
    }
  }, { threshold: 0.45 });
  $$("[data-buddy]").forEach((el) => sectionObserver.observe(el));

  let buddyIndex = 0;
  buddy.addEventListener("click", () => {
    say(buddyFace, buddyBubble, LINES[(buddyIndex++ + 2) % LINES.length]);
  });

  // Scroll really fast and it gets overwhelmed.
  let lastY = scrollY, lastT = performance.now(), calmTimer;
  addEventListener("scroll", () => {
    const now = performance.now();
    const speed = Math.abs(scrollY - lastY) / Math.max(1, now - lastT);
    lastY = scrollY; lastT = now;
    if (speed > 4.5 && buddyFace.dataset.mood !== "talking") {
      setMood(buddyFace, "overwhelmed");
      clearTimeout(calmTimer);
      calmTimer = setTimeout(() => setMood(buddyFace, "content"), 1200);
    }
  }, { passive: true });

  // ---------- The lanka-rag chart ----------
  const DATA = [
    ["bge-m3", 0.913, "best"],
    ["snowflake-arctic-embed2", 0.906],
    ["BM25, character n-grams", 0.899, "bm25"],
    ["granite-embedding", 0.814],
    ["BM25, words", 0.755, "bm25"],
    ["embeddinggemma", 0.718],
    ["paraphrase-multilingual", 0.557],
    ["qwen3-embedding 0.6B", 0.410],
    ["nomic-embed-text (English-only)", 0.078, "", "near random"],
  ];
  const rows = $("#chart-rows");
  rows.innerHTML = DATA.map(([name, v, kind = "", note = ""]) => {
    const w = (v * 100).toFixed(1) + "%";
    return `<div class="row ${kind}"><span class="label" title="${name}">${name}</span>
      <span class="track" style="--w:${w}"><span class="fill" style="display:block;width:${w}"></span>${note ? `<span class="note">← ${note}</span>` : ""}</span>
      <span class="val">${v.toFixed(3).slice(1)}</span></div>`;
  }).join("");

  // ---------- Reveal on scroll ----------
  const revealer = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("seen"); revealer.unobserve(e.target); }
  }, { threshold: 0.12 });
  $$(".reveal, .chart").forEach((el) => revealer.observe(el));

  // ---------- Live numbers: GitHub stars, PyPI version ----------
  (async () => {
    try {
      const res = await fetch("https://api.github.com/users/Nipuna-Lakruwan/repos?per_page=100&type=owner");
      if (!res.ok) return;
      const stars = Object.fromEntries((await res.json()).map((r) => [r.name, r.stargazers_count]));
      $$("[data-repo]").forEach((el) => {
        const n = stars[el.dataset.repo];
        if (n > 0) el.textContent = `★ ${n}`;
      });
      $$("[data-stars-of]").forEach((el) => {
        const n = stars[el.dataset.starsOf];
        if (n) el.textContent = n;
      });
    } catch (e) {}
  })();
  (async () => {
    try {
      const res = await fetch("https://pypi.org/pypi/lanka-rag/json");
      if (!res.ok) return;
      const v = (await res.json()).info.version;
      $$("[data-pypi]").forEach((el) => { el.textContent = `  · v${v}`; el.style.color = "var(--ink-3)"; });
    } catch (e) {}
  })();

  // ---------- Copy, theme, nav ----------
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; }
    catch (e) { b.textContent = "Select it"; }
    setTimeout(() => (b.textContent = "Copy"), 1600);
  }));

  $("#theme").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    store.set("theme", root.dataset.theme);
  });

  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
