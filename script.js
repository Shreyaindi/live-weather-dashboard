// Open-Meteo API URLs
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

// Get HTML elements
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchButton = document.getElementById("searchButton");
const status = document.getElementById("status");
const currentWeather = document.getElementById("currentWeather");
const forecast = document.getElementById("forecast");

// Weather code labels
const weatherCodes = {
    0: "Clear",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Cloudy",
    45: "Foggy",
    48: "Foggy",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Heavy Drizzle",
    61: "Light Rain",
    63: "Rain",
    65: "Heavy Rain",
    71: "Light Snow",
    73: "Snow",
    75: "Heavy Snow",
    77: "Snow Grains",
    80: "Rain Showers",
    81: "Rain Showers",
    82: "Heavy Rain Showers",
    85: "Snow Showers",
    86: "Heavy Snow Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm"
};

// Find city using Geocoding API
async function findCity(name) {

    const url = GEOCODING_URL +
        "?count=1&name=" + encodeURIComponent(name);

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("The search service is not responding.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please try another city.");
    }

    const city = data.results[0];

    return {
        name: city.name,
        country: city.country,
        lat: city.latitude,
        lon: city.longitude
    };
}

// Fetch weather information
async function getWeather(lat, lon) {

    const url = WEATHER_URL +
        "?latitude=" + lat +
        "&longitude=" + lon +
        "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m" +
        "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
        "&forecast_days=5&timezone=auto";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Could not load the weather forecast.");
    }

    return await response.json();
}

// Get weather description
function getWeatherLabel(code) {
    return weatherCodes[code] || "Unknown Weather";
}

// Display current weather
function displayCurrentWeather(city, weather) {

    currentWeather.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent = city.name + ", " + city.country;

    const temperature = document.createElement("p");
    temperature.className = "temperature";
    temperature.textContent =
        weather.current.temperature_2m + " °C";

    const condition = document.createElement("p");
    condition.textContent =
        "Condition: " +
        getWeatherLabel(weather.current.weather_code);

    const feelsLike = document.createElement("p");
    feelsLike.textContent =
        "Feels Like: " +
        weather.current.apparent_temperature + " °C";

    const wind = document.createElement("p");
    wind.textContent =
        "Wind Speed: " +
        weather.current.wind_speed_10m + " km/h";

    currentWeather.append(
        heading,
        temperature,
        condition,
        feelsLike,
        wind
    );
}

// Display five-day forecast
function displayForecast(weather) {

    forecast.innerHTML = "";

    for (let i = 0; i < 5; i++) {

        const card = document.createElement("div");
        card.className = "forecast-card";

        const date = document.createElement("h3");
        date.textContent = new Date(
            weather.daily.time[i] + "T00:00:00"
        ).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short"
        });

        const condition = document.createElement("p");
        condition.textContent =
            getWeatherLabel(weather.daily.weather_code[i]);

        const maxTemp = document.createElement("p");
        maxTemp.textContent =
            "Max: " +
            weather.daily.temperature_2m_max[i] + " °C";

        const minTemp = document.createElement("p");
        minTemp.textContent =
            "Min: " +
            weather.daily.temperature_2m_min[i] + " °C";

        card.append(date, condition, maxTemp, minTemp);

        forecast.appendChild(card);
    }
}

// Search form
form.addEventListener("submit", async function(event) {

    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        status.textContent = "Type a city name.";
        return;
    }

    searchButton.disabled = true;
    status.textContent = "Loading...";
    currentWeather.innerHTML = "";
    forecast.innerHTML = "";

    try {

        const city = await findCity(cityName);

        const weather = await getWeather(
            city.lat,
            city.lon
        );

        displayCurrentWeather(city, weather);
        displayForecast(weather);

        status.textContent = "Weather updated successfully!";

        localStorage.setItem("lastCity", city.name);

    } catch (error) {

        if (error.message.includes("City not found")) {
            status.textContent = error.message;
        } else if (
            error instanceof TypeError ||
            error.message.includes("Network")
        ) {
            status.textContent = "Network problem. Please check your internet.";
        } else {
            status.textContent = error.message;
        }

    } finally {
        searchButton.disabled = false;
    }
});

// Remember the last searched city
const lastCity = localStorage.getItem("lastCity");

if (lastCity) {
    cityInput.value = lastCity;
    form.requestSubmit();
}