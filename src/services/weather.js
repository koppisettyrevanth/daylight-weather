const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export async function searchLocation(query) {
  const url = new URL(GEOCODING_URL);
  url.search = new URLSearchParams({
    name: query,
    count: "5",
    language: "en",
    format: "json",
  });

  const result = await fetchJson(url);
  return result.results ?? [];
}

export async function getForecast(location, unit = "celsius") {
  const isFahrenheit = unit === "fahrenheit";
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    latitude: location.latitude,
    longitude: location.longitude,
    temperature_unit: isFahrenheit ? "fahrenheit" : "celsius",
    wind_speed_unit: isFahrenheit ? "mph" : "kmh",
    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "is_day",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
    ].join(","),
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "7",
  });
  return fetchJson(url);
}

async function fetchJson(url) {
  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error("Couldn’t connect to the weather service. Check your connection and try again.");
  }

  if (!response.ok) {
    throw new Error("The weather service is having trouble. Please try again in a moment.");
  }
  return response.json();
}
