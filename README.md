# 💧 Village Water Point Status Dashboard

A responsive, single-page dashboard built for a **Panchayat Office** to monitor the real-time status (Working / Broken) of rural water points — hand pumps, public taps, and water tanks — across village habitations. Built entirely with **HTML5, CSS3, and Vanilla JavaScript**, with no backend or framework dependencies.

---

## 📖 Project Overview

Rural water infrastructure (hand pumps, public taps, water tanks) frequently breaks down, and Panchayat offices often lack a simple, visual way to track which water points need urgent repair. This project solves that problem with a lightweight, static dashboard that:

- Loads water point survey data from a local JSON file (`data.json`)
- Displays key statistics at a glance (total, working, broken, longest outage)
- Lists every water point in a sortable, searchable, filterable table
- Automatically calculates how many days a broken water point has been out of service
- Plots every water point on an interactive OpenStreetMap-powered map using Leaflet.js
- Requires **no server, no database, and no build tools** — just open `index.html` in a browser

---

## ✨ Features

- **Gradient header** with live current date and responsive hamburger navigation
- **Four summary statistic cards**: Total Water Points, Working, Broken, Longest Out of Service
- **Highest priority repair banner** — automatically highlights the water point that has been broken the longest
- **Instant search** across village name, ID, and water point type (no page reload)
- **"Show Only Broken" checkbox filter** — updates the table and map instantly
- **Auto-sorting** — broken water points always float to the top of the table, ordered by longest outage first
- **Automatic "Days Out of Service" calculation** based on today's date minus the last-checked date
- **Interactive Leaflet.js map** with OpenStreetMap tiles
  - 🟢 Green markers = Working
  - 🔴 Red markers = Broken
  - Popups show village, type, status, and days out of service
  - Map auto-zooms/fits to show all visible markers, and updates live when filters change
- **Robust error handling**
  - Shows *"Unable to load survey data."* if `data.json` fails to load or is malformed
  - Shows *"No water points found."* if the dataset is empty
  - No uncaught JavaScript errors
- **Loading spinner** while data is being fetched
- **Fully responsive design** — optimized for mobile, tablet, and desktop
- **Accessible, semantic markup** with ARIA labels on interactive controls
- **Footer** with dynamic copyright year

---

## 📁 Folder Structure

```
Village-Water-Dashboard/
│
├── index.html          # Main dashboard markup
├── style.css            # All styling (gradient header, cards, table, map, responsive rules)
├── script.js             # Modular vanilla JavaScript (data fetching, rendering, filtering, map logic)
├── data.json             # Sample dataset of 10 village water points
├── README.md              # Project documentation (this file)
├── screenshots/            # Dashboard screenshots for documentation
├── assets/                  # Icons / images used in the project
└── .gitignore                # Files and folders excluded from version control
```

---

## 🚀 How to Run

No installation, build step, or server is required.

1. **Download / clone** the project folder.
2. Open the folder and double-click **`index.html`** — or right-click → *Open with* → your preferred browser.
3. That's it! The dashboard will load `data.json` automatically using the Fetch API.

> **Note:** Some browsers restrict `fetch()` on the `file://` protocol due to CORS security policies. If the data does not load when opening `index.html` directly, run a lightweight local server instead:
>
> **Using VS Code:** Install the "Live Server" extension → right-click `index.html` → *Open with Live Server*
>
> **Using Python:**
> ```bash
> cd Village-Water-Dashboard
> python3 -m http.server 8000
> ```
> Then open `http://localhost:8000` in your browser.
>
> **Using Node.js:**
> ```bash
> npx serve .
> ```

---

## 🛠️ Technology Used

| Technology | Purpose |
|---|---|
| HTML5 | Semantic page structure |
| CSS3 | Styling, gradients, responsive layout (Flexbox & Grid) |
| Vanilla JavaScript (ES6+) | Data fetching, DOM rendering, search/filter logic, date calculations |
| Leaflet.js | Interactive map rendering and markers |
| OpenStreetMap | Free map tile provider used by Leaflet |
| JSON | Local dataset — no database or backend required |
| Google Fonts (Poppins / Inter) | Typography |

---

## 🧮 How "Days Out of Service" Is Calculated

For every water point marked **Broken**, the dashboard calculates:

```
Days Out of Service = Today's Date − lastChecked Date
```

Implementation details (see `calculateDaysOutOfService()` in `script.js`):

1. Both the current date and the `lastChecked` date are normalized to midnight (00:00:00) to avoid partial-day/time-zone drift.
2. The difference in milliseconds between the two dates is computed.
3. The difference is converted into whole days using `Math.floor()`.
4. The result is displayed next to each broken water point in both the **table** and the **map popup**, and used to determine the **"Longest Out of Service"** statistic and the **highest priority repair** banner.

Water points marked **Working** do not display a day count (shown as `—` in the table).

---

## 📸 Screenshots

> Add your screenshots to the `screenshots/` folder and reference them below.

| View | Screenshot |
|---|---|
| Dashboard Overview | `screenshots/dashboard-overview.png` |
| Table with Search & Filter | `screenshots/table-view.png` |
| Map View | `screenshots/map-view.png` |
| Mobile Responsive View | `screenshots/mobile-view.png` |

---

## 🔮 Future Improvements

- Add authentication for Panchayat staff to update water point status directly from the dashboard
- Persist data using a lightweight backend (Node.js/Express + database) instead of a static JSON file
- Export filtered reports as PDF/CSV for offline record-keeping
- Add multi-language support (Hindi/regional languages) for local Panchayat staff
- Add photo upload for field surveyors to attach evidence of repairs
- Push notifications/alerts when a water point crosses a critical downtime threshold
- Historical trend charts (e.g., breakdown frequency per habitation over time)
- Offline-first support using a Service Worker / PWA capabilities

---

## ✅ Verification Checklist

- [x] Search works instantly without page reload
- [x] "Show Only Broken" filter works instantly
- [x] Broken water points automatically sort to the top of the table
- [x] Days Out of Service calculates correctly from `lastChecked`
- [x] Leaflet map displays all points with correct color-coded markers and auto-zoom
- [x] Fully responsive on mobile, tablet, and desktop
- [x] `data.json` loads correctly via the Fetch API
- [x] Graceful error handling for failed or empty data, with no console errors

---

**Built as a college assessment project demonstrating a complete, production-quality static web dashboard using HTML5, CSS3, Vanilla JavaScript, and Leaflet.js — no frameworks, no backend.**
