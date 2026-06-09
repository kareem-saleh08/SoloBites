"use client";

import { useState, useTransition } from "react";
import { savePreferencesAction } from "@/lib/onboarding-actions";

const STEPS = ["diet", "allergens", "style", "done"] as const;
type Step = (typeof STEPS)[number];

const DIETARY_OPTIONS = [
  { value: "vegetarian", label: "Vegetarian", emoji: "🌱" },
  { value: "vegan", label: "Vegan", emoji: "🌿" },
  { value: "gluten-free", label: "Gluten-Free", emoji: "🌾" },
  { value: "dairy-free", label: "Dairy-Free", emoji: "🥛" },
];

const ALLERGEN_OPTIONS = [
  { value: "eggs", label: "Eggs", emoji: "🥚" },
  { value: "dairy", label: "Dairy", emoji: "🥛" },
  { value: "gluten", label: "Gluten / Wheat", emoji: "🌾" },
  { value: "nuts", label: "Tree Nuts", emoji: "🥜" },
  { value: "soy", label: "Soy", emoji: "🫘" },
  { value: "fish", label: "Fish / Seafood", emoji: "🐟" },
];

const BUDGET_OPTIONS = [
  { value: "low", label: "Budget-friendly", emoji: "💚", desc: "Pantry staples, cheap cuts" },
  { value: "medium", label: "Moderate", emoji: "💛", desc: "Some fresh ingredients" },
  { value: "high", label: "Splurge", emoji: "✨", desc: "Whatever it takes" },
];

const SKILL_OPTIONS = [
  { value: "beginner", label: "Just starting out", emoji: "🌱", desc: "Never really cooked" },
  { value: "some", label: "Made a few things", emoji: "🧑‍🍳", desc: "Pasta, eggs, sandwiches" },
  { value: "comfortable", label: "Pretty comfortable", emoji: "👨‍🍳", desc: "I can improvise" },
];

