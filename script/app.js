/**
 * SkyCast Weather Intelligence — Main Application
 * Modern, robust weather dashboard powered by Open-Meteo & Geolocation APIs
 */

// --- WMO Weather Code Mapping to Assets & Descriptions ---
const WMO_CODE_MAP = {
    0: { label: "Clear Sky", icon: "./images/clear.png", mood: "sunny" },
    1: { label: "Mainly Clear", icon: "./images/clear.png", mood: "sunny" },
    2: { label: "Partly Cloudy", icon: "./images/clouds.png", mood: "cloudy" },
    3: { label: "Overcast", icon: "./images/clouds.png", mood: "cloudy" },
    45: { label: "Foggy Mist", icon: "./images/mist.png", mood: "fog" },
    48: { label: "Depositing Rime Fog", icon: "./images/mist.png", mood: "fog" },
    51: { label: "Light Drizzle", icon: "./images/drizzle.png", mood: "rain" },
    53: { label: "Moderate Drizzle", icon: "./images/drizzle.png", mood: "rain" },
    55: { label: "Dense Drizzle", icon: "./images/drizzle.png", mood: "rain" },
    56: { label: "Light Freezing Drizzle", icon: "./images/snow.png", mood: "snow" },
    57: { label: "Dense Freezing Drizzle", icon: "./images/snow.png", mood: "snow" },
    61: { label: "Slight Rain", icon: "./images/rain.png", mood: "rain" },
    63: { label: "Moderate Rain", icon: "./images/rain.png", mood: "rain" },
    65: { label: "Heavy Rain", icon: "./images/rain.png", mood: "storm" },
    66: { label: "Freezing Rain", icon: "./images/snow.png", mood: "snow" },
    67: { label: "Heavy Freezing Rain", icon: "./images/snow.png", mood: "snow" },
    71: { label: "Slight Snowfall", icon: "./images/snow.png", mood: "snow" },
    73: { label: "Moderate Snowfall", icon: "./images/snow.png", mood: "snow" },
    75: { label: "Heavy Snowfall", icon: "./images/snow.png", mood: "snow" },
    77: { label: "Snow Grains", icon: "./images/snow.png", mood: "snow" },
    80: { label: "Slight Rain Showers", icon: "./images/rain.png", mood: "rain" },
    81: { label: "Moderate Rain Showers", icon: "./images/rain.png", mood: "rain" },
    82: { label: "Violent Rain Showers", icon: "./images/rain.png", mood: "storm" },
    85: { label: "Slight Snow Showers", icon: "./images/snow.png", mood: "snow" },
    86: { label: "Heavy Snow Showers", icon: "./images/snow.png", mood: "snow" },
    95: { label: "Thunderstorm", icon: "./images/rain.png", mood: "storm" },
    96: { label: "Thunderstorm with Slight Hail", icon: "./images/rain.png", mood: "storm" },
    99: { label: "Thunderstorm with Heavy Hail", icon: "./images/rain.png", mood: "storm" },
};

// --- Application State ---
const weatherState = {
    unit: localStorage.getItem('skycast_unit') || 'C', // 'C' or 'F'
    currentCity: {
        name: "Dhaka",
        country: "Bangladesh",
        country_code: "BD",
        latitude: 23.8103,
        longitude: 90.4125,
        timezone: "Asia/Dhaka"
    },
    weatherData: null,
    favorites: JSON.parse(localStorage.getItem('skycast_favorites') || '[]'),
    recentSearches: JSON.parse(localStorage.getItem('skycast_recent') || '[]'),
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initClock();
    setupEventListeners();
    setupModernDialogDismissal();
    loadCityWeather(weatherState.currentCity);
    renderFavoritesBadge();
});

// --- Clock & Date Display ---
function initClock() {
    const timeEl = document.getElementById('headerLiveTime');
    const dateEl = document.getElementById('headerLiveDate');

    function update() {
        const now = new Date();
        if (timeEl) {
            timeEl.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        }
        if (dateEl) {
            dateEl.textContent = now.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
        }
    }
    update();
    setInterval(update, 1000);
}

