# Agung Ajus — Operational Dossier

Editorial portfolio and lightweight CMS built with Vite, React, TypeScript,
React Router, and Supabase.

## Development

```sh
npm install
npm run dev
```

The app reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Vite
environment. Without those values, portfolio content and public form
submissions use browser-local fallback data. Admin sign-in and Storage uploads
require a configured Supabase project.

## Supabase

The client expects the existing `projects`, `resumes`, `endorsements`, and
`messages` tables, the `increment_resume_download(target_slug)` RPC, and public
read Storage buckets named `cv-files` and `project-media`. Public endorsement
and contact forms insert only; admin access uses Supabase password
authentication.

Use `/admin` to review messages and recommendations, manage resume PDFs, and
edit case studies.

## Content and deployment

Portfolio copy and bilingual interface strings are in `src/data/siteConfig.ts`.
Local projects and CV slots are in `src/data/fallbackData.ts`; they are used
only when remote data is unavailable. Place the profile image at
`public/images/profile.jpg`. Upload CV PDFs through the admin dashboard.

`vercel.json` and `public/_redirects` enable client-side route refreshes on
Vercel and Cloudflare Pages.

## Checks

```sh
npm run build
npm run lint
```
