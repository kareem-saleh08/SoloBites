"use server";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/lib/db";

type PreferenceData = {
  dietaryTags: string[];
  allergenTags: string[];
  budgetPreference: string;
  skillLevel: string;
};

export async function savePreferencesAction(data: PreferenceData) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Not authenticated");

  const userId = parseInt(session.user.id);

  await db.preference.upsert({
    where: { userId },
    create: {
      userId,
      dietaryTags: JSON.stringify(data.dietaryTags),
      allergenTags: JSON.stringify(data.allergenTags),
      budgetPreference: data.budgetPreference,
      skillLevel: data.skillLevel,
    },
    update: {
      dietaryTags: JSON.stringify(data.dietaryTags),
      allergenTags: JSON.stringify(data.allergenTags),
      budgetPreference: data.budgetPreference,
      skillLevel: data.skillLevel,
    },
  });

  await db.user.update({
    where: { id: userId },
    data: { hasOnboarded: true },
  });

  redirect("/recipes");
}
