**Language:** [English](README.en.md) | [简体中文](README.md) | [繁體中文](README.zh-Hant.md) | [日本語](README.ja.md)

# Divergence — See What Each Path Looks Like

> Not telling you which path to choose, but showing you what each path really looks like — then you decide.

[![License](https://img.shields.io/badge/license-MIT-green)](./LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-latest-orange)](https://ui.shadcn.com/)

---

## Why This Exists

Many college students don't start thinking about their career until junior year. Grad school? Job hunting? Civil service? Study abroad? Every path has advocates and critics — it's hard to know who to trust.

Xiaohongshu and Zhihu are full of extreme cases: "non-elite school student gets into top grad program" or "X major is dead." The silent majority is invisible.

This project does one thing simply: **shows what each path really looks like** — without judging or giving standard answers.

---

## Core Principles

| Principle | Meaning |
|-----------|---------|
| **H-I-P (Human-in-Planning)** | The assistant lays out the upside and cost of each path. You make the call |
| **Role Card** | 8-dimension progressive profile. No recommendations before 6/8 dimensions filled |
| **Decision Framework** | Teaches you how to analyze similar choices yourself next time |
| **Data Traceability** | Every cited data point links to a knowledge entry ID you can check |
| **Anti-Survivorship Bias** | Explicitly flags when data represents extreme outliers |

---

## Quick Start

### Requirements

- Node.js ≥ 18
- npm ≥ 9

### Install & Run

```bash
git clone https://github.com/dreamnight16/career-compass.git
cd career-compass

npm install

cp .env.example .env
# AI is optional; the local profile, resources, comparisons, tests, and path simulation work without a key

npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Dev Commands

```bash
npm run dev        # Development
npm run build      # Production build
npm run start      # Production server
npm run typecheck  # TypeScript type check
npm run lint       # Same as typecheck (tsc --noEmit)
npm run test       # Vitest unit tests
```

### API authentication

When `API_AUTH_TOKEN` is set, `/api/chat`, `/api/plan` and `/api/competency` require `Authorization: Bearer <token>`; a missing or wrong token returns 401. The browser token is never embedded in the build: on the first 401 the page asks for the deployment token and stores it only in the current tab's `sessionStorage`, which is cleared when the tab closes. `src/lib/api-client.ts` attaches the header to every request. Token matching is case-sensitive; the `Bearer` scheme name is not.

**Production (`NODE_ENV=production`) must set this variable.** When it is absent, `/api/chat`, `/api/plan` and `/api/competency` return 503 (server misconfigured) and the server logs one error, so paid AI routes are not exposed. Local development (`NODE_ENV` other than `production`) still works without a token but logs one explicit warning.

Never put the token in `NEXT_PUBLIC_*`, `.env.example` or any committed file; set it as a server-side environment variable on Vercel or another platform. This protects API routes only — it does not replace platform access control or HTTPS. Any script that can read the tab can read the token, so this fits low-sensitivity personal deployments.

Rate limiting is an in-process sliding window (30 requests per minute per source IP) and only applies within one instance: multiple instances or serverless deployments count separately and reset on cold start; implement a global limit at the platform or gateway layer. `X-Forwarded-For` is trustworthy only behind a trusted reverse proxy; clients can forge it on direct connections, so untrusted networks should rate-limit at the gateway.

---

## Tech Stack

| Tech | Purpose |
|------|---------|
| [Next.js 14](https://nextjs.org/) | Full-stack framework (App Router) |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [shadcn/ui](https://ui.shadcn.com/) | UI component library |
| [Tailwind CSS](https://tailwindcss.com/) | Styling system |
| [Claude API](https://docs.anthropic.com/) | Optional chat and planning assistance |
| [lucide-react](https://lucide.dev/) | Icon library |
| Browser localStorage + static JSON | Chat (last 50 messages), profile, decision log, achievements and other local state; content data comes from `public/data/*.json`; no server-side database |

---

## Resource Index

Built-in **310+ curated links** covering:
- 13 MOE academic disciplines
- 84 MOE-approved competitions
- 45 industry-specific job platforms
- Research internships, academic conferences, paper publishing
- GitHub Awesome collections (30+ repos)

**Design principle: index where to find data, don't copy it.**

---

## Knowledge Crawler

```bash
cd knowledge-crawler
pip install -r requirements.txt
export DEEPSEEK_API_KEY=sk-...

# Dynamic search by user profile
python main.py --profile '{"major":"Finance","targetCity":"Shanghai","budget":200000}'

# Batch preset search
python main.py
```

---

## Contributing

Contributions welcome! See [CONTRIBUTING.md](./CONTRIBUTING.md).

Ways to contribute:
- Add/correct resource links
- Improve knowledge base atomic data
- Refine AI prompts
- Report bugs or request features

---

## License

[MIT](./LICENSE)
