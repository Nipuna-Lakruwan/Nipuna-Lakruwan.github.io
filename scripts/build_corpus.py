"""Build data/corpus.json from the project cards in index.html.

Each card becomes one search document: its title, text, tags, group, links, and the repo's GitHub
description (fetched with the gh CLI). Run from the repo root: python3 scripts/build_corpus.py
"""

import html
import json
import re
import subprocess
from html.parser import HTMLParser


class Cards(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards, self.group, self.cur, self.field, self.depth = [], "Featured", None, None, 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = a.get("class", "") or ""
        if tag == "h3" and "group-title" in cls:
            self.field = "group"
            self.group = ""
            return
        if tag == "article" and "card" in cls:
            self.cur = {"group": self.group, "title": "", "text": "", "tags": [], "links": [], "repo": "",
                        "status": "", "kicker": "", "foot": ""}
            self.depth = 1
            return
        if self.cur is None:
            if tag == "section" and a.get("id") == "oss":
                self.group = "Open source"
            return
        if tag == "article":
            self.depth += 1
        if tag == "ul":
            self.ul = cls
        if tag == "li" and "points" in getattr(self, "ul", ""):
            self.field = "points"
            return
        if tag == "span" and "stars" in cls:
            self.cur["repo"] = a.get("data-repo", "")
        elif tag == "h3":
            self.field = "title"
        elif tag == "p" and "kicker" in cls:
            self.field = "kicker"
        elif tag == "p" and "status" in cls:
            self.field = "status"
        elif tag == "p" and "footnote" in cls:
            self.field = "foot"
        elif tag == "p" and not self.cur["text"]:
            self.field = "text"
        elif tag == "li" and self.field is None:
            self.field = "tag"
        elif tag == "a":
            self.cur["links"].append({"href": a.get("href", ""), "label": ""})
            self.field = "link"

    def handle_endtag(self, tag):
        if self.field == "group" and tag == "h3":
            self.field = None
            return
        if self.cur is None:
            return
        if tag == "article":
            self.depth -= 1
            if self.depth == 0:
                self.cards.append(self.cur)
                self.cur = None
            return
        if tag == "ul":
            self.ul = ""
        if tag in ("h3", "p", "li", "a") and not (tag == "a" and self.field == "points"):
            self.field = None

    def handle_data(self, data):
        if self.field == "group":
            self.group += data
            return
        if self.cur is None or self.field is None:
            return
        if self.field == "tag":
            self.cur["tags"].append(data.strip())
        elif self.field == "points":
            self.cur["text"] += " " + data
        elif self.field == "link":
            self.cur["links"][-1]["label"] += data
        else:
            self.cur[self.field] += data


# Sinhala and Tamil keywords, so queries in those scripts find the right projects through BM25.
# The embedding model in the browser is English-only; BM25 with a Sinhala-safe tokenizer covers these.
LOCAL_KEYWORDS = {
    "lanka-rag": "සිංහල සෙවුම ඇගයීම தமிழ் தேடல்",
    "lanka-news-lens": "පුවත් ප්‍රවෘත්ති සිංහල දෙමළ இலங்கை செய்திகள் தமிழ்",
    "lanka-flood-forecast": "ගංවතුර ගංගා ජල මට්ටම වැසි வெள்ளம் ஆறு",
    "singlish-sinhala-translit": "සිංහල සිංග්ලිෂ් අකුරු පරිවර්තනය",
    "tiny-gpt-sinhala": "සිංහල භාෂා ආකෘතිය විකිපීඩියා",
    "Haystack (deepset)": "සිංහල සෙවුම தமிழ் தேடல்",
    "bm25s": "සිංහල தமிழ்",
    "fastembed (Qdrant)": "සිංහල தமிழ்",
}


# One plain line per project naming its field, so searches like "reinforcement learning" or
# "computer vision" find projects whose cards only say "RL" or name the model.
EXTRA = {
    "lanka-rag": "natural language processing, retrieval-augmented generation, RAG, search, embeddings, benchmark",
    "mac-with-feelings": "macOS app, local LLM, large language model, text to speech",
    "lanka-news-lens": "natural language processing, multilingual news, clustering, summarization, LLM, Sri Lanka",
    "lanka-flood-forecast": "time series forecasting, weather, rainfall, rivers, early warning, Sri Lanka",
    "singlish-sinhala-translit": "natural language processing, transliteration, sequence to sequence, deep learning, Sri Lanka",
    "tiny-gpt-sinhala": "language model, large language model, LLM, deep learning, transformer from scratch, Sri Lanka",
    "ecg-arrhythmia-cnn": "healthcare, medical, deep learning, signal processing, classification",
    "kepler-exoplanet-cnn": "astronomy, space, NASA, deep learning, classification",
    "mars-terrain-segmentation": "computer vision, space, NASA, rover, image segmentation, deep learning",
    "sentinel2-deforestation-unet": "computer vision, satellite imagery, remote sensing, space, environment, image segmentation",
    "spacecraft-anomaly-lstm": "time series, anomaly detection, space, NASA, deep learning",
    "wlasl100-sign-recognition": "computer vision, video, accessibility, deep learning, real time webcam",
    "energy-demand-forecast": "time series forecasting, electricity, energy, weather",
    "movie-recommender": "recommender system, recommendation, deep learning",
    "credit-card-fraud": "fraud detection, classification, finance, tabular data",
    "diffusion-from-scratch": "generative AI, image generation, generate images, deep learning",
    "ppo-from-scratch": "reinforcement learning, RL agent, deep learning",
    "clip-image-search": "computer vision, multimodal, image search, deep learning",
    "snake-rl": "reinforcement learning, RL agent, game AI, deep learning",
    "vae-latent-space": "generative AI, image generation, generate images, deep learning",
    "face-recognition-based-attendance-system-py": "computer vision, face recognition, real time webcam",
    "weather-sentinel": "weather alerts, automation, DevOps",
}
OSS_EXTRA = "open-source contribution, pull request to a popular library, upstream bug fix, Unicode, Sinhala, Tamil"
LIVE_EXTRA = "live demo, a web app you can try right now in the browser"


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def main():
    p = Cards()
    p.feed(open("index.html", encoding="utf-8").read())
    repos = json.loads(subprocess.check_output(
        ["gh", "repo", "list", "Nipuna-Lakruwan", "-L", "300", "--visibility", "public", "--json", "name,description"]))
    desc = {r["name"]: r["description"] or "" for r in repos}
    docs = []
    for c in p.cards:
        title = clean(c["title"]).rstrip("★0123456789 ")
        if not title or title.startswith("Java Project"):
            continue
        links = [{"label": clean(l["label"]).replace("→", "").strip(), "href": l["href"]} for l in c["links"] if l["href"]]
        repo = c["repo"]
        if not repo:
            m = re.search(r"github\.com/Nipuna-Lakruwan/([^/\"]+)", " ".join(l["href"] for l in links))
            repo = m.group(1) if m else ""
        docs.append({
            "id": repo or re.sub(r"\W+", "-", title.lower()).strip("-"),
            "title": title,
            "group": clean(c["group"]).split(" · ")[0] or "Featured",
            "text": clean(c["text"]),
            "status": clean(c["status"]),
            "tags": [t for t in (clean(x) for x in c["tags"]) if t],
            "links": links,
            "about": clean(desc.get(repo, "")),
        })
        key = repo or title
        extra = [EXTRA.get(docs[-1]["id"], "")]
        if docs[-1]["group"] == "Open source":
            extra.append(OSS_EXTRA)
        if any(l["label"] in ("Try it", "Live site", "Live map") for l in links):
            extra.append(LIVE_EXTRA)
        docs[-1]["extra"] = ". ".join(e for e in extra if e)
        if key in LOCAL_KEYWORDS:
            docs[-1]["local"] = LOCAL_KEYWORDS[key]
    # The Java course card has no title in an h3 of its own; add it by hand.
    docs.append({"id": "Java-Project-Based-Learning", "title": "Java Project-Based Learning", "group": "Teaching",
                 "text": "A path of progressively harder Java projects for beginners. My most-starred repo.",
                 "status": "", "tags": ["Java", "Teaching"],
                 "links": [{"label": "Open", "href": "https://github.com/Nipuna-Lakruwan/Java-Project-Based-Learning"}],
                 "about": clean(desc.get("Java-Project-Based-Learning", ""))})
    json.dump(docs, open("data/corpus.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(docs), "documents")
    for d in docs:
        print(f"  {d['group'][:22]:22} {d['title'][:40]:40} tags={len(d['tags'])} links={len(d['links'])} about={len(d['about'])}")


if __name__ == "__main__":
    main()
