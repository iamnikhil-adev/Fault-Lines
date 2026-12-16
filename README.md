<div align="center">

# ⚡ Fault Lines

### Which internet services fail *together*?

Public status pages, turned into measurements: who breaks after whom, how long an outage lasts,
and cited answers about past incidents.

[**Live site**](https://fault-lines-eight.vercel.app) ·
[**Map**](https://fault-lines-eight.vercel.app/map) ·
[**Results**](https://fault-lines-eight.vercel.app/results) ·
[**Methods**](https://fault-lines-eight.vercel.app/methods)

![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![Python 3.12](https://img.shields.io/badge/python-3.12-3776AB)
![Next.js](https://img.shields.io/badge/Next.js-static-black)
![Cost: $0](https://img.shields.io/badge/cost-%240-brightgreen)

<img src="docs/screenshots/home.png" alt="Home page: which internet services fail together?" width="860">

</div>

---

## 📊 By the numbers

| | |
|---|---|
| Status pages tracked | **286** |
| Incidents loaded | **134,837** from 271 services |
| Searchable incident updates (chunks) | **439,163** |
| Dependency pairs tested | **6,188**, of which **65** survive a 5% false discovery rate |
| Lighthouse, mobile (accessibility, best practices, SEO) | **100 / 100 / 100** |
| Running cost | **$0**, no payment card on any account |

## 🔬 What held, and what did not

Thresholds were committed **before** any analysis ([preregistration](docs/preregistration.md)).
Two gates failed, and they are reported first.

| Question | Result | Verdict |
|---|---|---|
| **G3** Do upstream outages precede downstream ones? | p = 0.42, lift 1.06 | ❌ Failed |
| **G4** Does the local model name the upstream? | 77.1% recall on the sealed test (bar 80%), 95.5% precision | ❌ Failed |
| Distilled classifier, scored once after G4 failed | 82.6% recall (regex baseline 80.7%) | ⚠️ Post-hoc |
| How long will an incident last? (hazard net) | C-index 0.650 vs 0.610 for the provider median | ⚠️ Small gain |
| Duration, XGBoost AFT | Loses to the baseline on error and interval coverage | ❌ Lost |
| Retrieval, recall@5 | 35.3% (24 of 68 checked questions) | ⚠️ Weak |
| Unanswerable questions | 20 of 20 abstained | ✅ |
| Answer faithfulness (sampled) | 32 of 36 (question checks and marks were AI-assisted) | ✅ |

Because G3 failed, the dependency map is **exploratory**, and several of its strongest edges join
products of one company. Every figure with its command and output:
[results](docs/results-draft.md) · [sources](docs/results/SOURCES.md).

## 🗺️ The site

<table>
<tr>
<td width="50%"><img src="docs/screenshots/map.png" alt="Live map: ring of services with links between pairs that fail together"><br><sub><b>Live map</b>: services on a ring, lines for pairs that fail together</sub></td>
<td width="50%"><img src="docs/screenshots/results.png" alt="Results page showing the failed gates first"><br><sub><b>Results</b>: the failed gates come first</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/screenshots/assistant.png" alt="Assistant page for asking about past incidents"><br><sub><b>Assistant</b>: answers from incident records, or says it has none</sub></td>
<td width="50%" valign="top"><br>

**Also inside**
- A page for every tracked service
- Light and dark themes
- Reduced-motion support
- Three.js scene on the home page

</td>
</tr>
</table>

## 🏗️ Architecture

```mermaid
flowchart LR
    SP[("286 public<br/>status pages")]

    subgraph cloud["Free cloud"]
        AW["Appwrite function<br/>hourly collector"]
        CF["Cloudflare Worker<br/>edge API · backup"]
        NE[("Neon Postgres<br/>live window")]
        GH["GitHub Actions<br/>daily snapshot"]
        VC["Vercel<br/>static site"]
    end

    subgraph local["Local Linux VM with GPU"]
        PG[("Postgres 16 + pgvector<br/>full history")]
        AN["Analysis and models"]
        RAG["Cited assistant"]
        RD[("Redis<br/>answer cache")]
    end

    SP --> AW
    SP -.-> CF
    AW --> NE
    CF -.-> NE
    AW --> VC
    CF -.-> VC
    NE --> GH
    NE --> PG
    PG --> AN
    PG --> RAG
    RAG <--> RD
```

## 🔁 From status page to answer

```mermaid
flowchart TD
    A["Fetch politely<br/>robots.txt · 1 request/s · ETag"] --> B["Normalise<br/>same output in Python and TypeScript"]
    B --> C[("Store incidents and updates")]
    C --> D["Cluster events"]
    D --> E{"Week-shift<br/>dependency test"}
    E --> F["Dependency map<br/>65 edges, exploratory"]
    C --> G["Extract the named upstream<br/>local LLM + gazetteer"]
    C --> H["Duration models<br/>no leaked features"]
    C --> I["Embed and index<br/>hybrid search"]
    I --> J{"Enough evidence?"}
    J -->|yes| K["Answer with citations"]
    J -->|no| L["Abstain"]
```

## ⚙️ Engineering

| Area | What is used |
|---|---|
| Data and ML | PyTorch, XGBoost, SciPy, a local LLM, bge-small embeddings |
| Databases | PostgreSQL, pgvector HNSW and full-text search, SQL job queue |
| Caching | Redis (answers, 7 days), edge cache (60 s), ETags, static CDN |
| Infrastructure | Terraform, VM provisioning scripts, encrypted backups, GitHub Actions |
| Frontend | Next.js static export, Three.js |

### What runs where

| Part | Where | Notes |
|---|---|---|
| Live collector | Appwrite Cloud function | hourly, the most the free plan allows |
| Backup collector and edge API | Cloudflare Worker | over the free CPU limit in a measured test, so kept as a backup ([host options](docs/host-options.md)) |
| Site | Vercel | static pages reading the live row, with the Worker as fallback |
| Live window | Neon Postgres | written by both collectors |
| Full history, models, assistant | Local Linux VM (WSL2) | Postgres 16, pgvector, Redis, 8 GB GPU |
| Daily dataset | GitHub Actions | snapshot published as a release asset |

## 🚀 Run it

Reproduce every published figure from the released snapshot:

```bash
gh release download research-20261211 --dir data/research
make reproduce
```

Development runs inside WSL2 Ubuntu. `make check` runs lint, types and tests; other targets are
`migrate`, `backfill`, `load`, `sync` and `assistant`. Secrets live in a git-ignored `.env`
(see `.env.example`).

```
collector/  status-page adapters and backfill      analysis/  clustering, tests, models
worker/     Cloudflare Worker                      rag/       retrieval and cited answers
appwrite/   hourly collector                       web/       the Next.js site
infra/      VM, migrations, backups, Terraform     tools/     hand-labelling page
```

## ⚠️ Honest limits

- Status pages show only what companies choose to disclose; counts are of *disclosed* incidents.
- Two services' outages being associated is not proof that one caused the other.
- Cloudflare hosts part of the pipeline and is also monitored; its outages can leave gaps.
- Free plans can pause an idle project, so live data can lag. The site shows a warning when it does.

## 📚 Docs

[Plan](docs/PLAN.md) · [Decisions](docs/decisions.md) · [Deviations](docs/deviations.md) ·
[Progress](docs/PROGRESS.md) · [Model cards](docs/models.md) · [Write-up](docs/writeup.md) ·
[Capacity](docs/capacity.md)

## 🍴 Run your own copy

The website is in `web/` (Next.js, static export). To get the same site:

1. Clone the repository: `git clone https://github.com/iamnikhil-adev/Fault-Lines`.
2. In Vercel, import the repository and set **Root Directory** to `web`. The build is
   `npm run build`, and the output is `web/out`. Every push to `main` then redeploys.
3. The live incident feed reads a public Appwrite project that belongs to the author. To use your
   own, create a project and table in Appwrite, then change `APPWRITE` in
   `web/app/live.tsx` and register your Vercel domain as a platform. Without that, the site
   still builds and shows the pages; the "open now" feed then reads the Cloudflare Worker, if you deploy one, and otherwise shows its out-of-date warning.
4. The analysis, models and assistant run locally (see *Run it*). They need your own data
   (`make backfill`) and are not needed for the website.

## 📄 License

[MIT](LICENSE) © 2026 Nikhil Chandwani. The license covers this repository's code. Incident text
belongs to the companies that published it.
