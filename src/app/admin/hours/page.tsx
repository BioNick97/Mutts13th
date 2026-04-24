import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSite } from "@/lib/data";
import * as repo from "@/lib/repo";
import AdminShell from "@/components/AdminShell";
import type { WeekdayHours } from "@/types";

export const dynamic = "force-dynamic";

const DAYS: WeekdayHours["day"][] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

async function saveHours(formData: FormData) {
  "use server";
  const note = String(formData.get("note") ?? "").trim();

  const weekly: WeekdayHours[] = DAYS.map((day) => {
    const closed = formData.get(`closed-${day}`) === "on";
    const open = String(formData.get(`open-${day}`) ?? "") || null;
    const close = String(formData.get(`close-${day}`) ?? "") || null;
    return {
      day,
      closed,
      open: closed ? null : open,
      close: closed ? null : close,
    };
  });

  await repo.site.updateHours(weekly, note || null);
  await repo.logAudit({
    action: "hours.update",
    entity: "site",
    actorLabel: "owner (shared password)",
  });
  revalidatePath("/", "layout");
  redirect("/admin/hours?saved=1");
}

export default async function AdminHours({
  searchParams,
}: {
  searchParams: { saved?: string };
}) {
  const site = await getSite();

  return (
    <AdminShell>
      <div className="max-w-3xl">
        <h2 className="font-display text-2xl uppercase">Shop hours</h2>
        <p className="mt-1 text-char-800/80">
          Uncheck "closed" to open a day. Times are 24-hour (e.g. 10:00,
          20:00).
        </p>

        {searchParams.saved && (
          <p className="mt-4 rounded-md bg-green-100 px-3 py-2 text-green-900">
            Saved.
          </p>
        )}

        <form action={saveHours} className="mt-6 space-y-4">
          <div className="rounded-2xl border-2 border-char-900/10 bg-cream-50 p-4">
            {DAYS.map((day) => {
              const h = site.hours.weekly.find((w) => w.day === day);
              return (
                <div
                  key={day}
                  className="grid grid-cols-1 items-center gap-2 border-b border-char-900/10 py-3 last:border-b-0 sm:grid-cols-[120px,110px,120px,1fr]"
                >
                  <strong className="font-display uppercase">{day}</strong>
                  <label className="inline-flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name={`closed-${day}`}
                      defaultChecked={h?.closed ?? true}
                    />
                    Closed
                  </label>
                  <input
                    name={`open-${day}`}
                    type="time"
                    defaultValue={h?.open ?? ""}
                    className="rounded-md border border-char-900/15 bg-white px-2 py-1"
                  />
                  <input
                    name={`close-${day}`}
                    type="time"
                    defaultValue={h?.close ?? ""}
                    className="rounded-md border border-char-900/15 bg-white px-2 py-1"
                  />
                </div>
              );
            })}
          </div>

          <label className="block">
            <span className="text-sm font-semibold">
              Note (shown on the site)
            </span>
            <textarea
              name="note"
              rows={2}
              defaultValue={site.hours.note ?? ""}
              className="mt-1 w-full rounded-md border border-char-900/15 bg-white px-3 py-2"
              placeholder="Closed July 4th. Back Tuesday!"
            />
          </label>

          <button className="rounded-md bg-ketchup-500 px-5 py-2.5 font-display uppercase text-cream-50 hover:bg-ketchup-600">
            Save hours
          </button>
        </form>
      </div>
    </AdminShell>
  );
}
