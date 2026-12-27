# ofcourse.horse

Run pnpm install --frozen-lockfile and pnpm dev on Node 24. Use pnpm lint and
pnpm build before submitting a PR. Merges to main and manual Pages runs publish dist.

Games live in [ofcourse-horse/games](https://github.com/ofcourse-horse/games).
The player fetches https://games.ofcourse.horse/catalog.json and resolves versioned
packages and thumbnails under that origin. For local integration run pnpm dev in
games, then set VITE_GAMES_URL=http://127.0.0.1:4322/ in www's ignored .env.local.
Restart Vite after changing the variable. Only use trusted catalog origins.

The player and game workshop pin the same [SDK](https://github.com/ofcourse-horse/sdk)
commit through pnpm. Upgrade both pins together. Keep the SDK compatible with existing
protocol versions until games have migrated. Never import game code into React.
Game documents run in opaque sandboxed frames. The parent handles local saves,
per-game stamps and user-confirmed shares. Storage is per browser and site origin.
Scores and stamps are self-reported. Review remains essential because sandboxing
does not prevent resource exhaustion or every form of outbound navigation.

When changing the catalog host, check HTTPS, application/json and CORS from the
production site. To roll back a game, revert the relevant change in games and
republish its Pages workflow. No www rebuild is needed for game updates.
