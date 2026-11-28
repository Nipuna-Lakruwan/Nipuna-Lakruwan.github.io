// The AI parts of the page: hybrid search over my projects, the project map, the results chart and
// the tokenizer playground. All of it runs in the visitor's browser. Nothing is sent to a server
// except the one-time download of the embedding model from Hugging Face's CDN.

const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const say = (text, mood) => { try { window.portfolioSay?.(text, mood); } catch (e) {} };

// ---------- Tokenizers ----------
// Python's \w is roughly letters, numbers and underscore. It does not match combining marks.
const W = "\\p{L}\\p{N}_";
// Python's default r"\b\w\w+\b": runs of two or more word characters. Cuts Indic words apart.
const OLD_TOKEN = new RegExp(`(?<![${W}])[${W}]{2,}(?![${W}])`, "gu");
// The fix: a token starts with a word character and continues through word characters, combining
// marks and zero-width (non-)joiners. (The library fixes use a list of mark ranges; \p{M} is the
// simple version of the same idea.)
const NEW_TOKEN = new RegExp(`[${W}][${W}\\p{M}\\u200c\\u200d]+`, "gu");
const STOP = new Set("a an and are as at be by can for from i in into is it me my of on or that the this to with what which who how do does show find things thing any my".split(" "));
// Light plural stemming for Latin-script words only ("contributions" -> "contribution").
const stem = (w) => (/^[a-z]+$/.test(w) && w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const tokenize = (t) => (t.normalize("NFC").toLowerCase().match(NEW_TOKEN) || []).filter((w) => !STOP.has(w)).map(stem);

// ---------- Data ----------
const [docs, emb] = await Promise.all([
  fetch("data/corpus.json").then((r) => r.json()),
  fetch("data/embeddings.json").then((r) => r.json()),
]);
const byId = Object.fromEntries(docs.map((d) => [d.id, d]));
const vectors = emb.vectors.map((b64) => {
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const v = Float32Array.from(new Int8Array(bytes.buffer), (x) => x / emb.scale);
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
});
const vecOf = Object.fromEntries(emb.ids.map((id, i) => [id, vectors[i]]));
const xyOf = Object.fromEntries(emb.ids.map((id, i) => [id, emb.xy[i]]));

// Five broad areas for the map labels (labels, not colours: see the map section).
const AREA = (d) => {
  if (["lanka-rag", "haystack-deepset", "bm25s", "fastembed-qdrant"].includes(d.id) || d.group === "AI for Sri Lanka") return "Sinhala, search and Sri Lanka";
  if (d.group === "Browser studios") return "Browser studios";
  if (d.group.startsWith("Machine learning") || d.group.startsWith("From scratch")) return "Machine learning";
  if (d.group === "Native macOS" || d.id === "mac-with-feelings") return "Apps";
  return "Software and DevOps";
};

// ---------- BM25 ----------
const fieldText = (d) => [d.title, d.title, d.text, d.about, d.extra || "", d.tags.join(" "), d.group, d.local || ""].join(" ");
const docTokens = docs.map((d) => tokenize(fieldText(d)));
const avgLen = docTokens.reduce((a, t) => a + t.length, 0) / docs.length;
const df = new Map();
docTokens.forEach((toks) => new Set(toks).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
const tf = docTokens.map((toks) => toks.reduce((m, t) => m.set(t, (m.get(t) || 0) + 1), new Map()));
function bm25(query, k1 = 1.2, b = 0.75) {
  const q = [...new Set(tokenize(query))];
  const N = docs.length;
  const scores = docs.map((_, i) => {
    let s = 0;
    const len = docTokens[i].length;
    const hits = [];
    for (const t of q) {
      const f = tf[i].get(t);
      if (!f) continue;
      const idf = Math.log(1 + (N - df.get(t) + 0.5) / (df.get(t) + 0.5));
      s += idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * len / avgLen));
      hits.push(t);
    }
    return { i, s, hits };
  });
  return { terms: q, ranked: scores.filter((x) => x.s > 0).sort((a, b) => b.s - a.s) };
}

