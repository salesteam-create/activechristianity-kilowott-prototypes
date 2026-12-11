# ActiveChristianity homepage: discussion hub (prototype)

Static prototype of activechristianity.org as a calm place where people bring their questions and problems, find help in the Bible, pray together and grow. Everything important sits on one homepage, one idea per section.

## Design
Aaron's editorial direction: warm paper background, Google Sans Flex for all text (headings, verses and interface), amber accent from the logo, white cards, sand only for the two "conversation" areas (the Bible guide and the prayer wall). On phones a bottom tab bar (Today, Help, Ask, Community, Pray) jumps between sections, and details open in bottom sheets instead of new pages.

## Sections
1. Today: title, search, four quick links (I need help, Ask a question, Pray, Daily quiz), a full-width warm church photograph with everything centred: headline, a search bar whose placeholder cycles through short sayings of Jesus and verses (NKJV), and five quick-link pills (I need help, Ask a question, Community, Pray, Daily quiz), then the Thought for the day and a trust strip (Rooted in Scripture, Real stories, Safe and kind, Free for everyone).
2. Find help: 12 needs (anxiety, temptation, guilt, grief, loneliness, doubt, family and anger, self-worth, purpose, discouragement, feeling far from God, illness). Each opens a sheet with a verse, a short word, a prayer you can pray along with, three reads, a 30-second voice intro and "Talk it through". Below the grid, "describe it in your own words" (typed or spoken) finds verses, reads and a prayer with AI.
3. Stories of real change: a video testimony and three short quotes taken word for word from published testimonies on activechristianity.org.
4. Ask: the Bible guide, centred as the main focus, with the trust notes in a row underneath. Answers appear word by word like someone talking (each word clears from a soft blur); the verse list, sources, next steps and Listen follow once the last word is in. With reduced motion the answer appears at once.
   The guide, an AI you can type or speak to. See "Bible guide" below.
