import { NextRequest, NextResponse } from "next/server";
import { addCall, addLead, type CallLog, type Lead } from "@/lib/store";

export const dynamic = "force-dynamic";

type ElevenLabsPostCall = {
  type?: string;
  event_timestamp?: number;
  data?: {
    agent_id?: string;
    conversation_id?: string;
    status?: string;
    user_id?: string;
    transcript?: { role: string; message: string; time_in_call_secs?: number }[];
    metadata?: {
      start_time_unix_secs?: number;
      call_duration_secs?: number;
      termination_reason?: string;
      cost?: number;
    };
    analysis?: {
      transcript_summary?: string;
      call_summary_title?: string;
      data_collection_results?: Record<string, { value?: string; rationale?: string }>;
      evaluation_criteria_results?: Record<string, unknown>;
    };
    conversation_initiation_client_data?: unknown;
  };
};

export async function POST(req: NextRequest) {
  let body: ElevenLabsPostCall;
  try {
    body = (await req.json()) as ElevenLabsPostCall;
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  const data = body.data || {};
  const conversation_id = data.conversation_id || `unknown-${Date.now()}`;
  const ts = new Date((data.metadata?.start_time_unix_secs ?? Date.now() / 1000) * 1000).toISOString();

  const call: CallLog = {
    id: crypto.randomUUID(),
    conversation_id,
    ts,
    duration_seconds: data.metadata?.call_duration_secs,
    call_status: data.status,
    termination_reason: data.metadata?.termination_reason,
    summary: data.analysis?.transcript_summary || data.analysis?.call_summary_title,
    transcript: data.transcript,
    raw: body,
  };

  const dc = data.analysis?.data_collection_results || {};
  const grab = (k: string) => (dc[k]?.value as string) || undefined;
  const name = grab("name") || grab("caller_name") || grab("full_name");
  const phone = grab("phone") || grab("phone_number") || grab("callback_number");
  const email = grab("email") || grab("email_address");
  const intent = grab("intent") || grab("trip_type") || grab("reason_for_call");

  if (name || phone || email) {
    call.collected_lead = { name, phone, email, intent };
    const lead: Lead = {
      id: crypto.randomUUID(),
      ts,
      name,
      phone,
      email,
      intent,
      notes: call.summary,
      source: intent && /book|trip|guide|reserv/i.test(intent) ? "booking" : "after_hours_message",
    };
    await addLead(lead);
  }

  await addCall(call);
  return NextResponse.json({ ok: true });
}
