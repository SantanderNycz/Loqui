# Fonts

Loqui uses **Orkney** for display/logo and **Poppins** for body text.

## Poppins

Loaded automatically by `next/font/google` (self-hosted at build time). Nothing
to do here.

## Orkney (add these files)

Orkney is **not** on Google Fonts, so it is loaded via `@font-face` from this
folder (see `src/app/globals.css`). Drop these files here:

- `Orkney-Regular.woff2`
- `Orkney-Medium.woff2`
- `Orkney-Bold.woff2`

Orkney is free for personal and commercial use. Download it (e.g. from the
designer's page / a reputable foundry), convert to `.woff2` if needed, and
place the files above in `public/fonts/`.

**Until the files are added**, the display font gracefully falls back to
Poppins and then a geometric system sans — the app looks correct, just not in
Orkney. No build step depends on these files being present.
