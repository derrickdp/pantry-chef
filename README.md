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
  pages/LandingPage.tsx        marketing landing page
  pages/RecipesPage.tsx        the actual tool (ingredient input -> recipes, with Save)
  pages/SavedRecipesPage.tsx   a signed-in user's saved recipes, searchable/filterable
  components/RecipeCard.tsx    shared recipe display, used by both pages above
  components/ui/               Button, Input, Select, Badge, Accordion, Skeleton, Spinner
  hooks/useGenerateRecipes.ts  calls the Netlify function
  hooks/useAuth.tsx            Supabase auth session (Google sign-in/out)
  hooks/useSavedRecipes.ts     save/list/delete against the saved_recipes table
  lib/supabaseClient.ts        Supabase client instance
netlify/functions/
  generate-recipes.ts        holds the Anthropic API key server-side, calls Claude, returns recipe JSON
```

Recipe generation is stateless (ingredients in, recipes out) same as the
original POC. Saving recipes is the one stateful piece, backed directly by
Supabase from the browser (no extra Netlify function needed) — see
"Supabase setup" below.

## Local setup

```bash
npm install
cp .env.example .env      # then fill in ANTHROPIC_API_KEY and the Supabase vars below
npm install -g netlify-cli   # if you don't already have it
netlify dev                  # runs Vite + the function together on one port
```

`netlify dev` is the easiest way to run this locally — it serves the React
app and proxies `/.netlify/functions/*` to the local function automatically,
so you don't need the Vite proxy config for anything other than a fallback.

If you'd rather not install the Netlify CLI, you can run `npm run dev`
directly (Vite only) — but recipe generation won't work until the function
is also being served, since the frontend calls `/.netlify/functions/generate-recipes`.

## Supabase setup

Saving recipes requires a Supabase project with Google auth enabled and a
`saved_recipes` table.

1. **Google OAuth**: in Google Cloud Console, create an OAuth 2.0 Client ID
   and add Supabase's callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`)
   as an authorized redirect URI. In Supabase → Authentication → Providers,
   enable Google and paste in that client ID/secret.
2. **Redirect URLs**: in Supabase → Authentication → URL Configuration, set
   Site URL to your production Netlify URL, and add your local dev URL
   (e.g. `http://localhost:8888/*`) to Additional Redirect URLs.
3. **Table + RLS**: run this in the Supabase SQL editor:

   ```sql
   create table if not exists saved_recipes (
     id uuid primary key default gen_random_uuid(),
     user_id uuid not null references auth.users(id) on delete cascade,
     title text not null,
     description text,
     prep_time text,
     cook_time text,
     servings int,
     difficulty text,
     ingredients jsonb not null,
     instructions jsonb not null,
     tips text,
     tags text[] not null default '{}',
     source text not null default 'ai_generated',
     created_at timestamptz not null default now()
   );

   create index if not exists saved_recipes_user_id_idx on saved_recipes(user_id);

   alter table saved_recipes enable row level security;

   create policy "select own recipes" on saved_recipes
     for select using (auth.uid() = user_id);
   create policy "insert own recipes" on saved_recipes
     for insert with check (auth.uid() = user_id);
   create policy "delete own recipes" on saved_recipes
     for delete using (auth.uid() = user_id);
   ```

4. **Env vars**: from Supabase → Project Settings → API, set
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in your local `.env` and
   in Netlify → Site settings → Environment variables (same place
   `ANTHROPIC_API_KEY` lives). The anon key is meant to be public — the RLS
   policies above are what actually keep each user's saved recipes private.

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
