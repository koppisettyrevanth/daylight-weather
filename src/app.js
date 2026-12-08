import { getForecast, searchLocation } from "./services/weather.js";
import { describeWeather, formatDay, weatherIcon } from "./utils/format.js";

const form = document.querySelector("#location-form");
const input = document.querySelector("#location-input");
const status = document.querySelector("#search-status");
const weatherContent = document.querySelector("#weather-content");
const unitButtons = document.querySelectorAll("[data-unit]");
let selectedLocation;
let selectedUnit = "celsius";

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) return;

  setLoading(true);
  status.textContent = `Finding the forecast for ${query}…`;

  try {
    const locations = await searchLocation(query);
    if (!locations.length) {
      status.textContent = `We couldn't find “${query}”. Try another city name.`;
      return;
    }

    const location = locations[0];
    const forecast = await getForecast(location, selectedUnit);
    selectedLocation = location;
    renderWeather(location, forecast);
    status.textContent = `Showing the latest forecast for ${location.name}.`;
  } catch (error) {
    status.textContent = error instanceof Error
      ? error.message
      : "Weather is unavailable right now. Please try again.";
  } finally {
    setLoading(false);
  }
});

unitButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const nextUnit = button.dataset.unit;
    if (!selectedLocation || nextUnit === selectedUnit) return;

    selectedUnit = nextUnit;
    unitButtons.forEach((unitButton) => {
      unitButton.setAttribute("aria-pressed", String(unitButton.dataset.unit === selectedUnit));
    });
    setLoading(true);
    status.textContent = `Updating units for ${selectedLocation.name}…`;
    try {
      const forecast = await getForecast(selectedLocation, selectedUnit);
      renderWeather(selectedLocation, forecast);
      status.textContent = `Showing the latest forecast for ${selectedLocation.name}.`;
    } catch (error) {
      selectedUnit = nextUnit === "fahrenheit" ? "celsius" : "fahrenheit";
      unitButtons.forEach((unitButton) => {
        unitButton.setAttribute("aria-pressed", String(unitButton.dataset.unit === selectedUnit));
      });
      status.textContent = error instanceof Error
        ? error.message
        : "Weather is unavailable right now. Please try again.";
    } finally {
      setLoading(false);
    }
  });
});

function setLoading(loading) {
  const button = form.querySelector("button");
  button.disabled = loading;
  button.querySelector("span").textContent = loading ? "" : "→";
  button.firstChild.textContent = loading ? "Checking…" : "Find weather ";
  unitButtons.forEach((unitButton) => { unitButton.disabled = loading; });
  weatherContent.setAttribute("aria-busy", String(loading));
}

function renderWeather(location, forecast) {
  const current = forecast.current;
  const daily = forecast.daily;
  const city = [location.name, location.admin1, location.country]
    .filter((part, index, list) => part && list.indexOf(part) === index)
    .join(", ");

  document.querySelector("#location-name").textContent = city;
  document.querySelector("#local-time").textContent = formatLocalTime(current.time);
  document.querySelector("#current-icon").textContent = weatherIcon(current.weather_code, current.is_day);
  document.querySelector("#current-condition").textContent = describeWeather(current.weather_code);
  const temperatureSymbol = selectedUnit === "fahrenheit" ? "°F" : "°C";
  document.querySelector("#current-temperature").textContent = Math.round(current.temperature_2m);
  document.querySelector(".degree").textContent = temperatureSymbol;
  document.querySelector("#feels-like").textContent = `${Math.round(current.apparent_temperature)}${temperatureSymbol}`;
  document.querySelector("#wind-speed").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  if (selectedUnit === "fahrenheit") {
    document.querySelector("#wind-speed").textContent = `${Math.round(current.wind_speed_10m)} mph`;
  }
  document.querySelector("#humidity").textContent = `${current.relative_humidity_2m}%`;
  document.querySelector("#rain-chance").textContent = `${daily.precipitation_probability_max[0]}%`;

  const forecastGrid = document.querySelector("#forecast-grid");
  forecastGrid.replaceChildren(...daily.time.map((day, index) => {
    const card = document.createElement("article");
    card.className = `forecast-day${index === 0 ? " forecast-today" : ""}`;

    const label = document.createElement("p");
    label.className = "forecast-label";
    label.textContent = index === 0 ? "Today" : formatDay(day);

    const icon = document.createElement("span");
    icon.className = "forecast-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = weatherIcon(daily.weather_code[index], 1);

    const condition = document.createElement("p");
    condition.className = "forecast-condition";
    condition.textContent = describeWeather(daily.weather_code[index]);

    const temperatures = document.createElement("p");
    temperatures.className = "forecast-temperatures";
    const high = document.createElement("strong");
    high.textContent = `${Math.round(daily.temperature_2m_max[index])}${temperatureSymbol}`;
    const low = document.createElement("span");
    low.textContent = `${Math.round(daily.temperature_2m_min[index])}${temperatureSymbol}`;
    temperatures.append(high, low);

    card.append(label, icon, condition, temperatures);
    return card;
  }));
  weatherContent.hidden = false;
}

function formatLocalTime(timestamp) {
  const [day, time] = timestamp.split("T");
  const localDate = new Date(`${day}T${time}:00Z`);
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(localDate);
}
