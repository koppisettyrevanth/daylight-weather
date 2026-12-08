# Daylight Weather

A lightweight, responsive weather app that searches for a city and shows current conditions plus a seven-day forecast. It supports Celsius/Fahrenheit and matching wind-speed units. It uses the Open-Meteo geocoding and forecast APIs, so no API key or account is required.

![Daylight Weather project cover](media/linkedin-thumbnail.png)

Live demo: add your GitHub Pages URL here after enabling Pages.

## Project structure

```text
weather-app/
├── index.html
├── .gitignore
├── README.md
├── media/
│   └── linkedin-thumbnail.png
└── src/
    ├── app.js                 # UI events and rendering
    ├── styles.css             # Responsive visual design
    ├── assets/
    │   └── icon.svg
    ├── services/
    │   └── weather.js         # Geocoding and forecast API requests
    └── utils/
        └── format.js          # Weather descriptions and display helpers
```

## Run locally

Serve this directory over HTTP (ES modules don't work from a `file://` URL):

```powershell
cd weather-app
py -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

## Data source and privacy

Weather and city searches are sent to the public [Open-Meteo APIs](https://open-meteo.com/). The app does not request precise device location, require an API key, or store searches. Review Open-Meteo's terms before commercial use.

## Project links

- Repository: https://github.com/koppisettyrevanth/daylight-weather
- Demo: pending GitHub Pages setup
