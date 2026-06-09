import { NextRequest } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { recipeId } = await req.json();
  const userId = parseInt(session.user.id);

  const existing = await db.favorite.findUnique({
    where: { userId_recipeId: { userId, recipeId } },
  });

  if (existing) {
    await db.favorite.delete({
      where: { userId_recipeId: { userId, recipeId } },
    });
    return Response.json({ favorited: false });
  }

  await db.favorite.create({ data: { userId, recipeId } });
  return Response.json({ favorited: true });
}
