// ==================== CONFIGURATION ====================
const API_KEY = '7979ae98a855f967337eab9bff1a042e';
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// ==================== STATE MANAGEMENT ====================
let currentUnit = 'metric'; // metric or imperial
let recentSearches = JSON.parse(localStorage.getItem('recentSearches')) || [];
let currentWeatherData = null;
let tempChart = null;

// ==================== DOM ELEMENTS ====================
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const unitToggle = document.getElementById('unitToggle');
const weatherDisplay = document.getElementById('weatherDisplay');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('errorMessage');
const recentSearchesContainer = document.getElementById('recentSearches');
const favoriteBtn = document.getElementById('favoriteBtn');

// Current weather elements
const cityName = document.getElementById('cityName');
const currentDate = document.getElementById('currentDate');
const weatherIcon = document.getElementById('weatherIcon');
const temp = document.getElementById('temp');
const tempUnit = document.getElementById('tempUnit');
const description = document.getElementById('description');
const feelsLike = document.getElementById('feelsLike');
const tempMin = document.getElementById('tempMin');
const tempMax = document.getElementById('tempMax');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const uvIndex = document.getElementById('uvIndex');
const clouds = document.getElementById('clouds');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');

// Forecast elements
const forecastContainer = document.getElementById('forecast');
const hourlyForecastContainer = document.getElementById('hourlyForecast');
const welcomeSection = document.getElementById('welcomeSection');

// ==================== EVENT LISTENERS ====================
searchBtn.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleSearch();
});

locationBtn.addEventListener('click', getCurrentLocationWeather);

unitToggle.addEventListener('click', toggleTemperatureUnit);

// ==================== MAIN FUNCTIONS ====================
async function handleSearch() {
    const city = cityInput.value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    await getWeatherByCity(city);
}

async function getWeatherByCity(city) {
    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
        showError('Please add your OpenWeatherMap API key in script.js');
        return;
    }

    showLoading();
    hideError();

    try {
        // Fetch current weather
        const weatherUrl = `${API_BASE_URL}/weather?q=${encodeURIComponent(city)}&units=${currentUnit}&appid=${API_KEY}`;
        const weatherResponse = await fetch(weatherUrl);

        if (!weatherResponse.ok) {
            if (weatherResponse.status === 404) {
                throw new Error('City not found. Please check the spelling and try again.');
            } else if (weatherResponse.status === 401) {
                throw new Error('Invalid API key. Please check your API key.');
            } else {
                throw new Error('Unable to fetch weather data. Please try again.');
            }
        }

        const weatherData = await weatherResponse.json();
        
        // Fetch 5-day forecast
        const forecastUrl = `${API_BASE_URL}/forecast?q=${encodeURIComponent(city)}&units=${currentUnit}&appid=${API_KEY}`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();

        // Store data
        currentWeatherData = { weather: weatherData, forecast: forecastData };
        
        // Display all data
        displayCurrentWeather(weatherData);
        displayForecast(forecastData);
        displayHourlyForecast(forecastData);
        createTemperatureChart(forecastData);
        
        // Add to recent searches
        addToRecentSearches(city);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

async function getCurrentLocationWeather() {
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }

    showLoading();
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            await getWeatherByCoordinates(latitude, longitude);
        },
        (error) => {
            hideLoading();
            showError('Unable to retrieve your location. Please enter a city name.');
        }
    );
}