// ---------- Embeddings (lazy) ----------
let embedder = null, embedderLoading = null;
const stage = (name, text, state) => {
  const el = $(`#ask-pipeline [data-stage="${name}"]`);
  if (!el) return;
  el.querySelector("em").textContent = text;
  el.dataset.state = state || "";
};
function loadEmbedder() {
  if (embedderLoading) return embedderLoading;
  stage("vec", "downloading model…", "busy");
  embedderLoading = (async () => {
    const { pipeline, env } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2");
    env.allowLocalModels = false;
    const files = new Map();
    embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
      dtype: "q8",
      progress_callback: (p) => {
        if (p.status === "progress" && p.total) {
          files.set(p.file, [p.loaded, p.total]);
          const [l, t] = [...files.values()].reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]);
          stage("vec", `downloading ${(l / 1e6).toFixed(1)} of ${(t / 1e6).toFixed(1)} MB`, "busy");
        }
      },
    });
    stage("vec", "ready", "ok");
    return embedder;
  })().catch((e) => {
    stage("vec", "unavailable here, using BM25 only", "warn");
    embedder = null;
  });
  return embedderLoading;
}
async function vectorSearch(query) {
  if (!embedder) return null;
  const out = await embedder(query, { pooling: "mean", normalize: true });
  const q = out.data;
  return docs
    .map((d, i) => ({ i, s: vecOf[d.id].reduce((a, x, j) => a + x * q[j], 0) }))
    .sort((a, b) => b.s - a.s);
}

