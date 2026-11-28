/* TraceBoard Training – the prompt users paste into Claude to generate a scenario file.
   Keep this in step with js/validator.js: anything the validator requires must be stated here. */
(function (root) {
  'use strict';

  const TEMPLATE = `You are an expert author of training scenarios for a missing-person investigation simulator that trains police open-source researchers. Create ONE new, entirely fictional scenario and reply with a single JSON object that follows the schema below. Reply with the JSON only, in one code block. If you can, also save it as a downloadable file named scenario.json.

REQUEST
- Difficulty: {{difficulty}}
- Theme or setting (optional): {{theme}}

HOW THE SIMULATOR WORKS
Trainees play against a simulated clock inside a simulated internet made of the "pages" you write. They search by keyword, open pages, log pages as leads with grades, answer procedure checkpoints, and finally recommend ONE priority search location (the "answer"). They are scored on finding key leads, discounting traps, procedure decisions and the final location.

HARD RULES
1. Everything must be invented: people, places, businesses, organisations, posts, usernames. No real people, real addresses or real cases. Platform names (Facebook, Instagram, X) may appear as labels, but every URL must use a fictional ".example" domain.
2. Phone numbers must be in the UK reserved drama range 07700 900000 to 07700 900999. No real email addresses; use ".example" domains.
3. No graphic violence, sexual content or abuse. The goal is locating a vulnerable person safely. Never include methods for evading police, stalking, or covertly tracking a private individual.
4. Checkpoints must teach lawful, ethical, proportionate practice: open sources only, no deception or fake profiles, use proper channels for evidence and media, escalate public-safety concerns, protect children's data. Each checkpoint has exactly one "correct" option, and the correct option has the highest score.
5. The case must be solvable from public information, and the answer must follow from evidence, not guesswork. At least two key pages must point to the answer location.
6. Keep the timeline, distances and clothing/description details consistent across all pages.
7. Do not write HTML. Use only the page markup listed below.
8. Output must be valid JSON: double quotes, no comments, no trailing commas, no raw line breaks inside strings (use \\n, and \\n\\n between paragraphs).

SCHEMA (annotated for you; your output must contain no comments)
{
  "schemaVersion": 1,
  "id": "short-kebab-case-id",              // 2-40 chars: a-z, 0-9, hyphens
  "title": "Case title",                    // up to 80 chars
  "tagline": "One-sentence hook",           // up to 200 chars
  "category": "Vulnerable adult · Dementia",
  "difficulty": "Easy",                     // Easy | Intermediate | Hard
  "duration": "20-30 min",
  "start": "18:10",                         // 24-hour simulated start time
  "end": "21:10",                           // deadline, 60 to 360 minutes after start
  "subject": { "name": "Full Name", "age": 78, "risk": "High" },   // risk: High | Medium | Low
  "brief": [ ["Subject", "..."], ["Reported", "..."], ["Description", "..."], ["Resources", "..."], ["Your task", "..."] ],   // 3-10 [label, text] pairs
  "hints": ["gentle hint", "stronger hint", "strongest hint"],       // 0-5, each nudges without giving the answer away
  "locations": [                            // 6-14 places on a schematic map 600 wide by 400 high
    { "id": "home", "name": "Place name", "x": 120, "y": 300, "desc": "One line", "patrol": false }
  ],                                        // one location MUST have id "home". "patrol": true marks places already being searched
  "answer": "location-id",                  // correct priority search location (not "home")
  "near": "location-id",                    // partial-credit location, different from answer (not "home")
  "events": [ { "id": "e0", "at": "18:10", "text": "Control-room message" } ],   // 3-12 timed messages between start and end; the first at the start time
  "checkpoints": [                          // 2-5 procedure decisions
    { "id": "cp1", "at": "18:20", "afterActions": 3, "title": "Short title", "prompt": "The situation and the question",
      "options": [
        { "id": "a", "text": "...", "score": -40, "verdict": "wrong", "feedback": "Why this is wrong" },
        { "id": "b", "text": "...", "score": 50, "verdict": "correct", "feedback": "Why this is right" },
        { "id": "c", "text": "...", "score": 20, "verdict": "partial", "feedback": "What is missing" } ] }
  ],                                        // "at" is when it can first appear; afterActions (1-30) can trigger it sooner
  "pages": [                                // 12-30 pages of the simulated web
    { "id": "kebab-id", "kind": "key", "type": "Social post",
      "site": "Facebook · Group name", "url": "facebook.example/groups/name/posts/123",
      "author": "Name or account", "when": "Today 17:55",
      "title": "Page title", "keywords": ["words", "a trainee", "might type"],
      "body": "Paragraph one.\\n\\nParagraph two.",
      "unlock": "18:50",                    // optional: page only appears in search from this time
      "supports": true,                     // optional: true on key pages that justify the answer
      "lead": { "expect": { "src": "B", "intl": "2" }, "observed": "15:22", "location": "Exact location name from the locations list", "why": "Why this matters" } }
  ],
  "learning": ["Debrief point 1", "Debrief point 2", "Debrief point 3"]   // 3-8
}

PAGE KINDS
- "key": a lead trainees should find and log. 3-6 per scenario. Needs lead.expect (see grades), lead.why, and ideally lead.observed (HH:MM, the time of the sighting or fact) and lead.location (exact name of a location). At least two key pages must have "supports": true.
- "trap": a false or misleading lead trainees should discount. Needs lead.why (only "why"). Use namesakes, recycled or old photos, hoaxes from brand-new accounts, mismatched descriptions and outdated background.
- "support": useful context (official appeals, timetables, guidance) that is not itself a lead.
- "noise": irrelevant local content that makes searches realistic. 3-5 per scenario.

PAGE MARKUP (inside "body" only)
- [[p:page-id|link text]] links to another page. The page id must exist.
- [[s:search words|link text]] runs a search.
- [[img:🧢|caption]] shows a photo placeholder with an emoji and a caption.

EVALUATION GRADES (used in lead.expect)
- src (source reliability): A always reliable, B mostly reliable, C sometimes reliable, D unreliable, E untested source.
- intl (intelligence confidence): "1" known true without reservation, "2" known to the source but not to the officer, "3" not known to the source but corroborated, "4" cannot be judged, "5" suspected false or malicious.

DIFFICULTY GUIDE
- Easy: 3-4 key leads, 2-4 traps, at least 2 hints, generous time (about 3 hours), direct links between pages, 2-3 checkpoints.
- Intermediate: 4-5 key leads, at least 3 traps, one late-unlocking lead, an obvious but wrong answer that is partly supported by outdated material, 3 checkpoints.
- Hard: 5-6 key leads, at least 4 plausible traps, conflicting information, more time pressure, at most 2 hints, an answer that needs two or three pivots to reach, 3-4 checkpoints.

QUALITY CHECKLIST (verify silently before replying)
- Every key and support page can be found by searching words from its own title, and its "keywords" include the words a trainee would plausibly search (names, places, clothing, hobbies, transport, usernames).
- The answer location is supported by at least two key pages, and "near" is a sensible partial-credit place.
- No key page unlocks in the last 30 minutes. Unlock times are inside start-end.
- 12-30 pages in total, with a mix of key, trap, support and noise.
- All ids are unique kebab-case. All [[p:...]] links point to real pages.
- Nothing real: no real people, addresses, brands' internal details or phone numbers.

Now write the scenario. Reply with the JSON only.`;

  function build(o) {
    o = o || {};
    const diff = ['Easy', 'Intermediate', 'Hard'].indexOf(o.difficulty) > -1 ? o.difficulty : 'Intermediate';
    const theme = String(o.theme || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 200) || 'your choice (a believable UK town or city; vary the type of vulnerability)';
    return TEMPLATE.replace('{{difficulty}}', diff).replace('{{theme}}', theme);
  }

  root.TBPrompt = { build };
})(typeof window !== 'undefined' ? window : globalThis);
