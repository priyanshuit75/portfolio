# Priyanshu Kumar — Game Developer Portfolio

A fast, zero-dependency static portfolio built around your Unreal Engine 5.7 prototypes on [itch.io](https://priyanshu9003.itch.io/).

## Featured Games
- **DeadSpan** — First-person zombie survival shooter (Windows · UE 5.7)
- **City Rush** — 3D three-lane endless runner (Android · UE 5.7 Blueprints)
- **SkyTrek 2D** — Vertical endless platformer with tilt controls (Android · UE 5.7)
- **Pier Hopper** — Timed stylized 3D platformer (Windows · UE 5.7)

## Other Work
- **3D Campus Tour and Smart Wayfinder** — Final-year 4-person team web app (Blender, React, Three.js, Firebase)

## Files
- `index.html` — Page structure, hero showcase, gallery, other work, skills, tools, about, detail modal, and screenshot lightbox.
- `styles.css` — Theme and responsive layout (`#0f1226`, `#1a1d31`, `#ffb703`).
- `games.js` — Single data file for your bio, social links, games, other work, controls, screenshots, trailers, skills, and tools.
- `script.js` — Interactive showcase carousel, filtering, detail modal tabs, lazy YouTube embeds, screenshot lightbox, copy buttons, and Blueprint background canvas.

## How to Preview Locally
Double-click `index.html` to open it directly in any browser — no Node.js or build step required.

## How to Customize
Open `games.js` to:
1. Add your **LinkedIn**, **GitHub**, or **YouTube** links under `profile.socials` (empty entries stay hidden).
2. Add the live web app URL or your team contribution under `otherWork[0]`.
3. Add new games by appending another object to the `games` array.

## Free Hosting Options
- **GitHub Pages** — Push this folder to a repo and enable Pages in Settings.
- **Netlify / Vercel** — Drag and drop this folder straight into Netlify Drop or import from GitHub.