// ---------- Hybrid search ----------
const form = $("#ask-form"), input = $("#ask-input"), list = $("#ask-results");
let lastQuery = "";
async function search(query) {
  query = query.trim();
  if (!query) return;
  lastQuery = query;
  const t0 = performance.now();
  const lex = bm25(query);
  const t1 = performance.now();
  stage("bm25", `${lex.ranked.length} match${lex.ranked.length === 1 ? "" : "es"} · ${(t1 - t0).toFixed(1)} ms`, lex.ranked.length ? "ok" : "");

  // Show keyword results at once, then fuse in the embedding ranking when the model is ready.
  const keywordOnly = finish(query, lex, null);
  if (!embedder) await loadEmbedder();
  if (query !== lastQuery) return; // a newer search started while the model loaded
  if (!embedder) return react(query, keywordOnly); // no model here: keyword results are final
  const t2 = performance.now();
  // Drop weak semantic matches before fusion: a cosine of 0.1 is noise, not a vote.
  const vec = (await vectorSearch(query)).filter((r) => r.s >= 0.2).slice(0, 15);
  stage("vec", `${vec.length} above 0.2 · ${(performance.now() - t2).toFixed(0)} ms`, "ok");
  if (query === lastQuery) react(query, finish(query, lex, vec));
}
function finish(query, lex, vec) {
  // Reciprocal rank fusion: score = sum over rankings of 1 / (60 + rank).
  const K = 60, fused = new Map();
  const add = (ranked, key) => ranked.forEach((r, rank) => {
    const e = fused.get(r.i) || { i: r.i, s: 0 };
    e.s += 1 / (K + rank + 1);
    e[key] = rank + 1;
    if (key === "bm25") e.hits = r.hits;
    if (key === "vec") e.cos = r.s;
    fused.set(r.i, e);
  });
  add(lex.ranked.slice(0, 15), "bm25");
  if (vec) add(vec, "vec");
  // A result found by meaning alone has to be a confident match.
  const results = [...fused.values()].filter((e) => e.bm25 || (e.cos ?? 0) >= 0.3).sort((a, b) => b.s - a.s).slice(0, 6);
  stage("rrf", vec ? `${results.length} results from both rankings` : `${results.length} results, keywords only so far`, results.length ? "ok" : "");
  render(results, lex.terms);
  light(results.map((r) => docs[r.i].id));
  return results;
}
function render(results, terms) {
  if (!results.length) {
    list.innerHTML = `<li class="empty">Nothing matched. Try "forecasting", "Sinhala" or "WebGL".</li>`;
    return;
  }
  list.innerHTML = results.map((r) => {
    const d = docs[r.i];
    const why = [
      r.bm25 ? `BM25 #${r.bm25}${r.hits?.length ? `: ${r.hits.slice(0, 4).map((h) => `<mark>${esc(h)}</mark>`).join(" ")}` : ""}` : "",
      r.vec ? `meaning #${r.vec} (cosine ${r.cos.toFixed(2)})` : "",
    ].filter(Boolean).join(" · ");
    const links = d.links.slice(0, 3).map((l) => `<a href="${esc(l.href)}">${esc(l.label)} →</a>`).join("");
    const status = d.status ? `<span class="status ${/merged/i.test(d.status) ? "merged" : "review"}">${esc(d.status)}</span>` : "";
    return `<li><div class="a-head"><h3>${esc(d.title)}</h3>${status}<span class="a-area">${esc(AREA(d))}</span></div>
      <p>${esc(d.text.length > 210 ? d.text.slice(0, 207).replace(/\s+\S*$/, "") + "…" : d.text)}</p>
      <p class="why">${why}</p><div class="links">${links}</div></li>`;
  }).join("");
}
function react(query, results) {
  const top = results[0] && docs[results[0].i];
  if (!top) return say("Nothing? Even I'm surprised. Try another word.", "worried");
  if (/[඀-෿]/.test(query)) return say(`Sinhala! My favourite. BM25 found "${top.title}" because the tokenizer keeps the word whole.`, "happy");
  if (/[஀-௿]/.test(query)) return say(`Tamil works too. Top hit: ${top.title}.`, "happy");
  if (top.group === "Open source") return say("He fixed other people's libraries so I could read Sinhala. I'm touched.", "happy");
  say(`Top hit: ${top.title}. Fused from ${results[0].bm25 && results[0].vec ? "both rankings" : results[0].bm25 ? "keywords" : "meaning"}.`);
}
form.addEventListener("submit", (e) => { e.preventDefault(); search(input.value); });
input.addEventListener("focus", () => loadEmbedder(), { once: true });
$("#ask-chips").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  input.value = b.textContent;
  search(b.textContent);
});

