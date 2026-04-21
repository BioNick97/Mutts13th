import { NextResponse } from "next/server";
import { getMenu, saveMenu } from "@/lib/data";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getMenu());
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
  await saveMenu(body);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
