const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherSection = document.getElementById("weatherSection");

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});

function getWeatherIcon(code) {
    if (code === 0) return "☀️";
    if (code === 1 || code === 2) return "🌤️";
    if (code === 3) return "☁️";
    if (code >= 45 && code <= 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 85 && code <= 86) return "🌨️";
    if (code >= 95) return "⛈️";
    return "🌡️";
}

function getWeatherCondition(code) {
    const conditions = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing Rime Fog",
        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Dense Drizzle",
        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        71: "Slight Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Heavy Rain Showers",
        95: "Thunderstorm"
    };

    return conditions[code] || "Weather Conditions";
}

async function searchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name!";
        weatherSection.classList.add("hidden");
        return;
    }

    message.textContent = "Loading weather...";
    weatherSection.classList.add("hidden");
    searchBtn.disabled = true;

    try {
        const geoUrl =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoUrl);

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const place = geoData.results[0];

        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        const data = await weatherResponse.json();

        showWeather(place, data);

        message.textContent = "";

        weatherSection.classList.remove("hidden");

    } catch (error) {
        message.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
    }
}

function showWeather(place, data) {
    const current = data.current;

    document.getElementById("cityName").textContent =
        `${place.name}, ${place.country}`;

    document.getElementById("date").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("weatherIcon").textContent =
        getWeatherIcon(current.weather_code);

    document.getElementById("condition").textContent =
        getWeatherCondition(current.weather_code);

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("rain").textContent =
        `${current.precipitation} mm`;

    showForecast(data.daily);
}

function showForecast(daily) {
    const forecast = document.getElementById("forecast");

    forecast.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i] + "T12:00:00");

        const day = date.toLocaleDateString("en-IN", {
            weekday: "short"
        });

        const card = document.createElement("div");
        card.className = "forecast-card";

        const icon = getWeatherIcon(daily.weather_code[i]);

        card.innerHTML = `
            <h3>${day}</h3>
            <span>${icon}</span>
            <p>${getWeatherCondition(daily.weather_code[i])}</p>
            <p>Max: ${Math.round(daily.temperature_2m_max[i])}°C</p>
            <p>Min: ${Math.round(daily.temperature_2m_min[i])}°C</p>
        `;

        forecast.appendChild(card);
    }
}