// ---------- Project map ----------
// One neutral colour for every dot. A categorical palette for five areas failed the colour-blind
// all-pairs check on a scatter (any two areas can sit side by side), so areas are named with text
// labels instead, and only search matches get the accent colour.
const svg = $("#ask-map");
const NS = "http://www.w3.org/2000/svg";
const PAD = 34, Wd = 520, Ht = 420;
const px = ([x, y]) => [PAD + x * (Wd - 2 * PAD), PAD + y * (Ht - 2 * PAD)];
const tip = document.createElementNS(NS, "g");
function drawMap() {
  svg.textContent = "";
  // Area labels at the centroid of each area's dots.
  const groups = new Map();
  docs.forEach((d) => {
    const a = AREA(d);
    if (!groups.has(a)) groups.set(a, []);
    groups.get(a).push(px(xyOf[d.id]));
  });
  // Place each label above its area's centroid, then nudge labels apart so none overlap.
  const labels = [...groups].map(([name, pts]) => {
    const w = name.length * 7.4 + 8;
    const cx = Math.max(w / 2 + 4, Math.min(Wd - w / 2 - 4, pts.reduce((a, p) => a + p[0], 0) / pts.length));
    const cy = Math.max(14, pts.reduce((a, p) => a + p[1], 0) / pts.length - 30);
    return { name, w, x: cx, y: cy };
  });
  for (let pass = 0; pass < 40; pass++) {
    let moved = false;
    for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
      const a = labels[i], b = labels[j];
      if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < 16) {
        const dir = a.y <= b.y ? 1 : -1;
        b.y = Math.max(14, Math.min(Ht - 6, b.y + dir * 9));
        a.y = Math.max(14, Math.min(Ht - 6, a.y - dir * 9));
        moved = true;
      }
    }
    if (!moved) break;
  }
  for (const l of labels) {
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", l.x);
    t.setAttribute("y", l.y);
    t.setAttribute("class", "map-area");
    t.textContent = l.name;
    svg.appendChild(t);
  }
  docs.forEach((d) => {
    const [x, y] = px(xyOf[d.id]);
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "dot");
    g.dataset.id = d.id;
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "img");
    g.setAttribute("aria-label", d.title);
    g.innerHTML = `<circle class="hit" cx="${x}" cy="${y}" r="12"></circle><circle class="pt" cx="${x}" cy="${y}" r="5"></circle>`;
    const show = () => showTip(d.title, x, y);
    g.addEventListener("mouseenter", show);
    g.addEventListener("focus", show);
    g.addEventListener("mouseleave", hideTip);
    g.addEventListener("blur", hideTip);
    g.addEventListener("click", () => { input.value = d.title; search(d.title); });
    svg.appendChild(g);
  });
  tip.setAttribute("class", "map-tip");
  svg.appendChild(tip);
}
function showTip(text, x, y) {
  tip.innerHTML = `<rect rx="6"></rect><text>${esc(text)}</text>`;
  const t = tip.querySelector("text");
  t.setAttribute("x", 0);
  t.setAttribute("y", 0);
  const w = t.getComputedTextLength() + 16;
  const tx = Math.max(4, Math.min(Wd - w - 4, x - w / 2));
  const ty = y < 50 ? y + 16 : y - 34;
  const r = tip.querySelector("rect");
  r.setAttribute("x", tx); r.setAttribute("y", ty); r.setAttribute("width", w); r.setAttribute("height", 24);
  t.setAttribute("x", tx + 8); t.setAttribute("y", ty + 16);
  tip.style.display = "";
  svg.appendChild(tip);
}
function hideTip() { tip.style.display = "none"; }
function light(ids) {
  const set = new Set(ids);
  svg.classList.toggle("searching", ids.length > 0);
  svg.querySelectorAll(".dot").forEach((g) => {
    g.classList.toggle("on", set.has(g.dataset.id));
    g.classList.toggle("top", g.dataset.id === ids[0]);
  });
}
drawMap();

// ---------- Results chart ----------
// One measure (relative improvement, oriented so right is better) on one axis.
const RESULTS = [
  { name: "Singlish to Sinhala", metric: "character error rate", better: "lower", base: ["dictionary lookup", 9.0], model: ["char transformer", 5.4], unit: "%", href: "https://github.com/Nipuna-Lakruwan/singlish-sinhala-translit" },
  { name: "Snake", metric: "apples per game", better: "higher", base: ["hand-written flood-fill policy", 30.8], model: ["Double DQN", 50.0], href: "https://github.com/Nipuna-Lakruwan/snake-rl" },
  { name: "GB electricity demand", metric: "MAPE, day ahead", better: "lower", base: ["same half-hour last week", 8.43], model: ["decomposed LightGBM", 4.22], unit: "%", href: "https://github.com/Nipuna-Lakruwan/energy-demand-forecast" },
  { name: "Movie recommendations", metric: "Recall@10", better: "higher", base: ["EASE", 0.087], model: ["two-tower network", 0.129], href: "https://github.com/Nipuna-Lakruwan/movie-recommender" },
  { name: "Flood forecast, 6 h ahead", metric: "water-level error, cm", better: "lower", base: ["no-change forecast", 20.5], model: ["LightGBM", 15.9], href: "https://github.com/Nipuna-Lakruwan/lanka-flood-forecast" },
  { name: "Tiny GPT, Sinhala", metric: "bits per character", better: "lower", base: ["bigram model", 2.37], model: ["13.9M-parameter GPT", 1.98], href: "https://github.com/Nipuna-Lakruwan/tiny-gpt-sinhala" },
  { name: "CLIP image search", metric: "text to image R@10", better: "higher", base: ["bag-of-words text tower", 52.3], model: ["transformer text tower", 60.1], unit: "%", href: "https://github.com/Nipuna-Lakruwan/clip-image-search" },
  { name: "Sinhala retrieval", metric: "nDCG@10", better: "higher", base: ["BM25 over character n-grams", 0.899], model: ["bge-m3", 0.913], href: "https://github.com/Nipuna-Lakruwan/lanka-rag" },
  { name: "News topic classifier", metric: "macro-F1", better: "higher", base: ["TF-IDF + logistic regression", 0.748], model: ["fine-tuned e5-small", 0.715], href: "https://github.com/Nipuna-Lakruwan/lanka-news-lens" },
].map((r) => ({ ...r, gain: r.better === "higher" ? (r.model[1] - r.base[1]) / r.base[1] : (r.base[1] - r.model[1]) / r.base[1] }))
  .sort((a, b) => b.gain - a.gain);