5. Community: a photo mosaic with speech bubbles that cycle through real questions and replies, live counts (questions, replies, readers helping), "Ask the community" and "Help someone" (jumps to a question with no reply). A spotlight card shows the newest question still waiting for an answer. Topic chips with photos filter the list, which shows picture cards with avatars, reply avatars and "Be the first to reply". Opening a card shows the question, "I wonder this too" (stored as "too" in each reader's own record), "See what Scripture says", replies as chat bubbles and the reply form. In previews without the shared database it shows labelled example questions and lets you try asking, replying and "I wonder this too" on your own device.
6. Pray: 11 prayers for specific moments, "Take a quiet minute" (guided pause with Scripture), and a candle-themed prayer wall: a dusk photo panel, quick prompt chips (Healing, Family, Peace...), a character counter, and a candle on each request that lights when someone taps "I prayed" (with a spark and "Amen" moment). In previews without the shared database it shows four labelled example requests and lets you try it on your own device.
7. Learn: daily Bible quiz (5 questions, kind feedback with the verse, no leaderboards) and the 5-day reading plan.
8. Watch and listen, mission, footer.

## Images, film and motion (css/life.css, js/life.js)
Photos sit beside text in a calm rhythm (need tiles, stories, the Bible guide, quiz and plan banners). The hero photo settles gently into place; there are no autoplaying films on the page. Micro animations are small and slow: staggered entrance, a breathing sun on the Thought for the day, typing dots and a status dot while the guide answers, a flame pop on "I prayed", a glow or gentle shake on quiz answers, and a dot under the active tab. All are switched off by `prefers-reduced-motion`. The photos next to the testimony quotes are illustrative, not the authors.

## Bible guide (js/hub.js)
- Answers from the Bible first, then ActiveChristianity's teaching, and labels the two: Bible references appear as verse chips and under "From the Bible"; ActiveChristianity's teaching is introduced as such and cited under "From ActiveChristianity".
- Verse wording is only shown from the NKJV verse library (`AC_VERSES`, 50 verses). Any other passage is given as a reference that links to the full text, never quoted from memory.
- Says plainly when the Bible does not settle a question, and does not take sides between churches.
- Agentic: it can search the community for similar questions and attach a next step (a prayer, a help page or the reading plan) as a button under its answer.
- Voice: speak your question (dictation) and have answers read aloud (Claude voice).
- Safety: messages that mention self-harm, suicide, abuse or danger show a support card with helplines before anything else. The same check runs on community posts and prayer requests.
- No AI can be guaranteed 100% correct. The grounding rules above reduce errors and make every claim checkable; the page says the guide is an AI and does not replace a church, pastor or professional help.

## Community and prayer wall (shared data)
Stored with the artifact `db` capability: one document per person at `people/<id>` holding their questions, replies, prayer requests, the requests they prayed for and posts they reported. Everyone can read, each person writes only their own document, the owner can remove any post. "I prayed" and report counts are worked out by reading, not by shared counters.
- Anonymous by default; an optional first name can be added.
- Posting guidelines are shown before posting, including that anyone who opens the page can read posts and that the time posted is visible.
- Report: a post reported by two people is hidden for everyone except the owner, who sees "Reported" and can remove it.
- Example posts are marked "Example post".
- Production needs a real backend with sign-in, moderation queue, rate limits and abuse filtering.

## Content (js/hub-content.js)
DRAFT for editorial review: the 12 "a word for you" texts, 11 prayers, 6 new voice intros and 30 quiz questions were written for this prototype. Quiz answers were checked against the referenced passages. Verse texts are NKJV.

## Other features (js/features.js)
Thought for the day (curated rotation, AI refresh), voice-first reels, reading plan with progress saved on the device, and a share sheet that makes a verse image card.

## Run
Any static server, e.g. `python3 -m http.server` inside `site/`. Outside the claude.ai viewer the AI, voice and community fall back gracefully (keyword matching, browser speech, a note that the community needs the published version).

## Accessibility
Skip link, landmarks, visible focus, 44px targets on phones, dialogs with Escape and light dismiss, live regions for answers, `prefers-reduced-motion` support, readable without JavaScript.

## Preview
`thumb.jpg` (1200x630) is the share preview for the published page.

## Assets
- Videos: client-supplied (`assets/video`), re-encoded for web.
- Hero photo: Pexels photo 7568317 (free licence), warm colour grade added.
- Photos: Unsplash (free licence) placeholders for the client's own imagery; thumbnails in `assets/ac` cropped from Aaron's prototype at 1x.
- Fonts: Google Sans Flex only (Google Fonts, variable weight 300 to 700).

## Listen (songs, podcast, wallpaper)

- Section `#listen` replaces the old Watch band (the four videos now sit under a "Watch" sub-heading inside it).
- Data: `js/listen-data.js` is generated from the reference site (web-production-e1836174.up.railway.app). 7 playlists, the Living the Gospel podcast (66 episodes) and 7 verse wallpapers. Covers are in `assets/listen/`, wallpapers in `assets/wall/`.
- Player: `js/listen.js` and `css/listen.css`. A mini player stays on screen while you browse, with a queue, seek bar, lock-screen controls and resume for podcast episodes. In December the Christmas playlist and episode come first.
- Audio streams from media.acadmin.net and the reference site. Where those hosts are blocked (the Claude artifact preview), 12 bundled preview tracks in `assets/audio/` play instead; `js/listen-local.js` lists them. They are not stored in this repo.
- Finding for the client: only 4 of 66 Living the Gospel episodes (E36, E65, E66, E67) have working audio on the reference site, and 1 of 3 Parables episodes. The RSS feed is worse (1 of 66). Missing episodes are listed but marked "Audio not available".
- "A quiet minute" video (`assets/video/light.mp4`) is now a calm window and clouds clip (Pexels video 2966956), slowed to half speed.

## Reel voice

- Inside Claude the reels use Claude's own voice. Elsewhere (GitHub Pages, any normal browser) they play pre-recorded clips from `assets/voice/<reel-slug>-<line>.mp3`, made with Piper (free, open-source text-to-speech, voice "en_US lessac high"). Re-record them if reel text changes.
- Dynamic text (Bible guide answers, thought of the day) uses the browser's speech; the code now picks the most natural installed voice (Edge "Natural" voices, Siri/Premium voices, Google English) instead of the default.
