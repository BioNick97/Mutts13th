import AdminNav from "./AdminNav";

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-col gap-3 border-b-2 border-char-900/10 pb-4 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div>
          <p className="font-hand text-base text-ketchup-500 sm:text-lg">
            Owner panel
          </p>
          <h1 className="font-display text-2xl uppercase sm:text-3xl">
            Manage the shop
          </h1>
        </div>
        <form
          method="POST"
          action="/api/auth/logout"
          className="self-start sm:self-auto"
        >
          <button className="rounded-md border border-char-900/15 px-3 py-1.5 text-sm">
            Log out
          </button>
        </form>
      </div>

      <AdminNav />

      {children}
    </div>
  );
}
