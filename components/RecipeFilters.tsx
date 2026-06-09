"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { CUISINE_FLAGS } from "@/lib/types";

type Props = {
  cuisines: string[];
  dietaryOptions: string[];
};

export default function RecipeFilters({ cuisines, dietaryOptions }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const current = {
    q: searchParams.get("q") ?? "",
    cuisine: searchParams.get("cuisine") ?? "",
    budget: searchParams.get("budget") ?? "",
    dietary: searchParams.get("dietary") ?? "",
    maxTime: searchParams.get("maxTime") ?? "",
  };

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      startTransition(() => {
        router.push(`/recipes?${params.toString()}`);
      });
    },
    [router, searchParams]
  );

  const selectClass =
    "h-9 rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100";

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium uppercase tracking-wide text-stone-500">
          Search
        </label>
        <input
          type="search"
          placeholder="e.g. pasta, eggs…"
          defaultValue={current.q}
          onChange={(e) => update("q", e.target.value)}
          className="h-9 w-48 rounded-lg border border-stone-200 bg-white px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium uppercase tracking-wide text-stone-500">
          Cuisine
        </label>
        <select
          value={current.cuisine}
          onChange={(e) => update("cuisine", e.target.value)}
          className={selectClass}
        >
          <option value="">All cuisines</option>
          {cuisines.map((c) => (
            <option key={c} value={c}>
              {CUISINE_FLAGS[c] ? `${CUISINE_FLAGS[c]} ${c}` : c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium uppercase tracking-wide text-stone-500">
          Budget
        </label>
        <select
          value={current.budget}
          onChange={(e) => update("budget", e.target.value)}
          className={selectClass}
        >
          <option value="">Any budget</option>
          <option value="low">Budget-friendly</option>
          <option value="medium">Moderate</option>
          <option value="high">Splurge</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium uppercase tracking-wide text-stone-500">
          Dietary
        </label>
        <select
          value={current.dietary}
          onChange={(e) => update("dietary", e.target.value)}
          className={selectClass}
        >
          <option value="">All diets</option>
          {dietaryOptions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium uppercase tracking-wide text-stone-500">
          Max time
        </label>
        <select
          value={current.maxTime}
          onChange={(e) => update("maxTime", e.target.value)}
          className={selectClass}
        >
          <option value="">Any time</option>
          <option value="15">15 min or less</option>
          <option value="20">20 min or less</option>
          <option value="30">30 min or less</option>
          <option value="45">45 min or less</option>
        </select>
      </div>

      {isPending && (
        <span className="animate-pulse text-xs text-stone-400">
          Filtering…
        </span>
      )}
    </div>
  );
}
