# nipuna-lakruwan.github.io

My portfolio: **https://nipuna-lakruwan.github.io**

Hand-built with plain HTML, CSS and JavaScript, with no framework, no build step and no trackers.
GitHub Pages serves it straight from `main`.

The laptop that talks to you is the face of [Mac With Feelings](https://github.com/Nipuna-Lakruwan/mac-with-feelings).
It reacts to your local time, your battery (in browsers that share it), scrolling, idling and clicks.

## The AI parts

The page runs a small search engine over my own projects, entirely in the visitor's browser:

- **BM25** over the project cards, with a tokenizer that keeps Sinhala and Tamil words whole
  (the same bug I fixed upstream in Haystack, bm25s and fastembed).
- **Embeddings** from `Xenova/all-MiniLM-L6-v2` (q8, about 23 MB) via transformers.js. The model
  downloads from Hugging Face the first time someone searches. Queries never leave the page.
- **Reciprocal rank fusion** (k = 60) of the two rankings, with a 0.2 cosine floor before fusion.
- A **t-SNE map** of the project embeddings, and a **results chart** of every model against its baseline.

Code: [`ai.js`](ai.js). Data: [`data/corpus.json`](data/corpus.json) and [`data/embeddings.json`](data/embeddings.json).

To rebuild the search data after changing the project cards in `index.html`:

```bash
python3 scripts/build_corpus.py              # cards -> data/corpus.json (needs the gh CLI)
# serve the repo, open /scripts/embed.html, save window.result as data/embeddings.json
python3 scripts/project_map.py               # adds the 2D map coordinates (numpy, scikit-learn)
```

The project vectors are computed with the same library and model the page uses for queries, so
they live in the same space.

Run it locally:

```bash
python3 -m http.server 8000
```

`assets/og.html` is the source of the link-preview image `assets/og.png`; the command to regenerate
it is in that file.