// --- Fetch Weather Forecast from Open-Meteo ---
async function loadCityWeather(cityObj) {
    weatherState.currentCity = cityObj;
    showWeatherSkeleton(true);

    const { latitude, longitude } = cityObj;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`;

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Weather fetch failed: ${res.status}`);
        const data = await res.json();
        weatherState.weatherData = data;

        // Save to recent searches
        addRecentSearch(cityObj);

        // Render UI
        renderCurrentWeather(data, cityObj);
        renderHourlyForecast(data);
        renderDailyForecast(data);
        updateDynamicBackground(data.current.weather_code, data.current.is_day);
        updateFavoriteButtonState();
        showWeatherSkeleton(false);

        showToast(`Weather updated for ${cityObj.name}, ${cityObj.country_code || ''}`, 'success', 'fa-cloud-sun');
    } catch (err) {
        console.error(err);
        showWeatherSkeleton(false);
        showToast(`Unable to fetch weather for ${cityObj.name}`, 'error', 'fa-triangle-exclamation');
    }
}

// --- Render Current Weather Card & Metrics ---
function renderCurrentWeather(data, city) {
    const current = data.current;
    const daily = data.daily;
    const info = WMO_CODE_MAP[current.weather_code] || { label: "Clear", icon: "./images/clear.png" };

    // City & Country
    document.getElementById('cityNameDisplay').textContent = city.name;
    document.getElementById('cityCountryDisplay').textContent = city.country || city.country_code || '';
    
    // Flag or country tag
    const flagEl = document.getElementById('cityFlagBadge');
    if (flagEl) {
        flagEl.textContent = city.country_code || '🌐';
    }

    // Temperatures
    const tempValue = formatTemp(current.temperature_2m);
    const feelsLikeValue = formatTemp(current.apparent_temperature);
    const maxTemp = formatTemp(daily.temperature_2m_max[0]);
    const minTemp = formatTemp(daily.temperature_2m_min[0]);

    document.getElementById('currentTempDisplay').textContent = tempValue;
    document.getElementById('feelsLikeDisplay').textContent = feelsLikeValue;
    document.getElementById('todayHighDisplay').textContent = maxTemp;
    document.getElementById('todayLowDisplay').textContent = minTemp;

    // Weather Icon & Label
    const iconImg = document.getElementById('currentWeatherIcon');
    if (iconImg) {
        iconImg.src = info.icon;
        iconImg.alt = info.label;
    }
    document.getElementById('weatherConditionLabel').textContent = info.label;

    // Metrics
    // 1. Humidity
    document.getElementById('humidityValue').textContent = `${current.relative_humidity_2m}%`;
    document.getElementById('humidityBar').style.width = `${current.relative_humidity_2m}%`;
    const humStatus = current.relative_humidity_2m > 70 ? 'Humid' : (current.relative_humidity_2m < 35 ? 'Dry' : 'Normal');
    document.getElementById('humidityStatus').textContent = humStatus;

    // 2. Wind
    const windSpeed = weatherState.unit === 'F' 
        ? `${(current.wind_speed_10m * 0.621371).toFixed(1)} mph`
        : `${current.wind_speed_10m.toFixed(1)} km/h`;
    document.getElementById('windSpeedValue').textContent = windSpeed;
    document.getElementById('windDirectionValue').textContent = `${getWindDirection(current.wind_direction_10m)} (${current.wind_direction_10m}°)`;

    // 3. Pressure
    document.getElementById('pressureValue').textContent = `${Math.round(current.surface_pressure)} hPa`;

    // 4. UV Index
    const uv = daily.uv_index_max ? daily.uv_index_max[0] : 4;
    document.getElementById('uvIndexValue').textContent = uv;
    document.getElementById('uvIndexCategory').textContent = getUvCategory(uv);

    // 5. Rain Chance
    const rainChance = daily.precipitation_probability_max ? daily.precipitation_probability_max[0] : 0;
    document.getElementById('rainProbabilityValue').textContent = `${rainChance}%`;

    // 6. Sunrise & Sunset
    if (daily.sunrise && daily.sunset) {
        const sunriseTime = new Date(daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const sunsetTime = new Date(daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        document.getElementById('sunriseValue').textContent = sunriseTime;
        document.getElementById('sunsetValue').textContent = sunsetTime;
    }

    // 7. Smart AI Advice
    document.getElementById('smartWeatherAdvice').textContent = generateWeatherAdvice(current, daily);
}

// --- Render Hourly Forecast (Next 24 Hours) ---
function renderHourlyForecast(data) {
    const container = document.getElementById('hourlyForecastList');
    if (!container || !data.hourly) return;

    const hourly = data.hourly;
    // Find current hour index
    const nowISO = new Date().toISOString().slice(0, 13);
    let startIndex = hourly.time.findIndex(t => t.startsWith(nowISO));
    if (startIndex === -1) startIndex = 0;

    const next24 = [];
    for (let i = startIndex; i < startIndex + 24 && i < hourly.time.length; i++) {
        next24.push({
            time: hourly.time[i],
            temp: hourly.temperature_2m[i],
            code: hourly.weather_code[i],
            rainProb: hourly.precipitation_probability[i] || 0
        });
    }

    container.innerHTML = next24.map((item, index) => {
        const timeObj = new Date(item.time);
        const timeStr = index === 0 ? 'Now' : timeObj.toLocaleTimeString([], { hour: 'numeric', hour12: true });
        const wInfo = WMO_CODE_MAP[item.code] || { icon: './images/clear.png', label: 'Clear' };

        return `
            <div class="flex-shrink-0 w-20 py-3 px-2 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md flex flex-col items-center justify-between text-center transition-all duration-200 border border-white/10 group">
                <span class="text-xs font-semibold text-white/90 mb-1">${timeStr}</span>
                <img src="${wInfo.icon}" alt="${wInfo.label}" class="w-8 h-8 object-contain my-1 group-hover:scale-110 transition-transform">
                <span class="text-sm font-extrabold text-white my-1">${formatTemp(item.temp)}</span>
                <div class="flex items-center gap-0.5 text-[10px] text-blue-200 font-bold">
                    <i class="fa-solid fa-droplet text-[8px] text-cyan-300"></i>
                    <span>${item.rainProb}%</span>
                </div>
            </div>
        `;
    }).join('');
}

// --- Render 7-Day Forecast ---
function renderDailyForecast(data) {
    const container = document.getElementById('dailyForecastList');
    if (!container || !data.daily) return;

    const daily = data.daily;
    const days = [];

    for (let i = 0; i < daily.time.length; i++) {
        days.push({
            date: daily.time[i],
            code: daily.weather_code[i],
            maxTemp: daily.temperature_2m_max[i],
            minTemp: daily.temperature_2m_min[i],
            rainProb: daily.precipitation_probability_max[i] || 0
        });
    }

    container.innerHTML = days.map((day, idx) => {
        const dateObj = new Date(day.date);
        const dayName = idx === 0 ? 'Today' : dateObj.toLocaleDateString([], { weekday: 'short' });
        const dateFormatted = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
        const wInfo = WMO_CODE_MAP[day.code] || { icon: './images/clear.png', label: 'Clear' };

        return `
            <div class="flex items-center justify-between py-3 px-4 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 transition-all duration-200">
                <!-- Day & Date -->
                <div class="w-24 text-left">
                    <h5 class="text-sm font-bold text-white">${dayName}</h5>
                    <p class="text-[11px] text-white/70">${dateFormatted}</p>
                </div>

                <!-- Weather Icon & Condition -->
                <div class="flex items-center gap-2 flex-grow justify-center sm:justify-start">
                    <img src="${wInfo.icon}" alt="${wInfo.label}" class="w-7 h-7 object-contain">
                    <span class="text-xs font-semibold text-white/90 hidden sm:inline">${wInfo.label}</span>
                </div>

                <!-- Rain Chance -->
                <div class="w-16 text-center text-xs font-bold text-cyan-200 flex items-center justify-center gap-1">
                    <i class="fa-solid fa-droplet text-[10px]"></i>
                    <span>${day.rainProb}%</span>
                </div>

                <!-- Min / Max Temp Bar -->
                <div class="w-28 flex items-center justify-end gap-2 font-bold text-xs text-white">
                    <span class="text-white/60">${formatTemp(day.minTemp)}</span>
                    <div class="w-12 h-1.5 rounded-full bg-white/20 overflow-hidden relative">
                        <div class="h-full bg-gradient-to-r from-cyan-400 to-amber-400 rounded-full w-3/4"></div>
                    </div>
                    <span>${formatTemp(day.maxTemp)}</span>
                </div>
            </div>
        `;
    }).join('');
}

// --- Dynamic Weather Backgrounds ---
function updateDynamicBackground(weatherCode, isDay = 1) {
    const card = document.getElementById('mainWeatherCard');
    if (!card) return;

    const info = WMO_CODE_MAP[weatherCode] || { mood: "sunny" };
    let bgGradient = "linear-gradient(135deg, #1e3a8a, #3b82f6)"; // Default Blue

    if (!isDay) {
        // Night
        bgGradient = "linear-gradient(135deg, #0f172a, #1e1b4b, #312e81)";
    } else {
        switch (info.mood) {
            case "sunny":
                bgGradient = "linear-gradient(135deg, #0284c7, #38bdf8, #0ea5e9)";
                break;
            case "cloudy":
                bgGradient = "linear-gradient(135deg, #334155, #64748b, #475569)";
                break;
            case "rain":
            case "storm":
                bgGradient = "linear-gradient(135deg, #0f172a, #1e293b, #334155)";
                break;
            case "snow":
                bgGradient = "linear-gradient(135deg, #475569, #94a3b8, #cbd5e1)";
                break;
            case "fog":
                bgGradient = "linear-gradient(135deg, #374151, #4b5563, #6b7280)";
                break;
        }
    }

    card.style.background = bgGradient;
}

// --- Geocoding Search & Autocomplete ---
let searchDebounceTimer = null;
async function searchCities(query) {
    const resultsContainer = document.getElementById('searchSuggestionsBox');
    if (!resultsContainer) return;

    if (!query || query.trim().length < 2) {
        resultsContainer.classList.add('hidden');
        resultsContainer.innerHTML = '';
        return;
    }

    try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=6&language=en&format=json`);
        const data = await res.json();

        if (!data.results || data.results.length === 0) {
            resultsContainer.innerHTML = `
                <div class="p-3 text-xs text-gray-500 text-center">
                    No matching city found
                </div>
            `;
            resultsContainer.classList.remove('hidden');
            return;
        }

        resultsContainer.innerHTML = data.results.map(city => `
            <div 
                onclick="selectSearchedCity(${JSON.stringify(city).replace(/"/g, '&quot;')})" 
                class="p-3 hover:bg-slate-100 cursor-pointer flex items-center justify-between border-b border-gray-100 last:border-none transition">
                <div class="text-left">
                    <span class="font-bold text-sm text-gray-900">${escapeHtml(city.name)}</span>
                    <span class="text-xs text-gray-500 ml-1">${escapeHtml(city.admin1 || '')}</span>
                </div>
                <div class="text-right">
                    <span class="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-600">${city.country_code || city.country}</span>
                </div>
            </div>
        `).join('');

        resultsContainer.classList.remove('hidden');
    } catch (err) {
        console.error('Search error:', err);
    }
}

function selectSearchedCity(city) {
    const resultsContainer = document.getElementById('searchSuggestionsBox');
    if (resultsContainer) resultsContainer.classList.add('hidden');

    const input = document.getElementById('citySearchInput');
    if (input) input.value = '';

    loadCityWeather({
        name: city.name,
        country: city.country,
        country_code: city.country_code,
        latitude: city.latitude,
        longitude: city.longitude,
        timezone: city.timezone
    });
}

// --- Geolocation ("My Location") ---
function getCurrentLocationWeather() {
    if (!navigator.geolocation) {
        showToast('Geolocation is not supported by your browser', 'warning', 'fa-location-crosshairs');
        return;
    }

    const btn = document.getElementById('myLocationBtn');
    if (btn) btn.innerHTML = `<span class="loading loading-spinner loading-xs mr-1"></span> Locating...`;

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            // Reverse lookup city name
            let cityName = "My Location";
            let countryCode = "GPS";
            try {
                const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${lat.toFixed(2)}&count=1&format=json`);
                // If direct reverse not available, use friendly name
                cityName = "Local Coordinates";
            } catch (e) {}

            loadCityWeather({
                name: cityName,
                country: "Local Area",
                country_code: countryCode,
                latitude: lat,
                longitude: lon,
                timezone: "auto"
            });

            if (btn) btn.innerHTML = `<i class="fa-solid fa-location-crosshairs mr-1"></i> My Location`;
        },
        (error) => {
            console.error('Geo error:', error);
            showToast('Unable to retrieve location. Please check browser permissions.', 'error', 'fa-location-dot');
            if (btn) btn.innerHTML = `<i class="fa-solid fa-location-crosshairs mr-1"></i> My Location`;
        },
        { timeout: 10000, enableHighAccuracy: true }
    );
}

