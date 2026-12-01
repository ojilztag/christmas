# OJILZTAG.COM — Christmas Greeting Maker 2026
Complete setup guide for the public greeting-card website, Google Drive photo storage, Google Sheets master records, analytics and private Admin Dashboard.

## 1. Project files
- `index.html` — public greeting-card website (GitHub Pages).
- `Code.gs` — Google Apps Script backend (Drive + Sheets + Admin API).
- `Admin.html` — private Admin Dashboard page served by Apps Script.
- `ojilztag-christmas-logo.png` — original transparent logo used by the website.

Repository: https://github.com/ojilztag/christmas  
Public website: https://ojilztag.github.io/christmas/

## 2. What this system saves
When a visitor selects a photo, the original photo is sent to the private Google Drive folder. When the visitor confirms the crop using **Use This Photo**, the cropped photo is sent to Drive. Card details are written to the Google Sheets `Cards` master sheet. The final greeting-card PNG is generated in the browser and downloaded/shared by the visitor; it is NOT uploaded to Drive.

The master sheet stores card ID, date, selected design, recipient name, sender name, WhatsApp number, referral ID, Drive folder ID, original and cropped file IDs, original filename and crop position/zoom. Do not collect or retain a WhatsApp number unless the visitor has been clearly informed and has agreed.

## 3. Google Apps Script backend installation
1. Open https://script.google.com/ and create a new Apps Script project (or open the project already used by this website).
2. Open the repository file [Code.gs](https://github.com/ojilztag/christmas/blob/main/Code.gs).
3. Copy the ENTIRE file content and replace all content in Apps Script's `Code.gs`.
4. In Apps Script, click **+** next to Files → **HTML**. Name the file exactly `Admin` (not Admin.html).
5. Open [Admin.html](https://github.com/ojilztag/christmas/blob/main/Admin.html), copy the entire content and paste it into the Apps Script HTML file named `Admin`.
6. Save the project.
7. In the function selector, choose `setupChristmasAdmin` and press **Run**. Approve Google Sheets and Google Drive permissions.
8. Open **Execution log**. Copy the values labelled `DATABASE` and `ADMIN KEY`. Keep the Admin Key private. The setup function creates the spreadsheet, required tabs and the admin key. Running it again reuses the existing database and key.
9. The backend creates a private Drive root folder named `CHRISTMAS GREETINGS 2026`. Each visitor/card has a subfolder with original and cropped photos.

## 4. Deploy the backend
1. In Apps Script click **Deploy → Manage deployments**.
2. Edit the existing Web App deployment (pencil icon), or create a new deployment → **Web app**.
3. Set **Execute as: Me**.
4. Set **Who has access: Anyone** (required for anonymous website uploads and event tracking).
5. Choose **New version** and press **Deploy**.
6. Copy the Web App URL. It should be the same URL configured in the frontend constant `DRIVE_WEB_APP_URL` in `index.html`. If Google gives a different URL, update that constant in GitHub.
7. Keep the Admin Key private. Never put it in `index.html`, GitHub, or any public file.

Current configured Web App URL:
`https://script.google.com/macros/s/AKfycbwRvL8E3fDHj1xJyi_DYpvswlGF4mAhRZOhqYWmx3AchuUWOKS322IHgss0EjLLJ4MI/exec`

## 5. Open Admin Dashboard
Open this link in a browser:
https://script.google.com/macros/s/AKfycbwRvL8E3fDHj1xJyi_DYpvswlGF4mAhRZOhqYWmx3AchuUWOKS322IHgss0EjLLJ4MI/exec?admin=1

Enter the private `ADMIN KEY` copied from the Apps Script Execution log, then click **Open Dashboard**. The dashboard includes visitor metrics, card records, photo Drive links, top designs, referral performance, daily activity and recent events.

If the login page says the Admin file cannot be found, make sure the Apps Script HTML file is named exactly `Admin` and deploy a new version.

## 6. Publish / update the public website
GitHub Pages is configured from the repository's `main` branch. Edit and commit `index.html` to update the public site. Wait for Pages to rebuild, then refresh the website. On mobile, close and reopen the tab or clear the page cache if an older version remains.

Pages settings: https://github.com/ojilztag/christmas/settings/pages

## 7. Google Sheets tabs
- `Events` — page views, previews, downloads, share attempts, WhatsApp opens, crop and photo events.
- `Cards` — master card record and Drive file references.
- `Shares` — share attempts (not proof that the recipient received the message).
- `Referrals` — referral visits.
- `DesignStats` — design selection counts.
- `DailyStats` — reserved summary tab; dashboard currently derives daily metrics from Events.

## 8. Test checklist before launch
1. Open the public site on a phone.
2. Select a small test photo (under 8 MB). Confirm a card subfolder and `_ORIGINAL` file appear in Drive.
3. Adjust the crop and press **Use This Photo**. Confirm `_CROPPED.jpg` appears in the same folder.
4. Change recipient and sender names and WhatsApp number; check the `Cards` sheet after photo crop/metadata sync.
5. Download a card. Confirm the PNG downloads to the visitor's device and is not added to Drive.
6. Open the Admin Dashboard and verify the card record and private photo links.
7. Test a referral link by adding `?ref=TEST01` to the public website URL and check the Referrals sheet/dashboard.

## 9. Important limitations and privacy
- Browser requests currently use `no-cors`; the frontend cannot read the Apps Script response and therefore cannot confirm from the page that Drive saved a file. Verify in Drive or Apps Script → Executions.
- Share and WhatsApp metrics record attempts/open events only. They cannot confirm that a user actually pressed Send or that a recipient received the card.
- Admin Dashboard access depends on the secret Admin Key. Keep it confidential and restrict access to trusted administrators.
- The Web App is public for uploads. Before a wide public launch, add stronger anti-abuse controls such as CAPTCHA, per-session/IP rate limits and stricter file validation. The current daily limit is a basic safeguard, not complete abuse protection.
- The site stores personal data including names and, if entered, WhatsApp numbers, plus personal photographs. Publish a clear privacy notice, obtain consent, state retention/deletion rules, restrict Drive/Sheet access, and delete data when no longer needed.
- Do not make the Drive root folder or individual photo folders public. Admin photo links are intended for signed-in authorised Drive users only.

## 10. Quick links
- Public website: https://ojilztag.github.io/christmas/
- GitHub repository: https://github.com/ojilztag/christmas
- Apps Script: https://script.google.com/
- GitHub Pages settings: https://github.com/ojilztag/christmas/settings/pages
- Admin Dashboard: use the Web App URL above with `?admin=1` appended.
