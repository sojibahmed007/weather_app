# 🌦️ SkyCast — Real-Time Weather Intelligence

![SkyCast Weather](./images/clear.png)

A modern, responsive, and production-grade Weather Application built with **HTML5**, **Tailwind CSS**, **DaisyUI**, and **Vanilla JavaScript (ES6+)**. Powered by the high-resolution, keyless [Open-Meteo API](https://open-meteo.com/) and browser Geolocation.

---

## ✨ Real-World Features

- 🌍 **Global City Search & Autocomplete**:
  - Search any city, town, or country worldwide.
  - Live debounced autocomplete dropdown showing country flags, state/provinces, and coordinates.
  - Quick-select shortcut chips for major global hubs (Dhaka, New York, London, Tokyo, Dubai, Paris).
- 📍 **One-Click Geolocation ("My Location")**:
  - Automatically retrieves your current GPS coordinates and renders local weather immediately.
- 🌡️ **Comprehensive Real-Time Weather Metrics**:
  - Current Temperature with degree formatting.
  - "Feels Like" Apparent Temperature.
  - Today's High & Low temperatures.
  - Humidity percentage with visual gauge.
  - Wind speed and 16-point compass direction (e.g. `SSW 12 km/h`).
  - UV Index with hazard category (Low, Moderate, High, Extreme).
  - Atmospheric Pressure (hPa) and trend.
  - Precipitation Probability percentage.
  - Sunrise & Sunset times.
  - Smart Weather Insight / AI recommendation pill.
- ⏱️ **Next 24-Hour Hourly Forecast**:
  - Horizontal scrollable card strip showing hour-by-hour temperatures, weather icons, and rain chance.
- 📅 **7-Day Extended Outlook**:
  - Complete weekly forecast with day name, date, condition label, rain percentage, and colored min-to-max temperature range bar.
- 🎨 **Adaptive Dynamic Weather Backgrounds**:
  - Interface automatically morphs between Daytime Blue, Warm Sunny Azure, Storm Slate, Snow Gray, and Deep Midnight Violet based on day/night cycles and real-time WMO weather codes.
- 🔄 **Temperature Unit Switcher**:
  - Seamlessly toggle between **Celsius (°C)** and **Fahrenheit (°F)** with instant state persistence in `localStorage`.
- ⭐ **Saved Favorite Cities**:
  - Pin favorite locations with the star icon and switch between them anytime from the saved cities modal.
- 🔤 **Clean Typography**:
  - Powered by **Google Fonts (Poppins)** with full font weights (`300` to `900`) across all headings, cards, and data badges.
- 🔔 **Toast Notification System**:
  - Non-intrusive floating alerts for city updates, GPS locks, and favorites.

---

## 🛠️ Tech Stack

- **Markup**: HTML5 (Semantic elements, `<dialog>`, `<header>`, `<main>`, `<footer>`)
- **Styling**: [Tailwind CSS 3](https://tailwindcss.com/) & [DaisyUI 4](https://daisyui.com/)
- **Typography**: [Google Fonts (Poppins)](https://fonts.google.com/specimen/Poppins)
- **Icons**: [Font Awesome 6](https://fontawesome.com/)
- **Scripting**: Vanilla JavaScript (ES6+, Fetch API, Geolocation API, LocalStorage)
- **Weather Provider**: [Open-Meteo High-Resolution Forecasting API](https://open-meteo.com/) (100% Free, Zero API key required)

---

## 📂 Project Structure

```text
weather_app/
├── images/                 # Weather condition icons & illustrations
│   ├── clear.png
│   ├── clouds.png
│   ├── drizzle.png
│   ├── humidity.png
│   ├── mist.png
│   ├── rain.png
│   ├── search.png
│   ├── snow.png
│   └── wind.png
├── script/
│   └── app.js             # Weather fetching, geocoding, unit toggling & state
├── index.html              # Main application dashboard
├── style.css               # Custom animations, glassmorphism & Poppins font
└── README.md               # Documentation
```

---

## 🚀 How to Run Locally

Open `index.html` directly in your browser, or start a local server:

```powershell
cd C:\Users\Sojib\.gemini\antigravity\scratch\weather_app
python -m http.server 5000
```
Then visit `http://localhost:5000` in your web browser.

---

&copy; 2026 SkyCast Weather Intelligence. Live meteorological data provided by Open-Meteo.
