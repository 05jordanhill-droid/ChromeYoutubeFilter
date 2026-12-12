# Versioning workflow

- `ChromeYoutubeFilter-v1.0-2026-12-11` is the user-approved major recovery baseline. Keep it unchanged.
- Before each code change, save a separate dated snapshot of the current working files. Never overwrite an existing snapshot.
- Record every change in `CHANGELOG.md`, including what changed, what it affects, and its version/status.
- Save minor changes as `1.0.1`, `1.0.2`, etc. Codex may assign and snapshot these without waiting for the user to name the patch version. Mark them as awaiting user testing until the user reports results.
- If the user gives no new direction, continue the last requested feature incrementally as minor versions, then stop when that requested feature is built. Do not invent a new feature scope.
- Major versions (`1.1`, `1.2`, etc.) require the user's confirmation and chosen version number. Save a full source snapshot and release note for each confirmed major version.
- Keep v1.0 and every numbered snapshot immutable. Use the latest working patch as the immediate editing base; use the latest user-confirmed major or patch snapshot as the recovery point when a regression occurs.
- Do not commit changes unless they are certain not to break the current version, consistent with the user's standing instruction.
