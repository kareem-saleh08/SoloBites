import Image from "next/image";
import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { parseRecipe, BUDGET_LABELS, CLEANUP_LABELS, CUISINE_FLAGS } from "@/lib/types";
import FavoriteButton from "@/components/FavoriteButton";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  const raw = await db.recipe.findUnique({ where: { id: parseInt(id) } });
  if (!raw) return {};
  return { title: `${raw.title} — SoloBites` };
}

const CUISINE_EMOJI: Record<string, string> = {
  American: "🍔",
  Mexican: "🌮",
  Italian: "🍝",
  Asian: "🍜",
  Mediterranean: "🥗",
  Indian: "🍛",
  "Middle Eastern": "🧆",
};

export default async function RecipeDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const session = await auth();
  const userId = session?.user?.id;

  const raw = await db.recipe.findUnique({ where: { id: parseInt(id) } });
  if (!raw) notFound();

  const recipe = parseRecipe(raw);

  let isFavorited = false;
  if (userId) {
    const fav = await db.favorite.findUnique({
      where: {
        userId_recipeId: { userId: parseInt(userId), recipeId: recipe.id },
      },
    });
    isFavorited = !!fav;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link
        href="/recipes"
        className="mb-6 inline-flex items-center gap-1 text-sm text-stone-400 transition-colors hover:text-emerald-600"
      >
        ← Back to recipes
      </Link>

      {/* Header card */}
      <div className="mb-8 overflow-hidden rounded-3xl border border-stone-200 bg-white">
        <div className="relative h-48 overflow-hidden bg-emerald-50">
          {recipe.imageUrl ? (
            <Image
              src={recipe.imageUrl}
              alt={recipe.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-8xl">
              {CUISINE_EMOJI[recipe.cuisine] ?? "🍽️"}
            </div>
          )}
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="mb-1 text-sm text-stone-400">
                {CUISINE_FLAGS[recipe.cuisine]
                  ? `${CUISINE_FLAGS[recipe.cuisine]} ${recipe.cuisine}`
                  : recipe.cuisine}
              </p>
              <h1 className="text-3xl font-bold text-stone-900">{recipe.title}</h1>
            </div>
            <div className="mt-1 shrink-0">
              <FavoriteButton
                recipeId={recipe.id}
                initialFavorited={isFavorited}
                isAuthenticated={!!userId}
              />
            </div>
          </div>

          {/* Meta badges */}
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-600">
              ⏱ {recipe.totalTime} min
            </span>
            <span className="flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-600">
              💰 {BUDGET_LABELS[recipe.budget] ?? recipe.budget}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-600">
              🧹 {CLEANUP_LABELS[recipe.cleanupLevel] ?? recipe.cleanupLevel}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-700">
              ✅ {recipe.difficulty}
            </span>
          </div>

          {recipe.dietaryTags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {recipe.dietaryTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs text-emerald-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          {recipe.allergenTags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {recipe.allergenTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-red-50 px-3 py-0.5 text-xs text-red-500"
                >
                  ⚠ {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Beginner tip */}
      <div className="mb-8 flex gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <span className="mt-0.5 text-xl">💡</span>
        <div>
          <p className="mb-0.5 text-sm font-semibold text-emerald-800">
            Beginner tip
          </p>
          <p className="text-sm leading-relaxed text-emerald-700">
            {recipe.beginnerTip}
          </p>
        </div>
      </div>

      {/* Ingredients + Steps */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-5">
        <div className="md:col-span-2">
          <h2 className="mb-4 text-lg font-bold text-stone-900">Ingredients</h2>
          <ul className="space-y-2">
            {recipe.ingredients.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-stone-700">
                <span className="mt-0.5 h-4 w-4 shrink-0 rounded-full border-2 border-emerald-300" />
                {item}
              </li>
            ))}
          </ul>

          {recipe.substitutions.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-semibold text-stone-700">
                Substitutions
              </h3>
              <div className="space-y-2">
                {recipe.substitutions.map(({ ingredient, substitute }, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-stone-100 bg-stone-50 p-3 text-xs"
                  >
                    <span className="font-medium text-stone-600">
                      {ingredient}
                    </span>
                    <span className="mx-1 text-stone-400">→</span>
                    <span className="text-stone-500">{substitute}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="md:col-span-3">
          <h2 className="mb-4 text-lg font-bold text-stone-900">Instructions</h2>
          <ol className="space-y-4">
            {recipe.steps.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <p className="text-sm leading-relaxed text-stone-700">{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
