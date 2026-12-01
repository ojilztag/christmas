# Christmas Greetings Website — Redesign Backup

- Backup created: 2026-12-01
- Repository: https://github.com/ojilztag/christmas
- Source file: `index.html`
- Backup file: `backups/index-2026-12-01-before-redesign.html`
- Working branch: `christmas-redesign-2026-12-01`

This is the complete pre-redesign HTML snapshot. Keep it unchanged as the rollback reference. New development should be made on the working branch and checked before merging into the published branch.

## Approved redesign scope
- 20 distinct Christmas card art directions with varied photo-frame shapes and consistent photo prominence.
- Premium serif/sans typography, 1200×1600 card output, original OJILZTAG logo preserved at the bottom.
- Photo crop editor with zoom, reset, cancel, and apply controls.
- Optional recipient and sender names.
- Christmas, New Year 2027, and combined greeting categories.
- English, Malayalam, and natural English–Malayalam bilingual message styles.
- Personalized card text and fuller WhatsApp greeting text.
- Website link included in share messages so recipients can create and forward their own greetings.
- Mobile-first responsive layout and accessible controls.

## Technical note
WhatsApp click-to-chat pre-fills text and a website link; it cannot attach an image automatically. Where supported, native Web Share can share the card image together with the message. Otherwise the image must be attached by the sender after it is downloaded.

## Implementation status (2026-12-01)

- Added optional recipient and sender names to the editor and card preview.
- Added Christmas, New Year 2027, and combined greeting categories.
- Added Warm & Personal, Christian Blessings, Family & Friends, and Professional message styles.
- Added English, Malayalam, and English–Malayalam message variants.
- WhatsApp message now carries the full seasonal greeting, optional names, OJILZTAG.COM branding, and the website URL for onward sharing.
- Native share includes the card image and full message when the browser supports file sharing; WhatsApp click-to-chat pre-fills text and link, while the image must be attached manually.
- Added twenty template-specific portrait frame geometries while retaining a prominent portrait photo area.
- Kept the crop modal controls and original logo placement.

The working branch is intentionally separate from the live default branch until the mobile layout and card rendering are visually reviewed.
