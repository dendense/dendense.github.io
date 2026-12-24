# Denslab

Website for Denslab: websites, graphic design, product design, data automation, AI filmmaking and AI influencers for small businesses (UMKM). Live at https://dendense.github.io.

Built with Vite, React and Tailwind CSS v4, with a button from [Dens-UI](https://dendense.github.io/dens-ui). English by default, with an Indonesian switch.

## Develop

```bash
npm install
npm run dev
```

## Pages

| URL | File |
|---|---|
| `/` | `src/pages/home.tsx`; the lanyard in the middle is `src/pages/lanyard.tsx` (movement) and `src/lanyard/` (3D drawing and textures) |
| `/projects/` | `src/pages/projects.tsx`; entries and screenshots are in `src/projects/` |
| `/vision/` | `src/pages/vision.tsx`; the Instagram posts it shows are listed in `src/vision/posts.ts` |
| `/services/` | `src/pages/services.tsx` |
| `/contact/` | `src/pages/contact.tsx` |

Each page has its own HTML file, listed in `vite.config.ts`, so there is no client router.

## Configure

Edit `src/config.ts`:

- `FORM_URL`: the Google Form share link for booking. While empty, booking goes through email.
- `SERVICE_FIELD_ID`: optional `entry.123456` id of the form's "service" question, so each button pre-fills the chosen service.
- `CITY`: the city for in-person meetings. While empty, the site mentions online work only.

Copy lives in `src/i18n.tsx` (English and Indonesian). Example work is drawn in `src/sections/mockups.tsx`; it is fictional and labelled so, to be replaced with real work when it exists.

The site uses three colours (`--paper`, `--ink`, `--sun`), set at the top of `src/index.css`.

## Deploy

Pushing to `master` runs `.github/workflows/deploy.yml`, which builds the site and publishes `dist/` to GitHub Pages. In the repository settings, Pages → Source must be set to **GitHub Actions**.
