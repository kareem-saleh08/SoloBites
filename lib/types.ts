export type Recipe = {
  id: number;
  title: string;
  cuisine: string;
  ingredients: string[];
  steps: string[];
  totalTime: number;
  budget: string;
  cleanupLevel: string;
  difficulty: string;
  dietaryTags: string[];
  allergenTags: string[];
  imageUrl: string | null;
  substitutions: { ingredient: string; substitute: string }[];
  beginnerTip: string;
};

export type RawRecipe = {
  id: number;
  title: string;
  cuisine: string;
  ingredients: string;
  steps: string;
  totalTime: number;
  budget: string;
  cleanupLevel: string;
  difficulty: string;
  dietaryTags: string;
  allergenTags: string;
  imageUrl: string | null;
  substitutions: string;
  beginnerTip: string;
  createdAt: Date;
  updatedAt: Date;
};

export function parseRecipe(raw: RawRecipe): Recipe {
  return {
    id: raw.id,
    title: raw.title,
    cuisine: raw.cuisine,
    totalTime: raw.totalTime,
    budget: raw.budget,
    cleanupLevel: raw.cleanupLevel,
    difficulty: raw.difficulty,
    imageUrl: raw.imageUrl,
    beginnerTip: raw.beginnerTip,
    ingredients: JSON.parse(raw.ingredients),
    steps: JSON.parse(raw.steps),
    dietaryTags: JSON.parse(raw.dietaryTags),
    allergenTags: JSON.parse(raw.allergenTags),
    substitutions: JSON.parse(raw.substitutions),
  };
}

export const BUDGET_LABELS: Record<string, string> = {
  low: "Budget-friendly",
  medium: "Moderate",
  high: "Splurge",
};

export const CLEANUP_LABELS: Record<string, string> = {
  low: "Easy cleanup",
  medium: "Some dishes",
  high: "Lots of dishes",
};

export const CUISINE_FLAGS: Record<string, string> = {
  American: "🇺🇸",
  Mexican: "🇲🇽",
  Italian: "🇮🇹",
  Asian: "🍜",
  Mediterranean: "🫒",
  Indian: "🇮🇳",
  "Middle Eastern": "🌙",
};
