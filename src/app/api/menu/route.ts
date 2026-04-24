import { NextResponse } from "next/server";
import * as repo from "@/lib/repo";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await repo.menu.getMenu());
}

export async function PUT(req: Request) {
  if (!(await isAuthenticated())) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const body = await req.json();
  // Minimal shape check — the admin editor already enforces this client-side
  // but we still refuse obviously broken payloads.
  if (
    !body ||
    !Array.isArray(body.categories) ||
    !Array.isArray(body.specials)
  ) {
    return new NextResponse("Invalid menu payload", { status: 400 });
  }
  await repo.menu.saveMenu(body);
  await repo.logAudit({
    action: "menu.save",
    entity: "menu",
    actorLabel: "owner (shared password)",
    metadata: {
      categoryCount: body.categories.length,
      specialCount: body.specials.length,
    },
  });
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
