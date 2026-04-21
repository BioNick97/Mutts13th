import { NextResponse } from "next/server";
import { getSite, saveSite } from "@/lib/data";
import { isAuthenticated } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getSite());
}

export async function PUT(req: Request) {
  if (!(await isAuthenticated())) {
    return new NextResponse("Unauthorized", { status: 401 });
  }
  const body = await req.json();
  if (!body?.business || !body?.hours || !body?.location) {
    return new NextResponse("Invalid site payload", { status: 400 });
  }
  await saveSite(body);
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
