# Pantry Chef

AI-powered "meal planner from your pantry" — type in what you have, get three
tailored recipes back. This is a standalone rebuild of the Floot proof-of-concept,
with the Floot-specific plumbing swapped for open tooling you own:

| Floot POC | This project |
|---|---|
| `flootAi.chat(...)` | Direct call to the Anthropic API via `@anthropic-ai/sdk` |
| Floot's internal component library | Small dependency-free UI kit in `src/components/ui` |
| `superjson` transport | Plain `JSON.stringify` / `.json()` |
| Floot-hosted | Netlify (static site + one serverless function) |

The recipe-generation **prompt and JSON schema are unchanged** from the
original — that was the part worth keeping.

## Project structure

```
src/
  pages/LandingPage.tsx      marketing landing page
  pages/RecipesPage.tsx      the actual tool (ingredient input -> recipes)
  components/ui/             Button, Input, Select, Badge, Accordion, Skeleton, Spinner
  hooks/useGenerateRecipes.ts  calls the Netlify function
netlify/functions/
  generate-recipes.ts        holds the Anthropic API key server-side, calls Claude, returns recipe JSON
```

No database and no auth — this mirrors the original POC exactly (stateless,
ingredients in, recipes out).

## Local setup

```bash
npm install
cp .env.example .env      # then fill in ANTHROPIC_API_KEY
npm install -g netlify-cli   # if you don't already have it
netlify dev                  # runs Vite + the function together on one port
```

`netlify dev` is the easiest way to run this locally — it serves the React
app and proxies `/.netlify/functions/*` to the local function automatically,
so you don't need the Vite proxy config for anything other than a fallback.

If you'd rather not install the Netlify CLI, you can run `npm run dev`
directly (Vite only) — but recipe generation won't work until the function
is also being served, since the frontend calls `/.netlify/functions/generate-recipes`.

## Deploying

1. Push this repo to GitHub.
2. In Netlify: **Add new site > Import an existing project**, point it at the repo.
   Build command and publish directory are already set in `netlify.toml`
   (`npm run build` / `dist`), and it auto-detects `netlify/functions`.
3. In **Site settings > Environment variables**, add `ANTHROPIC_API_KEY`
   with your real key. This never reaches the browser — it's only used
   inside the serverless function.
4. Deploy. Your site is live at `<your-site>.netlify.app` (or a custom domain).

## Next steps toward the React Native wrapper

Once this is live on Netlify, the React Native app is just a WebView pointed
at your Netlify URL. A few things worth doing before wrapping it:
- Add a proper favicon / app icon and a loading state, since the WebView will show this page as-is.
- Consider a tiny native splash screen and app icon in the RN shell so it
  doesn't read as "just a bookmark" during App Store review.
- Rate-limit or cap `generate-recipes` calls per user if you want to protect
  your Anthropic API spend against a flat one-time app price.
