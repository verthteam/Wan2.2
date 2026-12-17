# Verth motion reel pipeline

Branded social-video edit: word-synced captions, motion-graphic title cards,
infographics, a full-screen animated cutaway (original voice over it, speaker PiP),
punch-in zooms, an original music bed and sound effects, a branded end card and a
reel cover. The source's cuts and colour are preserved: there is no regrade and no re-cut.

Brand (from verth.it): navy #011539, orange #F47201, sunburst #FD9302,
off-white #FAF9F6; Manrope 800 for display, Inter for body; the check-wing mark.
Fonts and mark: `https://verth.it/assets/fonts/manrope-var-latin.woff2`,
`https://verth.it/assets/verth-mark-560.png`, with Inter-ExtraBold.otf from /usr/share/fonts.

## Steps (W = work folder holding manrope.woff2, mark.png, Inter-ExtraBold.otf)
1. `ffmpeg -i SRC -ac 1 -ar 16000 audio16k.wav`, then
   `python3 transcribe.py audio16k.wav words.json large-v3 > words.txt`
2. `python3 timeline.py words.json captions.json`: caption groups, merged
   tokens and emphasis words. Edit EMPH and the joins per video.
3. `python3 faces.py SRC faces.json`: face boxes, to choose safe zones for
   captions and titles and the zoom anchor.
4. Copy `projects/<video>/overlay.html` and edit its `draw()` timeline (title cards,
   stat/versus cards, cutaway, CTA, end card, side-angle caption ranges).
5. Stills check: `node render_overlay.js overlay.html captions.json stills 0 0 <times...>`,
   then `python3 composite.py SRC stills chk <times...>`
6. All frames (about 20 s across 4 workers):
   `node render_overlay.js overlay.html captions.json ov <from> <to>`
7. `python3 composite.py SRC ov video_noaudio.mp4`: zoom plan (SEG) + overlay + PiP.
8. `python3 audio.py SRC mix.f32`: voice + ducked music + SFX (event times inside).
9. Mux with `volume`+`alimiter`, and check `ebur128` for I = -14 LUFS and TP < -1.5.

## v2 changes: speed and stock audio
- `SPEED=1.1` (an environment variable) for `render_overlay.js` and `composite.py` retimes the graphics and picture. The source is read at its native 50 fps, so motion stays smooth.
- `mix_stock.py SRC STOCK_DIR out.f32`: voice `atempo=1.1` plus CC0 stock SFX and music placed on the same cues.
  Stock comes from Kenney (interface-sounds, impact-sounds) and OpenGameArt (air-whoosh, swishes-sound-pack,
  keyboard-soundpack-1, chill-lofi-inspired). Credits are in projects/follow_ups/Verth_FollowUps_audio_credits.md.
  Kenney packs download through `https://kenney.nl/download-link/<id>` with the page's cookies.

## Polishing already-edited exports (captions/cards burned in)
- `events.py VIDEO events.json`: detects cuts and card/graphic onsets from frame differences.
- `enhance.py rN WORKDIR STOCK_DIR MUSIC MUSIC_START OUT.mp4`: trims the silent end-card tail (last word + 2.1 s),
  speeds up 1.1×, cleans up the voice, adds a CC0 music bed (ducked) and SFX on the detected onsets, and sets
  loudness to -14 LUFS with true peak under -1.5 dBTP.
- `projects/three_reels/tpl.html` and `make.py`: the cover template (portrait card cropped above the caption line).

## Creative-style builds (projects/16dec_styles)
Three styles share `lib.js` (helpers, icons, end card, per-shot caption safe zones):
- **Kinetic Bold** (a): slam captions, stamps, flashes, shake.
- **Sticker Pop** (b): elastic sticker captions, doodles, a phone cutaway.
- **Editorial Split** (c): lower thirds, chapters, a split screen (done in `composite2.py` via `split`).

Steps:
1. `transcribe2.py` (punctuation-aware, VAD-aligned).
2. `timeline2.py <tl.json>`: fixes, joins, emphasis and grouping.
3. `render2.js <html> <cfg.json> <dir> <from> <to>` with `SPEED=1.1`.
4. `composite2.py <comp.json> <ovdir> <out.mp4>`: zoom plan, shakes, PiPs, split.
5. `mix2.py <audio.json> <mix.wav>`: voice clean-up, CC0 music, timed SFX cue list.

Mux, and set -14 LUFS with `volume` and `alimiter`.
