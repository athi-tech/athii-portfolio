# ATHI — Personal Portfolio Website
A responsive, single-page personal portfolio website for **Athipathi Murugesan**, an aspiring software developer and B.Tech Artificial Intelligence & Data Science student at V.S.B Engineering College. Designed with a cinematic forest and golden-hour wilderness aesthetic using pure HTML, CSS, and vanilla JavaScript.
## Features
- **Nature-Inspired Visual Theme** — Deep forest green, mossy pine, warm parchment cream, and golden-amber accents paired with `Cormorant Garamond` and `Plus Jakarta Sans` typography (loaded via Google Fonts).
- **Atmospheric Hero Section** — Full-screen forest backdrop (`forest-sunlight.webp`) with layered gradient vignette, breathing sunlight glow, drifting dust motes, floating leaves, valley mist, swaying grass blades, gliding bird silhouettes, and subtle desktop pointer parallax (`--breeze-x` / `--breeze-y`).
- **Sticky Navigation & Scroll Tracking** — Transparent fixed navbar that transitions to a frosted glass bar on scroll, active section highlighting, and a top scroll-progress indicator.
- **Scroll-Reveal Animations** — Smooth section entrances powered by `IntersectionObserver` with staggered reveal delays.
- **Tactile Touch & Click Ripples** — Dewdrop ripple feedback on interactive cards and buttons.
- **About Section** — Arched profile photo frame, Education card, LinkedIn profile link, bio, Skills & Focus grid (C, Python, Web Development), and Achievements highlight (2nd Place – Overall Code Galatta).
- **Projects Section** — Featured project card (`ATHI – Personal Portfolio Website`) with preview image, feature highlights, and tech tags, plus an upcoming section featuring **StudyMate AI**.
- **Contact Section** — Email card with one-click **Copy** button (Clipboard API with `execCommand` fallback and status feedback) and a direct **Send Email** (`mailto:`) action.
- **Responsive & Accessible** — Adapts smoothly across desktop, tablet (`900px`, `768px`), and mobile (`480px`) viewports, and respects `prefers-reduced-motion: reduce`.
## Tech Stack
- **HTML5** — Semantic markup and inline SVG icons
- **CSS3** — Custom properties, CSS Grid/Flexbox, keyframe animations, `backdrop-filter`, and responsive media queries
- **JavaScript (ES6+)** — Vanilla DOM interactions, `IntersectionObserver`, `requestAnimationFrame` scroll/pointer handling, and Clipboard API
- **No build step or external JS dependencies required**
## Project Structure
```text
athi-portfolio/
├── index.html                  # Main single-page portfolio markup
├── style.css                   # Theme palette, layout, animations, and responsive rules
├── script.js                   # Scroll effects, ambient hero particles, ripples, and email copy
├── assets/
│   └── images/
│       ├── forest-sunlight.webp # Hero background image
│       ├── profile.jpg          # Profile photo in the About section
│       ├── arthur-morgan.jpeg   # Project 01 preview image
│       ├── Arthur Morgan 🐎.jpeg # Unreferenced source asset
│       └── Sunlight.jpeg        # Unreferenced source asset
└── README.md
```
## Getting Started
Because this is a static website with no build step, you can run it directly in any modern browser.
### Option 1: Open directly
Open `index.html` in your web browser.