async function getWeatherByCoordinates(lat, lon) {
    try {
        // Fetch current weather
        const weatherUrl = `${API_BASE_URL}/weather?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`;
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        // Fetch forecast
        const forecastUrl = `${API_BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=${currentUnit}&appid=${API_KEY}`;
        const forecastResponse = await fetch(forecastUrl);
        const forecastData = await forecastResponse.json();

        currentWeatherData = { weather: weatherData, forecast: forecastData };
        
        displayCurrentWeather(weatherData);
        displayForecast(forecastData);
        displayHourlyForecast(forecastData);
        createTemperatureChart(forecastData);
        
        addToRecentSearches(weatherData.name);
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

// ==================== DISPLAY FUNCTIONS ====================
function displayCurrentWeather(data) {
    // Update location and date
    cityName.textContent = `${data.name}, ${data.sys.country}`;
     currentDate.textContent = formatDate(data.dt, data.timezone);

    // Update weather icon and temperature
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
    weatherIcon.alt = data.weather[0].description;
    
    const unitSymbol = currentUnit === 'metric' ? '°C' : '°F';
    temp.textContent = Math.round(data.main.temp);
    tempUnit.textContent = unitSymbol;
    
    // Update description
    description.textContent = data.weather[0].description;
    const feelsLikeSpan = feelsLike.querySelector('span');
    feelsLikeSpan.textContent = Math.round(data.main.feels_like);
    feelsLike.querySelector('.unit-symbol').textContent = unitSymbol;
    
    // Update min/max temps
    tempMin.textContent = Math.round(data.main.temp_min);
    tempMax.textContent = Math.round(data.main.temp_max);

    // Update weather details
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} ${currentUnit === 'metric' ? 'm/s' : 'mph'}`;
    pressure.textContent = `${data.main.pressure} hPa`;
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    clouds.textContent = `${data.clouds.all}%`;
    
    // UV Index (would need additional API call for actual data, using placeholder)
    uvIndex.textContent = '5 (Moderate)';

    // Sunrise and sunset (using location's timezone)
    sunrise.textContent = formatTime(data.sys.sunrise, data.timezone);
    sunset.textContent = formatTime(data.sys.sunset, data.timezone);

    // Change background based on weather
    updateBackground(data.weather[0].main.toLowerCase());

    // Show weather display
    weatherDisplay.classList.add('show');
}

function displayForecast(data) {
    forecastContainer.innerHTML = '';
    
    // Get one forecast per day at noon
    const dailyForecasts = data.list.filter(item => {
        const date = new Date(item.dt * 1000);
        return date.getHours() === 12;
    }).slice(0, 5);

    dailyForecasts.forEach(day => {
        const date = new Date(day.dt * 1000);
        const unitSymbol = currentUnit === 'metric' ? '°C' : '°F';
        
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <div class="forecast-day">${formatDayName(date)}</div>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png" 
                 alt="${day.weather[0].description}" 
                 class="forecast-icon">
            <div class="forecast-temp">${Math.round(day.main.temp)}${unitSymbol}</div>
            <div class="forecast-desc">${day.weather[0].description}</div>
        `;
        forecastContainer.appendChild(card);
    });
}

function displayHourlyForecast(data) {
    hourlyForecastContainer.innerHTML = '';
    
    // Show next 12 hours (4 forecast periods as data is every 3 hours)
    const hourlyData = data.list.slice(0, 8);
    const unitSymbol = currentUnit === 'metric' ? '°C' : '°F';

    hourlyData.forEach(hour => {
        const date = new Date(hour.dt * 1000);
        
        const card = document.createElement('div');
        card.className = 'hourly-card';
        card.innerHTML = `
            <div class="hourly-time">${formatTime(hour.dt, currentWeatherData?.weather?.timezone || 0)}</div>
            <img src="https://openweathermap.org/img/wn/${hour.weather[0].icon}.png" 
                 alt="${hour.weather[0].description}" 
                 class="hourly-icon">
            <div class="hourly-temp">${Math.round(hour.main.temp)}${unitSymbol}</div>
        `;
        hourlyForecastContainer.appendChild(card);
    });
}

