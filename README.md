# Hallow

The website for the Hallow family of Windows apps: https://dom428.github.io/hallow/
(moving to https://apps.hallowservices.com later - every link on the site is relative, so it works on both).

A static page - no framework, no build step needed to serve it, no external fonts, CDNs, trackers or analytics.

- `index.html` - the page: a hero with **Get Hallow Setup** and a window that turns through three screenshots (Hub,
  Keys, Tasks), why Hallow, the featured apps (Hub, Keys, Mixer, Clips), all the apps (category tabs + search, a card per
  app), the Hallow phone apps (not public yet - installed through Hallow Hub for Android from your own PC), install in three steps, and a footer with links to each category. The cards are in the
  HTML, so the page works without JavaScript.
- `css/site.css` - the calm Hallow look (Hallow Hub's colours, orange accent `#F07820`): dark by default, light when the
  system asks for it, plus a toggle in the top bar and the footer (remembered on this device). The `?v=7` on the CSS and JS
  links makes browsers fetch the new files - bump it when either changes.
- `js/site.js` - the hero screenshots (turn every 6 s until one is picked; still with reduced motion), tabs, search (`/` focuses it), the app details dialog (`#/<app>` links, e.g. `#/mixer`), swapping
  screenshots to their light versions, and an optional version check against the GitHub API when an app is opened
  (`/repos/Dom428/<repo>/releases/latest`, no token, cached for an hour; when GitHub doesn't answer or rate-limits,
  the version from the data file stays).
- `data/apps.json` - every app: name, repo, version and date of its latest release, category, tagline, features,
  what's new, download link, screenshots with alt text.
- `img/icons/` - each app's own icon as a 96 px PNG. `img/shots/` - WebP (or PNG) screenshots for the details dialog and featured row (`<app>-0.webp` first,
  `<app>-0-light.webp` its light version). `img/thumbs/` - the card pictures: 640x400 WebP frames with the app window in them
  (`<app>.webp`, `<app>-light.webp`), made from `img/shots/` (PNG for Hallow NAS, Hallow Printer, Hallow Messages and Hallow Calculator).

## Downloads

Every Download button points at the app's latest GitHub release, so the site never needs a change for a new version:
`https://github.com/Dom428/<repo>/releases/latest/download/Hallow.<App>.zip` (the asset name has no version in it).
Hallow Shield's assets carry the version in their names, so its button opens `releases/latest`. Hallow Keys for
Android isn't public yet ("Coming soon to download"). No installer is stored in this repo.

## Screenshots

Screenshots come from the apps' own snapshot / test modes. Before adding one, look at it: no real
user names, paths, IPs, e-mails, device or PC names, game libraries or account details.

## Check

`.github/workflows/check.yml` checks on every push that every local file the page and `data/apps.json` point to exists.
