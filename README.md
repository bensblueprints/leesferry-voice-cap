# Cap — Lees Ferry On The Fly Voice Agent

Demo + owner control panel for Dave Trimble's AI voice agent at Lees Ferry On The Fly, Marble Canyon, Arizona.

## Stack
- Next.js 14 (App Router, standalone output)
- ElevenLabs Conversational AI (`agent_2001kr5kqnt1e41remya2e20f11q`)
- File-based JSON persistence under `/app/data` (mount a Coolify volume here)

## Routes
- `/` — public demo page with the talk-to-Cap widget
- `/admin` — password-protected control panel (on/off, schedule, lead log, full call log w/ transcripts)
- `/api/calls/webhook` — receives ElevenLabs post-call webhooks

## Env
- `NEXT_PUBLIC_AGENT_ID` — ElevenLabs agent id
- `ADMIN_PASSWORD` — admin login (default: `leesferry-cap-2026`)
- `DATA_DIR` — persistence path (default `/app/data`)

## Coolify
- Domain: `leesferryvoice.advancedmarketing.co` → 212.28.184.24 (Cloudflare proxied)
- Build pack: Dockerfile from `bensblueprints/leesferry-voice-cap` main branch
- Persistent volume on `/app/data` recommended
