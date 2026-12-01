# Christmas Magic 2026 — OJILZTAG.COM

Public Christmas greeting creator: JKJ CREATIONS-inspired square photo crop (drag / zoom / reset), original + square + greeting image files, Emerald / Crimson / Gold themes, animated snowfall, generated Christmas bells, and WhatsApp sharing with a create-your-own link. No visitor login is required.

## Google Drive setup
1. Open https://script.google.com/ and create a new Apps Script project.
2. Paste the contents of this repository's Code.gs into the project and save.
3. Choose Deploy → New deployment → Web app.
4. Set Execute as: Me; Who has access: Anyone. Deploy and authorize Drive access.
5. Copy the Web App URL ending in /exec.
6. In index.html, replace PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE in DRIVE_WEB_APP_URL with that URL, then commit the update to GitHub.
7. The first upload creates a private Drive folder named CHRISTMAS GREETINGS 2026. Each creation has its own folder with ORIGINAL, SQUARE, GREETING and RECORD files.

## Privacy and operational notes
- Do not make the Drive folder public or enable Anyone-with-the-link access.
- The Apps Script endpoint is public because visitors do not log in. It has file-size checks and a basic daily cap, but a public campaign should add CAPTCHA / stronger abuse protection and monitor quotas.
- The browser sends a no-CORS request; it cannot read the Apps Script response. The page says the upload was sent, not independently verified. Check Drive to confirm receipt.
- Original photos are retained. Publish a privacy/consent notice and retention/deletion policy before inviting public uploads.
- Visitors share the greeting message and create-your-own link, not the original or square photo.
- Christmas bell tones are synthesized in-browser; visitors must tap Play because browsers block autoplay.

## Current activation status
Website and Apps Script source are committed. Google Drive saving is not active until the Apps Script Web App is deployed and its URL is added to index.html.