// --- Favorites Management ---
function toggleCurrentCityFavorite() {
    const city = weatherState.currentCity;
    const index = weatherState.favorites.findIndex(f => f.name.toLowerCase() === city.name.toLowerCase());

    if (index > -1) {
        weatherState.favorites.splice(index, 1);
        showToast(`Removed ${city.name} from saved cities`, 'info', 'fa-star');
    } else {
        weatherState.favorites.push(city);
        showToast(`Saved ${city.name} to favorites!`, 'success', 'fa-star');
    }

    localStorage.setItem('skycast_favorites', JSON.stringify(weatherState.favorites));
    updateFavoriteButtonState();
    renderFavoritesBadge();
    renderFavoritesModal();
}

function updateFavoriteButtonState() {
    const btn = document.getElementById('favoriteToggleBtn');
    if (!btn) return;

    const isFav = weatherState.favorites.some(f => f.name.toLowerCase() === weatherState.currentCity.name.toLowerCase());
    if (isFav) {
        btn.innerHTML = `<i class="fa-solid fa-star text-amber-400 text-lg"></i>`;
        btn.title = "Remove from Favorites";
    } else {
        btn.innerHTML = `<i class="fa-regular fa-star text-white text-lg"></i>`;
        btn.title = "Add to Favorites";
    }
}

