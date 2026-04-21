import { getMenu } from "@/lib/data";
import AdminShell from "@/components/AdminShell";
import MenuEditor from "./MenuEditor";

export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const menu = await getMenu();
  return (
    <AdminShell>
      <div>
        <h2 className="font-display text-2xl uppercase">Menu editor</h2>
        <p className="mt-1 text-char-800/80">
          Add or remove categories, items, specials. Flip an item to sold out
          in a tap.
        </p>
        <MenuEditor initial={menu} />
      </div>
    </AdminShell>
  );
}
