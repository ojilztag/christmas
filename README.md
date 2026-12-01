# OJILZTAG.COM — Christmas Greeting Maker 2026

## Live project
- Website: https://ojilztag.github.io/christmas/
- Repository: https://github.com/ojilztag/christmas
- Apps Script Web App: https://script.google.com/macros/s/AKfycbwRvL8E3fDHj1xJyi_DYpvswlGF4mAhRZOhqYWmx3AchuUWOKS322IHgss0EjLLJ4MI/exec
- Admin: append `?admin=1` to the Web App URL.

## Features
- 10 greeting-card designs, 15 universal Christmas messages, 3:4 portrait PNG preview/download/share.
- Photo upload with crop, drag, zoom and reset.
- Original and cropped photos stored in private Google Drive. Final greeting PNG is generated in the browser and is not uploaded.
- Each browser/device receives a personal referral code stored in local storage. Share the personal referral link to invite others.
- Referral visits count unique browser identifiers per referral code; reloads from the same browser are deduplicated.
- 10 unique referral visitors makes a referrer eligible for one Gift Box, subject to administrator verification. This is a campaign setting in the current backend; it is not automatic fulfilment.
- Visitors can submit a star rating and review. Reviews remain pending until an administrator approves them.
- Admin dashboard includes visitor analytics, photo records, referral performance, Gift Box eligibility and review moderation.

## Important referral and reward notes
A referral code is generated per browser/device, not verified human identity. Clearing browser storage or using another device can create another code/visitor identifier. The current deduplication is a practical baseline, not fraud-proof identity verification. Admin should verify unusual traffic and eligibility before approving a Gift Box. Referral visits mean a unique browser identifier visited the referral URL; they do not prove a completed card creation or share.

## Apps Script installation / update
1. Open the Apps Script project connected to the current Web App.
2. Replace the complete `Code.gs` content with the repository's current [Code.gs](https://github.com/ojilztag/christmas/blob/main/Code.gs).
3. Open the Apps Script HTML file named exactly `Admin` and replace it with the repository's current [Admin.html](https://github.com/ojilztag/christmas/blob/main/Admin.html).
4. Save. Run `setupChristmasAdmin()` once from the editor and authorize Google Sheets / Drive access. This creates any newly added `Reviews` and `Rewards` sheets while retaining the existing database and Admin Key.
5. Choose Deploy → Manage deployments → Edit the Web App deployment → select **New version** → Deploy. Keep **Execute as Me** and **Anyone** access as previously configured.
6. The deployed Web App URL must match `DRIVE_WEB_APP_URL` in `index.html`. If the URL changes, update the constant in GitHub.
7. The public site is served by GitHub Pages from `main`; commits to `index.html` publish the site after Pages rebuilds.

## Admin use
- Open the Admin URL and enter the private Admin Key from Apps Script → Project Settings → Script Properties (or the original setup execution log).
- Review moderation: approve or reject submitted reviews.
- Referral rewards: visitors become eligible at 10 unique referral visitors. Admin can set status to Approved or Gift Sent. The backend will not approve a reward below the threshold.
- Keep the Admin Key private. Never place it in public website code.

## Google Sheets tabs
- `Events`: page views, card previews, downloads, share attempts, WhatsApp opens and other activity.
- `Cards`: card metadata and private Drive photo file IDs.
- `Shares`: share attempts, not confirmed deliveries.
- `Referrals`: unique visitor records for each referral code.
- `DesignStats`: design selections.
- `DailyStats`: reserved summary tab.
- `Reviews`: submitted reviews and moderation status.
- `Rewards`: reward approval / fulfilment status.

## Privacy, limitations and launch checklist
- Browser event tracking records share/download attempts only; it cannot prove a WhatsApp message was sent or delivered.
- WhatsApp image sharing depends on browser/device support. Where direct image sharing is unavailable, the user downloads the PNG and attaches it in WhatsApp.
- Frontend photo upload requests use `no-cors`; the browser cannot confirm Drive save success. Verify the Drive folder or Apps Script Executions.
- Keep Drive photo folders private and limit spreadsheet access to authorised administrators.
- Publish a clear privacy notice, obtain consent for photos and contact details, define retention/deletion rules, and avoid collecting unnecessary personal data.
- Public upload endpoints need additional production hardening (CAPTCHA, stronger rate limiting, abuse monitoring and data-retention controls) before large-scale promotion.
- Test photo upload, crop save, metadata rows, download/share, referral tracking, review submission, admin approval and reward status after redeployment.

## Useful links
- [Public website](https://ojilztag.github.io/christmas/)
- [GitHub repository](https://github.com/ojilztag/christmas)
- [Apps Script](https://script.google.com/)
- [GitHub Pages settings](https://github.com/ojilztag/christmas/settings/pages)
