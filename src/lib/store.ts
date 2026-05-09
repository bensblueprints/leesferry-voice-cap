import { promises as fs } from "fs";
import path from "path";
import { DATA_DIR } from "./config";

export type Schedule = {
  mode: "always_on" | "always_off" | "scheduled";
  override?: { state: "on" | "off"; until: string } | null;
  windows: { day: number; start: string; end: string }[];
  timezone: string;
};

export type Lead = {
  id: string;
  ts: string;
  name?: string;
  phone?: string;
  email?: string;
  intent?: string;
  notes?: string;
  source: "booking" | "after_hours_message" | "general";
};

export type CallLog = {
  id: string;
  conversation_id: string;
  ts: string;
  duration_seconds?: number;
  call_status?: string;
  termination_reason?: string;
  summary?: string;
  transcript?: { role: string; message: string; time_in_call_secs?: number }[];
  collected_lead?: Partial<Lead>;
  raw?: unknown;
};

const SCHEDULE_PATH = () => path.join(DATA_DIR, "schedule.json");
const LEADS_PATH = () => path.join(DATA_DIR, "leads.json");
const CALLS_PATH = () => path.join(DATA_DIR, "calls.json");

const DEFAULT_SCHEDULE: Schedule = {
  mode: "scheduled",
  override: null,
  timezone: "America/Denver",
  windows: [
    { day: 1, start: "08:00", end: "18:00" },
    { day: 2, start: "08:00", end: "18:00" },
    { day: 3, start: "08:00", end: "18:00" },
    { day: 4, start: "08:00", end: "18:00" },
    { day: 5, start: "08:00", end: "18:00" },
    { day: 6, start: "08:00", end: "18:00" },
  ],
};

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function getSchedule(): Promise<Schedule> {
  await ensureDir();
  try {
    const raw = await fs.readFile(SCHEDULE_PATH(), "utf-8");
    return JSON.parse(raw);
  } catch {
    await fs.writeFile(SCHEDULE_PATH(), JSON.stringify(DEFAULT_SCHEDULE, null, 2));
    return DEFAULT_SCHEDULE;
  }
}

export async function setSchedule(s: Schedule): Promise<void> {
  await ensureDir();
  await fs.writeFile(SCHEDULE_PATH(), JSON.stringify(s, null, 2));
}

export async function getLeads(): Promise<Lead[]> {
  await ensureDir();
  try {
    const raw = await fs.readFile(LEADS_PATH(), "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function addLead(lead: Lead): Promise<void> {
  const leads = await getLeads();
  leads.unshift(lead);
  await fs.writeFile(LEADS_PATH(), JSON.stringify(leads.slice(0, 500), null, 2));
}

export async function getCalls(): Promise<CallLog[]> {
  await ensureDir();
  try {
    const raw = await fs.readFile(CALLS_PATH(), "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function addCall(call: CallLog): Promise<void> {
  const calls = await getCalls();
  const existing = calls.findIndex((c) => c.conversation_id === call.conversation_id);
  if (existing >= 0) calls[existing] = call;
  else calls.unshift(call);
  await fs.writeFile(CALLS_PATH(), JSON.stringify(calls.slice(0, 1000), null, 2));
}

export function isAgentLive(s: Schedule, now: Date = new Date()): boolean {
  if (s.override && new Date(s.override.until) > now) {
    return s.override.state === "on";
  }
  if (s.mode === "always_on") return true;
  if (s.mode === "always_off") return false;

  const localized = new Intl.DateTimeFormat("en-US", {
    timeZone: s.timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const wd = localized.find((p) => p.type === "weekday")?.value || "";
  const hh = localized.find((p) => p.type === "hour")?.value || "00";
  const mm = localized.find((p) => p.type === "minute")?.value || "00";
  const dayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const day = dayMap[wd] ?? 0;
  const hm = `${hh.padStart(2, "0")}:${mm.padStart(2, "0")}`;
  return s.windows.some((w) => w.day === day && hm >= w.start && hm < w.end);
}
