import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { parseRecipe } from "@/lib/types";
import RecipeCard from "@/components/RecipeCard";

export const metadata = { title: "My Favorites — SoloBites" };

export default async function FavoritesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/favorites");

  const userId = parseInt(session.user.id);

  const favorites = await db.favorite.findMany({
    where: { userId },
    include: { recipe: true },
    orderBy: { createdAt: "desc" },
  });

  const recipes = favorites.map((f) => parseRecipe(f.recipe));

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-stone-900">My Favorites</h1>
        <p className="mt-1 text-stone-500">
          {recipes.length === 0
            ? "No saved recipes yet"
            : `${recipes.length} saved recipe${recipes.length !== 1 ? "s" : ""}`}
        </p>
      </div>

      {recipes.length === 0 ? (
        <div className="py-24 text-center">
          <div className="mb-4 text-6xl">🤍</div>
          <h2 className="mb-2 text-xl font-semibold text-stone-700">
            Nothing saved yet
          </h2>
          <p className="mb-6 text-sm text-stone-400">
            Tap the heart on any recipe to save it here.
          </p>
          <Link
            href="/recipes"
            className="inline-flex rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Browse recipes
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              userId={String(userId)}
              isFavorited={true}
            />
          ))}
        </div>
      )}
    </div>
  );
}
