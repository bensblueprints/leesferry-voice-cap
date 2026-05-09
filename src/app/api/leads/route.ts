import { NextRequest, NextResponse } from "next/server";
import { addLead, getLeads, type Lead } from "@/lib/store";
import { ADMIN_PASSWORD } from "@/lib/config";

export const dynamic = "force-dynamic";

function authed(req: NextRequest) {
  return req.cookies.get("ffo_admin")?.value === ADMIN_PASSWORD;
}

export async function GET(req: NextRequest) {
  if (!authed(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await getLeads());
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const lead: Lead = {
    id: crypto.randomUUID(),
    ts: new Date().toISOString(),
    name: body.name,
    phone: body.phone,
    email: body.email,
    intent: body.intent,
    notes: body.notes,
    source: body.source || "general",
  };
  await addLead(lead);
  return NextResponse.json({ ok: true, id: lead.id });
}
