# Christmas Greetings — full-photo-only Drive storage

This branch preserves all 50 greeting templates and the in-browser crop/design experience, but stores **only the full uploaded original photo** in Google Drive. Cropped previews and generated greeting-card images are never uploaded.

## Stored in Drive
- One full original image per creation, in **Original Photos**. The Drive filename includes the title (recipient name), a unique creation ID, and `FULL`. If the same creation uploads another photo, its previous full image is replaced.
- Anonymous activity JSON files in **Activity Logs**. These are necessary for aggregate admin statistics; they do not contain recipient/sender names or photo data.

No per-photo JSON record, crop image, or greeting-card PNG is created in Drive. Admin lists photo files directly from the private Original Photos folder.

## Admin statistics
Page views, estimated unique browsers, sessions, greeting creations (crop applied to the preview), successful full-photo uploads, upload failures, share attempts, share sheet completion, share cancellations, downloads, and visits from shared links.

Share completion means the browser share sheet returned successfully; it does not confirm delivery or that the recipient opened the message. Unique visitors are approximate browser IDs, not verified people.

## Apps Script setup
1. Open the Apps Script project connected to the deployed web app.
2. Replace `Code.gs` with this branch's `Code.gs`.
3. Add or replace the HTML file named `Admin` with this branch's `Admin.html`.
4. Save, then run `setupChristmasDriveSystem()` once and authorize Drive access. This sets up only the root, Original Photos, and Activity Logs folders. Old cropped/record/card folder properties are cleared; old folders/files are not automatically deleted.
5. Deploy → Manage deployments → Edit web app → **New version** → Deploy. Set **Execute as: Me** and **Who has access: Anyone** for the public upload endpoint.
6. Keep the web app URL matching `DRIVE_WEB_APP_URL` in `index.html`.
7. Open the deployed URL with `?health=1`; it should report `"setupConfigured":true` and all three folder checks as `true`.
8. Run `verifyChristmasDriveSystem()` from the editor.
9. Open the same web app URL with `?admin=1` and sign in using the one-time admin password from the setup execution log.

## Test
- Select a JPG/PNG/WebP under 6 MB: exactly one full photo is uploaded; the admin photo list shows its title/file name.
- Adjust and apply crop: crop affects only the greeting preview; no crop file is created in Drive.
- Download or share: the greeting image is generated in the browser and is not saved to Drive.
- Admin metrics update after refresh and show successful photo upload and share events.

## Privacy
Photos remain private in Drive. Analytics records random visitor/session identifiers and activity types only; it does not store photo contents, recipient/sender names, or message text.