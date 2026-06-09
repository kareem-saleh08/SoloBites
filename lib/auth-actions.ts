"use server";

import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export type SignupResult =
  | { success: true }
  | { success: false; error: string };

export async function signupAction(
  name: string,
  email: string,
  password: string
): Promise<SignupResult> {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "An account with this email already exists." };
  }

  const hashed = await bcrypt.hash(password, 12);
  await db.user.create({ data: { name, email, password: hashed } });
  return { success: true };
}
