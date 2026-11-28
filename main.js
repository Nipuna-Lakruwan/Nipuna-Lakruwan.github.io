// The laptop mascot from Mac With Feelings, plus easter eggs and small enhancements.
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
  const EMAIL = "senarath.lakruwan@gmail.com";

  // ---------- The face ----------
  const SCREEN = {
    happy: "#8fe3b5", content: "#a9d9f5", sleepy: "#7d8cd6", overwhelmed: "#c9a7f5",
    worried: "#f5b8cf", starving: "#f7d488", talking: "#a9d9f5", overheated: "#ff9a76",
    dizzy: "#bcdc8c", party: "#ffd36e",
  };
  const INK = "#1c1f24";
  const spiral = (cx) =>
    `<path class="swirl" d="M${cx} 28m-.8 0a.8.8 0 1 1 1.6 0a1.8 1.8 0 1 1-3.6 0a2.8 2.8 0 1 1 5.6 0a3.8 3.8 0 1 1-7.6 0" stroke-width="1.6"/>`;
  const faceSVG = `
<svg viewBox="0 0 100 74" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g class="bob">
    <rect x="12" y="4" width="76" height="58" rx="7" fill="${INK}"/>
    <rect class="screen" x="16" y="8" width="68" height="50" rx="4"/>
    <path d="M6 63h88q2 7-4 7H10q-6 0-4-7Z" fill="#c8ccd4"/>
    <rect x="42" y="63" width="16" height="2.2" rx="1" fill="#9fa3ad"/>
    <g fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <g class="look">
        <g class="eyes-open" data-m="content talking"><ellipse cx="38" cy="28" rx="3" ry="4.2" fill="${INK}" stroke="none"/><ellipse cx="62" cy="28" rx="3" ry="4.2" fill="${INK}" stroke="none"/></g>
        <g data-m="happy"><path d="M33.8 30.5a4.5 4.5 0 0 1 8.4 0M57.8 30.5a4.5 4.5 0 0 1 8.4 0"/></g>
        <g data-m="sleepy"><path d="M33.6 27.5a4.5 4.5 0 0 0 8.8 0M57.6 27.5a4.5 4.5 0 0 0 8.8 0"/></g>
        <g data-m="overwhelmed">
          <circle cx="38" cy="28" r="6" fill="#fff" stroke-width="1.6"/><circle cx="62" cy="28" r="6" fill="#fff" stroke-width="1.6"/>
          <circle class="pupil" cx="38" cy="28" r="1.7" fill="${INK}" stroke="none"/><circle class="pupil" cx="62" cy="28" r="1.7" fill="${INK}" stroke="none"/>
        </g>
        <g data-m="worried">
          <ellipse cx="38" cy="28.5" rx="4.5" ry="5.5" fill="${INK}" stroke="none"/><ellipse cx="62" cy="28.5" rx="4.5" ry="5.5" fill="${INK}" stroke="none"/>
          <circle cx="37" cy="26.5" r="1.6" fill="#fff" stroke="none"/><circle cx="61" cy="26.5" r="1.6" fill="#fff" stroke="none"/>
        </g>
        <g data-m="starving">
          <circle cx="38" cy="29.5" r="3.5" fill="${INK}" stroke="none"/><circle cx="62" cy="29.5" r="3.5" fill="${INK}" stroke="none"/>
          <path d="M33 27h10M57 27h10"/>
        </g>
        <g data-m="overheated"><path d="M34 24l7 4-7 4M66 24l-7 4 7 4"/></g>
        <g data-m="dizzy">${spiral(38)}${spiral(62)}</g>
        <g data-m="party">
          <rect x="30" y="23" width="16" height="9" rx="3" fill="${INK}" stroke="none"/><rect x="54" y="23" width="16" height="9" rx="3" fill="${INK}" stroke="none"/>
          <path d="M46 26h8" stroke-width="2"/><path d="M33 25.5h4" stroke="#fff" stroke-width="1.2" opacity=".7"/>
        </g>
      </g>
      <g data-m="overwhelmed"><path d="M22 18l3 2.5M78 18l-3 2.5M20 34l3.6-.6M80 34l-3.6-.6" stroke-width="1.6"/></g>
      <g data-m="worried"><path d="M34 20l8-3M66 20l-8-3" stroke-width="2"/></g>
      <g data-m="starving"><rect x="21" y="12" width="12" height="6" rx="1.2" stroke-width="1.2"/><rect x="22.2" y="13.2" width="2" height="3.6" fill="#dc3333" stroke="none"/></g>
      <!-- mouths -->
      <path data-m="content" d="M43 43q7 5 14 0"/>
      <path data-m="happy party" d="M41 41q9 12 18 0Z" fill="${INK}"/>
      <ellipse data-m="sleepy" cx="50" cy="44" rx="3" ry="2.6" fill="${INK}" stroke="none"/>
      <ellipse data-m="overwhelmed" cx="50" cy="44" rx="3.5" ry="4" stroke-width="2.4"/>
      <path data-m="worried" d="M44 45c4-5 8 3 12-1" stroke-width="2.2"/>
      <path data-m="starving" d="M43 46q7-7 14 0"/>
      <path data-m="overheated dizzy" d="M41 44q2.25-3 4.5 0t4.5 0 4.5 0 4.5 0" stroke-width="2.2"/>
      <ellipse data-m="overheated" cx="53" cy="47.5" rx="2.4" ry="3" fill="#ec6b78" stroke="none"/>
      <g data-m="talking" class="mouth-talk"><ellipse cx="50" cy="43" rx="5" ry="4" fill="${INK}" stroke="none"/><ellipse cx="50" cy="45" rx="3" ry="1.5" fill="#ec6b78" stroke="none"/></g>
    </g>
    <g data-m="happy worried party" fill="#f27390" opacity=".45"><ellipse cx="30" cy="37" rx="4" ry="2"/><ellipse cx="70" cy="37" rx="4" ry="2"/></g>
    <path data-m="overheated" class="sweat" d="M77 13q-4 6 0 7q4-1 0-7Z" fill="#5ca6f2"/>
    <g data-m="sleepy" class="zzz" fill="${INK}" font-family="system-ui, sans-serif" font-weight="800">
      <text x="70" y="22" font-size="8">z</text><text x="74" y="18" font-size="10">z</text><text x="78" y="14" font-size="12">z</text>
    </g>
    <text data-m="party" x="20" y="18" font-size="9">🎉</text>
  </g>
</svg>`;

  $$(".face").forEach((el) => { el.innerHTML = faceSVG; paint(el); });
  function paint(el) { $(".screen", el).setAttribute("fill", SCREEN[el.dataset.mood] || SCREEN.content); }
  function setMood(el, mood) {
    if (!el || el.dataset.mood === mood) return;
    el.dataset.mood = mood;
    paint(el);
  }
  const heroFace = $('[data-face="hero"]');
  const buddyFace = $('[data-face="buddy"]');
  const tinyFace = $('[data-face="tiny"]');

  // Eyes follow the pointer.
  if (!reduceMotion) {
    addEventListener("pointermove", (e) => {
      for (const face of [heroFace, buddyFace]) {
        const r = face.getBoundingClientRect();
        if (!r.width) continue;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height * 0.38);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 400);
        $(".look", face).style.transform = `translate(${(dx / d) * 3 * k}px, ${(dy / d) * 2.2 * k}px)`;
      }
    }, { passive: true });
  }

  // ---------- The visitor's situation ----------
  const hour = new Date().getHours();
  const night = hour < 5;
  let battery = null;
  let partying = false;
  if (navigator.getBattery) {
    navigator.getBattery().then((b) => {
      battery = b;
      const update = () => { baseMood = moodNow(); if (!partying) setMood(heroFace, baseMood); };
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
    "Fun fact: a 30-year-old keyword algorithm almost beat bge-m3 on Sinhala. I still haven't recovered.",
    "I run on a local LLM. No cloud, no secrets, just vibes and 8 GB of RAM.",
    "Nipuna's own Mac has 3% disk space left. Hire him so he can buy a bigger SSD.",
    "ආයුබෝවන්! It means 'may you live long'. I say it to every battery I meet.",
    "My therapist says I project. I'm a laptop. Of course I project.",
    "I'd tell you a UDP joke, but you might not get it.",
    "There's a terminal at the bottom of this page. I'm not saying type 'sudo hire nipuna'. I'm just saying it's there.",
  ];
  const ANNOYED = {
    6: ["Okay, that tickles.", "content"],
    9: ["You know I'm a laptop, not a stress ball, right?", "worried"],
    12: ["I'm overheating. I don't even have a fan!", "overheated"],
    15: ["Everything is spinning. Is this what recruiters feel like?", "dizzy"],
    18: ["Fine. You win. Secret: try the Konami code. ↑↑↓↓←→←→BA", "party"],
  };
  function contextualLine() {
    if (battery && !battery.charging && battery.level <= 0.2) {
      return `Your battery is at ${Math.round(battery.level * 100)}%. I know that feeling. Plug in, then hire Nipuna.`;
    }
    if (night) return `It's ${hour === 0 ? 12 : hour} AM where you are. Why are we both awake?`;
    return null;
  }

  let voiceOn = store.get("voice") === "on";
  const voiceBtn = $("#voice");
  const speechOK = "speechSynthesis" in window;
  if (!speechOK && voiceBtn) {
    voiceBtn.previousSibling.textContent = "Click the laptop";
    voiceBtn.remove();
  }
  function renderVoice() { if (voiceBtn && voiceBtn.isConnected) voiceBtn.textContent = voiceOn ? "voice on" : "voice off"; }
  renderVoice();
  voiceBtn && voiceBtn.addEventListener("click", () => {
    voiceOn = !voiceOn;
    store.set("voice", voiceOn ? "on" : "off");
    renderVoice();
    if (!voiceOn) speechSynthesis.cancel();
  });

  const timers = new WeakMap();
  // Shows a line in the face's bubble. `hold` is the mood to show while talking (default: mouth flapping).
  function say(face, bubble, text, hold) {
    clearTimeout(timers.get(bubble));
    clearInterval(timers.get(face));
    bubble.textContent = text;
    const before = ["talking", "overheated", "dizzy", "party"].includes(face.dataset.mood)
      ? (face === heroFace ? baseMood : "content")
      : face.dataset.mood;
    const showing = hold || "talking";
    setMood(face, showing);
    bubble.style.setProperty("--mood", SCREEN[showing === "talking" ? before : showing] || SCREEN.content);
    bubble.classList.add("show");

    const flap = () => { face.classList.add("flap"); setTimeout(() => face.classList.remove("flap"), 120); };
    const ms = Math.min(9000, Math.max(3200, text.split(/\s+/).length * 330));
    const done = () => {
      clearInterval(timers.get(face));
      face.classList.remove("flap");
      if (!(partying && face === heroFace)) setMood(face, before);
      timers.set(bubble, setTimeout(() => bubble.classList.remove("show"), 1600));
    };

    if (voiceOn && speechOK && face === heroFace) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/ආයුබෝවන්/g, "Ayubowan").replace(/[↑↓←→]/g, ""));
      u.rate = 1.02;
      u.onboundary = showing === "talking" ? flap : null;
      u.onend = done;
      u.onerror = done;
      speechSynthesis.speak(u);
      timers.set(bubble, setTimeout(done, 15000));
    } else {
      if (!reduceMotion && showing === "talking") timers.set(face, setInterval(flap, 240));
      timers.set(bubble, setTimeout(done, ms));
    }
  }

  const heroBubble = $("#hero-bubble");
  const mascot = $("#mascot");
  let lineIndex = 0, clicks = 0, clickReset;
  mascot.addEventListener("click", () => {
    clicks++;
    clearTimeout(clickReset);
    clickReset = setTimeout(() => (clicks = 0), 8000);
    if (ANNOYED[clicks]) {
      const [text, mood] = ANNOYED[clicks];
      if (!reduceMotion && clicks >= 12) { mascot.classList.remove("shake"); void mascot.offsetWidth; mascot.classList.add("shake"); }
      if (mood === "party") party();
      say(heroFace, heroBubble, text, mood === "content" ? undefined : mood);
      return;
    }
    if (clicks > 18) return; // it's sulking
    const ctx = lineIndex === 0 ? contextualLine() : null;
    say(heroFace, heroBubble, ctx || LINES[lineIndex % LINES.length]);
    lineIndex++;
    resetIdle();
  });
  mascot.addEventListener("mouseenter", () => { if (heroFace.dataset.mood === baseMood && !partying) setMood(heroFace, "happy"); });
  mascot.addEventListener("mouseleave", () => { if (heroFace.dataset.mood === "happy" && !partying) setMood(heroFace, baseMood); });

  setTimeout(() => {
    if (scrollY < 200 && clicks === 0 && lineIndex === 0) say(heroFace, heroBubble, contextualLine() || "Hi! Click me. I have opinions.");
  }, 1400);

  // ---------- Idle: fall asleep ----------
  let idleTimer;
  function resetIdle() {
    clearTimeout(idleTimer);
    if (heroFace.dataset.mood === "sleepy" && !night) setMood(heroFace, baseMood);
    if (buddyFace.dataset.mood === "sleepy") setMood(buddyFace, "content");
    idleTimer = setTimeout(() => {
      if (partying) return;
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
    work: "These are the good ones. The C++ calculators are in witness protection.",
    "lanka-rag": "Singlish search tops out at 0.31. Even I could do better. Probably.",
    mwf: "Hey, that's me! Nine moods and counting. Mostly grumpy.",
    ask: "Go on, ask me something. I run a whole search engine now. In your browser. I'm basically Google.",
    results: "See the grey bar? He kept the one where the baseline won. Honest to a fault.",
    oss: "He found a bug in his own benchmark, then fixed it in other people's libraries. Bold.",
    numbers: "Every number here is true. The tea one is an underestimate.",
    path: "From console calculators to retrieval benchmarks. Character development!",
    skills: "No 99% skill bars here. Honest numbers only.",
    contact: "Go on, send the email. Or use the terminal, if you're fancy.",
  };
  const said = new Set();
  new IntersectionObserver(([e]) => buddy.classList.toggle("on", !e.isIntersecting), { threshold: 0.15 }).observe($(".hero"));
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
  buddy.addEventListener("click", () => say(buddyFace, buddyBubble, LINES[(buddyIndex++ + 5) % LINES.length]));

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

  // ---------- Leave the tab and it gets sad ----------
  const title = document.title;
  const favicon = $('link[rel="icon"]');
  const favHappy = favicon.href;
  const favSad = "data:image/svg+xml," + encodeURIComponent(
    '<svg viewBox="0 0 100 74" xmlns="http://www.w3.org/2000/svg"><rect x="12" y="4" width="76" height="58" rx="7" fill="#1c1f24"/><rect x="16" y="8" width="68" height="50" rx="4" fill="#f5b8cf"/><path d="M6 63h88q2 7-4 7H10q-6 0-4-7Z" fill="#c8ccd4"/><ellipse cx="38" cy="29" rx="5" ry="6" fill="#1c1f24"/><ellipse cx="62" cy="29" rx="5" ry="6" fill="#1c1f24"/><path d="M42 47q8-8 16 0" fill="none" stroke="#1c1f24" stroke-width="3.4" stroke-linecap="round"/></svg>');
  let leftAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      leftAt = Date.now();
      document.title = "Come back 🥺 I have feelings";
      favicon.href = favSad;
    } else {
      if (!leftAt) return;
      favicon.href = favHappy;
      const away = (Date.now() - leftAt) / 1000;
      document.title = "You're back! 😄";
      setTimeout(() => (document.title = title), 2200);
      leftAt = 0;
      if (away > 4) {
        const line = away > 120
          ? `You were gone ${Math.round(away / 60)} minutes. I counted every one.`
          : "You left me for another tab. I saw that.";
        const onHero = scrollY < 300;
        say(onHero ? heroFace : buddyFace, onHero ? heroBubble : buddyBubble, line);
      }
    }
  });

  // ---------- Party mode: Konami code, the terminal, or 18 clicks ----------
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konami = 0;
  addEventListener("keydown", (e) => {
    if (e.target.matches && e.target.matches("input, textarea")) return;
    konami = e.key.toLowerCase() === KONAMI[konami].toLowerCase() ? konami + 1 : (e.key === "ArrowUp" ? 1 : 0);
    if (konami === KONAMI.length) { konami = 0; party(); say(heroFace, heroBubble, "KONAMI! Thirty extra lives. I'm spending all of them on RAM.", "party"); }
  });
  function party() {
    partying = true;
    [heroFace, buddyFace, tinyFace].forEach((f) => setMood(f, "party"));
    if (!reduceMotion) {
      const layer = document.createElement("div");
      layer.className = "confetti";
      const bits = ["💻", "🎉", "☕", "✨", "🦚", "🥳", "🧠"];
      for (let i = 0; i < 70; i++) {
        const s = document.createElement("span");
        s.textContent = bits[i % bits.length];
        s.style.left = Math.random() * 100 + "vw";
        s.style.animationDuration = 2.4 + Math.random() * 2.6 + "s";
        s.style.animationDelay = Math.random() * 1.2 + "s";
        layer.appendChild(s);
      }
      document.body.appendChild(layer);
      setTimeout(() => layer.remove(), 6500);
    }
    setTimeout(() => {
      partying = false;
      setMood(heroFace, baseMood);
      setMood(buddyFace, "content");
      setMood(tinyFace, "happy");
    }, 7000);
  }

  // ---------- The terminal ----------
  const out = $("#term-out");
  const input = $("#term-input");
  const history = [];
  let hIndex = 0;
  const JOKES = [
    "Why did the embedding model break up with BM25? It wanted something deeper. BM25 scored 0.899 anyway.",
    "A SQL query walks into a bar, sees two tables and asks: may I join you?",
    "My code works and I have no idea why. My code doesn't work and I have no idea why. Balance.",
    "I told my Mac it had too many tabs open. It took it personally. Literally, it's an app now.",
    "There are 10 kinds of people: those who understand binary, and recruiters who are about to hire me anyway.",
  ];
  const print = (html, cls = "") => {
    const p = document.createElement("p");
    if (cls) p.className = cls;
    p.innerHTML = html;
    out.appendChild(p);
    out.scrollTop = out.scrollHeight;
  };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const COMMANDS = {
    help: () => print("<b>whoami</b>  <b>about</b>  <b>projects</b>  <b>skills</b>  <b>contact</b>  <b>hire</b>  <b>joke</b>  <b>tea</b>  <b>mood</b>  <b>party</b>  <b>clear</b>"),
    whoami: () => print("visitor (probably a recruiter; hopefully a nice one)"),
    about: () => print("Nipuna Lakruwan. Software engineer becoming an AI engineer, from Kandana, Sri Lanka.\nBuilds things that think, then measures whether they actually do."),
    projects: () => print([
      ["lanka-rag", "https://github.com/Nipuna-Lakruwan/lanka-rag", "which embedding model understands Sinhala"],
      ["mac-with-feelings", "https://github.com/Nipuna-Lakruwan/mac-with-feelings", "your Mac, but emotional"],
      ["AndroidMirror-macOS", "https://github.com/Nipuna-Lakruwan/AndroidMirror-macOS", "phone on your Mac"],
      ["PulseEQ", "https://github.com/Nipuna-Lakruwan/PulseEQ", "menu-bar equalizer"],
      ["lanka-news-lens", "https://nipuna-lakruwan.github.io/lanka-news-lens/", "one story, three languages"],
      ["lanka-flood-forecast", "https://nipuna-lakruwan.github.io/lanka-flood-forecast/", "river levels, 24 h ahead"],
      ["visual-qr-studio", "https://nipuna-lakruwan.github.io/visual-qr-studio/", "QR codes that are also art"],
      ["haystack#13781", "https://github.com/deepset-ai/haystack/pull/13781", "merged: Sinhala-safe BM25"],
    ].map(([n, u, d]) => `<a href="${u}">${n}</a>  ${d}`).join("\n")),
    ls: () => COMMANDS.projects(),
    skills: () => print("python  pytorch  langchain  ollama  rag  lightgbm  typescript  webgl  swift  swiftui  docker  github-actions\n(no percentages were harmed in the making of this list)"),
    contact: () => print(`<a href="mailto:${EMAIL}">${EMAIL}</a>\n<a href="https://www.linkedin.com/in/nipuna-lakruwan-6b740627a">linkedin.com/in/nipuna-lakruwan</a>`),
    email: () => COMMANDS.contact(),
    hire: () => print("Permission denied. Try <b>sudo hire nipuna</b>. (It's a joke. Please hire.)", "err"),
    sudo: (args) => {
      if (/^hire\b/.test(args)) {
        print("[sudo] password for recruiter: ********");
        setTimeout(() => print("✓ Permission granted. Excellent decision."), 500);
        setTimeout(() => print(`→ <a href="mailto:${EMAIL}?subject=We'd%20like%20to%20hire%20you">Opening a very important email…</a>`), 1000);
        setTimeout(() => { party(); say(heroFace, heroBubble, "WE GOT HIRED! I mean, he did. I'm emotionally invested.", "party"); }, 1100);
      } else if (/^rm\b/.test(args)) {
        COMMANDS.rm(args.slice(3));
      } else {
        print(`sudo: ${esc(args || "")}: you have root, but not that kind of root.`, "err");
      }
    },
    rm: (args) => {
      if (/-rf?\s+\//.test(args)) {
        print("Nice try. My Mac only has 3% disk space left; there's nothing to delete.", "err");
        say(scrollY < 300 ? heroFace : buddyFace, scrollY < 300 ? heroBubble : buddyBubble, "DID SOMEONE SAY rm -rf?!", "dizzy");
      } else print("rm: I'm not deleting anything. I have attachment issues.", "err");
    },
    joke: () => print(JOKES[Math.floor(Math.random() * JOKES.length)]),
    tea: () => print("Error 418: I'm a teapot. Ceylon, obviously."),
    coffee: () => print("Error 418: this is a Ceylon tea household. Try <b>tea</b>."),
    mood: () => print(`The laptop is feeling: <b>${heroFace.dataset.mood}</b>. It asked me not to tell you.`),
    party: () => { party(); print("🎉 party mode enabled"); },
    clear: () => { out.innerHTML = ""; },
    exit: () => print("You can't exit. You're in my portfolio now."),
    vim: () => print("You're stuck in vim now. Just kidding. Nobody escapes vim that easily, though.", "err"),
    hello: () => print("ආයුබෝවන්! 👋"),
    ayubowan: () => print("ආයුබෝවන්! Long life to you, and to your battery."),
  };
  $("#term-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = input.value.trim();
    input.value = "";
    if (!raw) return;
    history.push(raw);
    hIndex = history.length;
    print(`$ ${esc(raw)}`, "cmd");
    const [name, ...rest] = raw.split(/\s+/);
    const fn = COMMANDS[name.toLowerCase()];
    if (fn) fn(rest.join(" "));
    else print(`command not found: ${esc(name)}. Did you mean <b>hire</b>?`, "err");
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && hIndex > 0) { input.value = history[--hIndex]; e.preventDefault(); }
    if (e.key === "ArrowDown") { hIndex = Math.min(history.length, hIndex + 1); input.value = history[hIndex] || ""; e.preventDefault(); }
  });
  $("#term").addEventListener("click", () => input.focus({ preventScroll: true }));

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
  $("#chart-rows").innerHTML = DATA.map(([name, v, kind = "", note = ""]) => {
    const w = (v * 100).toFixed(1) + "%";
    return `<div class="row ${kind}"><span class="label" title="${name}">${name}</span>
      <span class="track" style="--w:${w}"><span class="fill" style="display:block;width:${w}"></span>${note ? `<span class="note">← ${note}</span>` : ""}</span>
      <span class="val">${v.toFixed(3).slice(1)}</span></div>`;
  }).join("");

  // ---------- Reveal on scroll, count up numbers ----------
  const countUp = (el) => {
    const target = +el.dataset.count, suffix = el.dataset.suffix || "";
    if (reduceMotion || target === 0) { el.textContent = target + suffix; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 900);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const revealer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add("seen");
      $$("[data-count]", e.target).forEach(countUp);
      revealer.unobserve(e.target);
    }
  }, { threshold: 0.12 });
  $$(".reveal, .chart").forEach((el) => revealer.observe(el));

  // ---------- Live numbers: GitHub stars, PyPI version ----------
  (async () => {
    try {
      // Two pages: there are more than 100 public repos, and page 1 alone missed the later ones.
      const pages = await Promise.all([1, 2].map((p) =>
        fetch(`https://api.github.com/users/Nipuna-Lakruwan/repos?per_page=100&type=owner&page=${p}`)
          .then((r) => (r.ok ? r.json() : []))));
      const stars = Object.fromEntries(pages.flat().map((r) => [r.name, r.stargazers_count]));
      $$("[data-repo]").forEach((el) => { const n = stars[el.dataset.repo]; if (n > 0) el.textContent = `★ ${n}`; });
      $$("[data-stars-of]").forEach((el) => { const n = stars[el.dataset.starsOf]; if (n) el.textContent = n; });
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
    say(scrollY < 300 ? heroFace : buddyFace, scrollY < 300 ? heroBubble : buddyBubble,
      dark ? "AAAH, my eyes! Who turned the lights on?" : "Ahh, dark mode. Much better for my complexion.");
  });
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // ---------- For the curious ----------
  console.log(
    "%c  ___________\n |  ^     ^  |\n |     ‿     |   Oh hi! You opened DevTools.\n |___________|   That's exactly what a great hire would do.\n/_____________\\  → try typing  sudo hire nipuna  in the terminal at the bottom.",
    "font-family: monospace; color: #2f6fd6; font-size: 12px;"
  );

  // ---------- Hook for ai.js (the search reacts through the mascot) ----------
  window.portfolioSay = (text, mood) => {
    const top = scrollY < 300 || !buddy.classList.contains("on");
    say(top ? heroFace : buddyFace, top ? heroBubble : buddyBubble, text, mood);
  };
})();
