# SoloBites

Beginner-friendly recipes for solo cooks. Quick, affordable meals with clear step-by-step instructions, substitution ideas, and a tip on each recipe specifically for first-time cooks.

## Features

- Browse 12 beginner recipes filtered by cuisine, budget, dietary preference, and cook time
- Sign up and complete a short onboarding to set dietary preferences, allergens, and budget
- Home page shows personalized recipe picks based on your preferences; allergen-conflicting recipes are never shown
- Save recipes to a personal Favorites list
- Full recipe detail with ingredients, numbered steps, substitutions, and a beginner tip
- Real food photos via Unsplash, emerald green theme throughout

## Getting started

```bash
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router, Server Components) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | SQLite via Prisma 7 + libsql adapter |
| Auth | NextAuth v5 (JWT, Credentials provider) |
| Password hashing | bcryptjs |

## Project structure

```
app/
  (main)/          # Pages with Navbar (home, recipes, favorites)
  (auth)/          # Auth pages without Navbar (login, signup)
  onboarding/      # Onboarding flow (protected by proxy middleware)
  api/             # Route handlers (NextAuth, favorites toggle)
components/        # RecipeCard, FavoriteButton, Navbar, RecipeFilters
lib/               # db singleton, types, server actions
prisma/            # schema.prisma, migrations, seed.ts
auth.ts            # Full NextAuth config (server only)
auth.config.ts     # Edge-safe auth config (used by proxy middleware)
proxy.ts           # Next.js 16 middleware (replaces middleware.ts)
```
