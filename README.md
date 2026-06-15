# I Am — Daily Affirmations Clone

A mobile-first Progressive Web App (PWA) for daily affirmations, built for the 8xengineer contest.

## Features

- **Onboarding quiz** — personalized by name, goals, and reminder preferences
- **Full-screen swipeable cards** — swipe right to love, swipe left to skip
- **6 affirmation categories** — Confidence, Success, Love, Health, Gratitude, Inner Peace
- **Favorites & collections** — save affirmations and review them anytime
- **Streak tracker** — calendar heatmap showing daily engagement
- **Daily reminder push notifications** — scheduled via Web Push / Service Worker
- **Themes** — 5 beautiful color themes
- **PWA support** — installable on mobile, works offline
- **Share / copy** — share affirmations with friends

## Tech Stack

- HTML5
- CSS3 (custom properties, gradients, animations)
- Vanilla JavaScript (no framework)
- Service Worker / Web App Manifest
- LocalStorage for persistence

## Getting Started

Open `index.html` in a modern browser, or serve the folder with any static server:

```bash
cd affirmations-app
python3 -m http.server 8000
```

Then visit `http://localhost:8000` on your phone or desktop.

## Project Structure

```
affirmations-app/
├── index.html
├── css/style.css
├── js/app.js
├── manifest.json
├── sw.js
├── icons/
└── README.md
```

## Contest Note

This is a prototype focusing on the core scoring areas: card design quality, personalization logic, and notification UX.
