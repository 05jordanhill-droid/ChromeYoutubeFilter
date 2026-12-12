# ChromeYoutubeFilter v1.0 baseline

Saved: 2026-12-11

This is the user-approved baseline for future changes. The user tested this version and said it was “looking pretty good.” Preserve it as the recovery point; make future changes incrementally and keep this version untouched.

## Audio behavior

- Audio decisions use YouTube's timed caption segments directly.
- The filter checks the current and upcoming timed segment, with a short lookahead that accounts for the polling interval and playback speed.
- Do not replace this baseline with phrase-level caption interpolation or blanket caption-window muting.
- The console records actual mute time, target segment timing, lookahead, and playback speed.

## Other behavior retained

- Black masking of blocked caption text.
- YouTube navigation/video-change handling and ad unmute handling.

## Recovery copy

Full source snapshot: `branch 1.0`

The snapshot contains the project root source and package files as saved on the date above. To restore v1.0, copy those saved files back over the project root. Leave `.git` and `node_modules` alone.
