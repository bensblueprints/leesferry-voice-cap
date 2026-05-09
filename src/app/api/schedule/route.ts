import { NextRequest, NextResponse } from "next/server";
import { getSchedule, setSchedule, type Schedule } from "@/lib/store";
import { ADMIN_PASSWORD } from "@/lib/config";

export const dynamic = "force-dynamic";

function authed(req: NextRequest) {
  const cookie = req.cookies.get("ffo_admin")?.value;
  return cookie === ADMIN_PASSWORD;
}

export async function GET(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await getSchedule());
}

export async function PUT(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json()) as Schedule;
  await setSchedule(body);
  return NextResponse.json({ ok: true });
}
