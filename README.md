# OJILZTAG Greetings — Project README & Recovery Guide

**Live website:** https://greetings.ojilztag.com/  
**GitHub repository:** https://github.com/ojilztag/greetings.ojilztag.com  
**Primary branch:** `main`

## 0. Latest pre-audit backup — 4 December 2026

- **Backup branch:** `backup/pre-audit-2026-12-04`
- **Snapshot commit:** `5799022b714195c8cb5ecb751ed9b96646fd124a`
- **Branch archive:** [Download the latest pre-audit source ZIP](https://github.com/ojilztag/greetings.ojilztag.com/archive/refs/heads/backup/pre-audit-2026-12-04.zip)
- This branch preserves the complete GitHub repository tree before the audit. Do not delete or overwrite it.

## Audit notes — 4 December 2026

- Repository source reviewed: `index.html`, `Code.gs`, `Admin.html`, `CNAME`, `README.md`, and the logo asset.
- The active frontend dependencies are the Google Apps Script web-app endpoint (photo upload and analytics), CropperJS (photo cropping), and Google Fonts (typography). These are referenced by the live frontend; they were not treated as unused connections and were not removed.
- The Admin page uses `google.script.run` and is coupled to the Apps Script backend.
- No unreferenced third-party integration was established by this static source review. No dependencies or files were deleted.
- `setupGreetingsSystem()` in `Code.gs` is explicitly destructive: it trashes the app-owned Drive store and deletes Script Properties. **Do not run it as part of routine maintenance or this audit.**
- The audit was source-level only. It did not execute the live website, Apps Script deployment, admin login, upload flow, analytics, or inspect live Drive/Sheets data, Script Properties, deployment settings, or credentials.
- `Code.gs` and the live Apps Script deployment were not changed. GitHub source backup does not back up Google Drive photos, spreadsheet records, Apps Script properties, deployments, or secrets.

## 1. Protected working version

The user-selected known-good source snapshot is:

- **Recovery commit:** `e79eab8ce9ce9b0e230936b6bcaee215a59e44d8`
- **Short SHA:** `e79eab8`
- **Snapshot date:** 4 December 2026, 04:26:17 UTC (09:56:17 India Standard Time)
- **Snapshot contents:** the complete repository tree at that commit.
- **Recovery archive:** [Download the exact source snapshot (ZIP)](https://github.com/ojilztag/greetings.ojilztag.com/archive/e79eab8ce9ce9b0e230936b6bcaee215a59e44d8.zip)
- **Commit page:** https://github.com/ojilztag/greetings.ojilztag.com/commit/e79eab8ce9ce9b0e230936b6bcaee215a59e44d8

This commit is the authoritative recovery point. If later frontend edits break the site, restore from this exact commit rather than rebuilding or selecting a newer version by guesswork.

The `main` branch was moved back to this commit on 4 December 2026. This README is documentation added afterwards; it does not change the protected application source snapshot.

## 2. Repository contents at the protected snapshot

| File | Purpose |
|---|---|
| `index.html` | Public greeting-card website and frontend |
| `Code.gs` | Google Apps Script backend |
| `Admin.html` | Admin interface HTML used by the Apps Script project |
| `CNAME` | Custom domain configuration for GitHub Pages |
| `ojilztag-christmas-logo.png` | Website logo asset |
| `README.md` | Project and recovery documentation |

The exact file versions in the recovery snapshot are available from the recovery commit page and ZIP archive above.

## 3. Recovery procedure — restore the protected version

### Option A: Download the exact backup

1. Download the [protected ZIP archive](https://github.com/ojilztag/greetings.ojilztag.com/archive/e79eab8ce9ce9b0e230936b6bcaee215a59e44d8.zip).
2. Keep the ZIP in a safe location outside the repository.
3. Extract it when you need the complete source tree from the protected snapshot.

### Option B: Restore the GitHub main branch

If the live repository's `main` branch is changed by a later edit:

1. Open the [protected commit](https://github.com/ojilztag/greetings.ojilztag.com/commit/e79eab8ce9ce9b0e230936b6bcaee215a59e44d8).
2. Confirm the commit SHA matches exactly.
3. Restore the `main` branch to that commit using GitHub's branch/ref controls or Git:
   ```bash
   git fetch origin
   git checkout main
   git reset --hard e79eab8ce9ce9b0e230936b6bcaee215a59e44d8
   git push --force-with-lease origin main
   ```
4. Wait for the GitHub Pages deployment to complete successfully.
5. Test the public site on mobile and desktop.

**Warning:** `git reset --hard` and force-pushing replace the current branch state. Confirm the target SHA before running these commands. Do not use this procedure to overwrite unrelated work.

## 4. Protected-snapshot change policy

- Treat commit `e79eab8ce9ce9b0e230936b6bcaee215a59e44d8` as the approved fallback.
- Do not edit `Code.gs`, `Admin.html`, Drive data, Apps Script deployments, or Script Properties unless the owner explicitly asks.
- Do not run `setupGreetingsSystem()` or any reset/installer function as part of a frontend recovery.
- GitHub edits to `Admin.html` do not automatically update the HTML file in the Apps Script editor; a separately authorized Apps Script update and deployment would be required.
- A GitHub Pages deployment publishes the repository's website files; it does not restore Google Drive files, spreadsheet records, Apps Script properties, or deployed Apps Script versions.

## 5. Important backup boundary

The ZIP archive and Git commit back up the **GitHub repository source files only**. They do not contain private Google Drive photos, spreadsheet records, Apps Script project settings, Script Properties, deployment versions, credentials, or customer data.

Those Google-side resources require a separate owner-controlled backup from Google Drive, Sheets, and Apps Script. No destructive setup, reset, or cleanup operation should be run to create this source backup.

## 6. Deployment verification checklist

After restoring or publishing a version:

- [ ] GitHub Pages workflow for the intended commit completes with `success`.
- [ ] `https://greetings.ojilztag.com/` opens on mobile.
- [ ] Greeting templates load and can be selected.
- [ ] The greeting preview renders.
- [ ] Photo selection, crop/position controls, and preview work.
- [ ] Recipient name, sender name, occasion, and message fields update the card.
- [ ] Share Greeting works, including the supported fallback on browsers without file sharing.
- [ ] No changes have been made to the Apps Script backend unless separately authorized.

A successful GitHub Pages build confirms deployment, not complete browser-level functional testing. Perform the checklist in a real browser before declaring the site fully tested.

## 7. Recovery reference

When asking for a rollback, use this exact instruction:

> Restore OJILZTAG Greetings to the protected 4 December 2026 snapshot, commit `e79eab8ce9ce9b0e230936b6bcaee215a59e44d8`. Do not modify the Apps Script backend or Google Drive data.

---

**Owner/project:** OJILZTAG.COM  
**Protected source recovery point:** `e79eab8ce9ce9b0e230936b6bcaee215a59e44d8`
