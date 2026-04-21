import Link from "next/link";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/hours", label: "Hours" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/about", label: "About" },
  { href: "/admin/homepage", label: "Homepage" },
  { href: "/admin/contact", label: "Contact" },
  { href: "/admin/orders", label: "Orders" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b-2 border-char-900/10 pb-4">
        <div>
          <p className="font-hand text-lg text-ketchup-500">Owner panel</p>
          <h1 className="font-display text-3xl uppercase">
            Manage the shop
          </h1>
        </div>
        <form method="POST" action="/api/auth/logout">
          <button className="rounded-md border border-char-900/15 px-3 py-1.5 text-sm">
            Log out
          </button>
        </form>
      </div>

      <nav className="mb-8 flex flex-wrap gap-2">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className="rounded-full border border-char-900/15 bg-cream-50 px-3 py-1 text-sm font-display uppercase tracking-wide hover:bg-mustard-100"
          >
            {n.label}
          </Link>
        ))}
        <Link
          href="/"
          className="ml-auto rounded-full border border-char-900/15 bg-cream-50 px-3 py-1 text-sm font-display uppercase tracking-wide hover:bg-mustard-100"
        >
          ↗ View site
        </Link>
      </nav>

      {children}
    </div>
  );
}
