import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Owner login" };

type Props = { searchParams: { error?: string; next?: string } };

export default function LoginPage({ searchParams }: Props) {
  const next = searchParams.next || "/admin";
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <div className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-6 shadow-paper">
        <p className="font-hand text-lg text-ketchup-500">Owner only</p>
        <h1 className="font-display text-3xl uppercase">Log in</h1>
        <p className="mt-2 text-sm text-char-800/85">
          Use the shop password to manage hours, menu, and specials.
        </p>

        <form method="POST" action="/api/auth" className="mt-6 space-y-4">
          <input type="hidden" name="redirect" value={next} />
          <div>
            <label className="text-sm font-semibold">Password</label>
            <input
              name="password"
              type="password"
              autoFocus
              required
              className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
            />
          </div>
          {searchParams.error && (
            <p className="rounded-md bg-ketchup-500/10 px-3 py-2 text-sm text-ketchup-700">
              Wrong password. Try again.
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-md bg-ketchup-500 px-4 py-2.5 font-display uppercase text-cream-50 hover:bg-ketchup-600"
          >
            Sign in
          </button>
        </form>

        <Link
          href="/"
          className="mt-4 block text-center text-sm text-char-800/60 underline underline-offset-4"
        >
          ← Back to the shop site
        </Link>
      </div>
    </div>
  );
}
