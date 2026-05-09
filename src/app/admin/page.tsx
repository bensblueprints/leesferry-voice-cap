"use client";

import { useEffect, useState } from "react";

type Schedule = {
  mode: "always_on" | "always_off" | "scheduled";
  override?: { state: "on" | "off"; until: string } | null;
  windows: { day: number; start: string; end: string }[];
  timezone: string;
};

type Lead = {
  id: string; ts: string; name?: string; phone?: string; email?: string;
  intent?: string; notes?: string; source: string;
};

type CallLog = {
  id: string; conversation_id: string; ts: string;
  duration_seconds?: number; call_status?: string; termination_reason?: string;
  summary?: string;
  transcript?: { role: string; message: string }[];
  collected_lead?: { name?: string; phone?: string; email?: string; intent?: string };
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [calls, setCalls] = useState<CallLog[]>([]);
  const [live, setLive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [openCallId, setOpenCallId] = useState<string | null>(null);

  async function loadAll() {
    const sRes = await fetch("/api/schedule");
    if (sRes.status === 401) { setAuthed(false); return; }
    setAuthed(true);
    setSchedule(await sRes.json());
    const lRes = await fetch("/api/leads");
    if (lRes.ok) setLeads(await lRes.json());
    const cRes = await fetch("/api/calls");
    if (cRes.ok) setCalls(await cRes.json());
    const stRes = await fetch("/api/status");
    if (stRes.ok) setLive((await stRes.json()).live);
  }

  useEffect(() => { loadAll(); }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch("/api/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw }) });
    if (r.ok) { setErr(""); loadAll(); } else { setErr("Wrong password."); }
  }

  async function logout() {
    await fetch("/api/login", { method: "DELETE" });
    setAuthed(false); setSchedule(null); setLeads([]); setCalls([]);
  }

  function fmtDuration(s?: number) {
    if (!s) return "—";
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}m ${r}s`;
  }

  async function save(next: Schedule) {
    setSchedule(next);
    setSaving(true);
    await fetch("/api/schedule", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
    const stRes = await fetch("/api/status");
    if (stRes.ok) setLive((await stRes.json()).live);
    setSaving(false);
  }

  function setMode(mode: Schedule["mode"]) {
    if (!schedule) return;
    save({ ...schedule, mode, override: null });
  }

  function override(state: "on" | "off", hours: number) {
    if (!schedule) return;
    const until = new Date(Date.now() + hours * 3600 * 1000).toISOString();
    save({ ...schedule, override: { state, until } });
  }

  function clearOverride() {
    if (!schedule) return;
    save({ ...schedule, override: null });
  }

  function setWindow(day: number, field: "start" | "end", value: string) {
    if (!schedule) return;
    const windows = schedule.windows.slice();
    const idx = windows.findIndex(w => w.day === day);
    if (idx >= 0) windows[idx] = { ...windows[idx], [field]: value };
    else windows.push({ day, start: field === "start" ? value : "08:00", end: field === "end" ? value : "18:00" });
    save({ ...schedule, windows });
  }

  function toggleDay(day: number) {
    if (!schedule) return;
    const has = schedule.windows.some(w => w.day === day);
    const windows = has ? schedule.windows.filter(w => w.day !== day) : [...schedule.windows, { day, start: "08:00", end: "18:00" }];
    save({ ...schedule, windows });
  }

  if (authed === null) return <div className="min-h-screen flex items-center justify-center text-sage">Loading…</div>;

  if (!authed) {
    return (
      <main className="min-h-screen flex items-center justify-center river-grain px-6">
        <form onSubmit={login} className="bg-bark/80 border border-moss/40 rounded-2xl p-8 w-full max-w-sm space-y-4">
          <p className="text-gold uppercase tracking-[0.3em] text-xs">Owner Control Panel</p>
          <h1 className="font-serif text-2xl text-cream">Sign in</h1>
          <input
            type="password"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Password"
            className="w-full bg-bark border border-moss/60 rounded-lg px-4 py-3 text-cream focus:outline-none focus:border-gold"
          />
          {err && <p className="text-rust text-sm">{err}</p>}
          <button className="w-full bg-gold text-bark font-semibold py-3 rounded-lg hover:opacity-90">Enter</button>
        </form>
      </main>
    );
  }

  if (!schedule) return null;

  const overrideActive = schedule.override && new Date(schedule.override.until) > new Date();

  return (
    <main className="min-h-screen river-grain px-6 py-10">
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="flex items-center justify-between border-b border-moss/40 pb-6">
          <div>
            <p className="text-gold tracking-[0.3em] text-xs uppercase">Owner Control Panel</p>
            <h1 className="font-serif text-3xl text-cream mt-1">Cody · Fly Fishing Outfitters</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className={`px-3 py-1.5 rounded-full text-xs uppercase tracking-widest border ${live ? "bg-moss/30 text-cream border-gold" : "bg-bark text-sage border-sage/40"}`}>
              {live ? "● Live" : "○ Off"}
            </span>
            <button onClick={logout} className="text-sage hover:text-cream text-sm underline">Sign out</button>
          </div>
        </header>

        <section className="grid md:grid-cols-3 gap-4">
          {[
            { mode: "always_on" as const, label: "Always On", desc: "Cody answers 24/7" },
            { mode: "scheduled" as const, label: "On Schedule", desc: "Use the windows below" },
            { mode: "always_off" as const, label: "Always Off", desc: "Cody never answers" },
          ].map((o) => (
            <button
              key={o.mode}
              onClick={() => setMode(o.mode)}
              className={`text-left p-5 rounded-2xl border transition ${schedule.mode === o.mode ? "bg-moss/30 border-gold" : "bg-bark/60 border-moss/40 hover:border-sage"}`}
            >
              <p className="font-serif text-xl text-cream">{o.label}</p>
              <p className="text-sage text-sm mt-1">{o.desc}</p>
            </button>
          ))}
        </section>

        <section className="bg-bark/60 border border-moss/40 rounded-2xl p-6">
          <p className="text-gold uppercase tracking-widest text-xs mb-3">Manual Override</p>
          {overrideActive ? (
            <div className="flex items-center justify-between">
              <p className="text-cream">
                Override active: <span className="font-semibold">{schedule.override!.state.toUpperCase()}</span>{" "}
                until <span className="text-gold">{new Date(schedule.override!.until).toLocaleString()}</span>
              </p>
              <button onClick={clearOverride} className="text-sage hover:text-cream underline text-sm">Clear</button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 text-sm">
              <button onClick={() => override("on", 1)} className="bg-moss/40 border border-moss px-3 py-2 rounded-lg text-cream hover:bg-moss/60">On for 1h</button>
              <button onClick={() => override("on", 4)} className="bg-moss/40 border border-moss px-3 py-2 rounded-lg text-cream hover:bg-moss/60">On for 4h</button>
              <button onClick={() => override("off", 1)} className="bg-rust/20 border border-rust/50 px-3 py-2 rounded-lg text-cream hover:bg-rust/40">Off for 1h</button>
              <button onClick={() => override("off", 8)} className="bg-rust/20 border border-rust/50 px-3 py-2 rounded-lg text-cream hover:bg-rust/40">Off for 8h</button>
            </div>
          )}
        </section>

        <section className="bg-bark/60 border border-moss/40 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-gold uppercase tracking-widest text-xs">Weekly Schedule (America/Denver)</p>
            {saving && <span className="text-sage text-xs">Saving…</span>}
          </div>
          <p className="text-sage text-sm">When the agent is in <em>On Schedule</em> mode, Cody is live during these windows. Outside them, the shop's regular phone takes over (or callers hit a "we're closed" message — your call).</p>
          <div className="space-y-2">
            {DAYS.map((label, day) => {
              const win = schedule.windows.find((w) => w.day === day);
              const enabled = !!win;
              return (
                <div key={day} className="flex items-center gap-4 py-2 border-b border-moss/20 last:border-0">
                  <button
                    onClick={() => toggleDay(day)}
                    className={`w-20 px-3 py-1.5 rounded-lg text-xs font-semibold ${enabled ? "bg-gold text-bark" : "bg-bark border border-sage/40 text-sage"}`}
                  >
                    {label}
                  </button>
                  {enabled ? (
                    <>
                      <input
                        type="time"
                        value={win!.start}
                        onChange={(e) => setWindow(day, "start", e.target.value)}
                        className="bg-bark border border-moss/60 rounded px-2 py-1 text-cream text-sm"
                      />
                      <span className="text-sage">to</span>
                      <input
                        type="time"
                        value={win!.end}
                        onChange={(e) => setWindow(day, "end", e.target.value)}
                        className="bg-bark border border-moss/60 rounded px-2 py-1 text-cream text-sm"
                      />
                    </>
                  ) : (
                    <span className="text-sage text-sm italic">Closed (Cody off)</span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-bark/60 border border-moss/40 rounded-2xl p-6">
          <p className="text-gold uppercase tracking-widest text-xs mb-4">Call Log ({calls.length})</p>
          {calls.length === 0 ? (
            <p className="text-sage italic text-sm">No calls yet. Every conversation will land here with the transcript, summary, and any captured lead info.</p>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {calls.map((c) => {
                const open = openCallId === c.id;
                return (
                  <div key={c.id} className="border border-moss/30 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setOpenCallId(open ? null : c.id)}
                      className="w-full text-left p-3 hover:bg-moss/10 transition"
                    >
                      <div className="flex justify-between items-start gap-3 text-xs text-sage mb-1">
                        <span>{new Date(c.ts).toLocaleString()}</span>
                        <span className="flex gap-2">
                          <span>{fmtDuration(c.duration_seconds)}</span>
                          <span className="uppercase tracking-wider">{c.call_status || c.termination_reason || "ended"}</span>
                          {c.collected_lead && <span className="text-gold">● lead</span>}
                        </span>
                      </div>
                      <p className="text-cream text-sm">{c.summary || "(no summary)"}</p>
                      {c.collected_lead && (
                        <p className="text-cream/70 text-xs mt-1">
                          {c.collected_lead.name} · {c.collected_lead.phone} · {c.collected_lead.email}
                        </p>
                      )}
                    </button>
                    {open && c.transcript && (
                      <div className="border-t border-moss/30 bg-bark p-3 max-h-72 overflow-y-auto space-y-1.5 text-xs">
                        {c.transcript.map((m, i) => (
                          <div key={i} className={m.role === "agent" ? "text-gold" : "text-cream"}>
                            <span className="uppercase tracking-wider mr-2 opacity-60">{m.role === "agent" ? "Cody" : "Caller"}</span>
                            {m.message}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="bg-bark/60 border border-moss/40 rounded-2xl p-6">
          <p className="text-gold uppercase tracking-widest text-xs mb-4">Captured Leads ({leads.length})</p>
          {leads.length === 0 ? (
            <p className="text-sage italic text-sm">No leads yet. Booking-intent callers will show up here with name, phone, and email.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {leads.map((l) => (
                <div key={l.id} className="border border-moss/30 rounded-lg p-3 text-sm">
                  <div className="flex justify-between text-xs text-sage mb-1">
                    <span>{new Date(l.ts).toLocaleString()}</span>
                    <span className="uppercase tracking-wider">{l.source.replace("_", " ")}</span>
                  </div>
                  <p className="text-cream font-semibold">{l.name || "(no name)"}</p>
                  <p className="text-cream/80">{l.phone} · {l.email}</p>
                  {l.intent && <p className="text-sage mt-1 italic">{l.intent}</p>}
                  {l.notes && <p className="text-cream/70 mt-1">{l.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
