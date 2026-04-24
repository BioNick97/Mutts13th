import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSite } from "@/lib/data";
import * as repo from "@/lib/repo";
import AdminShell from "@/components/AdminShell";

export const dynamic = "force-dynamic";

async function save(formData: FormData) {
  "use server";
  const phone = String(formData.get("phone") ?? "").trim();
  const line1 = String(formData.get("line1") ?? "").trim();
  const line2 = String(formData.get("line2") ?? "").trim();
  const address = `${line1}, ${line2}`;

  await repo.site.updateContactAndLocation({
    contact: {
      phone,
      phoneHref: `tel:${phone.replace(/[^+\d]/g, "")}`,
      email: String(formData.get("email") ?? "").trim(),
      instagram:
        String(formData.get("instagram") ?? "").trim() || undefined,
      facebook:
        String(formData.get("facebook") ?? "").trim() || undefined,
    },
    location: {
      line1,
      line2,
      neighborhood:
        String(formData.get("neighborhood") ?? "").trim() || undefined,
      mapsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`,
      mapsEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`,
    },
  });

  await repo.logAudit({
    action: "contact.update",
    entity: "site",
    actorLabel: "owner (shared password)",
  });
  revalidatePath("/", "layout");
  redirect("/admin/contact?saved=1");
}

export default async function AdminContact({
  searchParams,
}: {
  searchParams: { saved?: string };
}) {
  const site = await getSite();

  return (
    <AdminShell>
      <div className="max-w-3xl">
        <h2 className="font-display text-2xl uppercase">Contact & location</h2>

        {searchParams.saved && (
          <p className="mt-4 rounded-md bg-green-100 px-3 py-2 text-green-900">
            Saved.
          </p>
        )}

        <form action={save} className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Phone" name="phone" defaultValue={site.contact.phone} />
          <Field label="Email" name="email" defaultValue={site.contact.email} />
          <Field
            label="Instagram URL"
            name="instagram"
            defaultValue={site.contact.instagram ?? ""}
          />
          <Field
            label="Facebook URL"
            name="facebook"
            defaultValue={site.contact.facebook ?? ""}
          />

          <div className="col-span-full mt-4 rounded-lg bg-char-900/5 p-3 font-hand text-lg text-ketchup-500">
            Address
          </div>
          <Field
            label="Street"
            name="line1"
            defaultValue={site.location.line1}
          />
          <Field
            label="City, State ZIP"
            name="line2"
            defaultValue={site.location.line2}
          />
          <Field
            label="Neighborhood / landmark"
            name="neighborhood"
            defaultValue={site.location.neighborhood ?? ""}
            full
          />

          <div className="col-span-full">
            <button className="rounded-md bg-ketchup-500 px-5 py-2.5 font-display uppercase text-cream-50 hover:bg-ketchup-600">
              Save contact info
            </button>
          </div>
        </form>
      </div>
    </AdminShell>
  );
}

function Field({
  label,
  name,
  defaultValue,
  full = false,
}: {
  label: string;
  name: string;
  defaultValue: string;
  full?: boolean;
}) {
  return (
    <label className={full ? "col-span-full block" : "block"}>
      <span className="text-sm font-semibold">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue}
        className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
      />
    </label>
  );
}
