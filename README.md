# OJILZTAG.COM — Christmas Greetings 2026

## Live project
- Website: https://greetings.ojilztag.com
- Repository: https://github.com/ojilztag/greetings.ojilztag.com
- Apps Script Web App: https://script.google.com/macros/s/AKfycbwRvL8E3fDHj1xJyi_DYpvswlGF4mAhRZOhqYWmx3AchuUWOKS322IHgss0EjLLJ4MI/exec
- Admin dashboard: append `?admin=1` to the Apps Script Web App URL.

## Consistent frame and responsive layout
- All 50 card templates use one 1200 × 1600 portrait canvas (3:4) and a shared frame specification.
- Photo frames share the same width, height and placement across every template; only the decorative mask and colour treatment differ.
- Poster outer/inner border geometry and the message panel use shared coordinates to keep margins and spacing consistent.
- Preview canvas, template thumbnails and the crop editor use the same 3:4 ratio.
- Tablet and mobile layouts use a consistent spacing scale and a single-column layout below 900px.

## Public greeting experience
- Responsive mobile-first English + Malayalam greeting creator.
- Premium forest-green and warm-gold identity with high-contrast controls and Malayalam typography.
- 50 uniquely named greeting-card templates with stable internal IDs, 50 unique colour palettes and 50 distinct photo-frame silhouettes. Every design keeps its own artwork and visual character while sharing one measured 1200 × 1600 (3:4) canvas, photo-frame bounding box, safe margins and message area.
- The 50 official display names are: Royal Nativity, Winter Snow, Bethlehem Night, Poinsettia Red, Nordic Evergreen, Candy Christmas, Kerala Festive, Cathedral Window, Rustic Christmas, Starlight Luxe, Holy Night Nativity, Christmas Chapel, Evergreen Palace, Wreath & Ribbon, Candlelight Blessing, Angelic Snowfall, Holly Berry Classic, Golden Ornament, Snow Village Story, Bells of Joy, Moonlit Cathedral, Ruby Glass, Frosted Pine, Golden Hour, Lavender Noel, Arctic Rose, Copperfield Christmas, Holy Winter, Pearl Night, Mistletoe Manor, Santorini Noel, Rosewood Elegance, Everfrost Palace, Star Crown, Gingerbread Lane, Winterberry, Crystal Radiance, Ember Glow, Celestial Christmas, Royal Ivy, Aurora Glow, Cranberry Velvet, Sapphire Celebration, Blush Champagne, Golden Citrus, Winter Meadow, Orchid Dream, Coral Celebration, Glacier Lights and Champagne Royale.
- The 50-card chooser shows each design's colour mood and a short English + Malayalam concept. Selecting a design updates the preview and analytics without changing its stable ID.
- Preview, photo cropper and thumbnails use the same 3:4 proportion. Photo borders, decorative elements, text blocks and footer are kept in separate safe zones so the frame does not cover text.
- Malayalam typefaces include Noto Sans Malayalam, Noto Serif Malayalam, Manjari, Gayathri and Anek Malayalam; the card applies a font pairing per template.
- Portrait 3:4 canvas retains OJILZTAG.COM identity.
- Photo upload opens the crop editor immediately; square crop, drag-to-position, zoom in/out and reset.
- 100 ready-made English greeting messages, plus an editable custom message field that supports English and Malayalam.
- Live preview, full-resolution PNG download, native image sharing where supported, direct WhatsApp chat opening, and copyable website link.
- Christmas bells start only when the visitor explicitly presses the music control; sound never starts from an unrelated tap.
- A lightweight bilingual loading screen waits for the initial font set and first card render, then fades away smoothly.
- Long messages use grapheme-aware wrapping and a responsive text-fit routine to avoid clipping, including Malayalam text.
- Public review, referral and Gift Box campaign UI has been removed.

## Photo storage and privacy
- Original and adjusted photos are sent to the connected Apps Script endpoint and stored in the private Google Drive folder created by the backend.
- The final greeting PNG is rendered in the visitor's browser and is not uploaded by the website.
- Keep Drive folders and the admin spreadsheet private. Only the account owner and explicitly authorised administrators should have access.
- Public pages do not display private photo URLs. Obtain visitor consent before photo upload and establish retention/deletion rules.
- The browser uses a no-cors upload request, so it cannot independently verify that Drive saved the file. Check Apps Script Executions and the private Drive folder if verification is needed.
- The public photo-upload endpoint accepts visitor uploads. Before broad promotion, add stronger abuse protection (CAPTCHA, quotas and monitoring).

## Sharing behaviour
- Share Greeting sends the PNG and message through the device share sheet when image sharing is supported.
- If image sharing is unavailable, the PNG is downloaded so the visitor can attach it manually.
- WhatsApp to Number downloads the PNG and opens the selected chat with a greeting message. The visitor must attach the downloaded image in that chat before sending.
- Copy Greeting Website Link copies the public card-maker URL so friends and family can create their own greeting.

## Admin backend
The existing Apps Script backend collects page visits, downloads, share attempts, WhatsApp opens, photo upload events and card metadata. The private dashboard displays summary metrics, photo records, daily activity and recent events.

### Update the Apps Script admin page
The Apps Script project is separate from GitHub Pages. To update its admin dashboard:
1. Open the connected Apps Script project.
2. Replace the HTML file named exactly `Admin` with this repository's `Admin.html`.
3. Save and deploy a new Web App version.
4. Open the Admin URL with `?admin=1` and sign in using the private key returned by `setupChristmasAdmin()`.
5. Keep the admin key and Drive database private.

## Deployment
GitHub Pages serves the public `index.html` and logo asset. Commit changes to the default branch and allow GitHub Pages to publish. The Apps Script backend and its deployment version are managed separately.
