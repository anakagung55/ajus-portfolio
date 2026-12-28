# Agung Ajus — Portfolio

## Development

```sh
npm install
npm run dev
```

Portfolio copy, translations, links, capabilities, experience, certifications,
and CV settings live in [`src/data/profile.ts`](./src/data/profile.ts). Case
study content and categories live in [`src/data/projects.ts`](./src/data/projects.ts).
The dark/light theme preference is saved in browser local storage.

## Replaceable assets

Replace the portrait at `public/images/profile.jpg`. If it is missing, the
workspace shows an initials fallback.

Add project screenshots at these exact paths to replace their technical
previews:

- `public/images/sivera.jpg`
- `public/images/bluerock-operations.jpg`
- `public/images/skillselect-forecaster.jpg`
- `public/images/google-review-analytics.jpg`

CV downloads are configured in `src/data/profile.ts` and currently disabled
with `cvReady: false`. Add PDFs at:

- `public/cv/agung-ajus-data-fullstack-en.pdf`
- `public/cv/agung-ajus-data-fullstack-id.pdf`
- `public/cv/agung-ajus-it-m365-en.pdf`
- `public/cv/agung-ajus-it-m365-id.pdf`

Set `cvReady: true` after the PDFs are in place.

## Checks

```sh
npm run build
npm run lint
```
