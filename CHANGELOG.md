# Changelog

All notable changes to this project are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/) principles for user-visible changes.

> 注：项目使用 `output: "export"` 静态导出，version 编号跟随 Next.js 主版本节奏。本文档以
> 主题/特性阶段为序记录，不严格对应 npm release。

---

## [Unreleased]

### Changed — Reduced-motion now fully gates ambient effects

Built a `useReducedMotion` hook (reactive, SSR-safe) and wired it into the
rainy-glass scene: when the OS reports `prefers-reduced-motion: reduce`, the
rain/bead canvases no longer mount their RAF loop at all, and the effect now
**re-evaluates live** if the setting changes while the page is open
(previously a one-shot `matchMedia` read at mount, never updated). Two wins:

- **Accessibility** — users with vestibular sensitivities get a calm, static
  page instead of perpetual rain motion.
- **Performance** — on low-power hardware (where reduced motion is commonly
  set), the heaviest per-frame cost (two full-viewport canvases + RAF) is
  skipped entirely, leaving more headroom for the player.

The vinyl/spectrum animations were already gated by a CSS
`@media (prefers-reduced-motion: reduce)` rule; this completes the JS side.

**Files**
- New: `lib/hooks/use-reduced-motion.ts` — `useReducedMotion()` returns
  `false` during SSR/first paint (no flash), resolves to the real value after
  mount, and updates on `change` events.
- Modified: `components/effects/page-theme-background.tsx` — replaced the
  one-shot `window.matchMedia(...)` read with the hook; the rain effect now
  depends on `reducedMotion` so it re-mounts when the setting toggles.

### Added — TTPlayer LCD detail strip (EQ + bitrate + remaining time)

The TTPlayer panel gained two vintage-hardware flourishes between the title
and the spectrum:

- **3-band EQ meter** (LO / MD / HI) — static bars whose MD/HI heights rise
  while playing, selling the "amplifier engaged" feel. Decorative only; the
  live audio data lives in the spectrum row below.
- **Status readout** — `320 kbps · 44.1 kHz · STEREO` in the LCD mono font,
  with separators to read like a real player's spec line.
- **Remaining time** — the progress bar's right readout now shows `-mm:ss`
  (counting down from duration) instead of total duration, matching how most
  hardware players display time. The total is still available via the slider's
  `aria-valuetext`.

All decorative values are hardcoded constants (the YouTube iframe is
  cross-origin — decision 4.3 — so no real bitrate/samplerate is available);
  they're there for atmosphere, not as claims about the stream.

**File** — `components/player/skins/tt-player-skin.tsx`.

### Added — Vinyl stylus secondary dip on play

The tonearm now has a nested transition: while the arm swings onto the record
(its 700 ms `rotate` with overshoot), the stylus itself does a 500 ms secondary
`translateY` settle that trails the arm by 250 ms. Reads as the needle
*seating into the groove* after landing, rather than touching down rigidly.
On pause the stylus retracts immediately (no delay) so lifting reads as clean.

**File** — `components/player/skins/netease-vinyl-skin.tsx`.

### Added — Skin/theme combo hint

The vinyl and TTPlayer skins were designed against the rainy-glass backdrop
(the vinyl's spotlight, the TTPlayer's inset glow). Under the plain page
theme they read a little flat. When a non-default skin is active under a
non-rainy theme **and** a playlist is loaded, `<PlayerShell />` now surfaces a
one-line status hint above the player card: *"The vinyl skin shines with the
rainy-glass backdrop on."* with an **Enable rainy glass** button. Disappears
once rainy-glass is on. No opinion forced — just a surfaced affordance.

**File** — `components/player/player-shell.tsx`.

### Changed — Preset cards show a skeleton while loading

Picking a preset used to keep the card's thumbnail visible with a spinner
overlay on hover. Now the loaded card swaps its thumbnail for a pulsing
skeleton block and the hover affordance becomes a `Loading…` pill — clearer
feedback that *this* card's playlist is the one being fetched. Other cards
stay disabled (preventing racing double-loads) but visually unchanged.

**File** — `components/player/playlist-presets.tsx`.

### Changed — Session restore moved into the store; hero double-writes removed (#14)

`<HeroInput />` restored a prior session (continue-last-session, share-URL
restore) by calling `loadPlaylist(playlist, items)` and *immediately*
overwriting the result with a raw `usePlaybackStore.setState({ ... })` that
re-shuffled with the saved seed and re-clamped the index. That was a double
write: `loadPlaylist` set `shuffleSeed`/`currentIndex`/`currentVideoId` first,
then the very next line overwrote them. Functionally fine, but it duplicated
the shuffle+clamp+videoId math in two places (the `restoreSessionState`
helper and the inline share-restore block) that had to be kept in sync by
hand, and it reached into store internals from a component.

Consolidated into two new store actions, so the restore logic lives in one
place (next to `loadPlaylist`, which it mirrors) and components never touch
`setState` directly:

