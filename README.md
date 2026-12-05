# OJILZTAG Greetings — Project README, Backup & Recovery Guide

**Live website:** https://greetings.ojilztag.com/  
**GitHub repository:** https://github.com/ojilztag/greetings.ojilztag.com  
**Production branch:** `main`

## Current stable backup — 5 December 2026

- **Backup branch:** `backup/stable-2026-12-05`
- **Backup commit:** `fd057172a646f653f867a414dc8ab7302f5dd40d`
- **Backup ZIP:** [Download the complete stable source backup](https://github.com/ojilztag/greetings.ojilztag.com/archive/refs/heads/backup/stable-2026-12-05.zip)
- This backup was created from the production `main` branch after the first-interaction music retry fix.
- The backup branch is a protected recovery reference. Do not edit, delete, or force-push it unless the owner explicitly requests it.

## Current application baseline

The current `main` branch retains the user-approved pre-later-photo-frame-update design baseline and includes the following source-level features:

- Christmas and New Year greeting-card generator.
- 100+ greeting templates and template selection.
- Photo selection, crop/position handling, and greeting preview.
- Recipient name, sender name, and greeting message fields.
- Greeting generation and share flow, including the browser fallback when native file sharing is unavailable.
- Christmas background audio from `christmas-background.mp3`.
- Music control button with a fixed 5% playback level; no public volume slider.
- Background music is limited to 16 seconds per playback and does not loop; the existing mute prompt appears at approximately 7.5 seconds.
- Automatic music-start attempt on the first user interaction (touch, pointer, click, or keyboard).
- First-interaction retry handling: listeners remain active until playback is confirmed; if a browser rejects playback, a later user gesture can retry.
- Clean, closed photo shapes; the later collage/split-frame experiments are not part of this baseline.
- Responsive mobile layout.

**Important browser limitation:** browsers and mobile operating systems control autoplay permissions. The site can request playback from a user gesture, but no website can guarantee sound if the browser blocks audio, the device is muted, or the media file cannot load. If automatic playback does not begin, use the visible **Play Christmas Bells** control.

## Repository files

| File | Purpose |
|---|---|
| `index.html` | Public greeting-card website, UI, templates, photo handling, share flow, and music logic |
| `christmas-background.mp3` | Christmas background music asset used by the frontend |
| `ojilztag-christmas-logo.png` | Website logo |
| `Code.gs` | Google Apps Script backend for connected server-side features |
| `Admin.html` | Admin interface used by the Apps Script project |
| `CNAME` | Custom domain configuration for GitHub Pages |
| `README.md` | Project notes, backup references, and recovery instructions |

## Deployment and testing status

The latest source changes have been committed to GitHub and the relevant music code has been re-fetched from `main` to verify that the changes are present.

This is **source-level verification only**. It does not prove that every function has been tested in a live browser. In particular, audio playback must be checked on real mobile browsers because autoplay policies differ by browser/device. Also test photo upload, crop, preview, generation, sharing, templates, and the Apps Script-connected features before treating the whole production system as fully browser-tested.

## Final source audit — 5 December 2026

Latest reviewed production commit: `46fbe84e60c3da2e4ae13a8403e47d3b6df97385`

The final source-level audit confirmed:

- Public page, Apps Script source, Admin page, logo, background music asset and custom-domain file are present in the repository.
- `index.html`, `Code.gs` and `Admin.html` pass JavaScript syntax parsing.
- The template and photo-shape catalogues retain their 100-item integrity guards.
- The two user-approved share-message placements remain present.
- When native image sharing is unavailable, the share action now shares/copies the greeting message and website link instead of silently switching to an image download.
- The music prompt now appears at approximately 7.5 seconds; **Yes** mutes the current playback and **No** lets it continue. Neither choice is persisted across visits.
- The Apps Script source and Admin page were not modified in this update. No Drive files, spreadsheet rows, Script Properties, credentials or Apps Script deployments were changed.
- The protected stable backup branch remains unchanged.

**Not live-tested:** this environment could not open the production website or Apps Script web-app endpoint. Therefore photo upload, Drive writes, live analytics, Admin sign-in, actual mobile rendering, real WhatsApp/native sharing, audio playback and GitHub Pages deployment completion still require a real browser/device check. No workflow run was returned for the latest commit, so deployment success is not claimed.

## Latest corrective source audit — 5 December 2026

Latest reviewed production commit: `0aec5dda348df26a42eab9dfa4f3f6fd3c0d42a0`.

This update follows the user's fixed-volume and photo-frame requirements:

- Removed the visible music volume slider and its input handler; playback volume is fixed at 5%.
- Disabled music looping and enforce a 16-second maximum playback duration. The existing Yes/No mute prompt remains at approximately 7.5 seconds.
- Restored the five quick frame variations whenever the template selection resets the photo-shape grid.
- Fixed the Square quick-frame preview and made the Template Default preview follow the active template's frame.
- An explicitly selected photo shape now replaces a template's dual-photo layout so the selected silhouette is the single active photo frame.
- The 100-shape catalogue remains in place. JavaScript syntax checks passed for `index.html`, `Code.gs`, and `Admin.html`; the 100-item catalogue integrity guard remains present.
- The `backup/stable-2026-12-05` branch remains unchanged. `Code.gs`, `Admin.html`, Drive, Sheets, Script Properties and Apps Script deployments were not modified.

**Verification limit:** this was a source-level audit and targeted logic check, not a live browser/device test. Mobile touch interaction, actual audio playback, image upload/cropping, native sharing, GitHub Pages deployment and Apps Script-connected workflows still require real-device verification.

## Safe recovery procedure

If a future change breaks the website:

1. Keep the current `main` branch untouched until the issue and intended recovery point are confirmed.
2. Open the [stable backup branch](https://github.com/ojilztag/greetings.ojilztag.com/tree/backup/stable-2026-12-05) and confirm its latest commit is `fd057172a646f653f867a414dc8ab7302f5dd40d`.
3. Download the [stable backup ZIP](https://github.com/ojilztag/greetings.ojilztag.com/archive/refs/heads/backup/stable-2026-12-05.zip) if a local copy is needed.
4. Restore only after confirming that this is the intended recovery point. Do not overwrite newer approved work without authorization.
5. After restoring, wait for GitHub Pages to deploy, then test the public website on mobile and desktop.

### Restore with Git (advanced)

Run these commands only after confirming the exact backup commit and understanding that the final push replaces the current remote `main` history:

```bash
git fetch origin
git checkout main
git reset --hard fd057172a646f653f867a414dc8ab7302f5dd40d
git push --force-with-lease origin main
```

Do not run a force push as a routine fix. Prefer a reviewed revert or a new corrective commit whenever possible.

## Deployment verification checklist

- [ ] GitHub Pages deployment for the intended commit completes successfully.
- [ ] `https://greetings.ojilztag.com/` opens on mobile and desktop.
- [ ] Templates load, shuffle/selection works as intended, and the preview renders.
- [ ] Photo selection, cropping, positioning, and preview work.
- [ ] Recipient, sender, and greeting text appear correctly on the generated card.
- [ ] The first screen touch/click attempts to start Christmas music.
- [ ] If the first audio attempt is blocked, another touch/click retries; the music button also starts/stops or unmutes playback.
- [ ] Confirm the music plays at the fixed 5% level and stops at 16 seconds.
- [ ] Sharing works, with the supported fallback on browsers that cannot share image files.
- [ ] Apps Script-connected upload/admin/analytics functions are tested separately.

## Backup scope and Google-side data

The GitHub branch and ZIP archive back up repository files only. They do **not** back up:

- Google Drive photos or uploaded user files.
- Google Sheets records.
- Apps Script project properties, secrets, credentials, or deployment versions.
- Live Apps Script deployment configuration.

Those resources need a separate owner-controlled backup from Google Drive, Sheets, and Apps Script. Do not run reset or installer functions just to create a backup.

**Destructive-function warning:** the existing `setupGreetingsSystem()` function in `Code.gs` has previously been identified as destructive because it can trash app-owned Drive storage and delete Script Properties. Do not run it for routine maintenance or source backup.

Changes to `Admin.html` in GitHub do not automatically update the HTML file inside the Apps Script editor. Any Apps Script source update or redeployment must be handled separately and only when authorized.

## Historical recovery references

Older snapshots remain useful for historical comparison, but they are **not** the current stable backup:

- [4 December pre-audit backup branch](https://github.com/ojilztag/greetings.ojilztag.com/tree/backup/pre-audit-2026-12-04) — older repository snapshot.
- [Older protected snapshot commit e79eab8](https://github.com/ojilztag/greetings.ojilztag.com/commit/e79eab8ce9ce9b0e230936b6bcaee215a59e44d8) — historical version, not the current music-enabled baseline.

For recovery of the current approved application baseline, use **`backup/stable-2026-12-05`**.

---

**Project owner:** OJILZTAG.COM  
**Current stable backup:** `fd057172a646f653f867a414dc8ab7302f5dd40d`

## Shared photo-shape and card-template interaction rules (2026-12-05)

The Photo Shape chooser and Card Template chooser follow the same interaction contract:

1. Show only the first 10 visible choices on initial load. For photo shapes, this is five quick presets plus the first five catalogue shapes; the counter reflects the 100 catalogue shapes, not the five presets.
2. Each “Load More” action appends the next 10 catalogue entries, without changing the current selection or jumping to the preview.
3. Selecting any quick photo preset, catalogue shape, or card template applies the selection to the greeting card, then collapses both chooser lists to their first 10 visible choices. The selected shape/template remains the active choice even when it is outside the visible first 10; the selected photo shape is also identified in the shape status line.
4. After a deliberate shape or template selection, smoothly scroll to the Greeting Card Preview so the applied result is visible.
5. Opening or using photo upload/crop, or navigating between controls, must not silently reset or replace the selected shape/template. A selection changes only when the visitor explicitly chooses another shape or template (including “Template Default”).
6. Changing a template preserves the explicitly selected photo shape; changing a photo shape preserves the selected template.
7. The two chooser lists use the same reset, selection-preservation, and preview-navigation rules.

These are shared product requirements and must be preserved in future edits. Do not change one chooser independently of the other.

## Current sharing rule clarification — 5 December 2026

The active public UI has one sharing action: **Share Greeting**. The public flow must share the greeting-card website link and its existing promotional message only. It must not expose or invoke a card-image download, and it must not switch to native image-file sharing. The unused frontend download helper has been removed. Older audit notes and historical checklist entries mentioning download/image-file sharing describe earlier states and are superseded by this rule.

The visible message limit remains 160 grapheme clusters, matching the current input counter and enforcement code. Do not change it without a specific owner instruction.


## Current interaction and music corrections — 5 December 2026

This section records the latest owner-requested behavior and supersedes older chooser/music notes above where they conflict:

- Quick Shape Presets remain in their own expandable card, visually separate from the 100-shape catalogue. Opening that card scrolls it into view; choosing a preset redraws the card and returns the visitor to the greeting-card preview.
- The selected card template remains the primary design. Changing a photo shape changes the photo-frame silhouette only; it must not replace the template artwork, palette, typography, message area, or original photo composition. Changing templates retains the explicitly selected photo shape and fits it to the newly selected template's photo area.
- The template and photo-shape catalogues keep the latest interaction behavior: loading more appends choices; returning from preview preserves the loaded count; switching between the Template and Photo Shape sections resets only the inactive catalogue to its first batch.
- Background audio uses the repository asset `christmas-background.mp3` (present in the repository), is explicitly loaded on the first user gesture, plays at a fixed 5% volume, and stops after 16 seconds. A one-time-per-page Yes/No prompt appears at approximately 7.5 seconds; Yes mutes the current playback and No allows it to continue.
- Mobile autoplay is browser-controlled. The visible Play Christmas Bells button remains the manual fallback. Source inspection cannot confirm audible playback on a specific handset; that still needs real-device testing.

The source updates for this correction are committed to `main`. This is a source-level record, not a claim that all mobile/browser flows have been live-tested.
