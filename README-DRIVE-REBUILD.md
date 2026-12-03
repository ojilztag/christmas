# Christmas Greetings — Drive-only upload rebuild

This branch replaces the photo-storage/admin workflow while preserving the existing greeting templates.

## Included
- Full original image in **Original Photos**.
- Applied crop in **Cropped Photos**.
- Minimal JSON upload record in **Upload Records** (optional recipient/sender name, design, file IDs and verification times).
- Activity JSON in **Activity Logs** for page views, anonymous visitor/session IDs, downloads, share-sheet events, and confirmed photo-upload stages.
- Admin lifetime metrics: page views, estimated unique browsers, sessions, downloads, share attempts/completions, photo selections, original/crop upload confirmations, failures, and card previews.
- Mobile-first analytics KPI grid; activity and upload rows become stacked, labelled cards on narrow screens.
- Share links include `ref=share` so visits arriving from a shared greeting can be attributed.
- Greeting card PNG in **Greeting Cards** when downloaded/shared.
- Small upload spinner; photo-ready status only after Drive file-ID acknowledgement.
- Hidden admin page at Apps Script web app URL + `?admin=1`; no public admin button.
- Admin password generated once; short-lived server-side session token.
- No Google Sheets dependency.

## Apps Script setup
1. Open the existing Christmas Apps Script project.
2. Replace `Code.gs` with this branch's `Code.gs`.
3. Add an HTML file named `Admin` and paste this branch's `Admin.html`.
4. Save.
5. Run `setupChristmasDriveSystem` once and authorize Drive access.
6. Open the run's execution log and copy the one-time admin password. It is printed once and not stored in plain text.
7. Deploy → Manage deployments → Edit web app → **New version** → Deploy. Set **Execute as: Me** and **Who has access: Anyone** for the public upload endpoint.
8. Keep the web app URL matching `DRIVE_WEB_APP_URL` in `index.html`. If the deployment URL changes, update that constant.
9. Open the deployed web app URL with `?health=1`. It must return JSON with `"setupConfigured":true` and all six folder checks set to `true`. This health response reveals no Drive IDs or folder URLs.
10. In the Apps Script editor, run `verifyChristmasDriveSystem()` and confirm it completes without an error. This checks that the script project behind the deployment can access each stored Drive folder.
11. Open the same deployed URL with `?admin=1` and sign in.

## Privacy
Drive photos remain private; this backend does not change sharing permissions. Drive links open for the Drive owner/admin. Activity records distinguish share attempts from the share sheet returning successfully; they do not prove a message was sent, which app was selected, or that a recipient received it. A random first-party browser ID estimates unique visitors; clearing browser storage or using another browser/device can count the same person again. Analytics events do not store recipient/sender names.

## Test
- Select a JPG/PNG/WebP under 6 MB: spinner appears; original appears in Original Photos and server returns its file ID.
- Apply crop: cropped file appears in Cropped Photos and server returns its file ID.
- Photo-ready appears only after both uploads are confirmed.
- Admin page shows record and Drive links.
- Download/share saves the card where possible and records the activity.
