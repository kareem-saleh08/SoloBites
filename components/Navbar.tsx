import Link from "next/link";
import { auth, signOut } from "@/auth";

export default async function Navbar() {
  const session = await auth();

  return (
    <nav className="sticky top-0 z-50 border-b border-stone-200 bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🍳</span>
          <span className="text-xl font-bold tracking-tight text-stone-900">
            Solo<span className="text-emerald-600">Bites</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          <Link
            href="/recipes"
            className="text-sm font-medium text-stone-600 transition-colors hover:text-emerald-600"
          >
            Browse Recipes
          </Link>

          {session ? (
            <>
              <Link
                href="/favorites"
                className="text-sm font-medium text-stone-600 transition-colors hover:text-emerald-600"
              >
                My Favorites
              </Link>
              <span className="hidden text-sm text-stone-400 sm:block">
                {session.user.name}
              </span>
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button
                  type="submit"
                  className="rounded-full border border-stone-200 px-4 py-1.5 text-sm font-medium text-stone-600 transition hover:border-emerald-300 hover:text-emerald-700"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-stone-600 transition-colors hover:text-emerald-600"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
