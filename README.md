# Attendly — Attendance System

A responsive school attendance dashboard built with **HTML, CSS and vanilla JavaScript**. It has Teacher and Student views, browser-local attendance management, interactive charts, and two public API integrations.

## Features

- Teacher view: create, edit and delete attendance records; add/remove students; search and filter records.
- Student view: personal attendance summary and attendance history (demo profile selector is available in the role switch).
- Three chart types: daily attendance doughnut, seven-day attendance line chart, present records by student bar chart. A fourth mixed chart compares forecast temperature and rainfall.
- Open-Meteo API: seven-day daily mean temperature and precipitation for Davao City.
- Nager.Date API: Philippine public holidays.
- Responsive layout for desktop and mobile.
- Sample data is saved in the browser using `localStorage`.

## Run locally

1. Download and extract the ZIP.
2. Open `index.html` in a modern browser. If your browser blocks API requests from a `file://` page, run a local static server:
   - VS Code: install the Live Server extension, right-click `index.html`, choose **Open with Live Server**; or
   - Python: run `python -m http.server 8000` in this folder and visit `http://localhost:8000`.
3. Select Teacher or Student in the top-right role switch.
4. In Teacher view, add students and record attendance. Use Analytics and Calendar to see charts and API data.

## Public APIs and example request URLs

### 1. Open-Meteo Forecast API
- Documentation: https://open-meteo.com/en/docs
- Example request (Davao City, 7-day forecast):
  `https://api.open-meteo.com/v1/forecast?latitude=7.07&longitude=125.6&daily=temperature_2m_mean,precipitation_sum&forecast_days=7&timezone=Asia%2FManila`
- Data used: `daily.time`, `daily.temperature_2m_mean`, `daily.precipitation_sum`.
- No API key is required for this demo.

### 2. Nager.Date Public Holidays API
- Documentation/examples: https://github.com/nager/Nager.Date/blob/main/doc/examples/rest-api.md
- Example request for the Philippines in 2026:
  `https://nagerholidays.com/api/v4/Holidays/PH/2026`
- Data used: holiday `date`, `name`, and `nationalHoliday`.
- No API key is required for this demo.

**Note:** The weather location is configured to Davao City. Change the latitude and longitude in `app.js` if your school is elsewhere. Holiday coverage and dates should be checked against official government announcements before making school closure decisions.

## Deploy to Vercel

### Option A — GitHub (recommended for the class requirement)

1. Create or sign in to a GitHub account.
2. Create a **public** repository named `attendance-system`.
3. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository root.
4. Open https://vercel.com and sign in using GitHub.
5. Select **Add New → Project**, then import `attendance-system`.
6. Framework Preset: **Other**. Build Command: leave blank. Output Directory: `.` (project root). Install Command: leave blank.
7. Select **Deploy**. When deployment finishes, copy the live `https://...vercel.app` URL for your submission.
8. After changes, push commits to GitHub; Vercel will create a new deployment.

### Option B — Vercel CLI

1. Install Node.js, then install the Vercel CLI: `npm i -g vercel`.
2. Open a terminal in this project folder.
3. Run `vercel` and follow the prompts. For production, run `vercel --prod`.
4. Copy the deployment URL shown by Vercel.

No build step or backend is needed for this static demo.

## Important project limitations

- This is a classroom prototype, not a secure production attendance platform.
- Role switching is a demonstration feature, **not authentication**. Anyone with access to the page can switch between Teacher and Student views.
- Data is stored only in the current browser's local storage. It is not shared between devices or users, and clearing browser data can erase it.
- Do not enter real student personal information into a publicly deployed demo. For a real school deployment, add secure authentication, a database, server-side authorization, audit logs, backups, and an approved privacy policy.
- Charts use Chart.js from jsDelivr CDN, so an internet connection is needed to load the chart library and APIs.

## Suggested demo walkthrough (2–3 minutes)

1. Open the deployed dashboard and introduce Attendly.
2. Show the Teacher view and the present/absent/late summary.
3. Add a student and record attendance; show the record in the table.
4. Open Analytics and explain the attendance charts and weather chart.
5. Open Calendar & holidays and show the Nager.Date holiday list.
6. Switch to Student view and show the personal attendance summary.
7. Finish by explaining the two APIs and the local-storage prototype limitation.

   ## live netlify link
   https://attendancessystem.netlify.app