function ProgressBar({ step }: { step: Step }) {
  const idx = STEPS.indexOf(step);
  const total = STEPS.length - 1;
  return (
    <div className="flex items-center gap-2">
      {STEPS.slice(0, -1).map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-all ${
              i <= idx
                ? "bg-emerald-600 text-white"
                : "bg-stone-200 text-stone-400"
            }`}
          >
            {i < idx ? "✓" : i + 1}
          </div>
          {i < total - 1 && (
            <div
              className={`h-0.5 w-8 rounded transition-all ${
                i < idx ? "bg-emerald-400" : "bg-stone-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function Chip({
  label,
  emoji,
  selected,
  onClick,
}: {
  label: string;
  emoji: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-medium transition-all active:scale-95 ${
        selected
          ? "border-emerald-500 bg-emerald-50 text-emerald-700"
          : "border-stone-200 bg-white text-stone-600 hover:border-emerald-200 hover:bg-emerald-50/50"
      }`}
    >
      <span>{emoji}</span>
      {label}
      {selected && <span className="ml-auto text-emerald-500">✓</span>}
    </button>
  );
}

export default function OnboardingPage() {
  const [step, setStep] = useState<Step>("diet");
  const [dietary, setDietary] = useState<string[]>([]);
  const [allergens, setAllergens] = useState<string[]>([]);
  const [budget, setBudget] = useState("low");
  const [skill, setSkill] = useState("beginner");
  const [isPending, startTransition] = useTransition();

  const toggle = (list: string[], setList: (v: string[]) => void, val: string) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  function handleFinish() {
    startTransition(async () => {
      await savePreferencesAction({
        dietaryTags: dietary,
        allergenTags: allergens,
        budgetPreference: budget,
        skillLevel: skill,
      });
    });
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-emerald-50 px-4 py-12">
      <div className="mb-8 text-center">
        <span className="text-3xl">🍳</span>
        <p className="mt-1 text-lg font-bold text-stone-900">
          Solo<span className="text-emerald-600">Bites</span>
        </p>
      </div>

      <div className="w-full max-w-lg">
        {step !== "done" && (
          <div className="mb-6 flex justify-center">
            <ProgressBar step={step} />
          </div>
        )}

        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-stone-100">
          {/* Step 1: Diet */}
          {step === "diet" && (
            <div>
              <h2 className="text-2xl font-bold text-stone-900">What do you eat?</h2>
              <p className="mt-1 mb-6 text-sm text-stone-500">
                Select any that apply — we&apos;ll filter recipes accordingly.
              </p>
              <div className="flex flex-col gap-3">
                {DIETARY_OPTIONS.map((o) => (
                  <Chip
                    key={o.value}
                    label={o.label}
                    emoji={o.emoji}
                    selected={dietary.includes(o.value)}
                    onClick={() => toggle(dietary, setDietary, o.value)}
                  />
                ))}
              </div>
              <p className="mt-4 text-xs text-stone-400">
                Nothing selected? No problem — all recipes will show.
              </p>
            </div>
          )}

          {/* Step 2: Allergens */}
          {step === "allergens" && (
            <div>
              <h2 className="text-2xl font-bold text-stone-900">Any allergens?</h2>
              <p className="mt-1 mb-6 text-sm text-stone-500">
                We&apos;ll highlight allergen warnings on every recipe.
              </p>
              <div className="flex flex-col gap-3">
                {ALLERGEN_OPTIONS.map((o) => (
                  <Chip
                    key={o.value}
                    label={o.label}
                    emoji={o.emoji}
                    selected={allergens.includes(o.value)}
                    onClick={() => toggle(allergens, setAllergens, o.value)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Style */}
          {step === "style" && (
            <div>
              <h2 className="text-2xl font-bold text-stone-900">Your cooking style</h2>
              <p className="mt-1 mb-6 text-sm text-stone-500">
                Helps us show you the most relevant recipes first.
              </p>

              <h3 className="mb-3 text-sm font-semibold text-stone-700">
                Budget preference
              </h3>
              <div className="flex gap-3 mb-6">
                {BUDGET_OPTIONS.map((b) => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => setBudget(b.value)}
                    className={`flex flex-1 flex-col items-center gap-1.5 rounded-2xl border-2 p-4 text-center transition-all ${
                      budget === b.value
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-stone-200 bg-white hover:border-emerald-200"
                    }`}
                  >
                    <span className="text-2xl">{b.emoji}</span>
                    <span className="text-xs font-semibold text-stone-700">{b.label}</span>
                    <span className="text-xs text-stone-400">{b.desc}</span>
                  </button>
                ))}
              </div>

              <h3 className="mb-3 text-sm font-semibold text-stone-700">
                Cooking experience
              </h3>
              <div className="flex flex-col gap-2">
                {SKILL_OPTIONS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setSkill(s.value)}
                    className={`flex items-center gap-3 rounded-2xl border-2 p-3.5 text-left transition-all ${
                      skill === s.value
                        ? "border-emerald-500 bg-emerald-50"
                        : "border-stone-200 bg-white hover:border-emerald-200"
                    }`}
                  >
                    <span className="text-2xl">{s.emoji}</span>
                    <div>
                      <p className="text-sm font-medium text-stone-900">{s.label}</p>
                      <p className="text-xs text-stone-400">{s.desc}</p>
                    </div>
                    {skill === s.value && (
                      <span className="ml-auto text-emerald-500">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Done */}
          {step === "done" && (
            <div className="py-4 text-center">
              <div className="mb-4 text-6xl">🎉</div>
              <h2 className="text-2xl font-bold text-stone-900">You&apos;re all set!</h2>
              <p className="mt-2 mb-8 text-sm text-stone-500">
                Your preferences are saved. Time to start cooking.
              </p>
              <button
                onClick={handleFinish}
                disabled={isPending}
                className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60"
              >
                {isPending ? "Saving…" : "See my recipes →"}
              </button>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        {step !== "done" && (
          <div className="mt-4 flex justify-between gap-3">
            <button
              onClick={() => {
                const idx = STEPS.indexOf(step);
                if (idx > 0) setStep(STEPS[idx - 1]);
              }}
              className={`rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-medium text-stone-600 transition hover:bg-stone-50 ${
                STEPS.indexOf(step) === 0 ? "invisible" : ""
              }`}
            >
              ← Back
            </button>
            <button
              onClick={() => {
                const idx = STEPS.indexOf(step);
                setStep(STEPS[idx + 1]);
              }}
              className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
            >
              {step === "style" ? "Finish →" : "Next →"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
