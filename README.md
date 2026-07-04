# Playlist Randomizer

Shuffle any YouTube playlist in true random order — search within playlists, resume sessions, loop tracks, and set a sleep timer. Free, no signup. A statically-exported Next.js app deployed at [playlistrandomizer.org](https://playlistrandomizer.org).

## Tech stack

- Next.js 16 (App Router, `output: "export"` static export)
- React 19, TypeScript
- Tailwind CSS v4 + shadcn-style UI on `@base-ui/react`
- Zustand (playback state) + YouTube IFrame Player API
- `next-mdx-remote` for the blog

## Prerequisites

Create a YouTube Data API v3 key in the [Google Cloud Console](https://console.cloud.google.com/) and put it in `.env.local`:

```bash
NEXT_PUBLIC_YOUTUBE_API_KEY=your_key_here
```

### ⚠️ Security: restrict this key

Because the app is statically exported (`output: "export"`), the playlist fetch runs **in the browser** and the API key ends up in the client bundle — anyone can extract it. You **must** harden the key in the Google Cloud Console:

1. **Application restrictions → HTTP referrers**: allow `https://playlistrandomizer.org/*` (and `http://localhost:3000/*` for local dev).
2. **API restrictions**: limit the key to **YouTube Data API v3** only.
3. Set a **per-day quota** so abuse can't drain billing.

A fully keyless browser build is not possible without a server. Hiding the key entirely would require a serverless/edge endpoint, which means giving up the pure static export (or running a separate API alongside it).

## Scripts

```bash
npm install      # install dependencies
npm run dev      # local dev server at http://localhost:3000
npm run build    # static export into ./out
npm run lint     # eslint
```

### macOS: native binary load errors

If `npm run build` fails with `code signature ... not valid for use in process` on native binaries (`lightningcss`, `@tailwindcss/oxide`), the `.node` files were quarantined by macOS. Fix with:

```bash
xattr -dr com.apple.quarantine node_modules
```

## Deployment

`npm run build` produces a fully static `out/` directory. Serve it from any static host (Vercel, Netlify, Cloudflare Pages, Nginx, GitHub Pages). No server runtime is required.

## Project layout

- `app/` — routes (home player, modes, SEO landing pages, blog, history, favorites)
- `components/` — player, panels, layout, UI primitives
- `lib/` — shuffle engine, YouTube Data + IFrame API helpers, storage, playback utils
- `store/playback-store.ts` — Zustand playback session state
- `types/` — shared TypeScript types

## How shuffle works

A seed (random bytes) drives a mulberry32 PRNG + Fisher–Yates shuffle (`lib/shuffle/engine.ts`). The seed is embedded in share URLs and saved sessions, so a shuffled order is reproducible and resumable.
