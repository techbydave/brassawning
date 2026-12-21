# Built-in Reel engine

`render_spec.py spec.json out.mp4 cover.jpg --voice en-CA-LiamNeural` renders a 1080×1920 Reel from a spec:

```json
{"lines": ["Hook line.", "Second beat.", "Book a free call at brassawning dot com."],
 "scenes": [{"kind": "head", "ln": 0, "lines": ["Big", "headline."], "soft": [1]},
            {"kind": "status", "ln": 1, "big": "14 DAYS", "steps": [["First call", 0, 0.3], ["Live", 1, {"$t": [1, 0.6]}]]},
            {"kind": "end", "ln": 2}]}
```

Scene kinds: head, word, photo, chips, phone, status, card, dms, booking, dash, search, profile, map, split, bento, dave, end (fields: see the REEL_SYSTEM prompt in `js/pages/studio.js`). `{"$t": [line, fraction]}` is a moment inside a voiceover line. Every frame is a pure function of time (`seek(t)` in `reels.js`); scenes hand over through floods and morphs, never crossfades.
