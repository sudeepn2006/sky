function WeatherApp(apiKey) {
    this.apiKey = '9959cc3764bac55f8282210f11e4e5b6';
    this.apiUrl = "https://api.openweathermap.org/data/2.5/weather";
    this.forecastUrl = "https://api.openweathermap.org/data/2.5/forecast";

    this.searchBtn = document.getElementById("search-btn");
    this.cityInput = document.getElementById("city-input");
    this.weatherDisplay = document.getElementById("weather-display");

    this.init();
}

/* ========= INIT ========= */
WeatherApp.prototype.init = function () {
    this.searchBtn.addEventListener(
        "click",
        this.handleSearch.bind(this)
    );

    this.cityInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            this.handleSearch();
        }
    });

    this.showWelcome();
};

/* ========= SEARCH ========= */
WeatherApp.prototype.handleSearch = function () {
    const city = this.cityInput.value.trim();

    if (!city) {
        this.showError("Please enter a city name.");
        return;
    }

    this.getWeather(city);
};

/* ========= GET WEATHER + FORECAST ========= */
WeatherApp.prototype.getWeather = async function (city) {

    this.showLoading();
    this.searchBtn.disabled = true;

    const weatherUrl =
        `${this.apiUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

    try {
        const [weatherResponse, forecastResponse] =
            await Promise.all([
                axios.get(weatherUrl),
                this.getForecast(city)
            ]);

        this.displayWeather(weatherResponse.data);

        const processedData =
            this.processForecastData(forecastResponse.list);

        this.displayForecast(processedData);

    } catch (error) {
        this.showError("City not found or API error.");
    } finally {
        this.searchBtn.disabled = false;
    }
};

/* ========= GET FORECAST ========= */
WeatherApp.prototype.getForecast = async function (city) {
    const url =
        `${this.forecastUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

    const response = await axios.get(url);
    return response.data;
};

/* ========= PROCESS FORECAST ========= */
WeatherApp.prototype.processForecastData = function (list) {
    const daily = list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    return daily.slice(0, 5);
};

/* ========= DISPLAY WEATHER ========= */
WeatherApp.prototype.displayWeather = function (data) {

    const cityName = data.name;
    const temperature = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const icon = data.weather[0].icon;
    const iconUrl =
        `https://openweathermap.org/img/wn/${icon}@2x.png`;

    const html = `
        <div class="weather-info">
            <h2 class="city-name">${cityName}</h2>
            <img src="${iconUrl}" class="weather-icon">
            <div class="temperature">${temperature}°C</div>
            <p class="description">${description}</p>
        </div>
    `;

    this.weatherDisplay.innerHTML = html;
};

/* ========= DISPLAY FORECAST ========= */
WeatherApp.prototype.displayForecast = function (data) {

    let html = `
        <div class="forecast-section">
            <h3 class="forecast-title">5-Day Forecast</h3>
            <div class="forecast-container">
    `;

    data.forEach(day => {

        const date = new Date(day.dt_txt);
        const dayName =
            date.toLocaleDateString("en-US", { weekday: "short" });

        const temp = Math.round(day.main.temp);
        const icon = day.weather[0].icon;
        const description = day.weather[0].description;

        html += `
            <div class="forecast-card">
                <h4>${dayName}</h4>
                <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
                <p class="forecast-temp">${temp}°C</p>
                <p>${description}</p>
            </div>
        `;
    });

    html += `</div></div>`;

    this.weatherDisplay.innerHTML += html;
};

/* ========= STATES ========= */
WeatherApp.prototype.showLoading = function () {
    this.weatherDisplay.innerHTML =
        `<p class="loading">Loading weather data...</p>`;
};

WeatherApp.prototype.showError = function (message) {
    this.weatherDisplay.innerHTML =
        `<p class="loading">❌ ${message}</p>`;
};

WeatherApp.prototype.showWelcome = function () {
    this.weatherDisplay.innerHTML =
        `<p class="loading">Search for a city to see weather details.</p>`;
};

/* ========= CREATE APP INSTANCE ========= */
const app = new WeatherApp("YOUR_API_KEY_HERE");