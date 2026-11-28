"""Add 2D map coordinates (t-SNE over the project embeddings) to data/embeddings.json.

Needs numpy and scikit-learn. Run from the repo root after scripts/embed.html has written
data/embeddings.json: python3 scripts/project_map.py
"""

import base64
import json

import numpy as np
from sklearn.manifold import TSNE

data = json.load(open("data/embeddings.json"))
vecs = np.array([np.frombuffer(base64.b64decode(v), dtype=np.int8) for v in data["vectors"]], dtype=np.float32)
vecs /= np.linalg.norm(vecs, axis=1, keepdims=True)

xy = TSNE(n_components=2, perplexity=8, metric="cosine", init="pca", random_state=7, max_iter=3000).fit_transform(vecs)
xy -= xy.min(axis=0)
xy /= xy.max(axis=0)
data["xy"] = [[round(float(x), 4), round(float(y), 4)] for x, y in xy]
json.dump(data, open("data/embeddings.json", "w"), separators=(",", ":"))

sims = vecs @ vecs.T
for i, name in enumerate(data["ids"]):
    nn = [data["ids"][j] for j in np.argsort(-sims[i])[1:3]]
    print(f"{name[:32]:32} -> {', '.join(n[:26] for n in nn)}")