function createTemperatureChart(data) {
    const ctx = document.getElementById('tempChart');
    if (!ctx) return;

    // Destroy existing chart if it exists
    if (tempChart) {
        tempChart.destroy();
    }

    const chartData = data.list.slice(0, 8);
    const labels = chartData.map(item => {
        const date = new Date(item.dt * 1000);
        return formatTime(date);
    });
    const temperatures = chartData.map(item => Math.round(item.main.temp));

    tempChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: `Temperature (${currentUnit === 'metric' ? '°C' : '°F'})`,
                data: temperatures,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    cornerRadius: 8
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// ==================== UTILITY FUNCTIONS ====================
function toggleTemperatureUnit() {
    currentUnit = currentUnit === 'metric' ? 'imperial' : 'metric';
    const unitDisplay = document.getElementById('unitDisplay');
    unitDisplay.textContent = currentUnit === 'metric' ? '°C' : '°F';
    
    // Reload weather data with new unit
    if (currentWeatherData) {
        displayCurrentWeather(currentWeatherData.weather);
        displayForecast(currentWeatherData.forecast);
        displayHourlyForecast(currentWeatherData.forecast);
        createTemperatureChart(currentWeatherData.forecast);
    }
}

function addToRecentSearches(city) {
    // Remove if already exists
    recentSearches = recentSearches.filter(search => 
        search.toLowerCase() !== city.toLowerCase()
    );
    
    // Add to beginning
    recentSearches.unshift(city);
    
    // Keep only last 5
    recentSearches = recentSearches.slice(0, 5);
    
    // Save to localStorage
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    
    // Display recent searches
    displayRecentSearches();
}

function displayRecentSearches() {
    if (recentSearches.length === 0) {
        recentSearchesContainer.innerHTML = '';
        return;
    }

    recentSearchesContainer.innerHTML = recentSearches.map(city => `
        <button class="recent-chip" onclick="searchRecent('${city}')">${city}</button>
    `).join('');
}

function searchRecent(city) {
    cityInput.value = city;
    getWeatherByCity(city);
}

function updateBackground(weather) {
    const bgAnimation = document.getElementById('bgAnimation');
    let backgroundImage;
    
    switch(weather) {
        case 'clear':
            backgroundImage = 'url(https://images.unsplash.com/photo-1601297183305-6df142704ea2?w=1920&q=80)';
            break;
        case 'clouds':
            backgroundImage = 'url(https://images.unsplash.com/photo-1534088568595-a066f410bcda?w=1920&q=80)';
            break;
        case 'rain':
        case 'drizzle':
            backgroundImage = 'url(https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?w=1920&q=80)';
            break;
        case 'thunderstorm':
            backgroundImage = 'url(https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?w=1920&q=80)';
            break;
        case 'snow':
            backgroundImage = 'url(https://images.unsplash.com/photo-1491002052546-bf38f186af56?w=1920&q=80)';
            break;
        case 'mist':
        case 'fog':
        case 'haze':
            backgroundImage = 'url(https://images.unsplash.com/photo-1487621167305-5d248087c724?w=1920&q=80)';
            break;
        default:
            backgroundImage = 'url(https://images.unsplash.com/photo-1601297183305-6df142704ea2?w=1920&q=80)';
    }
    
    bgAnimation.style.backgroundImage = backgroundImage;
}

function formatDate(timestamp, timezoneOffset = 0) {
    // If it's a Date object (for backward compatibility)
    if (timestamp instanceof Date) {
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return timestamp.toLocaleDateString('en-US', options);
    }
    
    // Calculate local time using the timezone offset
    const utcTime = timestamp * 1000; // Convert to milliseconds
    const localTime = new Date(utcTime + (timezoneOffset * 1000));
    
    // Get date components in UTC (since we already adjusted for timezone)
    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    
    const weekday = weekdays[localTime.getUTCDay()];
    const month = months[localTime.getUTCMonth()];
    const day = localTime.getUTCDate();
    const year = localTime.getUTCFullYear();
    const hours = localTime.getUTCHours();
    const minutes = localTime.getUTCMinutes();
    
    // Convert to 12-hour format
    const hour12 = hours % 12 || 12;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const minutesStr = minutes.toString().padStart(2, '0');
    
    return `${weekday}, ${month} ${day}, ${year} at ${hour12}:${minutesStr} ${ampm}`;
}

function formatTime(timestamp, timezoneOffset = 0) {
    // If timestamp is a Date object, handle it differently
    if (timestamp instanceof Date) {
        return timestamp.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true
        });
    }
    
    // Calculate local time using the timezone offset
    // timestamp is in seconds, timezoneOffset is in seconds
    const utcTime = timestamp * 1000; // Convert to milliseconds
    const localTime = new Date(utcTime + (timezoneOffset * 1000));
    
    // Extract hours and minutes
    const hours = localTime.getUTCHours();
    const minutes = localTime.getUTCMinutes();
    
    // Convert to 12-hour format
    const hour12 = hours % 12 || 12;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const minutesStr = minutes.toString().padStart(2, '0');
    
    return `${hour12}:${minutesStr} ${ampm}`;
}

function formatDayName(date) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Tomorrow';
    } else {
        return date.toLocaleDateString('en-US', { weekday: 'short' });
    }
}

function showLoading() {
    loading.classList.add('show');
    weatherDisplay.classList.remove('show');
    if (welcomeSection) welcomeSection.classList.add('hide');
    hideError();
}

function hideLoading() {
    loading.classList.remove('show');
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('show');
    weatherDisplay.classList.remove('show');
    if (welcomeSection) welcomeSection.classList.add('hide');
}

function hideError() {
    errorMessage.classList.remove('show');
}

// ==================== INITIALIZATION ====================
window.addEventListener('load', () => {
    displayRecentSearches();
    
    // Optional: Load default city or last searched
    if (recentSearches.length > 0) {
        // Uncomment to auto-load last search
        // getWeatherByCity(recentSearches[0]);
    }
});
