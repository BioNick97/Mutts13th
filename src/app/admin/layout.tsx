export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth is enforced in src/middleware.ts. The page-level <AdminShell>
  // renders the nav chrome; this layout is intentionally minimal so that
  // /admin/login can render without the owner chrome.
  return <>{children}</>;
}