- **`loadPlaylistFromSession(playlist, items, session)`** — full restore: resets
  the registry, shuffles with `session.shuffleSeed`, clamps `currentIndex`,
  restores `currentTime` + `loopMode`. Replaces `restoreSessionState`.
- **`loadPlaylistWithSeed(playlist, items, seed, startIndex?)`** — share-URL
  restore: same as above but from a bare seed + index (a share link carries no
  full session, just `?s=seed&i=index`). Replaces the inline
  `seededShuffle` + `clampIndex` + `setState` block.

Both set every relevant field in a single `set()` — no overwrite, no window
where `currentVideoId` is briefly stale. `currentTime: 0` for the seed path,
`Math.max(session.currentTime, 0)` for the session path, matching prior
behaviour exactly.

**Net result:** zero `usePlaybackStore.setState(...)` direct calls remain in
`components/` or `app/` (verified by grep). `<HeroInput />` dropped its
`seededShuffle`, `clampIndex`, and `PlaylistItem` imports — it no longer
does any shuffle math itself, just `fetchPlaylist` → `loadPlaylist*` →
`addToHistory` → `saveSession`. The shuffle/clamp videoId-resolution logic
now has one home in the store.

**Files**
- `store/playback-store.ts` — added `loadPlaylistFromSession`,
  `loadPlaylistWithSeed` actions (+ `PlaybackSession` import for the typed
  param); `PlaybackActions` type extended
- `components/player/hero-input.tsx` — share-restore effect uses
  `loadPlaylistWithSeed`; `handlePlaylistLoad` uses `loadPlaylistFromSession`;
  deleted the local `restoreSessionState` helper; dropped unused imports

### Changed — Queue & search lists now render incrementally (#10)

The queue and search panels used to mount the **entire** result array at once —
`shuffledItems.map(...)` with no limit. For the new 890-track DJ preset (or any
large playlist) that meant hundreds of `<Image>` rows rendered on load,
blocking the main thread and janking the scroll. A single-character search that
matched 500 titles re-rendered all 500 on every (debounced) keystroke.

Replaced the full mount with incremental reveal via a new
`useIncrementalList` hook:

- Renders only the first **80** rows initially, then grows by 80 as the user
  scrolls toward the bottom. A 1px sentinel `<div>` at the end of the slice is
  watched by an `IntersectionObserver` (240px `rootMargin` head start) — when it
  nears the viewport, the next chunk mounts.
