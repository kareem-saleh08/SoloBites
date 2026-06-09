import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { parseRecipe } from "@/lib/types";
import RecipeCard from "@/components/RecipeCard";
import RecipeFilters from "@/components/RecipeFilters";

type SearchParams = Promise<{
  q?: string;
  cuisine?: string;
  budget?: string;
  dietary?: string;
  maxTime?: string;
}>;

export const metadata = { title: "Browse Recipes — SoloBites" };

export default async function RecipesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { q, cuisine, budget, dietary, maxTime } = await searchParams;
  const session = await auth();
  const userId = session?.user?.id;

  const preference = userId
    ? await db.preference.findUnique({ where: { userId: parseInt(userId) } })
    : null;

  // On first visit (no URL params), redirect to pre-populate defaults from user profile
  const hasAnyParam = !!(q || cuisine || budget || dietary || maxTime);
  if (!hasAnyParam && preference) {
    const params = new URLSearchParams();
    const prefDietary: string[] = JSON.parse(preference.dietaryTags);
    if (prefDietary.length > 0) params.set("dietary", prefDietary[0]);
    if (preference.budgetPreference) params.set("budget", preference.budgetPreference);
    const paramStr = params.toString();
    if (paramStr) redirect(`/recipes?${paramStr}`);
  }

  const rawRecipes = await db.recipe.findMany({ orderBy: { totalTime: "asc" } });
  const allRecipes = rawRecipes.map(parseRecipe);

  // Hard allergen filter — always applied, regardless of URL params
  const userAllergens: string[] = preference ? JSON.parse(preference.allergenTags) : [];
  const safeRecipes = userAllergens.length
    ? allRecipes.filter(
        (r) => !userAllergens.some((a) => r.allergenTags.includes(a))
      )
    : allRecipes;

  // Apply URL param filters on top of the allergen-safe set
  const filtered = safeRecipes.filter((r) => {
    if (q) {
      const lower = q.toLowerCase();
      if (
        !r.title.toLowerCase().includes(lower) &&
        !r.cuisine.toLowerCase().includes(lower) &&
        !r.ingredients.some((i) => i.toLowerCase().includes(lower))
      )
        return false;
    }
    if (cuisine && r.cuisine !== cuisine) return false;
    if (budget && r.budget !== budget) return false;
    if (dietary && !r.dietaryTags.includes(dietary)) return false;
    if (maxTime && r.totalTime > parseInt(maxTime)) return false;
    return true;
  });

  const cuisines = [...new Set(safeRecipes.map((r) => r.cuisine))].sort();
  const dietaryOptions = [...new Set(safeRecipes.flatMap((r) => r.dietaryTags))].sort();

  let favoritedIds = new Set<number>();
  if (userId) {
    const favs = await db.favorite.findMany({
      where: { userId: parseInt(userId) },
      select: { recipeId: true },
    });
    favoritedIds = new Set(favs.map((f) => f.recipeId));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-900">All Recipes</h1>
        <p className="mt-1 text-stone-500">
          {filtered.length} recipe{filtered.length !== 1 ? "s" : ""} — all
          beginner-friendly
        </p>
      </div>

      <div className="mb-8 rounded-2xl border border-stone-200 bg-white p-4">
        <Suspense>
          <RecipeFilters cuisines={cuisines} dietaryOptions={dietaryOptions} />
        </Suspense>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-4xl">🤷</p>
          <p className="mt-3 text-lg font-medium text-stone-700">
            No recipes match those filters
          </p>
          <p className="text-sm text-stone-400">Try adjusting your search</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              userId={userId}
              isFavorited={favoritedIds.has(recipe.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
