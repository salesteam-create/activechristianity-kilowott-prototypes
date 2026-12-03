# ActiveChristianity homepage redesign (prototype)

Static prototype of a redesigned activechristianity.org homepage. Direction: Sky: Children of the Light, heavenly light and gradients, White Desert style scroll storytelling.

## Concept
The homepage is one day in the sky. As you scroll, the fixed sky gradient moves from dawn (hero) through morning, daylight and golden hour to sunset, dusk and a starlit night (footer).

## Sections
1. Hero: cloud-flight film, title, verse of the day. On scroll the camera "flies up into the light".
2. About statement (words light up as you read) and live content counters.
3. "Where are you today?" need finder: pick a feeling, get a Bible verse, the matching theme and a next read.
4. Themes rail (scroll-snap, arrows, keyboard, drag).
5. Light film: John 8:12 video opens from a card to full screen.
6. Featured reading, 7. Testimonies, 8. Watch and listen (tabs) + From the pillars, 9. Wallpapers, 10. Newsletter, footer.

## Accessibility
Skip link, landmarks, visible focus, 44px targets, pause buttons on all moving video, full `prefers-reduced-motion` support, ARIA tabs with arrow keys, search dialog (Ctrl/Cmd + K), content readable without JavaScript.

## Run
Any static server, e.g. `python3 -m http.server` inside `site/`.

## Assets
- Videos: client-supplied (`assets/video`), re-encoded for web.
- Photos: Unsplash (free licence), placeholders for the client's own imagery.
- Libraries: GSAP 3.12.5 + ScrollTrigger, Lenis 1.1.13 (vendored in `assets/vendor`).
- Fonts: Cormorant + Manrope (Google Fonts).