function renderFavoritesBadge() {
    const badge = document.getElementById('favBadgeCount');
    if (badge) {
        badge.textContent = weatherState.favorites.length;
        if (weatherState.favorites.length > 0) {
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }
}

function openFavoritesModal() {
    renderFavoritesModal();
    const modal = document.getElementById('favoritesModal');
    if (modal) modal.showModal();
}

function renderFavoritesModal() {
    const container = document.getElementById('favoritesListContainer');
    if (!container) return;

    if (weatherState.favorites.length === 0) {
        container.innerHTML = `
            <div class="py-8 text-center">
                <i class="fa-regular fa-star text-3xl text-gray-300 mb-2"></i>
                <p class="text-xs text-gray-500">No favorite cities saved yet. Tap the star icon on any city to pin it here.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = weatherState.favorites.map(c => `
        <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition">
            <div class="cursor-pointer flex-grow" onclick="loadCityWeather(${JSON.stringify(c).replace(/"/g, '&quot;')}); document.getElementById('favoritesModal').close();">
                <h5 class="text-sm font-bold text-gray-900">${escapeHtml(c.name)}</h5>
                <span class="text-xs text-gray-500">${c.country || c.country_code}</span>
            </div>
            <button onclick="removeFavorite('${escapeHtml(c.name)}')" class="text-red-400 hover:text-red-600 p-2 text-xs">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>
    `).join('');
}

function removeFavorite(cityName) {
    weatherState.favorites = weatherState.favorites.filter(c => c.name.toLowerCase() !== cityName.toLowerCase());
    localStorage.setItem('skycast_favorites', JSON.stringify(weatherState.favorites));
    updateFavoriteButtonState();
    renderFavoritesBadge();
    renderFavoritesModal();
}

// --- Recent Searches ---
function addRecentSearch(city) {
    weatherState.recentSearches = weatherState.recentSearches.filter(c => c.name.toLowerCase() !== city.name.toLowerCase());
    weatherState.recentSearches.unshift(city);
    if (weatherState.recentSearches.length > 5) weatherState.recentSearches.pop();
    localStorage.setItem('skycast_recent', JSON.stringify(weatherState.recentSearches));
}

// --- Temperature Unit Toggle (°C ⟷ °F) ---
function toggleUnit(newUnit) {
    if (weatherState.unit === newUnit) return;
    weatherState.unit = newUnit;
    localStorage.setItem('skycast_unit', newUnit);

    // Update button active classes
    const btnC = document.getElementById('unitBtnC');
    const btnF = document.getElementById('unitBtnF');

    if (newUnit === 'C') {
        btnC.classList.add('bg-white', 'text-blue-900', 'font-extrabold');
        btnC.classList.remove('text-white/70');
        btnF.classList.remove('bg-white', 'text-blue-900', 'font-extrabold');
        btnF.classList.add('text-white/70');
    } else {
        btnF.classList.add('bg-white', 'text-blue-900', 'font-extrabold');
        btnF.classList.remove('text-white/70');
        btnC.classList.remove('bg-white', 'text-blue-900', 'font-extrabold');
        btnC.classList.add('text-white/70');
    }

    if (weatherState.weatherData) {
        renderCurrentWeather(weatherState.weatherData, weatherState.currentCity);
        renderHourlyForecast(weatherState.weatherData);
        renderDailyForecast(weatherState.weatherData);
    }
}

function formatTemp(celsius) {
    if (celsius === undefined || celsius === null) return '--°';
    if (weatherState.unit === 'F') {
        const f = (celsius * 9/5) + 32;
        return `${Math.round(f)}°F`;
    }
    return `${Math.round(celsius)}°C`;
}

// --- Utilities ---
function getWindDirection(deg) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const idx = Math.round((deg % 360) / 22.5);
    return directions[idx % 16];
}

function getUvCategory(uv) {
    if (uv <= 2) return "Low";
    if (uv <= 5) return "Moderate";
    if (uv <= 7) return "High";
    if (uv <= 10) return "Very High";
    return "Extreme";
}

function generateWeatherAdvice(current, daily) {
    const code = current.weather_code;
    const temp = current.temperature_2m;
    const rain = daily.precipitation_probability_max ? daily.precipitation_probability_max[0] : 0;

    if (code >= 61 && code <= 99) {
        return "🌧️ Rainy conditions expected. Keep an umbrella handy and drive cautiously.";
    }
    if (temp >= 33) {
        return "☀️ High heat conditions. Stay well-hydrated and avoid direct midday sunlight.";
    }
    if (temp <= 12) {
        return "🧥 Chilly weather. Dress in warm layers before stepping outdoors.";
    }
    if (rain > 50) {
        return "☔ High chance of precipitation later today. Carry protective rain gear.";
    }
    return "✨ Pleasant weather conditions. Great time for outdoor activities and walks.";
}

function showWeatherSkeleton(loading) {
    const content = document.getElementById('weatherMainContent');
    const skeleton = document.getElementById('weatherSkeleton');
    if (!content || !skeleton) return;

    if (loading) {
        content.classList.add('opacity-40', 'pointer-events-none');
    } else {
        content.classList.remove('opacity-40', 'pointer-events-none');
    }
}

// --- Floating Toast Notifications ---
function showToast(message, type = 'info', iconClass = 'fa-circle-info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const colors = {
        success: 'bg-emerald-600 text-white',
        error: 'bg-rose-600 text-white',
        warning: 'bg-amber-500 text-white',
        info: 'bg-blue-600 text-white'
    };

    const toast = document.createElement('div');
    toast.className = `flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl ${colors[type] || colors.info} text-xs font-semibold transition-all duration-300 transform translate-y-4 opacity-0`;
    toast.innerHTML = `
        <i class="fa-solid ${iconClass} text-sm flex-shrink-0"></i>
        <span class="flex-grow">${escapeHtml(message)}</span>
        <button onclick="this.parentElement.remove()" class="opacity-70 hover:opacity-100 ml-2">
            <i class="fa-solid fa-xmark text-xs"></i>
        </button>
    `;

    container.appendChild(toast);

    setTimeout(() => toast.classList.remove('translate-y-4', 'opacity-0'), 10);
    setTimeout(() => {
        toast.classList.add('translate-y-4', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3200);
}

// --- Setup Event Listeners ---
function setupEventListeners() {
    // City Search Input
    const searchInput = document.getElementById('citySearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            clearTimeout(searchDebounceTimer);
            searchDebounceTimer = setTimeout(() => {
                searchCities(e.target.value);
            }, 300);
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target.value.trim()) {
                clearTimeout(searchDebounceTimer);
                searchCities(e.target.value);
            }
        });
    }

    // Close suggestions box on outside click
    document.addEventListener('click', (e) => {
        const box = document.getElementById('searchSuggestionsBox');
        const input = document.getElementById('citySearchInput');
        if (box && input && !box.contains(e.target) && e.target !== input) {
            box.classList.add('hidden');
        }
    });
}

// --- Modern Web Guidance: Dialog Light-Dismiss Fallback ---
function setupModernDialogDismissal() {
    const dialogs = document.querySelectorAll('dialog');
    dialogs.forEach(dialog => {
        if (!('closedBy' in HTMLDialogElement.prototype)) {
            dialog.addEventListener('click', (event) => {
                if (event.target !== dialog) return;
                const rect = dialog.getBoundingClientRect();
                const isDialogContent = (
                    rect.top <= event.clientY &&
                    event.clientY <= rect.top + rect.height &&
                    rect.left <= event.clientX &&
                    event.clientX <= rect.left + rect.width
                );
                if (isDialogContent) return;
                dialog.close();
            });
        }
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
