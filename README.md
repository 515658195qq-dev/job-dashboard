# Interview Dashboard

An AI-powered job-hunting dashboard that discovers job postings, scores each one against **your** candidate profile with Claude, and tracks your application pipeline on a Kanban board — all running locally.

Built for finding the roles most likely to land an interview, based on a configurable candidate profile.

## Features

- **AI job scoring** — every job is scored across 6 dimensions against your profile using Claude, with a priority label and ATS-keyword suggestions.
- **Automatic discovery** — pulls recent postings from the JSearch API (RapidAPI) and filters to the last 7 days.
- **Manual add** — paste any job URL; the app scrapes it (Cheerio + axios) and scores it.
- **Pipeline board** — an 8-stage Kanban board to track each application from discovery to offer.
- **Local & private** — all data lives in a local SQLite database. Nothing is deployed or shared.

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router) + TypeScript + [Tailwind CSS 4](https://tailwindcss.com)
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) for local storage
- [@anthropic-ai/sdk](https://github.com/anthropics/anthropic-sdk-typescript) → `claude-sonnet-4-6` for scoring
- [JSearch API](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch) (via RapidAPI) for job discovery
- Cheerio + axios for URL scraping

## Getting Started

### 1. Prerequisites

- Node.js 18+ and npm
- An [Anthropic API key](https://console.anthropic.com/)
- A [RapidAPI key](https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch) with the JSearch API subscribed (free tier: 200 requests/month)

### 2. Install

```bash
npm install
```



### 3. Configure environment variables

Copy the example file and fill in your own keys:

```bash
cp .env.example .env.local
```

Then edit `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
RAPIDAPI_KEY=...
```

> `.env.local` is git-ignored and will never be committed.

### 4. Customize your profile

Edit `lib/profile.ts` to describe your own background, target roles, and location preferences. The AI uses this profile to score every job.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
app/
  page.tsx              Home: Top 5 matches + stats
  add/page.tsx          Manually add a job by URL
  jobs/[id]/page.tsx    Job detail: 6-dimension score + analysis
  pipeline/page.tsx     8-column Kanban board
  api/                  discover, add, jobs, pipeline routes
components/             ScoreRing, JobCard, PipelineBoard, etc.
lib/
  types.ts              Shared types
  profile.ts            Your candidate profile (edit this!)
  db.ts                 SQLite singleton + CRUD
  claude.ts             Prompt building + AI scoring
  jsearch.ts            JSearch API integration
  scraper.ts            URL scraping
```

## License

MIT — see `LICENSE`.
