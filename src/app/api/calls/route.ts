import { NextRequest, NextResponse } from "next/server";
import { getCalls } from "@/lib/store";
import { ADMIN_PASSWORD } from "@/lib/config";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  if (req.cookies.get("ffo_admin")?.value !== ADMIN_PASSWORD) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json(await getCalls());
}
