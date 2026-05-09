import { AGENT_ID } from "@/lib/config";
import { getSchedule, isAgentLive } from "@/lib/store";
import Script from "next/script";

export const dynamic = "force-dynamic";

export default async function Home() {
  const schedule = await getSchedule();
  const live = isAgentLive(schedule);

  return (
    <main className="min-h-screen river-grain">
      <div className="max-w-5xl mx-auto px-6 py-10">
        <header className="flex items-center justify-between border-b border-moss/40 pb-6">
          <div>
            <p className="text-gold tracking-[0.3em] text-xs uppercase">Demo · Concept</p>
            <h1 className="font-serif text-3xl md:text-4xl text-cream mt-1">
              Lees Ferry On The Fly · Voice Agent
            </h1>
          </div>
          <span className={`px-3 py-1.5 rounded-full text-xs uppercase tracking-widest border ${live ? "bg-moss/30 text-cream border-gold" : "bg-bark text-sage border-sage/40"}`}>
            {live ? "● Cap is on the line" : "○ Cap is off"}
          </span>
        </header>

        <section className="grid md:grid-cols-5 gap-10 py-12">
          <div className="md:col-span-3 space-y-6">
            <p className="font-serif text-2xl md:text-3xl leading-snug text-cream">
              Meet <span className="text-gold">Cap</span> — Dave Trimble's AI deckhand at Lees Ferry On The Fly.
            </p>
            <p className="text-sage leading-relaxed">
              Dave's the real captain — USCG-licensed, runnin' the Colorado through Marble Canyon since the
              90s. Cap holds down the line when Dave's on the water. Knows every rate, every river rule,
              every cancellation policy — and gets booking calls into Dave's hands the second he's off
              the boat.
            </p>
            <ul className="text-cream/80 space-y-3 text-sm">
              <li className="flex gap-3"><span className="text-gold">›</span> Trained on every page of <span className="text-cream">leesferryonthefly.com</span></li>
              <li className="flex gap-3"><span className="text-gold">›</span> Speaks like a Southwestern river guide — not a phone tree</li>
              <li className="flex gap-3"><span className="text-gold">›</span> "Speak to Dave" routes to (928) 380-4504</li>
              <li className="flex gap-3"><span className="text-gold">›</span> Captures name, phone, email <em className="text-sage">only</em> from booking-intent callers</li>
              <li className="flex gap-3"><span className="text-gold">›</span> Owner-controlled on/off + schedule + full call log</li>
            </ul>

            <div className="pt-4">
              <a href="/admin" className="text-gold hover:text-cream underline underline-offset-4 text-sm">
                → Open the owner control panel
              </a>
            </div>
          </div>

          <aside className="md:col-span-2 bg-bark/60 border border-moss/40 rounded-2xl p-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.3em] text-gold">Try it now</p>
            <p className="font-serif text-xl text-cream leading-snug">
              Click the orb to talk to Cap — no phone needed.
            </p>
            <p className="text-sage text-sm">
              Allow microphone access when prompted. Ask about a fly fishing charter, a backhaul to
              Horseshoe Bend, gear, the cancellation policy, or say "speak to Dave."
            </p>
            {!live && (
              <p className="text-rust text-sm border-t border-rust/30 pt-3">
                Cap is currently set to OFF. Open the control panel to switch on.
              </p>
            )}
          </aside>
        </section>

        <section className="border-t border-moss/40 pt-10 grid md:grid-cols-3 gap-6 text-sm">
          <div>
            <p className="text-gold uppercase tracking-widest text-xs mb-2">Sample opening</p>
            <p className="text-cream/80 italic leading-relaxed">
              "Hey, Cap here — Dave Trimble's AI deckhand over at Lees Ferry On The Fly. Dave's been
              runnin' the Colorado through Marble Canyon since the nineties..."
            </p>
          </div>
          <div>
            <p className="text-gold uppercase tracking-widest text-xs mb-2">If they want to book</p>
            <p className="text-cream/80 italic leading-relaxed">
              "Sweet — let me grab yer details and Dave'll ring ya back direct to lock it in. Can I get
              yer full name?"
            </p>
          </div>
          <div>
            <p className="text-gold uppercase tracking-widest text-xs mb-2">Speak to Dave</p>
            <p className="text-cream/80 italic leading-relaxed">
              "For sure — give Dave a ring direct at nine two eight, three eighty, forty-five oh-four.
              He picks up between trips."
            </p>
          </div>
        </section>

        <footer className="border-t border-moss/40 mt-16 pt-6 pb-10 text-xs text-sage flex justify-between">
          <span>Concept demo · built by Advanced Marketing for Lees Ferry On The Fly</span>
          <span>Voice: ElevenLabs · Hosted on Coolify</span>
        </footer>
      </div>

      {live && (
        <>
          {/* @ts-expect-error: web component */}
          <elevenlabs-convai agent-id={AGENT_ID}></elevenlabs-convai>
          <Script
            src="https://unpkg.com/@elevenlabs/convai-widget-embed"
            strategy="afterInteractive"
            async
            type="text/javascript"
          />
        </>
      )}
    </main>
  );
}
