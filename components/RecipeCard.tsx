import Image from "next/image";
import Link from "next/link";
import { Recipe, BUDGET_LABELS, CUISINE_FLAGS } from "@/lib/types";
import FavoriteButton from "@/components/FavoriteButton";

const CUISINE_EMOJI: Record<string, string> = {
  American: "🍔",
  Mexican: "🌮",
  Italian: "🍝",
  Asian: "🍜",
  Mediterranean: "🥗",
  Indian: "🍛",
  "Middle Eastern": "🧆",
};

const BUDGET_COLOR: Record<string, string> = {
  low: "bg-emerald-100 text-emerald-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700",
};

type Props = {
  recipe: Recipe;
  userId?: string;
  isFavorited?: boolean;
};

export default function RecipeCard({ recipe, userId, isFavorited = false }: Props) {
  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative h-40 overflow-hidden bg-emerald-50">
        {recipe.imageUrl ? (
          <Image
            src={recipe.imageUrl}
            alt={recipe.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl">
            {CUISINE_EMOJI[recipe.cuisine] ?? "🍽️"}
          </div>
        )}
        <div className="absolute right-2 top-2 z-10">
          {userId !== undefined ? (
            <FavoriteButton
              recipeId={recipe.id}
              initialFavorited={isFavorited}
              isAuthenticated={true}
            />
          ) : (
            <FavoriteButton
              recipeId={recipe.id}
              initialFavorited={false}
              isAuthenticated={false}
            />
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold leading-snug text-stone-900 transition-colors group-hover:text-emerald-600">
          {recipe.title}
        </h3>
        <p className="text-xs text-stone-500">
          {CUISINE_FLAGS[recipe.cuisine]
            ? `${CUISINE_FLAGS[recipe.cuisine]} ${recipe.cuisine}`
            : recipe.cuisine}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <span className="flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
            ⏱ {recipe.totalTime} min
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              BUDGET_COLOR[recipe.budget] ?? "bg-stone-100 text-stone-600"
            }`}
          >
            {BUDGET_LABELS[recipe.budget] ?? recipe.budget}
          </span>
        </div>
        {recipe.dietaryTags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {recipe.dietaryTags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs text-emerald-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
