# ActiveChristianity homepage redesign (prototype)

Static prototype of a redesigned activechristianity.org homepage. Direction: Sky: Children of the Light, heavenly light and gradients, White Desert style scroll storytelling.

## Concept
The homepage is one day in the sky. As you scroll, the fixed sky gradient moves from dawn (hero) through morning, daylight and golden hour to sunset, dusk and a starlit night (footer).

## Sections
1. Hero: cloud-flight film, title and the Thought for the day widget. On scroll the camera "flies up into the light".
2. About statement (words light up as you read) and live content counters.
3. "What are you going through?" AI search by problem.
4. Themes rail: each theme opens a voice-first reel before any text.
5. Light film: John 8:12 video opens from a card to full screen.
6. "One message, four ways": read, listen, watch, or follow a 5-day plan.
7. Featured reading, Testimonies, Watch and listen, Wallpapers, Newsletter, footer.

## Practical features (js/features.js)
- Thought for the day: rotates daily from curated sets (verse + two excerpts + reflection). "New thought" asks AI to curate a new one, choosing only from listed verses and content ids. Listen and Share.
- AI search by problem: the visitor describes a struggle (typed or spoken); AI picks up to 4 items and a verse from the content index and says why each fits. Keyword fallback when AI is not available.
- Voice-first reels: each theme opens with a spoken intro and synced captions over film, then offers Read, Listen, Watch, Plan.
- Multiple formats: summary, audio read-aloud with follow-along highlight, short captioned video, reading plan with progress saved on the device.
- Sharing (YouVersion style): verse image card, save image, copy link, WhatsApp, Facebook, X; "Read it with a friend" for plans.
- AI assistant: answers from site content with numbered source links, safety and scope rules, follow-up from search.

AI and voice run through the claude.ai artifact runtime (sample, tts, dictation, downloads) when viewed there, and fall back to local behaviour elsewhere. Scripture text is never written by AI: it only picks references from a fixed list.

## Production notes
- `js/content.js` is a 28-item sample of real articles. Production needs the full CMS export, a search index (embeddings) and a server-side AI endpoint.
- Sister sites (Sanctification.org, Hidden Treasures) are represented by 9 excerpts quoted from their live pages. Production should pull them from each site's feed or API.
- Reels use an AI voice over stock footage here; production should use real people filmed speaking.

## Accessibility
Skip link, landmarks, visible focus, 44px targets, pause buttons on all moving video, full `prefers-reduced-motion` support, ARIA tabs with arrow keys, search dialog (Ctrl/Cmd + K), content readable without JavaScript.

## Run
Any static server, e.g. `python3 -m http.server` inside `site/`.

## Assets
- Videos: client-supplied (`assets/video`), re-encoded for web.
- Photos: Unsplash (free licence), placeholders for the client's own imagery.
- Libraries: GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13 (vendored in `assets/vendor`).
- Fonts: Cormorant + Manrope (Google Fonts).
