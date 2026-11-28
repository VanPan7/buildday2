# TraceBoard Training (demo)
 
A simulator for training investigators on missing-person cases. Trainees work a live case against the clock inside a **simulated internet**, so nobody real is ever searched. No backend, no AI, no API keys.
 
New cases can be written by Claude and **imported** as a JSON file.
 
> Everything in this repo is fictional: people, places, posts, organisations and phone numbers.
 
## What it does
- **Simulated web:** a keyword search engine over authored pages (news, social posts, forums, club pages, official notices). Pages can unlock at set times, and pages link to each other so trainees can pivot.
- **Clock pressure:** every search, page view and log entry costs simulated minutes. Events arrive in a control-room feed, and a deadline ends the mission.
- **Lead logging and grading:** trainees log pages as leads with a source grade (A–E), an intelligence grade (1–5) and a disposition (pursue, corroborate, discount), 5x5x5-style. Align the definitions with local policy.
- **Traps:** namesakes, hoaxes, recycled photos, mismatched descriptions and outdated background.
- **Procedure checkpoints:** ethics and procedure decisions that arise mid-investigation.
- **Scored debrief:** score and band, skill bars, badges, key leads found or missed with the reasons they mattered, how traps were handled, checkpoint feedback, learning points and the trainee's own investigation path.
- **Instructor view:** per-case cohort statistics and copy-as-CSV, local to the browser in this demo. There is deliberately no leaderboard: this is for learning, not competition.
## Importing a case
1. Open **Import case**, choose a difficulty and optional theme, and press **Copy prompt**.
2. Paste the prompt into a Claude chat. Claude replies with a case file (JSON).
3. Choose the file (or paste the JSON) and press **Check case**.
4. Fix any problems it lists (paste them back to Claude and ask it to correct the file), then **Import as draft**.
5. Open **Answer key & checks** on the new case, play it, and **Mark as reviewed** once an instructor has checked the procedure.
An example case to try is in `examples/the-heritage-line.json` (Easy difficulty).
 
### What the importer checks
- **Structure:** required fields, valid times, unique ids, at least 3 key leads, 2 traps and 2 supporting pages, a `home` location, valid answer and near-miss locations, exactly one correct option per checkpoint.
- **Links:** every `[[p:page-id|…]]` link points to a real page.
- **Findability:** every key and supporting page can be found by searching its own title, and nothing unlocks too close to the deadline.
- **Safety heuristics:** possible real phone numbers or email addresses, non-fictional URLs, and HTML-like text.
- **Sanitising:** the imported scenario is rebuilt from a whitelist of known fields. Unknown fields are dropped and the file can only ever be data, never code. All text is escaped on display.
Automated checks cannot judge whether the procedure taught is **correct**. Imported cases arrive as **Draft · unreviewed**, and a person must read the checkpoints and feedback before marking a case reviewed.
 
## Run
Static files, no build step. Open `index.html`, or serve the folder:
 
```
python3 -m http.server 8000
```
 
Results and imported cases are stored in the browser's `localStorage` (up to 10 imported cases). Sample cohort rows are fictional and belong to the built-in case.
 
## Structure
```
index.html
css/styles.css
js/scenario-walker.js    Built-in scenario data
js/engine.js             Pure logic: clock, search, leads, checkpoints, scoring, badges
js/validator.js          Scenario validator and sanitiser (used by the importer and the review screen)
js/authoring-prompt.js   The prompt that tells Claude how to write a valid case
js/app.js                UI and game flow
examples/the-heritage-line.json
```
 
## Scenario format
A scenario is a plain JSON object (see `js/scenario-walker.js` and `examples/`). Key fields:
 
- `schemaVersion` (1), `id`, `title`, `tagline`, `category`, `difficulty` (Easy / Intermediate / Hard), `duration`
- `start`, `end` (24-hour times, 60–360 minutes apart), `subject`, `brief`, `hints`
- `locations` with map coordinates (one must be `home`), `answer` and `near` (partial credit)
- `events` that appear in the control-room feed at set times
- `checkpoints` with options scored `correct`, `partial` or `wrong`
- `pages`, each with a `kind`: `key` (a lead to find, with `lead.expect` grades and `lead.why`), `trap` (a false lead), `support` or `noise`. Optional `unlock` time and `supports: true`
- `learning` points for the debrief
Scoring values and bands use fixed defaults, so every case is scored on the same scale.
 
Page body markup: `[[p:page-id|label]]` links to a page, `[[s:search terms|label]]` runs a search, `[[img:🧢|caption]]` shows a photo placeholder.
 
## Scoring (out of about 970)
Key leads (60 each) · grading accuracy (up to 20 per key lead) · discounting traps (30 each, −30 if pursued) · checkpoints (50 / 20 / −40) · correct location (200, halved if unsupported by evidence) · speed bonus (up to 150, only for a correct supported answer) · hints (−15 each).
 
## Limitations
- No accounts: results, imported cases and review status are stored per browser
- Instructor view and review status have no authentication
- Procedure content needs review by police training subject-matter experts before real use
- Not an approved policing system and not legal advice
## Roadmap
Accounts and cohorts, shared case libraries, a built-in scenario editor, team mode with roles, LMS and CPD export, accessibility audit.
 
