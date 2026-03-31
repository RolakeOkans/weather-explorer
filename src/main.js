console.log("main.js is running");

const app = document.getElementById("app");
const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const errorMsg = document.getElementById("error-msg");

let currentView = "temperature";
let currentWeatherData = null;

// Get coordinates for a city using Open-Meteo's geocoding API
async function getCoordinates(city) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
  );
  const data = await response.json();
  if (!data.results || data.results.length === 0) return null;
  return data.results[0];
}

// Get weather data using coordinates
async function getWeather(latitude, longitude) {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=1`
  );
  const data = await response.json();
  return data;
}

// Get a weather description from the weather code
function getWeatherDescription(code) {
  if (code === 0) return "☀️ Clear Sky";
  if (code <= 3) return "🌤️ Partly Cloudy";
  if (code <= 49) return "🌫️ Foggy";
  if (code <= 69) return "🌧️ Rainy";
  if (code <= 79) return "🌨️ Snowy";
  if (code <= 99) return "⛈️ Thunderstorm";
  return "🌡️ Unknown";
}

// Display temperature view
function showTemperature(city, data) {
  const current = data.current;
  const daily = data.daily;
  app.innerHTML = `
    <h2>🌡️ Temperature in ${city}</h2>
    <div class="weather-card">
      <div class="weather-stat big">
        <span>${current.temperature_2m}°F</span>
        <label>Current Temp</label>
      </div>
      <div class="weather-row">
        <div class="weather-stat">
          <span>${daily.temperature_2m_max[0]}°F</span>
          <label>High</label>
        </div>
        <div class="weather-stat">
          <span>${daily.temperature_2m_min[0]}°F</span>
          <label>Low</label>
        </div>
      </div>
    </div>
    <button id="search-again-btn" class="search-again">Search Another City</button>
  `;
  document.getElementById("search-again-btn").addEventListener("click", resetSearch);
}

// Display conditions view
function showConditions(city, data) {
  const current = data.current;
  app.innerHTML = `
    <h2>🌈 Conditions in ${city}</h2>
    <div class="weather-card">
      <div class="weather-stat big">
        <span>${getWeatherDescription(current.weather_code)}</span>
        <label>Condition</label>
      </div>
      <div class="weather-row">
        <div class="weather-stat">
          <span>${current.wind_speed_10m} mph</span>
          <label>Wind Speed</label>
        </div>
        <div class="weather-stat">
          <span>${current.relative_humidity_2m}%</span>
          <label>Humidity</label>
        </div>
      </div>
    </div>
    <button id="search-again-btn" class="search-again">Search Another City</button>
  `;
  document.getElementById("search-again-btn").addEventListener("click", resetSearch);
}

// Reset to search view
function resetSearch() {
  currentWeatherData = null;
  app.innerHTML = `
    <div class="search-container">
      <h2>Search for a city</h2>
      <input type="text" id="city-input" placeholder="e.g. New York" />
      <button id="search-btn">Search</button>
      <p id="error-msg" class="error"></p>
    </div>
  `;
  document.getElementById("search-btn").addEventListener("click", handleSearch);
}

// Handle search
async function handleSearch() {
  const cityInput = document.getElementById("city-input");
  const errorMsg = document.getElementById("error-msg");
  const city = cityInput.value.trim();

  if (!city) {
    errorMsg.textContent = "Please enter a city name.";
    return;
  }

  errorMsg.textContent = "";
  app.innerHTML = "<p>Loading...</p>";

  const location = await getCoordinates(city);
  if (!location) {
    app.innerHTML = `
      <div class="search-container">
        <h2>Search for a city</h2>
        <input type="text" id="city-input" placeholder="e.g. New York" value="${city}" />
        <button id="search-btn">Search</button>
        <p class="error">City not found. Please try again.</p>
      </div>
    `;
    document.getElementById("search-btn").addEventListener("click", handleSearch);
    return;
  }

  const weatherData = await getWeather(location.latitude, location.longitude);
  currentWeatherData = weatherData;

  if (currentView === "temperature") {
    showTemperature(location.name, weatherData);
  } else {
    showConditions(location.name, weatherData);
  }
}

// Nav button listeners
document.getElementById("btn-temperature").addEventListener("click", () => {
  currentView = "temperature";
  if (currentWeatherData) {
    showTemperature(cityInput.value.trim(), currentWeatherData);
  }
});

document.getElementById("btn-conditions").addEventListener("click", () => {
  currentView = "conditions";
  if (currentWeatherData) {
    showConditions(cityInput.value.trim(), currentWeatherData);
  }
});

searchBtn.addEventListener("click", handleSearch);