# OJILZTAG Greetings — Complete Clean Rebuild

Website: https://greetings.ojilztag.com/  
Repository: https://github.com/ojilztag/greetings.ojilztag.com

## What is retained

- Existing website identity, logo, CNAME and all 50 greeting designs.
- 1200 × 1600 portrait greeting canvas.
- Recipient/sender/message fields, photo crop dialog, preview, PNG download and native device sharing.
- Existing photo editor is lazy-loaded only when a photo is selected. The startup loader has a six-second failsafe.
- Cropped photo and greeting-card output stay in the browser. Only the full original photo is uploaded to Drive after Apply.

## New backend

- `Code.gs`: new backend, Drive reset/initialization, schema verification, photo MIME/signature checks, upload throttling, event analytics, admin login throttling, session expiry and password change.
- `Admin.html`: private dashboard, statistics, original-photo listing, storage links and password change.
- `index.html`: website frontend; must point to the newly deployed Apps Script Web App URL.
- `README.md`: this deployment and test guide.

## Important: reset is destructive to the app's existing data

The reset moves the previous app-owned root and spreadsheet to Google Drive Trash, then creates a new root, Original Photos folder and a new statistics spreadsheet. It does not permanently empty Drive Trash. It also clears Script Properties in this dedicated Apps Script project. Do not run it in a project shared with other applications.

Before running reset, download a backup of any old photos/statistics you may need. Do not empty Drive Trash until the new system has passed all tests.

## Deployment — do these steps in order

1. Open the existing Google Apps Script project connected to the current Greetings Web App.
2. Make a backup copy of the old `Code.gs` and `Admin.html` outside the live project.
3. Replace the Apps Script `Code.gs` with the repository's new `Code.gs`.
4. Replace the HTML file named exactly `Admin` with the repository's `Admin.html`. Do not name it `Admin.html` inside the Apps Script editor; its file name there is `Admin`.
5. Save the project.
6. Run `setupGreetingsSystem()` exactly once. Approve the requested Google Drive and Sheets permissions.
7. Open Executions / Logs and copy the one-time admin password. Store it safely; the script stores only a salted hash.
8. Run `verifyGreetingsSystem()`. It must complete without throwing and report all checks true.
9. Deploy → Manage deployments → Edit the existing Web App → select New version → Deploy. Keep the deployment URL if Google allows it.
10. If the deployment URL changes, update `DRIVE_WEB_APP_URL` in `index.html` to the new `/exec` URL, commit that change and wait for GitHub Pages to publish.
11. Open `https://greetings.ojilztag.com/` and complete every test below.
12. Open the Web App URL with `?admin=1`, sign in with the one-time password and immediately change it in the Admin dashboard.

## Required live tests

- Website opens on mobile and desktop; loader disappears even if a remote font/editor resource fails.
- All 50 template choices render and can be selected.
- For every design, select a portrait photo and a landscape photo; confirm the correct silhouette, crop, face position, preview and downloaded PNG.
- Crop editor supports drag, zoom, reset, apply and cancel.
- Cancel does not upload. Apply uploads one original photo only.
- Upload accepts valid JPG/PNG/WebP under 6 MB and rejects unsupported/oversized files.
- Re-uploading the same greeting ID replaces its previous original.
- Download PNG and native share work on supported browsers.
- Admin sign-in, password change, sign-out and session expiry work.
- Dashboard statistics update; Drive root contains only Original Photos and the statistics spreadsheet.
- Confirm no cropped images or greeting-card PNGs are stored in Drive.

## Important limitations / honest verification status

A GitHub Pages success only publishes the static website; it does not deploy Apps Script. The backend is not live until the Apps Script project has been saved, authorized, initialized and deployed by its owner. This repository change has not itself authorized or executed Google Drive/Sheets in your account. The live test checklist is required before calling the system production-verified.

The frontend's current 50 frame definitions share a common photo region and use individual frame silhouettes. A full visual acceptance test must check each design because code review alone cannot confirm face composition for every uploaded photo.
