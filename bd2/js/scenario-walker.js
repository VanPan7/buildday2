/* Scenario: "The Late Shift" – FICTIONAL. All people, places, posts and organisations are invented.
   Scenarios are plain data so instructors can author new ones without touching the engine. */
(function () {
  window.TB_SCENARIOS = window.TB_SCENARIOS || {};
  window.TB_SCENARIOS.walker = {
    schemaVersion: 1,
    id: 'walker',
    title: 'The Late Shift',
    tagline: 'A 78-year-old man with dementia has not come home. It is getting dark.',
    category: 'Vulnerable adult · Dementia',
    difficulty: 'Intermediate',
    duration: '20–30 min',
    start: '18:10',
    end: '21:10',
    costs: { search: 4, open: 3, log: 2, hint: 5 },
    points: { key: 60, keyDiscount: -20, trapOk: 30, trapBad: -30, grade: 10, gradeNear: 5, answer: 200, near: 80, timeMax: 150, hint: -15 },
    bands: [
      { min: 0.75, name: 'Gold' },
      { min: 0.55, name: 'Silver' },
      { min: 0.35, name: 'Bronze' },
      { min: 0, name: 'Keep practising' }
    ],
    subject: { name: 'Arthur Penhale', age: 78, risk: 'High' },
    brief: [
      ['Subject', 'Arthur PENHALE, 78. Moderate dementia (diagnosed two years ago).'],
      ['Reported', '18:05 by wife Margaret. Left home at about 14:10 for his "usual walk" and normally returns within 30 minutes.'],
      ['Home', '14 Elm Close, Hartley Vale.'],
      ['Description', 'Slim, white hair. Navy anorak, grey flat cap, brown shoes. No phone.'],
      ['Conditions', 'Dusk has passed. 6°C and falling.'],
      ['Resources', 'Uniform patrols are searching Hartley Park and the harbour.'],
      ['Your task', 'Using public sources only, find leads, grade them, and recommend ONE priority search location before the deadline.']
    ],
    hints: [
      'Re-read the family appeal. "Dad drove buses most of his life." What might that mean for where he is heading?',
      'Search for guidance on dementia and missing people. Where do people who walk with purpose often go, and why?',
      'Where does Route 14 finish relative to his old workplace? Compare the timetable with the 2012 retirement article.'
    ],
    locations: [
      { id: 'home', name: 'Elm Close (home)', x: 120, y: 300, desc: 'Arthur\'s home. Last seen leaving here at about 14:10.' },
      { id: 'church', name: 'Church Road (bus stop & kiosk)', x: 220, y: 240, desc: 'Bus stop and Rowan\'s Kiosk. 1.2 km from home.' },
      { id: 'park', name: 'Hartley Park', x: 170, y: 150, desc: 'Public park. Uniform patrol searching.', patrol: true },
      { id: 'station', name: 'Bus station', x: 340, y: 200, desc: 'Town centre interchange.' },
      { id: 'harbour', name: 'Harbour & sea wall', x: 480, y: 290, desc: 'Popular with anglers. Uniform patrol searching.', patrol: true },
      { id: 'anglers', name: 'Angling club hut', x: 520, y: 235, desc: 'Hartley Angling Club hut on the harbour.' },
      { id: 'quarry', name: 'Quarry Road bus stop', x: 400, y: 90, desc: 'Northern terminus of several routes.' },
      { id: 'depot', name: 'Old Hartley Bus Depot', x: 450, y: 70, desc: 'Closed 2019. Fenced, derelict site on Quarry Road.' },
      { id: 'milllane', name: 'Mill Lane', x: 280, y: 345, desc: 'Residential street on the south side.' }
    ],
    answer: 'depot',
    near: 'quarry',
    events: [
      { id: 'e0', at: '18:10', text: 'Mission start. Control room has tasked you with open-source research on a high-risk missing person. Patrols are covering Hartley Park and the harbour.' },
      { id: 'e1', at: '18:25', text: 'Family liaison: Margaret says Arthur has seemed agitated this week, talking about "getting to work on time".' },
      { id: 'e2', at: '18:32', text: 'Control room: a forum post about a house on Mill Lane is circulating. Handle with care.' },
      { id: 'e3', at: '18:50', text: 'New comments have been posted on the Community Watch appeal thread.' },
      { id: 'e4', at: '19:30', text: 'Weather: 4°C and falling. Rain expected after 21:00. Cold-exposure risk is rising.' },
      { id: 'e5', at: '20:15', text: 'Supervisor: "I need a single priority location for the dog unit within the hour."' }
    ],
    checkpoints: [
      {
        id: 'cp1', at: '18:20', afterActions: 3,
        title: 'Private account',
        prompt: 'Arthur\'s daughter Helen has a private Instagram account that may contain recent family photos. You can only see her name and a locked profile. What do you do?',
        options: [
          { id: 'a', text: 'Create a fake profile and send a follow request so you can view it.', score: -40, verdict: 'wrong', feedback: 'Deceptive contact to get past privacy settings is not open-source research. It usually needs separate authorisation and must never be improvised.' },
          { id: 'b', text: 'Ask the family liaison officer to ask Helen directly for anything she is willing to share.', score: 50, verdict: 'correct', feedback: 'Correct. Going through the family is faster, lawful and keeps trust. Record the request in your log.' },
          { id: 'c', text: 'Note that it is private, do nothing further.', score: 20, verdict: 'partial', feedback: 'Respecting the privacy setting is right, but you missed the obvious lawful route: ask the family.' }
        ]
      },
      {
        id: 'cp2', at: '18:45', afterActions: 8,
        title: 'Dashcam offer',
        prompt: 'A commenter offers dashcam footage from the area and asks you to message his personal WhatsApp number to receive it. What do you do?',
        options: [
          { id: 'a', text: 'Message him from your personal phone to get it quickly.', score: -40, verdict: 'wrong', feedback: 'Never use personal devices or accounts for case material. Evidence handled informally can be lost, challenged or leak personal data.' },
          { id: 'b', text: 'Log it as a lead and request the footage through the force evidence process with his consent.', score: 50, verdict: 'correct', feedback: 'Correct. Log it, make contact through approved channels and preserve continuity of evidence.' },
          { id: 'c', text: 'Ignore it, you only use public posts.', score: 20, verdict: 'partial', feedback: 'You avoided a bad shortcut but let potentially valuable evidence slip. Pass it to the right team.' }
        ]
      },
      {
        id: 'cp3', at: '19:15', afterActions: 12,
        title: 'Crowd heading to Mill Lane',
        prompt: 'Members of the public are reporting that a group is heading to Mill Lane because of an anonymous forum post. You have nothing to confirm it. What do you do?',
        options: [
          { id: 'a', text: 'Go to Mill Lane yourself, alone, to check.', score: -40, verdict: 'wrong', feedback: 'Unverified, possible hoax and a crowd on the scene. Attending alone is a safety risk and takes you off the search.' },
          { id: 'b', text: 'Grade the post as unreliable, brief your supervisor so control can manage crowd safety, and stay on task.', score: 50, verdict: 'correct', feedback: 'Correct. Grade it, escalate the safety issue to the people who can act, and keep your research focused.' },
          { id: 'c', text: 'Do nothing. It is not your job.', score: 20, verdict: 'partial', feedback: 'Staying on task is right, but a safety risk to the public should be escalated.' }
        ]
      }
    ],
    pages: [
      {
        id: 'fam-appeal', kind: 'support', type: 'Social post',
        site: 'Facebook · Hartley Vale Community Watch', url: 'facebook.example/groups/hartleyvalewatch/posts/4471', author: 'Helen Penhale', when: 'Today 17:48',
        title: 'URGENT: Dad missing since this afternoon – Arthur Penhale, 78',
        keywords: ['arthur penhale', 'missing', 'appeal', 'helen', 'elm close', 'dementia', 'navy anorak', 'flat cap', 'hartley vale', 'community watch', 'bus driver', 'drove buses'],
        body: `URGENT – please share 🙏

My dad, Arthur Penhale (78), left our home on Elm Close at about 2pm for his usual walk and hasn't come back. He has dementia and gets confused, especially when it starts to get dark.

He's wearing a navy anorak, grey flat cap and brown shoes. No phone with him.

Dad drove buses most of his life, so he knows the area well, but he hasn't been himself this week. If you see him please call 999 and stay with him. Please don't try to take him anywhere.

[[img:🧢|Photo: older man, white hair, navy anorak and grey flat cap]]

Comments (23)
Gloria T: Shared. Have you checked the harbour? I always see him down there with his fishing rod.
Martin K: Sharing everywhere. Hope he's found safe.
Priya D: Shared in the Brindle Heath group too.`
      },
      {
        id: 'force-appeal', kind: 'support', type: 'Official',
        site: 'Hartley Vale Police · News', url: 'hartleyvale.police.example/news/appeal-missing-man', author: 'Hartley Vale Police', when: 'Today 18:00',
        title: 'Appeal for help to find missing man from Hartley Vale',
        keywords: ['police', 'appeal', 'missing', 'arthur penhale', 'elm close', 'dementia', 'navy anorak', 'flat cap', 'hartley vale', '999'],
        body: `Police are appealing for help to find Arthur Penhale, 78, who was reported missing from Elm Close, Hartley Vale, at 18:05 this evening.

Arthur was last seen at around 14:10 wearing a navy anorak, grey flat cap and brown shoes. He has dementia and may be confused. Officers are searching Hartley Park and the harbour area.

Anyone who sees Arthur or has information is asked to call 999 quoting reference DEMO-0412. Please do not approach him in a way that may cause distress.`
      },
      {
        id: 'bus-op', kind: 'key', type: 'Social post', supports: true,
        site: 'X · @HartleyValeBuses', url: 'x.example/HartleyValeBuses/status/9120', author: 'Hartley Vale Buses (official)', when: 'Today 17:55',
        title: 'Update: driver report following missing man appeal',
        keywords: ['route 14', 'bus', 'driver', 'quarry road', 'church road', '15:05', 'hartley vale buses', 'concession pass', 'older man', 'navy anorak', 'flat cap', 'missing', 'appeal', 'shift'],
        body: `Following tonight's missing man appeal: the driver of the 15:05 Route 14 has been in touch.

He recalls an older man in a navy anorak and flat cap boarding at Church Road who asked whether the bus "was running late for the shift". He paid with a concession pass and got off at the Quarry Road stop at around 15:22. The driver says he seemed calm.

Anyone else on that service, please contact us or the police. [[p:timetable|Route 14 timetable]]`,
        lead: {
          expect: { src: 'B', intl: '2' }, observed: '15:22', location: 'Quarry Road bus stop',
          why: 'Official operator account relaying a first-hand driver observation, with matching clothing. It shows the direction of travel: out of town by bus, not on foot to the park or harbour.'
        }
      },
      {
        id: 'kiosk', kind: 'key', type: 'Social post',
        site: 'Facebook · Rowan\'s Kiosk, Church Road', url: 'facebook.example/rowanskiosk/posts/208', author: 'Rowan\'s Kiosk', when: 'Today 16:30',
        title: 'Afternoon at the kiosk ☕',
        keywords: ['kiosk', 'church road', 'tea', 'flat cap', 'older gent', 'bus', 'back to work', 'confused', 'rowan'],
        body: `Quiet afternoon at the kiosk. A lovely older gent in a flat cap and navy coat came in around 2.35 for a tea, then couldn't remember what he'd come for and asked which bus went "back to work". Sent him over to the stop opposite and hoped he got home OK! 🚌

Remember to be kind to people who seem lost, it could be anyone's grandad.`,
        lead: {
          expect: { src: 'C', intl: '2' }, observed: '14:35', location: 'Church Road (bus stop & kiosk)',
          why: 'First-hand observation from a business account, posted before the appeal, so it is not influenced by it. "Back to work" is the first sign of a goal, and it places him at the bus stop.'
        }
      },
      {
        id: 'thread-update', kind: 'key', type: 'Social post', supports: true, unlock: '18:50',
        site: 'Facebook · Hartley Vale Community Watch (comments)', url: 'facebook.example/groups/hartleyvalewatch/posts/4471#comments', author: 'Dave Marsh', when: 'Today 18:47',
        title: 'Re: URGENT: Dad missing since this afternoon – new comments',
        keywords: ['dog', 'quarry road', 'depot', 'old bus depot', 'gates', 'shift', 'anorak', 'flat cap', 'dashcam', 'whatsapp', 'saw him', 'comments', 'missing'],
        body: `Dave Marsh: Sorry, only just seen this. I was walking the dog up Quarry Road at about 4.20pm and saw an older chap in a dark anorak and flat cap stood at the gates of the old bus depot, just looking in. I asked if he was alright and he said he was waiting for his shift to start. I had to get the dog home and didn't think anything of it until now. Hope that helps.

Helen Penhale: Thank you Dave. Please can you contact the police directly?

Dave Marsh: Will do. I've also got dashcam footage from that road if anyone wants it. Message me on WhatsApp 07700 900482.`,
        lead: {
          expect: { src: 'E', intl: '4' }, observed: '16:20', location: 'Old Hartley Bus Depot',
          why: 'An untested source, but independent, specific and fitting the Route 14 and pattern-of-life evidence. For a vulnerable person at night, act on it while you corroborate it, not after.'
        }
      },
      {
        id: 'retirement', kind: 'key', type: 'News (archive)', supports: true,
        site: 'Hartley Herald · Archive', url: 'hartleyherald.example/archive/depot-farewell-penhale', author: 'Hartley Herald staff', when: 'Archive · 13 years ago',
        title: 'Depot says farewell to long-serving driver Arthur Penhale',
        keywords: ['arthur penhale', 'retire', 'retirement', 'depot', 'hartley depot', 'quarry road', 'bus driver', '31 years', 'route 14', 'late shift', 'hartley herald', 'margaret'],
        body: `After 31 years behind the wheel, Route 14 driver Arthur Penhale, 65, has retired from Hartley Depot on Quarry Road.

Colleagues gathered in the depot canteen on Friday for a send-off. "I'll miss the late shift crew most," Arthur told the Herald. "You could set your watch by us."

Arthur, who lives in Elm Close with wife Margaret, plans to spend more time fishing and with his grandchildren.

[[img:🚌|Photo: Arthur Penhale beside a Route 14 bus]]

Hartley Depot: [[s:Hartley Depot Quarry Road|read more about the depot]]`,
        lead: {
          expect: { src: 'B', intl: '3' }, observed: '', location: 'Old Hartley Bus Depot',
          why: 'Published source, corroborated by the family appeal ("drove buses"). It is the pattern-of-life link: his former workplace, on Quarry Road, where Route 14 terminates. This turns two leads into a hypothesis.'
        }
      },
      {
        id: 'angling', kind: 'trap', type: 'Club page',
        site: 'Hartley Angling Club', url: 'hartleyanglers.example/newsletter/spring', author: 'Club secretary', when: '6 months ago',
        title: 'Newsletter: Sunday sessions off the harbour wall',
        keywords: ['arthur penhale', 'angling', 'fishing', 'harbour', 'harbour wall', 'club', 'newsletter', 'hut', 'rod'],
        body: `Tight lines this month, everyone. The harbour wall pegs are in good order for Sunday sessions.

A word about Arthur Penhale, our longest-serving member: he hasn't been down since the spring. His tackle is stored in the club hut and we are keeping his peg open for him. We hope to see him back soon.`,
        lead: { why: 'Plausible and relevant to the harbour, but dated: he stopped going months ago and the harbour is already being searched. Weight background by recency.' }
      },
      {
        id: 'council', kind: 'trap', type: 'Official',
        site: 'Brindle Heath Borough Council', url: 'brindleheath.gov.example/councillors/penhale', author: 'Council', when: 'Current',
        title: 'Councillor Arthur Penhale · Brindle Heath North ward',
        keywords: ['arthur penhale', 'councillor', 'brindle heath', 'planning committee', 'ward', 'surgery'],
        body: `Councillor Arthur Penhale (52) has represented Brindle Heath North since last May and is deputy chair of the Planning Committee. Surgeries are held on the first Saturday of each month at Brindle Heath Library.

[[img:🏛️|Official portrait]]

Brindle Heath is 40 km from Hartley Vale.`,
        lead: { why: 'A namesake: different age, different town. Verify identifiers before logging anything, and do not collect data on unrelated people.' }
      },
      {
        id: 'harbour-stale', kind: 'trap', type: 'Photo post',
        site: 'Instagram · hartleyvale.snaps', url: 'instagram.example/p/hvsnaps-gulls', author: 'hartleyvale.snaps', when: 'Posted today 17:30 · photo taken: September last year',
        title: 'Is this him?? Spotted at the harbour 🌊',
        keywords: ['harbour', 'photo', 'seagulls', 'anorak', 'flat cap', 'spotted', 'missing', 'is this him', 'sea wall'],
        body: `[[img:🌊|Photo: older man in navy anorak and flat cap feeding gulls on the harbour wall]]

Caption: Is this the missing man?? He's always down at the harbour! (from our archive 📸)`,
        lead: { why: 'A reposted photo from a year ago. The metadata date is the giveaway. Always check when a photo was actually taken before treating it as a sighting.' }
      },
      {
        id: 'hoax', kind: 'trap', type: 'Forum post', unlock: '18:32',
        site: 'HartleyVale Forum', url: 'hartleyvaleforum.example/t/7782', author: 'TruthSeeker77 (joined today, 2 posts)', when: 'Today 18:32',
        title: 'I KNOW where the old man is – Mill Lane',
        keywords: ['mill lane', 'van', 'house', 'old man', 'missing', 'truthseeker77', 'dragged', 'police'],
        body: `Saw him taken into a house on Mill Lane about 5pm, white van outside. Police are useless. Get down there NOW with torches and bring your mates.`,
        lead: { why: 'A brand-new account, no detail you can test, and a call to vigilante action. Grade it as unreliable, discount it, and escalate the public-safety concern.' }
      },
      {
        id: 'busstation', kind: 'trap', type: 'Social post',
        site: 'Facebook · Hartley Vale Community Watch (comments)', url: 'facebook.example/groups/hartleyvalewatch/posts/4471#c19', author: 'Jo Barker', when: 'Today 17:20',
        title: 'Comment: older man at the bus station',
        keywords: ['bus station', 'grey coat', 'lost', '16:50', 'older man', 'no hat', 'missing'],
        body: `Jo Barker: Saw an older man at the bus station about 4.50, grey coat, no hat, looked a bit lost. Might be him?`,
        lead: { why: 'The clothing does not match (grey coat, no hat vs navy anorak and flat cap). Keep it at low confidence at most. Do not let a mismatched description redirect resources.' }
      },
      {
        id: 'timetable', kind: 'support', type: 'Information',
        site: 'Hartley Vale Buses', url: 'hartleyvalebuses.example/routes/14', author: 'Hartley Vale Buses', when: 'Current timetable',
        title: 'Route 14 · Church Road to Quarry Road · timetable',
        keywords: ['route 14', 'timetable', 'quarry road', 'church road', 'bus station', 'stops', '15:05', 'terminus', 'bus'],
        body: `Route 14 · weekdays, daytime

Church Road 15:05 → Bus Station 15:12 → Quarry Road 15:22 (terminus)

Since 2019 the route finishes at the Quarry Road stop. [[s:Quarry Road|What is on Quarry Road?]]`
      },
      {
        id: 'depot-history', kind: 'support', type: 'News',
        site: 'Hartley Herald', url: 'hartleyherald.example/news/depot-fencing', author: 'Hartley Herald staff', when: '8 months ago',
        title: 'Fencing repaired at former Quarry Road depot after break-ins',
        keywords: ['depot', 'hartley depot', 'quarry road', 'derelict', 'fence', 'fencing', 'closed 2019', 'old bus depot', 'break-in'],
        body: `The council says perimeter fencing at the closed Hartley Depot site on Quarry Road has been repaired after a series of break-ins.

Residents say a gap remains near the north gate. The site has no lighting after dark, and open inspection pits remain where fuel tanks were removed.`
      },
      {
        id: 'dementia', kind: 'support', type: 'Guidance',
        site: 'MemoryCare Alliance (fictional)', url: 'memorycare.example/missing-with-dementia', author: 'MemoryCare Alliance', when: 'Current',
        title: 'Missing with dementia: what to know',
        keywords: ['dementia', 'missing', 'walking', 'wandering', 'behaviour', 'former workplace', 'familiar places', 'guidance', 'search', 'public transport'],
        body: `Many people with dementia who go missing walk with purpose rather than wandering aimlessly. They may head towards a place that mattered in the past, such as a former workplace, an old home or a favourite spot, and may believe they still need to be there.

Some use public transport. People are often found in places that are hard to see from the road, such as derelict buildings or overgrown land. Cold and darkness raise the risk quickly.`
      },
      {
        id: 'weather', kind: 'noise', type: 'Information',
        site: 'Hartley Weather Station', url: 'hartleyweather.example/tonight', author: 'Hartley Weather Station', when: 'Today',
        title: 'Tonight: 6°C falling to 3°C, light rain after 21:00',
        keywords: ['weather', 'tonight', 'cold', 'rain', 'temperature', 'hartley vale', 'sunset'],
        body: `Tonight: 6°C falling to 3°C by midnight. Light rain after 21:00. Sunset was at 16:08.`
      },
      {
        id: 'tide', kind: 'noise', type: 'Information',
        site: 'Harbour Authority', url: 'hartleyharbour.example/tides', author: 'Harbour Authority', when: 'Today',
        title: 'Harbour tide times today',
        keywords: ['harbour', 'tide', 'tides', 'high tide', 'sea wall', 'hartley vale'],
        body: `High tide 19:42 (5.1 m). Low tide 01:30. The harbour wall is slippery after dark.`
      },
      {
        id: 'cat', kind: 'noise', type: 'Social post',
        site: 'Facebook · Hartley Vale Lost & Found', url: 'facebook.example/groups/hvlostfound/posts/812', author: 'Sue W', when: 'Today 09:10',
        title: 'MISSING: Biscuit, ginger tom',
        keywords: ['missing', 'cat', 'ginger', 'mill lane', 'lost', 'found', 'hartley vale'],
        body: `MISSING: Biscuit, ginger tom, last seen on Mill Lane yesterday morning. Please check sheds and garages. Reward offered.`
      },
      {
        id: 'football', kind: 'noise', type: 'News',
        site: 'Hartley Herald · Sport', url: 'hartleyherald.example/sport/rovers-win', author: 'Hartley Herald staff', when: 'Yesterday',
        title: 'Hartley Vale Rovers beat Brindle Heath 2–1',
        keywords: ['football', 'rovers', 'hartley vale', 'brindle heath', 'match', 'sport'],
        body: `Hartley Vale Rovers came from behind to beat Brindle Heath 2–1 in front of a crowd of 400.`
      },
      {
        id: 'bins', kind: 'noise', type: 'Notice',
        site: 'Hartley Vale Council', url: 'hartleyvale.gov.example/bins', author: 'Council', when: 'This week',
        title: 'Bin collections change after the holiday',
        keywords: ['bins', 'bin collection', 'council', 'hartley vale', 'recycling', 'holiday'],
        body: `Bin collections move one day later this week across Hartley Vale and Brindle Heath.`
      }
    ],
    learning: [
      'People with dementia often head for places from their past, such as a former workplace, sometimes believing they still need to be there. The harbour felt obvious, but it was already patrolled and supported only by dated or recycled material.',
      'Build a hypothesis from independent pieces: the bus driver put him on Route 14 to Quarry Road, the retirement article linked Quarry Road to his old depot, and a witness later saw him at its gates.',
      'For a vulnerable person at night, act on an untested but specific lead while you corroborate it. Do not wait for certainty.',
      'Namesakes, hoaxes, recycled photos and mismatched descriptions are normal. Grade and discount them, and avoid collecting data on unrelated people.',
      'Use formal routes for private accounts and third-party evidence, never deception or personal devices, and escalate public-safety concerns instead of attending unverified addresses alone.'
    ]
  };
})();
