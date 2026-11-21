# Community Food Rescue System

Societal Impact Engineering Project. A full-stack web app that connects surplus food
(restaurants, hostels, shops, households) with NGOs, volunteers and neighbours before it goes to waste.

- **Frontend:** React 19 + Vite + TypeScript, Tailwind CSS v4, lucide-react, Axios
- **Backend:** Node.js + Express (`cors`, `express.json()`, `morgan`)
- **Storage:** a JSON file, auto-created and pre-seeded on first run. No database setup needed.

## Run it

Requires Node.js 18+.

```bash
npm run install:all   # once: installs root, server and client dependencies
npm run dev           # starts API on :5000 and React on :5173 together
```

Open http://localhost:5173

| URL | What |
|---|---|
| http://localhost:5173 | React app |
| http://localhost:5000/api/health | API health check |

Other scripts: `npm run build` (production client build), `npm start` (API only).

To reset the data to the original seed, stop the server and delete `server/src/data/db.json`.

## Customise the team / college details

Edit **`client/src/config.ts`**: team members, USNs, sections, roles, college, mentor, course and
the repo URL. Optional fields (`role`, `github`, `linkedin`, `repoUrl`) are hidden when empty.

## REST API

Base URL `http://localhost:5000/api`. All bodies are JSON. Errors look like
`{ "error": "message", "details": { "field": "message" } }`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Service status |
| GET | `/records?status=&category=&q=` | List listings (`status`: `pending`, `in_progress`, `resolved`) |
| POST | `/records` | Create a listing. Required: `title`, `category`, `location`, `description`, `citizenName`. Optional: `servings`. Returns `201` |
| PATCH | `/records/:id/status` | Body `{ "status": "in_progress" }` and/or `{ "upvote": true }` |
| GET | `/stats` | Totals, meals rescued, kg saved, CO2e avoided, impact score, ratings |
| GET | `/feedback` | List feedback |
| POST | `/feedback` | `{ "rating": 1-5, "comment": "...", "name"?: "..." }` |
| GET | `/meta` | Allowed categories and statuses |

Status flow: `pending` (Available) -> `in_progress` (Pickup in progress) -> `resolved` (Delivered).
A delivered listing can be reopened to `pending`.

Quick test:

```bash
curl -X POST http://localhost:5000/api/records -H "Content-Type: application/json" \
  -d '{"title":"Extra rotis from mess","category":"Cooked Meals","location":"Hostel A","description":"About 50 rotis, packed","citizenName":"Asha","servings":50}'
```

## Configuration

| Variable | Where | Default |
|---|---|---|
| `PORT` | server | `5000` |
| `CLIENT_ORIGIN` | server (comma-separated CORS origins) | `http://localhost:5173,http://127.0.0.1:5173` |
| `VITE_API_URL` | client `.env` | `http://localhost:5000/api` |

## Project structure

```
food-rescue/
  package.json            root scripts (concurrently)
  server/src/
    index.js app.js       server bootstrap, middleware, CORS
    store.js seed.js      JSON-file store + starter data
    validators.js errors.js
    routes/               health, records, stats, feedback
  client/src/
    App.tsx config.ts api.ts types.ts
    components/           Header, Hero, Problem, ReportForm, Dashboard, Impact, Team, Feedback, Footer
    hooks/
```

## Notes

- Food-waste figures in the Problem section come from the UNEP Food Waste Index Report 2024.
- Kilograms saved (0.4 kg per serving) and CO2e avoided (2.5 kg per kg of food) are rough planning
  estimates and are labelled as such in the UI. The "Project targets" bars are goals, not measured results.
- "Support" counts are anonymous. The browser remembers which listings you supported, but the server
  does not enforce one-per-person. Add login to enforce that.