(function drawResults() {
  const rows = $("#rc-rows");
  if (!rows) return;
  const lo = -0.1, hi = 0.7, pos = (v) => ((v - lo) / (hi - lo)) * 100;
  const fmt = (v, u = "") => `${v}${u}`;
  rows.innerHTML = RESULTS.map((r) => {
    const g = r.gain, left = pos(Math.min(0, g)), width = Math.abs(pos(g) - pos(0));
    const pct = `${g >= 0 ? "+" : "−"}${Math.abs(g * 100).toFixed(g < 0.1 && g > -0.1 ? 1 : 0)}%`;
    const detail = `${r.model[0]} ${fmt(r.model[1], r.unit)} vs ${r.base[0]} ${fmt(r.base[1], r.unit)} (${r.metric}, ${r.better} is better)`;
    return `<a class="rc-row${g < 0 ? " lost" : ""}" href="${r.href}" title="${esc(detail)}">
      <span class="rc-name"><b>${esc(r.name)}</b><small>${esc(r.metric)}</small></span>
      <span class="rc-track"><span class="rc-zero" style="left:${pos(0)}%"></span><span class="rc-bar" style="left:${left}%;width:${width}%"></span></span>
      <span class="rc-val">${pct}${g < 0 ? " <small>baseline won</small>" : ""}</span>
      <span class="rc-tip" role="tooltip">${esc(detail)}</span>
    </a>`;
  }).join("");
  $("#rc-axis").innerHTML = [-0.1, 0, 0.2, 0.4, 0.6].map((v) => `<span style="left:${pos(v)}%">${v > 0 ? "+" : ""}${Math.round(v * 100)}%</span>`).join("");
})();

// ---------- Tokenizer playground ----------
const pgText = $("#pg-text");
function showTokens() {
  const t = pgText.value.normalize("NFC");
  const oldT = t.match(OLD_TOKEN) || [];
  const newT = t.match(NEW_TOKEN) || [];
  const chip = (w) => `<span class="tok">${esc(w)}</span>`;
  $("#pg-old").innerHTML = oldT.map(chip).join("") || `<span class="tok none">nothing survives</span>`;
  $("#pg-new").innerHTML = newT.map(chip).join("") || `<span class="tok none">no words</span>`;
  const same = oldT.join(" ") === newT.join(" ");
  $("#pg-verdict").textContent = same
    ? "Same tokens either way. For text without combining marks, the fix changes nothing. That was the point."
    : `${newT.length} whole words instead of ${oldT.length} fragment${oldT.length === 1 ? "" : "s"}. Every BM25 search over this text was matching the fragments.`;
}
pgText.addEventListener("input", showTokens);
$("#pg-samples").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  pgText.value = b.dataset.t;
  showTokens();
});
showTokens();
