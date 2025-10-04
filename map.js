// map.js
const mapImg = document.getElementById("world-map");

// 🔑 Вставь сюда свой API-ключ
const API_KEY = "demo_yandex_weather_api_key_ca6d09349ba0";

// проекция: будет Mercator
const PROJECTION = "mercator";

// Видимый диапазон карты (для формул проекции)
const LAT_MAX = 70;    // верхняя широта
const LAT_MIN = -33;   // нижняя широта
const LON_MIN = -180;
const LON_MAX = 180;

// --- Skeleton ---
function showSkeleton() {
  const old = document.getElementById("weather-popup");
  if (old) old.remove();

  const popup = document.createElement("div");
  popup.id = "weather-popup";
  popup.className = "absolute right-6 bottom-6 w-72 p-4 bg-white/95 rounded-xl shadow-lg z-50";

  popup.innerHTML = `
    <div class="animate-pulse space-y-3">
      <div class="h-6 bg-gray-300 rounded w-3/4"></div>
      <div class="h-10 bg-gray-300 rounded w-1/2"></div>
      <div class="h-4 bg-gray-300 rounded w-full"></div>
      <div class="h-4 bg-gray-300 rounded w-2/3"></div>
    </div>
  `;
  document.body.appendChild(popup);
}

// --- Карточка с погодой ---
function showWeatherPopup(place, temp, condition, feels_like, lat, lon) {
  const old = document.getElementById("weather-popup");
  if (old) old.remove();

  const popup = document.createElement("div");
  popup.id = "weather-popup";
  popup.className = "absolute right-6 bottom-6 w-80 p-4 bg-white rounded-xl shadow-lg z-50";

  popup.innerHTML = `
    <div class="flex justify-between items-center mb-2">
      <h3 class="text-lg font-semibold">${place}</h3>
      <button id="close-weather" class="text-gray-500 hover:text-gray-800">✕</button>
    </div>
    <div class="flex items-center justify-between mb-3">
      <div>
        <div class="text-3xl font-bold">${temp}°C</div>
        <div class="text-sm text-gray-600">Ощущается как ${feels_like}°C</div>
      </div>
      <div class="text-right">
        <div class="text-sm text-gray-700">${condition}</div>
      </div>
    </div>
    <div class="text-xs text-gray-500">
      📍 Координаты: <br>
      широта: ${lat.toFixed(4)}, долгота: ${lon.toFixed(4)}
    </div>
  `;

  document.body.appendChild(popup);

  document.getElementById("close-weather").addEventListener("click", () => {
    popup.remove();
  });
}

// --- Запрос к API ---
async function fetchYandexWeather(lat, lon) {
  const url = `https://api.weather.yandex.ru/v2/forecast?lat=${lat}&lon=${lon}&lang=ru_RU&limit=1&hours=false&extra=false`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      "X-Yandex-Weather-Key": API_KEY
    }
  });
  if (!res.ok) throw new Error(`API ответил: ${res.status}`);
  return res.json();
}

// --- Преобразования пикселей -> координаты ---
function pixelToLon(x, rect) {
  return LON_MIN + (x / rect.width) * (LON_MAX - LON_MIN);
}

// Для Mercator: перевод Y в широту
function pixelToLatFromMercator(y, rect) {
  const yNorm = y / rect.height;
  const latRadMax = LAT_MAX * Math.PI / 180;
  const latRadMin = LAT_MIN * Math.PI / 180;

  const mercatorMax = Math.log(Math.tan(Math.PI / 4 + latRadMax / 2));
  const mercatorMin = Math.log(Math.tan(Math.PI / 4 + latRadMin / 2));

  const mercatorY = mercatorMax + (mercatorMin - mercatorMax) * yNorm;
  const latRad = 2 * Math.atan(Math.exp(mercatorY)) - Math.PI / 2;
  return latRad * 180 / Math.PI;
}

// --- Обработка клика по карте ---
mapImg.addEventListener("click", async (event) => {
  const rect = mapImg.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

  const lon = pixelToLon(x, rect);
  const lat = pixelToLatFromMercator(y, rect);

  console.debug(`x=${x.toFixed(1)}, y=${y.toFixed(1)}, lat≈${lat.toFixed(4)}, lon≈${lon.toFixed(4)}`);

  try {
    showSkeleton();

    const data = await fetchYandexWeather(lat, lon);
    const fact = data.fact || {};
    const placeName =
      data.geo_object?.locality?.name ||
      data.geo_object?.province?.name ||
      data.geo_object?.country?.name ||
      `${lat.toFixed(4)}, ${lon.toFixed(4)}`;

    showWeatherPopup(
      placeName,
      fact.temp ?? "—",
      fact.condition ?? "—",
      fact.feels_like ?? "—",
      lat,
      lon
    );

    const history = JSON.parse(localStorage.getItem("mapHistory")) || [];
    history.unshift({
      lat: +lat.toFixed(4),
      lon: +lon.toFixed(4),
      place: placeName,
      temp: fact.temp ?? null,
      condition: fact.condition ?? null,
      date: new Date().toLocaleString()
    });
    localStorage.setItem("mapHistory", JSON.stringify(history.slice(0, 20)));
  } catch (err) {
    console.error(err);
    alert("Не удалось получить данные погоды: " + err.message);
  }
});

// --- Кнопка История ---
function goToHistory() {
  window.location.href = "history.html";
}
