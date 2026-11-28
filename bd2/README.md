# TraceBoard Training (demo)

A gamified simulator for training investigators on missing-person cases. Trainees work a live case against the clock inside a **simulated internet**, so nobody real is ever searched. No backend, no AI, no API keys.

> Everything in this repo is fictional: people, places, posts, organisations and phone numbers.

## What it does
- **Simulated web:** a keyword search engine over authored pages (news, social posts, forums, club pages, official notices). Pages can unlock at set times, and pages link to each other so trainees can pivot.
- **Clock pressure:** every search, page view and log entry costs simulated minutes. Events arrive in a control-room feed, and a deadline ends the mission.
- **Lead logging and grading:** trainees log pages as leads with a source grade (A–E), an intelligence grade (1–5) and a disposition (pursue, corroborate, discount), 5x5x5-style. Align the definitions with local policy.
- **Traps:** namesakes, hoaxes, recycled photos, mismatched descriptions and outdated background.
- **Procedure checkpoints:** ethics and procedure decisions that arise mid-investigation (private accounts, third-party evidence, crowd safety).
- **Scored debrief:** score and band, skills radar, badges, key leads found or missed with the reasons they mattered, how traps were handled, checkpoint feedback, learning points and the trainee's own investigation path.
- **Leaderboard** and **instructor view** (cohort statistics, copy-as-CSV). Both are local to the browser in this demo.

## Run
Static files, no build step. Open `index.html`, or serve the folder:

```
python3 -m http.server 8000
```

Results are stored in the browser's `localStorage`. Sample cohort rows are fictional.

## Structure
```
index.html
css/styles.css
js/scenario-walker.js   Scenario data: brief, map, events, checkpoints, pages, answer key
js/engine.js            Pure logic: clock, search, leads, checkpoints, scoring, badges
js/app.js               UI and game flow
```

## Authoring a new scenario
A scenario is a plain object (see `js/scenario-walker.js`). Key fields:

- `start`, `end`, `costs`, `points`, `bands`
- `locations` with map coordinates, `answer` (correct location id) and `near` (partial credit)
- `events` that appear in the control-room feed at set times
- `checkpoints` with options scored `correct`, `partial` or `wrong`
- `pages`, each with a `kind`:
  - `key`: a lead trainees should find, with an `expect` grade and an explanation (`lead.why`)
  - `trap`: a false lead; discounting scores, pursuing loses points
  - `support`: useful context
  - `noise`: irrelevant
- Optional `unlock` time, and `supports: true` on pages that justify the correct answer

Page body markup:
- `[[p:page-id|label]]` links to another page
- `[[s:search terms|label]]` runs a search
- `[[img:🧢|caption]]` shows a photo placeholder

## Scoring (out of 970)
Key leads (60 each) · grading accuracy (up to 20 per key lead) · discounting traps (30 each, −30 if pursued) · checkpoints (50 / 20 / −40) · correct location (200, halved if unsupported by evidence) · speed bonus (up to 150, only for a correct supported answer) · hints (−15 each).

## Limitations
- Single scenario, no accounts, results stored per browser
- Instructor view has no authentication
- Procedure content needs review by police training subject-matter experts before real use
- Not an approved policing system and not legal advice

## Roadmap
More scenarios (child in care, repeat missing, coercion concern, cross-force), scenario editor, team mode with roles, accounts and cohorts, LMS and CPD export, accessibility audit.
