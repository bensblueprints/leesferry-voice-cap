import { NextResponse } from "next/server";
import { getSchedule, isAgentLive } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const schedule = await getSchedule();
  const live = isAgentLive(schedule);
  return NextResponse.json({ live, schedule });
}