- `visibleCount` is in the observer effect's deps, so after a chunk loads the
  observer re-evaluates: if the sentinel is *still* in view (user scrolled fast,
  or the viewport isn't yet full), it loads another chunk immediately. This
  self-limits — once content overflows the scroll container the sentinel exits
  the viewport and loading pauses. No infinite loop, no visible blank space.
- `resetKey` (the list's array reference) resets the slice to 80 when the list
  changes identity — a new playlist load, a reshuffle, a removed playlist, or a
  new search query all reset cleanly. Implemented with the React-documented
  "adjusting state when a prop changes" pattern (state, not a ref, so the
  React-Compiler lint rule forbidding ref reads during render stays happy).
- List-row images gained `loading="lazy"` so off-screen thumbnails don't fetch
  until scrolled into view — bounds network + memory even as the slice grows.
- Each panel now shows a progress readout while more remains: the queue header
  shows `Showing 80 / 890`, and search shows `523 results found · showing 80`.

This is incremental reveal, not full windowing — DOM still grows as you scroll
deep, but lazily and bounded to user intent. True variable-height virtualisation
(rows are `line-clamp-2`) is left as a future option if deep-scroll perf needs
it; for now the initial-mount jank (the actual bug) is gone with zero new deps.

**Files**
- New: `lib/hooks/use-incremental-list.ts` — `useIncrementalList(totalCount,
  chunkSize, resetKey)` returning `{ visibleCount, hasMore, sentinelRef }`
- Modified: `components/panels/queue-panel.tsx` — slice + sentinel + progress
  + `loading="lazy"` (resetKey = `shuffledItems` array ref)
- Modified: `components/panels/search-panel.tsx` — same in `SearchResults`
  (resetKey = `results` memoised array ref)

### Fixed — Empty thumbnail src warning on deleted/private videos

Clicking play on a playlist that contained deleted or private videos logged
`An empty string ("") was passed to the src attribute` in the console — the
YouTube `playlistItems` response omits the `thumbnails` map for those videos,
so `getBestThumbnail` returned `""`, and `<Image src={item.thumbnail}>` in the
queue panel (and 6 other spots) passed that empty string through.

Fixed at the data layer so every component benefits without per-site edits:

- New `lib/youtube/thumbnail.ts` — `resolveThumbnail(thumbnail, videoId)`.
  When the API gave no thumbnail, falls back to `https://i.ytimg.com/vi/{videoId}/hqdefault.jpg`
  (YouTube always serves this for every video — a real image for live ones, a
  grey placeholder for unavailable ones). When not even a videoId is known,
  returns a 1×1 transparent SVG data URI as the absolute last resort.
- `lib/youtube/api-client.ts` — `mapPlaylistItem` now resolves via the helper
  (item-level), and `fetchPlaylist` backfills the playlist-level thumbnail
  from the first item when it's missing.
- `lib/youtube/cache.ts` — `getPlaylistCache` backfills empty thumbnails on
  read using each item's `videoId`, so **existing cached entries written
  before this fix also get the fallback** — no need to clear localStorage.

The 7 render sites (`queue-panel`, `search-panel`, `favorites-grid`,
`history-list`, `player-meta`, `netease-vinyl-skin`, `playlist-presets`) are
untouched — they now always receive a non-empty URL.

### Added — 10 curated playlist presets on the home page

The hero now offers ten one-click playlist starters across five genres, so a
first-time visitor can shuffle something without having to find a playlist
URL first:

| 流行音乐 🎧 | DJ / 电子 🎛️ | 摇滚 🎸 | 雨天白噪音 🌧️ | 中国风 🏯 |
|---|---|---|---|---|
| Pop 2026 (Chillax, 100) | DJ Mix 2026 (ZODE MUSIC, 890) | Classic Rock 60s–80s (Redlist, 170) | Rain Sounds For Sleeping (Jason Stephenson, 10) | 超好听古风歌曲 (Tan Yek Choon, 92) |
| Clean Pop Hits (Revive Music, 118) | Organic Deep House (EPHIMERA, 96) | Classic Rock · Vevo (Vevo, 98) | Rain & Relaxing Music (Soothing Relaxation, 23) | 古风纯音乐 (古風Relaxing, 53) |

**Selection:** found via the YouTube Data API `search` endpoint (relevance) per
category, then verified each candidate with `playlists.list` — all 10 return
a real `itemCount` and a `maxres` thumbnail. Picked for credible, actively-
maintained music channels rather than anonymous uploaders.

**Data model:** presets carry only `{ id, category, title, channel, itemCount,
thumbnail }` — the live playlist + items are fetched via `fetchPlaylist` on
click, so the bundle stays tiny and the data stays fresh. The card's display
title is a trimmed version of the raw YouTube title (the originals are very
SEO-spammy, e.g. "Pop 2026 - Pop Music Playlist - Pop Music 2026"); the real
title takes over in `PlayerMeta` once loaded.

**Loading flow** mirrors the hero demo button exactly: fetch → `loadPlaylist` →
`addToHistory` → `saveSession`. The clicked card shows a spinner; the rest are
disabled while one loads (prevents racing double-loads). Cards are real
`<button>`s with `aria-label`, `focus-visible` rings, and `line-clamp-2` titles.

**Files**
- New: `lib/youtube/presets.ts` — `PLAYLIST_PRESETS` + `PRESET_CATEGORIES` +
  `getPresetCategory` helper
- New: `components/player/playlist-presets.tsx` — `PlaylistPresets` grid
  (2 cols mobile → 5 cols lg, category tag overlay, hover play affordance)
- Modified: `app/page.tsx` — mounted `<PlaylistPresets />` between `<HeroInput />`
  and `<PlayerShell />`

### Added — Spacebar toggles play/pause

Pressing Space anywhere outside a text field now toggles playback — the same
shortcut every media player uses. Implemented as a `keydown` listener in
`<PlayerControls />` (mounted once per skin). Guarded so it never hijacks the
key when the user is actually typing: skips `INPUT` / `TEXTAREA` / `SELECT` /
`contentEditable`, and also skips `BUTTON` (a focused button activates on
Space natively via click, so handling it here would double-toggle the play/
pause button). Calls `preventDefault()` so the page doesn't scroll.

**File** — `components/player/player-controls.tsx`: new `useEffect` with a
`hasPlaylist` guard (no toggle before a playlist is loaded).

### Added — TTPlayer progress bar + time readout

The TTPlayer LCD panel now has a seekable progress bar with `mm:ss` time on
both ends — click or drag to scrub. Backed by two new store primitives:

- `duration` — populated by the existing 1s poll in `<PlayerIframe />`, which
  now also calls `player.getDuration()`. Stable after load, cheap to refresh.
- `seekTo(time)` — sets `currentTime` optimistically (so the bar jumps
  instantly) and bumps a `seekToken`; `<PlayerIframe />` watches the token and
  calls `player.seekTo(currentTime, true)`. The next 1s poll overwrites
  `currentTime` with the real position, correcting any drift.

The bar uses pointer capture for drag-to-seek, exposes `role="slider"` with
`aria-valuemin/max/now/valuetext`, and shows a handle on hover. The fill
transitions `width` over 150 ms so it tracks the 1s poll smoothly instead of
stepping.

**Files**
- `types/playback.ts` — added `duration`, `seekToken` to `PlaybackState`
- `store/playback-store.ts` — added `setDuration`, `seekTo` actions
- `components/player/player-iframe.tsx` — poll now reports `duration`; new
  `useEffect` watches `seekToken` and seeks
- `components/player/skins/tt-player-skin.tsx` — progress bar + `formatTime`
  helper + pointer handlers

### Added — Vinyl tonearm animation (drops on play, lifts on pause)

The vinyl skin now has a tonearm that swings down onto the record while
playing and lifts off when paused — the mechanical cue for "the needle is
in the groove." Pivots from a metal counterweight base at the top-right; the
arm rotates ~48° between states (`36°` playing → `-12°` paused) over a 700 ms
eased curve (slight overshoot bezier so it reads as a weighted arm settling,
not a linear servo). The arm, cartridge, stylus, and pivot are all div/SVG
gradients — no extra assets.

`pointer-events-none` so it never blocks the (hidden) iframe or any future
interaction on the disc.

**File** — `components/player/skins/netease-vinyl-skin.tsx`: tonearm layer
added inside the disc container, above the spinning record (`z-20`).

### Changed — Theme controls moved to header dropdowns; two-column panel removed

The two-column `ThemeControlPanel` on the home page occupied too much of the
hero. It's gone. Both orthogonal axes now live as header dropdowns (mirroring
the existing color-scheme `ThemeSelector`):

- **Page theme** — new `PageThemeSelector` (🌧 / ⊘ icon): Plain / Rainy Glass
- **Player skin** — existing `PlayerSkinSelector` (🎵 icon): Default / Vinyl / TTPlayer
- **Color scheme** — existing `ThemeSelector` (🎨 icon): light / dark / ocean / ...

The header now carries three side-by-side dropdowns: 🎨 × 🌧 × 🎵. All read/write
the same context, so changing page theme or player skin from the header stays
in sync with anywhere else they're read. The home page's hero is back to just
the input + player — no extra control surface.

**Files**
- New: `components/layout/page-theme-selector.tsx` — `PageThemeSelector`
  dropdown (click-outside dismiss, Escape to close, listbox semantics)
- Modified: `components/layout/site-header.tsx` — mounted the new selector
  between `ThemeSelector` and `PlayerSkinSelector`
- Modified: `app/page.tsx` — removed `<ThemeControlPanel />` import + usage
- Deleted: `components/player/theme-control-panel.tsx` — the two-column panel,
  no remaining importers

### Added — Play/Pause button on the player controls bar

Non-default skins (Vinyl, TTPlayer) hide the YouTube iframe, so there's no
visible pause button on the player itself — users had no way to pause. Added
a Play/Pause toggle as the first button in the `<PlayerControls />` bar, shown
across all skins (including Default, where it complements the iframe's own
controls).

**Mechanism:** the store already had a one-shot `pauseToken` (bumped by the
sleep timer) for requesting the iframe to pause. Added a symmetric `playToken`
+ `play()` action; `<PlayerIframe />` watches both tokens and calls
`pauseVideo()` / `playVideo()`. The button reads `isPlaying` to pick the icon
and to dispatch to `pause()` vs `play()` — no optimistic UI, the iframe's
`onStateChange` is the source of truth, so the icon flips on the real state
transition.

**Files**
- `types/playback.ts` — added `playToken: number` to `PlaybackState`
- `store/playback-store.ts` — added `play()` action; initialised `playToken: 0`
- `components/player/player-iframe.tsx` — new `useEffect` watching `playToken`
  and calling `playVideo()`
- `components/player/player-controls.tsx` — new Play/Pause button (Play /
  Pause icons from lucide) at the front of the button bar; uses `variant="default"`
  while playing and `variant="outline"` while paused for a clear primary affordance

### Added — Player skin system (strategy pattern, 3 skins)

Implemented the player skin layer (decision 4.4) as the third orthogonal axis
of the theme architecture: color scheme × page theme × **player skin**. Three
skins ship today, all sharing the same `<PlayerMeta />` + `<PlayerControls />`
(they read the store themselves) so loop / share / sleep-timer stay consistent
across skins — only the "now playing" visual differs.

**Architecture**
- `PlayerSkinProps` contract in `components/player/skins/types.ts`: receives
  playback state + actions. `PlayerSkin = "default" | "netease-vinyl" | "tt-player"`.
- `components/player/skins/registry.ts` maps the id → component; `PlayerShell`
  looks up the active skin and renders it inside the existing LiquidGlass frame.
- The right column (`UtilityTabs`) and the loading / error / empty cards stay in
  `PlayerShell` — they're not per-skin.
- `PageThemeProvider` now also persists `playerSkin` to its own localStorage key
  and emits a `data-player-skin` attribute on the wrapper.
- `<PlayerIframe />` is rendered by each skin. Switching skins remounts the
  YouTube player, but the store's `currentTime` is seeked on the new player's
  `onReady`, so playback resumes near-seamlessly. Accepted trade-off for an
  experiment-tolerant site (avoids portal gymnastics to keep one iframe alive
  across moving tree positions).

**The three skins**
1. **Default** — the pre-skin layout, lifted byte-for-byte: YouTube video as
   hero + meta + controls. No visual change.
2. **NetEase Vinyl** (`netease-vinyl`) — a rotating vinyl record whose centre
   label is the current track's thumbnail. The YouTube iframe is mounted but
   visually hidden (`opacity-0`, `pointer-events-none`) — it stays the audio
   source while the disc is the now-playing visual. The disc spins via
   `@keyframes vinyl-spin` and **freezes at its current angle** when paused
   (`animation-play-state: paused`, no jump back to 0°).
3. **TTPlayer** (`tt-player`) — 千千静听-inspired: a dark LCD panel with an
   amber/green now-playing readout and a **fake audio spectrum** of 32 bars.
   A real spectrum is impossible (YouTube iframe is cross-origin — decision
   4.3), so the bars are decorative CSS animations on deterministic, detuned
   timings (`@keyframes spectrum-bar`, per-bar `--bar-min` floor) so they
   never sync into a mechanical pattern. Bars freeze when paused.

**Skin selector**
- New `components/layout/player-skin-selector.tsx` dropdown in the header,
  mirroring the color-scheme `ThemeSelector` pattern (click-outside dismiss,
  Escape to close, listbox semantics). Sits next to `ThemeSelector` so both
  orthogonal axes are reachable from the header.

**CSS**
- `@keyframes vinyl-spin`, `@keyframes spectrum-bar`, `.animate-spectrum`
  utility appended to `app/globals.css`. `prefers-reduced-motion` disables
  both (consistent with the rain canvas + distant lights).

**Files**
- New: `components/player/skins/types.ts`, `default-skin.tsx`,
  `netease-vinyl-skin.tsx`, `tt-player-skin.tsx`, `registry.ts`
- New: `components/layout/player-skin-selector.tsx`
- Modified: `components/player/player-shell.tsx` (skin lookup + props),
  `lib/theme/page-theme-context.tsx` (`playerSkin` state + persistence +
  `data-player-skin` attribute), `components/layout/site-header.tsx` (selector
  mounted), `app/globals.css` (skin keyframes)

**Build verification** — `tsc` ✓ / `eslint` ✓ / `next build` ✓ (25/25 pages,
zero warnings). Skin CSS + JS confirmed in the build output chunks.

### Added — Distant city lights breathing through the rain

The rainy-glass scenery now has four soft radial glows layered between the
scenery photo and the rain streaks — a warm-yellow streetlight (top-left), a
cool-cyan neon (top-right), a warm-white cluster (bottom-left), and a faint
violet glow (bottom-right). Each breathes on its own detuned period
(8 s / 11 s / 13 s / 9 s) with staggered delays (0 / 2.5 s / 5 s / 7 s) so they
never sync — reads as distant lights flickering behind rain + fog rather than
a flat static backdrop.

Opacity oscillates 0.55 ↔ 1.0 (45% delta) — subtle enough not to compete with
the rain streaks, present enough to give the night scene a sense of depth and
"there's a city out there". The colours pick up the scenery's existing warm/cool
balance (cyan/teal/indigo gradient fallback) so the lights feel native to the
scene rather than overlaid stickers.

**Implementation notes**
- `@keyframes rainy-light-breathe` + four `.rainy-light-1..4` classes in
  `app/globals.css`, all scoped under `[data-page-theme="rainy-glass"]` so
  other themes never load the keyframes or paint the glows.
- `prefers-reduced-motion: reduce` freezes the lights at `opacity: 0.8`
  (no animation) — consistent with the rain canvas, which also early-returns
  under reduced motion.
- Four `<div>`s in `RainyGlassScene`, each `absolute inset-0` with a single
  radial-gradient `background` from its class. No inline styles, no JS per
  frame — pure CSS, ~0 cost on the RAF tick.

**Files**
- `app/globals.css` — `@keyframes rainy-light-breathe`, `.rainy-distant-light`
  base + `.rainy-light-1..4` variants, `prefers-reduced-motion` guard
- `components/effects/page-theme-background.tsx` — four light divs inserted
  between the scenery `<img>` and the rain-streaks `<canvas>`

### Changed — Glass bezel uses an inset ring instead of a CSS border

The three flow-positioned `<LiquidGlass>` wrappers (SiteHeader, PlayerShell, HeroInput)
used a Tailwind `border border-border/70` for their bezel. Under the rainy-glass
theme this looked flat and didn't read as a glass surface — `border-border/70`
resolves to a mid-grey that's hard to see against the dark rain scene, and it
sits in the same z-stack as the library's own internal `sheen` highlight, fighting
it instead of complementing it.

**Change:**
- The bezel is now `ring-1 ring-inset ring-white/10` applied at the library boundary
  in `components/ui/liquid-glass.tsx` so every variant picks it up uniformly.
- The corresponding `border` / `border-b` / `border-border/70` classes were removed
  from the three call sites' `className`. Non-rainy themes render LiquidGlass as a
  plain passthrough `<div>` and didn't carry that border anyway, so the visual is
  unchanged outside the rainy-glass theme.

**Why a ring instead of a border:**
- `ring-inset` puts the line on the inside of the box (no layout shift, no extra
  width) and works cleanly with the library's own absolute-positioned `sheen`.
- `ring-white/10` is a 10% white hairline — barely visible against a light page
  (so it stays inert in other themes) but picks up a faint specular edge against
  the dark rain scene, complementing the library's internal sheen.
- A border + the library's sheen would have stacked as a 2px edge and read as
  heavier than intended; replacing one with the other keeps the bezel a single
  1px line.

**Files**
- `components/ui/liquid-glass.tsx` — added `ring-1 ring-inset ring-white/10` to the
  Glass wrapper's className
- `components/player/hero-input.tsx` — dropped `border border-border/70`
- `components/player/player-shell.tsx` — dropped `border border-border/70`
- `components/layout/site-header.tsx` — dropped `border-b border-border/70`

### Changed — Rain intensity now reacts to playback state

The `rainy-glass` page theme now reads `usePlaybackStore.isPlaying` and smoothly modulates
the rain scene's intensity. PLAYING/BUFFERING pushes more streaks (faster, brighter) and
spawns more glass beads; PAUSED/CUED/ENDED/UNSTARTED lets the rain quiet down. Transition
is ~200 ms ease via a ref-based lerp inside the RAF tick — zero React re-renders.

| Knob | Paused (k=0) | Playing (k=1) |
|---|---|---|
| Streak fall speed multiplier | 0.90 | 1.15 |
| Streak alpha multiplier | 0.85 | 1.10 |
| Bead spawn probability / frame | 0.025 | 0.060 |

**Files**
- `types/playback.ts` — added `isPlaying: boolean` to `PlaybackState`
- `store/playback-store.ts` — added `setIsPlaying` action; initialised `isPlaying: false`
- `components/player/player-iframe.tsx` — `onStateChange` now sets `isPlaying` from
  `YT.PlayerState` (PLAYING / BUFFERING → true; ENDED / PAUSED / CUED / UNSTARTED → false)
- `components/effects/page-theme-background.tsx` — `RainyGlassScene` subscribes to
  `isPlaying`, smooths via `intensityRef` + `intensityTargetRef`, applies 4 derived
  multipliers in the existing tick loop

### Fixed — URL input box no longer left-aligned under rainy-glass theme

Under the `rainy-glass` page theme, `HeroInput` (and `PlayerShell`'s main card) was
rendered through `<LiquidGlass>` which uses an internal `display: inline-block`. Because
`inline-block` elements don't respond to `mx-auto`, the container shrank to its content
width and stopped centering. The `absolute inset-0` header case worked by accident
because absolute positioning recalculates the containing block's display.

**Fix:** pass an inline `style={{ display: "block" }}` to the two flow-positioned
`LiquidGlass` wrappers. The inline style takes priority over the library's hard-coded
`display: inline-block` and the existing `mx-auto` + `w-full max-w-4xl` start working
again.

**Files**
- `components/player/hero-input.tsx` — added `style={{ display: "block" }}` on `<LiquidGlass variant="secondary">`
- `components/player/player-shell.tsx` — same on the main `<LiquidGlass variant="primary">` card

---

## [Liquid Glass Integration] — 2025-06-30

Integrated `@samasante/liquid-glass@0.1.1` (a 0-dependency, React 19 compatible SVG
`feDisplacementMap` library) to give components real per-element refraction on top of
the existing page-level rainy-glass background. The library uses
`backdrop-filter: url(#feDisplacementMap)` to refract the **live DOM behind** the
element, so it automatically aligns with our dynamic rain background. (The competing
`ogtirth/liquidglass-oss` was rejected: it requires a static `backgroundImage` prop and
runs on a WebGL shader with a browser limit of ~16 contexts.)

### Architecture — 组件 liquid-glass 折射 + 页面磨砂雨景 = rainy-glass 主题

A new `LiquidGlass` wrapper component is the single entry point. Behaviour:
- When `pageTheme === "rainy-glass"`: renders the library's `<Glass>` in material mode
  (real refraction via SVG `feDisplacementMap` over the live backdrop).
- For any other page theme: renders a plain `<div>` passthrough — zero measurement
  cost, zero dependency footprint.

This keeps liquid-glass an **exclusive** style of the rainy-glass theme; other themes
stay cheap.

### Variants & tuned optics

After one round of user feedback ("折射强度降低一点"), the original strength values were
halved and curvature/bend reduced ~1/3. Frost, specular, and sheen were preserved so the
glass still reads as a solid entity, not a flat tint.

| Variant | strength | bend | dispersion | curvature | frost | specular | Slate tint |
|---|---|---|---|---|---|---|---|
| `primary` (header, player card) | 0.022 | 0.30 | 0.20 | 0.22 | 5 | 0.9 | `rgba(2,6,23,0.18)` |
| `secondary` (HeroInput) | 0.017 | 0.25 | 0.16 | 0.19 | 4 | 0.7 | `rgba(2,6,23,0.12)` |
| `background` (cards, panels) | 0.012 | 0.20 | 0.12 | 0.16 | 3 | 0.5 | `rgba(2,6,23,0.08)` |

**Browser behaviour:**
- Chrome / Edge: real refraction (displacement map over the live DOM).
- Safari / Firefox: graceful degrade to `backdrop-filter: blur()` + edge highlight only
  (the library filters out the SVG `url()` automatically).
- Library dev-warns in the console if the wrapper background is opaque; we keep a
  translucent slate-950 tint on every variant.

### Two-layer header pattern

`SiteHeader` is now a layered structure so the refracting backdrop sits underneath the
semantic header element without breaking the sticky layout:

```tsx
<header sticky className="relative z-30">
  <LiquidGlass variant="primary" className="absolute inset-0 ..." />
  <div className="relative z-10">{/* content */}</div>
</header>
```

The `position: absolute` on the LiquidGlass wrapper forces the browser to recalculate
its `display` as block-like per CSS spec, which is why the header doesn't need the
`style={{ display: "block" }}` workaround (see the URL input fix above).

### CSS edge highlight upgrade

The existing `glass-surface-primary / secondary / background` tier classes in
`app/globals.css` were rewritten with Apple-style composite insets:

- `inset 0 1px 0 rgba(255,255,255, X)` — top hairline
- `inset 0 0 0 1px rgba(255,255,255, Y)` — all-round rim

Per-tier opacity is reduced for darker scenes (`primary 0.35 / 0.08`, `secondary
0.22 / 0.05`, `background 0.14 / 0.03`). All classes are scoped under
`[data-page-theme="rainy-glass"]` so they go inert under other themes — clean isolation.

### New files
- `components/ui/liquid-glass.tsx` — wrapper with three variants and conditional render

### Modified files
- `package.json`, `package-lock.json` — added `@samasante/liquid-glass@0.1.1`
- `components/layout/site-header.tsx` — two-layer refactor
- `components/player/player-shell.tsx` — main card wrapped in `<LiquidGlass variant="primary">`
  (loading / error / empty states keep the original `<Card>` to avoid distracting
  refraction in non-playing UI states)
- `components/player/hero-input.tsx` — input container wrapped in `<LiquidGlass variant="secondary">`
- `app/globals.css` — `glass-surface-*` edge highlight rewrite

### Build verification
- `tsc --noEmit` — clean
- `eslint` — clean
- `next build` — clean, 25/25 pages, zero warnings
- Cleared a Turbopack stale parse cache by deleting `.next` after a refactor that
  otherwise produced a phantom type error

---

## [Rainy Glass Theme] — 2025-06-29

Added a full-page, immersive "rainy glass" page theme as the first concrete instance of
the three-layer orthogonal theme architecture (color scheme × page theme × player skin).
Decision document: [`docs/theme-system-decisions.md`](./docs/theme-system-decisions.md).

### Three-layer orthogonal architecture

The project now treats these three axes as **independent** so they can be recombined
freely:

1. **Color scheme** — light / dark / ocean / forest (next-themes). **Forms** belong
   here, not in CSS color variables.
2. **Page theme** — `none` / `rainy-glass` (extensible). Decides the ambient page
   background and per-component effects.
3. **Player skin** — `default` / `netEase` / `ttPlayer` (extensible). Strategy pattern
   on `PlayerShell` (planned for Stage 2 / 3).

### Key decisions (see decision doc for full rationale)

- **Scheme A (4.1)** — Rainy-glass forces a dark color scheme. Orthogonality yields to
  immersion; an immersive rain scene on a light background would be jarring.
- **Blur budget split (3.1)** — Scenery-image blur is separate from content-glass blur,
  so we can keep the scene visible (no blur on the image) while still giving floating
  components a frosted depth.
- **Glass depth tiers (3.2)** — `primary` / `secondary` / `background` so the
  header / input / panel cards each get the right amount of glass mass.
- **Two-layer rain (3.3)** — Window-side streaks (canvas) + glass-surface beads with
  residue trails. The streaks are the "rain outside the window" (fast, dim); the beads
  are the "drops on the glass surface" (slow, prominent, with specular highlights).
- **YouTube IFrame API → fake spectrum (4.3)** — Cross-origin restrictions prevent a
  real audio analyser; only fake spectrum lines are possible.

### New files
- `lib/theme/page-theme-context.tsx` — `PageThemeProvider` with `localStorage`
  persistence and `data-page-theme` attribute on `<html>`
- `components/effects/page-theme-background.tsx` — full-page `RainyGlassScene`
  (scenery image → gradient fallback → rain streaks canvas → frosted glass overlay →
  edge highlight → beads canvas)
- `components/effects/rainy-glass.tsx` — local-panel variant (superseded by
  `RainyGlassScene`, kept for now as an exported fallback panel; no current importers
  in `git grep`)
- `components/player/page-theme-toggle.tsx` — temporary `data-page-theme` toggle,
  to be replaced by a formal two-column selector
- `docs/theme-system-decisions.md` — full decision log
- `public/hero-scenery.jpg` — 1920×1080 hero scenery (picsum, 302 KB, replaceable)

### Modified files
- `app/layout.tsx` — wraps tree in `PageThemeProvider` and renders
  `<PageThemeBackground />` at the top of the body

### Glass tuning (final, after user feedback)
- Scenery: `opacity-95 brightness-[1] contrast-105 saturate-110` (no blur — keeps
  the scene visible)
- Frosted overlay: `bg-slate-950/15 backdrop-blur-[2px] backdrop-saturate-125`

### CSS glass depth system
Three `.glass-surface-primary / secondary / background` classes in `app/globals.css`,
all scoped under `[data-page-theme="rainy-glass"]` so they go inert in other themes.
Used by feature cards, footer, and utility-tab panels (`background` tier).

---

## [Player Layout Redesign] — 2025-06-28

Switched the home page player from a stacked (top: video, bottom: list) layout to a
**left-right split**: video on the left, playlist list on the right, with the list
column's height chained to the video column so they stay in visual sync across
viewport heights.

- `components/player/player-shell.tsx` — `<CardContent>` is now a Tailwind grid:
  `lg:grid lg:grid-cols-[minmax(0,1fr)_clamp(320px,26vw,400px)]` with
  `lg:items-stretch lg:gap-5`. The right column (`queue-panel`) gets a
  `h-full min-h-0` chain so the inner list scrolls independently instead of
  pushing the page taller.
- Below `lg` breakpoint the layout collapses to a single column (mobile-friendly).

---

## [Optimisation Pass P0–P3] — 2025-06-25..27

A full project audit identified and executed a prioritised roadmap. Static export
build remains clean (25 pages, zero warnings).

### P0 — IFrame Player API integration

Replaced the old `<iframe src="?autoplay=1">` markup with a proper YouTube IFrame API
player. Adds real `onStateChange` (auto-advance on `ENDED`, single-video loop on
`loopMode === "video"`), `onReady` seek for session resume, and `loadVideoById` for
track switching. The store now exposes a monotonic `pauseToken` and a `pause()`
action, used by the sleep timer to stop playback without resetting the player.

**New files**
- `types/youtube.d.ts` — minimal typings for `window.YT` and `YT.Player`
- `lib/youtube/iframe-api.ts` — singleton `loadYouTubeIframeApi()` returning a
  resolved promise of the global `YT`

**Modified files**
- `components/player/player-iframe.tsx` — full rewrite using `new YT.Player(container, ...)`
- `store/playback-store.ts` — added `pauseToken` field and `pause()` action
- `components/player/sleep-timer.tsx` — calls `pause()` instead of `reset()` so the
  player survives

### P1 — Tailwind typography for blog, dead-code cleanup

- Installed `@tailwindcss/typography` and registered it via `@plugin` in
  `app/globals.css` (Tailwind v4 plugin syntax).
- Deleted 5 files, removed `shuffleMode` / `ShuffleMode` from the store, types, and
  components that imported them.

### P2 — Deduplication, items cache, README rewrite

- New `lib/playback/utils.ts` — `clampIndex`
- New `lib/playback/session.ts` — `createSessionSnapshot`
- New `lib/utils/format.ts` — `formatRelativeTime`
- New `lib/youtube/cache.ts` — `localStorage` cache for fetched playlist items with a
  7-day TTL (skips re-fetching the same playlist URL inside the window)
- `README.md` — security warnings, deployment instructions, macOS quarantine fix
  (`xattr -dr com.apple.quarantine ./node_modules`)

### Build verification
- `tsc --noEmit` — clean
- `eslint` — clean
- `next build` — clean, 25/25 pages, zero warnings

---

## Reference

- `docs/theme-system-decisions.md` — full rationale for the rainy-glass theme
- `docs/reference/` — captured article screenshots from
  [kube.io/blog/liquid-glass-css-svg](https://kube.io/blog/liquid-glass-css-svg/)
  (used as visual reference for the Liquid Glass player skin designs)
