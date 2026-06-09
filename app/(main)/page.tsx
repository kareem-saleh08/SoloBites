import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { parseRecipe } from "@/lib/types";
import RecipeCard from "@/components/RecipeCard";

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id;

  const preference = userId
    ? await db.preference.findUnique({ where: { userId: parseInt(userId) } })
    : null;

  const allRaw = await db.recipe.findMany();

  let rawFeatured;
  if (preference) {
    const userAllergens: string[] = JSON.parse(preference.allergenTags);
    const userDietaryTags: string[] = JSON.parse(preference.dietaryTags);

    rawFeatured = allRaw
      .filter((r) => {
        if (!userAllergens.length) return true;
        const tags: string[] = JSON.parse(r.allergenTags);
        return !userAllergens.some((a) => tags.includes(a));
      })
      .map((r) => {
        let score = 0;
        const dietTags: string[] = JSON.parse(r.dietaryTags);
        userDietaryTags.forEach((d) => {
          if (dietTags.includes(d)) score += 2;
        });
        if (preference.budgetPreference && r.budget === preference.budgetPreference) score += 1;
        return { r, score };
      })
      .sort((a, b) => b.score - a.score || a.r.totalTime - b.r.totalTime)
      .slice(0, 4)
      .map((s) => s.r);
  } else {
    rawFeatured = [...allRaw]
      .sort((a, b) => a.totalTime - b.totalTime)
      .slice(0, 4);
  }

  const featured = rawFeatured.map(parseRecipe);

  let favoritedIds = new Set<number>();
  if (userId) {
    const favs = await db.favorite.findMany({
      where: { userId: parseInt(userId) },
      select: { recipeId: true },
    });
    favoritedIds = new Set(favs.map((f) => f.recipeId));
  }

  return (
    <>
      {/* Hero */}
      <section className="bg-white px-4 py-20 text-center">
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 text-6xl">🍳</div>
          <h1 className="mb-4 text-5xl font-bold tracking-tight text-stone-900">
            Cook solo,{" "}
            <span className="text-emerald-600">eat well.</span>
          </h1>
          <p className="mb-8 text-lg text-stone-500">
            Beginner-friendly recipes that are quick, affordable, and actually
            delicious — no culinary school required.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/recipes"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-7 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
            >
              Browse Recipes →
            </Link>
            {!session && (
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-7 py-3 text-base font-semibold text-stone-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700"
              >
                Sign up free
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-stone-200 bg-emerald-50 px-4 py-8">
        <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-10 text-center">
          {[
            { stat: "12", label: "recipes" },
            { stat: "≤ 45 min", label: "every recipe" },
            { stat: "100%", label: "beginner-friendly" },
          ].map(({ stat, label }) => (
            <div key={label}>
              <p className="text-3xl font-bold text-emerald-600">{stat}</p>
              <p className="mt-0.5 text-sm text-stone-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured recipes */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-emerald-600">
              {preference ? "Picked for you" : "Quick picks"}
            </p>
            <h2 className="text-3xl font-bold text-stone-900">
              {preference
                ? "Recipes matched to your taste"
                : "Ready in 15 minutes or less"}
            </h2>
          </div>
          <Link
            href="/recipes"
            className="text-sm font-medium text-stone-500 transition-colors hover:text-emerald-600"
          >
            View all →
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                userId={userId}
                isFavorited={favoritedIds.has(recipe.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-stone-100 bg-stone-50 py-16 text-center">
            <p className="text-stone-500">
              No recipes match your current allergen settings.{" "}
              <Link href="/recipes" className="text-emerald-600 hover:underline">
                Browse all recipes
              </Link>
            </p>
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-white px-4 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-emerald-600">
            How it works
          </p>
          <h2 className="mb-12 text-3xl font-bold text-stone-900">
            Three steps to your first meal
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
            {[
              {
                icon: "🔍",
                title: "Find a recipe",
                body: "Browse by cuisine, budget, or dietary preference. Every recipe is tagged for beginners.",
              },
              {
                icon: "🛒",
                title: "Grab the ingredients",
                body: "Short ingredient lists, mostly pantry staples. We include substitutions for anything hard to find.",
              },
              {
                icon: "🍽️",
                title: "Cook & enjoy",
                body: "Follow the clear steps and read the beginner tip — it makes a real difference.",
              },
            ].map(({ icon, title, body }) => (
              <div
                key={title}
                className="flex flex-col items-center gap-3 rounded-2xl border border-stone-100 bg-emerald-50 p-6"
              >
                <span className="text-4xl">{icon}</span>
                <h3 className="font-semibold text-stone-900">{title}</h3>
                <p className="text-sm leading-relaxed text-stone-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
