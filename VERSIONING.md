# Versioning workflow

- `main` is version `1.0.0`, the user-tested baseline. Keep it on the latest user-confirmed major version.
- Major versions (`1.1`, `1.2`, etc.) require the user's personal confirmation and chosen version number before becoming `main`.
- Minor patches (`1.0.1`, `1.0.2`, etc.) are published on branches with those exact names. Keep them separate from `main` until the user tests and confirms them.
- Before each code change, save a dated local recovery snapshot. Never overwrite an existing snapshot.
- Record every update and its effect in `CHANGELOG.md` and a version note. Keep those records in GitHub as well as locally so they survive chat compaction.
- If the user gives no new direction, continue the last requested feature in incremental minor patches, then stop when that feature is built. Do not invent another feature scope.
- Preserve the baseline and every numbered version. Use the latest working patch as the edit base, and restore a saved version if a change regresses behavior.
- Publish only the requested version branches. Do not force-push or rewrite a published branch.