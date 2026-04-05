# Advanced Weather Application

**Company:** Codetech IT Solutions  
**Name:** Sajda Sabnam  
**Intern ID:** CTIS6245  
**Domain:** MERN Stack Web Development  
**Duration:** 8 Weeks  
**Mentor:** Neela Santosh

This Weather Application is a responsive, front-end project that displays current conditions and forecast data using the OpenWeatherMap API. It is designed to feel modern and polished while staying simple to run and easy to customize. The interface includes live temperature, weather descriptions, location-based lookup, and forecast views, with layout behavior optimized for desktop and mobile screens.

The goal of this project is to provide a complete weather dashboard experience in a lightweight structure. Everything is organized in a small set of files, so you can quickly understand the codebase, update styles, and extend features without a heavy setup process.

## Features

- Current weather by city search
- Weather lookup by browser geolocation
- Temperature unit switching (Celsius/Fahrenheit)
- Forecast sections for upcoming weather
- Visual weather presentation with clean UI styling
- Recent searches using local storage
- Responsive layout for phone, tablet, and desktop

## Project Structure

- index.html: Main UI markup and component sections
- styles.css: All visual styling, layout, and responsive rules
- script.js: API calls, data handling, state updates, and events
- screenshots/: Folder for README images and visual documentation

## Quick Start

1. Get a free API key from OpenWeatherMap.
2. Open script.js and find the API key constant.
3. Replace the placeholder with your real API key.
4. Launch index.html directly, or run a local server.

Example local server command:

```bash
python -m http.server 8000
```

Then open http://localhost:8000 in your browser.

## Usage

Type a city name in the search input and submit to load weather data. You can also use the location button to request weather for your current coordinates. If permissions are granted, the app will fetch local conditions automatically.

Use the unit toggle to switch between Celsius and Fahrenheit. Forecast cards and additional details update with each search, and recent searches are stored for quick reuse.

## Screenshot Guide

This README is prepared so you can add or replace screenshots anytime.

1. Save image files in the screenshots folder.
2. Use clear names such as home.png, details.png, and forecast.png.
3. Keep widths consistent for a cleaner README look.
4. Update captions to match what each image shows.

Recommended format:

```md
![Home Screen](screenshots/home.png)
![Weather Details](screenshots/details.png)
![Forecast Section](screenshots/forecast.png)
```

Current placeholders:

### Home Screen

![Home Screen](screenshots/desktop-view.png)

### Weather Details

![Weather Details](screenshots/weather-details.png)

### Forecast Section

![Forecast Section](screenshots/forecast-view.png)

## Tech Stack

- HTML5 for semantic structure
- CSS3 for layout, visuals, and responsive behavior
- JavaScript (ES6+) for API calls and interactivity
- OpenWeatherMap API for weather data
- Chart.js (if enabled in your build) for visual trend displays

## Customization Notes

- Change default city behavior in script.js during initial load
- Adjust theme colors and spacing in styles.css variables
- Extend weather cards by mapping additional API fields
- Add favorites or pinned cities with local storage

## Security and Deployment Notes

This project currently stores the API key in client-side code for learning and demo purposes. For production use, route requests through a backend service so keys are not exposed in the browser.

You can deploy this app easily on static hosts such as GitHub Pages, Netlify, or Vercel. Ensure the API key strategy matches your security needs before public deployment.

## Summary

This repository is a practical weather dashboard template with a clean UI, API-driven data, and straightforward project organization. It is ready for portfolio use, classroom demos, and feature expansion. Add your screenshots in the provided section to document progress and showcase your final interface.
