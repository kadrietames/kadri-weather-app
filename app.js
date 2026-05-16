const btn = document.querySelector("#search-btn");
const input = document.querySelector("#city-input");
const apiKey = "dbd4ef981b052f07bd1c44c75c70cc6c";

// Weather condition → body class + hourly icons
const conditionMap = {
  Clear: { cls: "clear", icon: "☀️" },
  Clouds: { cls: "clouds", icon: "☁️" },
  Rain: { cls: "rain", icon: "🌧️" },
  Drizzle: { cls: "rain", icon: "🌦️" },
  Thunderstorm: { cls: "thunderstorm", icon: "⛈️" },
  Snow: { cls: "snow", icon: "❄️" },
  Mist: { cls: "mist", icon: "🌫️" },
  Fog: { cls: "mist", icon: "🌫️" },
  Haze: { cls: "mist", icon: "🌫️" },
};

const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

btn.addEventListener("click", function () {
  const city = input.value.trim();
  if (!city) return;

  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  // Fetch current weather
  fetch(currentUrl)
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      const condition = data.weather[0].main;
      const map = conditionMap[condition] || { cls: "default", icon: "🌡️" };

      // Update background
      document.body.className = map.cls;

      // Update main display
      document.getElementById("city-name").textContent =
        data.name + ", " + data.sys.country;
      document.getElementById("temperature").textContent =
        Math.round(data.main.temp) + "°";
      document.getElementById("condition").textContent =
        data.weather[0].description;
      document.getElementById("high-low").innerHTML =
        "H:" +
        Math.round(data.main.temp_max) +
        "°&nbsp;&nbsp;L:" +
        Math.round(data.main.temp_min) +
        "°";
      document.getElementById("humidity").innerHTML =
        data.main.humidity + '<span class="tile-unit">%</span>';
      document.getElementById("wind").innerHTML =
        data.wind.speed + '<span class="tile-unit"> m/s</span>';
      document.getElementById("feels-like").innerHTML =
        Math.round(data.main.feels_like) + '<span class="tile-unit">°</span>';
      document.getElementById("visibility").innerHTML =
        (data.visibility / 1000).toFixed(1) +
        '<span class="tile-unit"> km</span>';

      // Show sections
      document.getElementById("weather-main").style.display = "block";
      document.getElementById("extra-info").style.display = "grid";
    });

  // Fetch 5-day forecast
  fetch(forecastUrl)
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      const list = data.list;

      // --- Hourly (next 6 entries = every 3hrs) ---
      const hourlyScroll = document.getElementById("hourly-scroll");
      hourlyScroll.innerHTML = "";

      for (let i = 0; i < 6; i++) {
        const item = list[i];
        const time = new Date(item.dt * 1000);
        const hour = time.getHours();
        const label =
          i === 0 ? "Now" : (hour % 12 || 12) + (hour < 12 ? "am" : "pm");
        const condition = item.weather[0].main;
        const icon = (conditionMap[condition] || { icon: "🌡️" }).icon;
        const temp = Math.round(item.main.temp) + "°";

        hourlyScroll.innerHTML += `
          <div class="hour-item">
            <span class="hour-time">${label}</span>
            <span class="hour-icon">${icon}</span>
            <span class="hour-temp">${temp}</span>
          </div>`;
      }

      // --- Daily (one entry per day) ---
      const dailySection = document.getElementById("daily-section");
      dailySection.innerHTML = '<p class="text-xs font-semibold uppercase tracking-widest text-white/60 px-4 py-3">📅 5-Day Forecast</p>';

      const seen = {};
      let count = 0;

      for (let i = 0; i < list.length && count < 5; i++) {
        const item = list[i];
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();

        if (!seen[dayKey]) {
          seen[dayKey] = {
            min: item.main.temp_min,
            max: item.main.temp_max,
            condition: item.weather[0].main,
          };
        } else {
          seen[dayKey].min = Math.min(seen[dayKey].min, item.main.temp_min);
          seen[dayKey].max = Math.max(seen[dayKey].max, item.main.temp_max);
        }
      }

      const uniqueDays = Object.keys(seen).slice(0, 5);
      uniqueDays.forEach(function (dayKey, index) {
        const info = seen[dayKey];
        const date = new Date(dayKey);
        const dayName = index === 0 ? "Today" : days[date.getDay()];
        const icon = (conditionMap[info.condition] || { icon: "🌡️" }).icon;
        const low = Math.round(info.min);
        const high = Math.round(info.max);
        const fillPct = Math.round(((high - low) / 20) * 100);

        dailySection.innerHTML += `
      <div class="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white">
      <span class="text-sm font-medium w-12">${dayName}</span>
      <span class="text-xl">${icon}</span>
      <div class="flex items-center gap-2 ml-auto">
      <span class="text-sm opacity-60">${low}°</span>
      <div class="w-20 h-1 bg-white/20 rounded-full overflow-hidden">
        <div class="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full" style="width:${fillPct}%"></div>
      </div>
      <span class="text-sm font-semibold">${high}°</span>
      </div>
      </div>`;
        count++;
      });

      document.getElementById("forecast-card").style.display = "block";
    });
});

// Allow pressing Enter to search
input.addEventListener("keydown", function (e) {
  if (e.key === "Enter") btn.click();
});
