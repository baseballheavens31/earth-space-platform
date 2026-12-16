# 07. Credentials, approvals and blockers

Covers assignment item 12. Never paste secrets into chat or commit them. Use `.env` files (git-ignored); examples are in `web/.env.example` and `services/ingest/.env.example`.

| Need | Why | Who acts | Status |
| --- | --- | --- | --- |
| Allow provider hosts for the build sandbox (claude.ai Settings, Capabilities): earthquake.usgs.gov, services.swpc.noaa.gov, eonet.gsfc.nasa.gov, api.weather.gov, ssd-api.jpl.nasa.gov, celestrak.org, api.nasa.gov, firms.modaps.eosdis.nasa.gov, tiles.openfreemap.org | Verify adapters against live services (the biggest unverified item) | You | Blocking live verification |
| Supabase project | Created `earth-space-intelligence` (us-east-1) in your org with your approval; may add to the bill | Done | Check billing |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Ingest service (server only). Copy from the project dashboard; I never handled the service key | You, into the worker's environment | Needed to run ingestion |
| NASA API key (free, api.nasa.gov) | DONKI, NeoWs; `DEMO_KEY` is too limited | You | Needed for space weather |
| FIRMS MAP_KEY (free) | Active fires | You | Needed for wildfires |
| NWS contact email for User-Agent | Required by api.weather.gov | You | Needed for weather |
| Production basemap provider and key | Default hosted style is unverified for production | You decide | Before launch |
| GitHub repository | The session's GitHub token is invalid, so I could not create a repo. Create an empty private repo (any name) and tell me its name; I can then attach it and push | You | Blocking CI and Vercel import |
| Domain and brand | Nothing bought; see doc 08 | You approve any purchase | Not started |
| Worker hosting (always-on, 1 to 2 minute cadence) | Scheduled ingestion | You choose | Before Phase 2 ends |
| Hosting for the web app | Deployment | You choose | Before launch |
| Resend, Stripe, OpenAI keys | Alerts, payments, assistant | You | Phase 3 and later |
| Legal review: provider terms, privacy policy, terms of service, disclaimers | Commercial use and liability | You / counsel | Before monetization |
| Scientific and editorial review of explanatory wording | Trust | You / reviewer | Before launch |
