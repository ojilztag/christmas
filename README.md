# OJILZTAG.COM — Clean Christmas & New Year Greeting Studio

Website: https://greetings.ojilztag.com/  
Repository: https://github.com/ojilztag/greetings.ojilztag.com

## What the clean version includes

- 50 greeting-card designs retained with the same 1200 × 1600 portrait canvas.
- Recipient name, sender name, editable greeting text, photo crop preview, instant card preview.
- Download PNG and native share where the browser supports it. WhatsApp image attachment is handled by the device share sheet; if image sharing is unavailable, download the card and attach it manually.
- Photo editor library loads only when a visitor selects a photo, not during initial page load. The startup loader has a bounded fallback and cannot remain visible indefinitely due to font loading.
- The photo is not uploaded when selected. It is uploaded only after the visitor presses Apply in the crop dialog.
- Drive stores one full original photo per greeting ID. The cropped image is only used locally in the browser and is never uploaded.
- Filename is based on the recipient/title, followed by a unique greeting ID and FULL.
- Re-uploading for the same greeting ID replaces the previous full photo.
- No greeting-card PNGs, cropped-photo files, or per-photo JSON/metadata files are created.

## Minimal storage

The clean Drive root contains only:

1. Original Photos — full original photo files.
2. GREETINGS_STATISTICS — one Google spreadsheet with a single Events sheet.

The statistics sheet stores only event ID, timestamp, event type, anonymous visitor ID, anonymous session ID, and a limited channel value. It does not store names, greeting messages, card design IDs, photo content, or individual photo records. Statistics include page views, estimated unique visitors/sessions, greeting output actions, photo selections/uploads/failures, shares, downloads, and shared-link visits.

## Full clean reset and deployment

Important: the setup function is destructive to this app's existing Drive data. It moves the existing app root and old statistics file to Google Drive Trash, then creates a fresh app root, photo folder, and statistics spreadsheet. It does not permanently empty Drive Trash.

1. Open the Google Apps Script project connected to the website's existing Web App deployment.
2. Back up the current Code.gs and Admin.html if a rollback copy is desired.
3. Replace Apps Script Code.gs with this repository's clean Code.gs.
4. Replace the Apps Script HTML file named exactly Admin with this repository's Admin.html.
5. Save the project.
6. Run setupChristmasDriveSystem() once. Approve Google Drive and Google Sheets access.
7. Copy the one-time admin password from the Apps Script execution log. It is not saved in plain text.
8. Run verifyChristmasDriveSystem() and confirm it passes.
9. In Deploy → Manage deployments, edit the existing Web App deployment and deploy a new version. Keep the same Web App URL if possible; the public site is already configured to use its existing endpoint.
10. Open https://greetings.ojilztag.com/ and complete the smoke tests below.
11. Open the deployed Web App URL with ?admin=1 and sign in with the one-time password.

## Clean-system verification

After `setupChristmasDriveSystem()`, run `verifyChristmasDriveSystem()`. It now checks all of the following before the setup is considered valid:

- The app Drive root contains exactly one `Original Photos` folder and one `GREETINGS_STATISTICS` spreadsheet.
- The Original Photos folder contains only supported image files named with the `FULL` suffix and the app's greeting-ID marker.
- The statistics spreadsheet contains exactly one `Events` sheet with the expected six columns.
- The admin password hash and salt are present.

The verification reports the number of stored original photos and direct links to the new app folders and spreadsheet. A successful static code check or mock test is not a substitute for running this verification in the connected Apps Script project.

## Required smoke tests

- Website loads and the startup loader disappears.
- All 50 designs are selectable and preview correctly.
- Photo selection opens the crop editor; cancel does not upload anything.
- Apply uploads one full original photo only.
- The photo filename uses the recipient/title.
- Drive contains no newly created crop, card PNG, or per-photo metadata files.
- Download and share work.
- Admin login works; statistics update after visits, greeting output, photo upload, download and share.
- Admin lists the uploaded full original photo and links to the private statistics sheet.

## Privacy and limits

- Keep the Drive root, photo folder, and statistics spreadsheet private.
- Visitor IDs are random first-party browser IDs; unique-person counts are estimates, not verified identities.
- Share completion is an approximate browser share result, not proof of message delivery.
- The public upload endpoint accepts user images; keep the 6 MB limit and monitor Apps Script executions for abuse.
- Existing old files are not permanently erased from Drive Trash by the setup. Review and empty Trash only after confirming the clean setup works.

## Publish source

GitHub Pages serves index.html, CNAME, and the logo. Apps Script backend deployment is separate and must be updated in the Apps Script project; merging GitHub code does not publish a new Apps Script version automatically.
