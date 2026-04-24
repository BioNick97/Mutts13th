import { NextResponse } from "next/server";
import * as repo from "@/lib/repo";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await repo.site.getSite());
}

export async function PUT(req: Request) {
  if (!(await isAuthenticated())) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const body = await req.json();
  if (!body?.business || !body?.hours || !body?.location) {
    return new NextResponse("Invalid site payload", { status: 400 });
  }
  await repo.site.saveSite(body);
  await repo.logAudit({
    action: "site.save",
    entity: "site",
    actorLabel: "owner (shared password)",
  });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
