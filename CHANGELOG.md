# Change log

## 1.0.1 — Word-list expansion

Date: 2026-12-11  
Status: Published on GitHub; awaiting user testing.

- Added common inflections and variants of existing blocked terms.
- Added whole-word matches for additional crude body-part slang, including plural and common inflected forms.
- Removed the mild term the user identified as over-censoring.
- Left audio timing, mute behavior, caption masking, and video-navigation handling unchanged.
- Pre-change recovery copy: `local pre-change recovery copy`
- Version snapshot: `branch 1.0.1`

## 1.0.0 — User-approved baseline (local name: 1.0)

Date: 2026-12-11  
Status: User tested and approved as the basis for future work.

- Uses YouTube's timed caption segments directly for audio decisions, with a short playback-rate-aware lookahead.
- Retains black caption masking, video-change handling, and ad unmute handling.
- Full recovery copy: `branch 1.0`
