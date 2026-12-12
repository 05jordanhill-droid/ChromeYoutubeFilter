# Change log

## 1.0.3 — Heck-family coverage

Date: 2026-12-12  
Status: Published on GitHub; awaiting user testing.

- Added whole-word matches for the requested base and common inflected forms, including the “heckish” form.
- Kept audio timing, mute behavior, caption masking, and video-navigation handling unchanged.
- Pre-change recovery copy: `local pre-change recovery copy`
- Version snapshot: `branch 1.0.3`

## 1.0.2 — Word-list coverage follow-up

Date: 2026-12-12  
Status: Published on GitHub; awaiting user testing.

- Expanded inflection coverage for the common blocked-term families, including plural and compound forms.
- Replaced a prefix-only family match with a full-term match so masking covers the whole recognized term.
- Added further whole-word matches for crude body-part slang.
- Kept whole-word boundaries on new grouped terms to reduce substring matches.
- Left audio timing, mute behavior, caption masking, and video-navigation handling unchanged.
- Preserved the removal requested in 1.0.1.
- Pre-change recovery copy: `local pre-change recovery copy`
- Version snapshot: `branch 1.0.2`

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
