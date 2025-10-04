document.addEventListener("DOMContentLoaded", () => {
  const historyContainer = document.getElementById("historyContainer");
  const history = JSON.parse(localStorage.getItem("mapHistory")) || [];

  if (history.length === 0) {
    historyContainer.innerHTML = `<p class="text-gray-500 text-center">История пока пуста.</p>`;
  } else {
    history.forEach(entry => {
      const card = document.createElement("div");
      card.className = "bg-white rounded-xl shadow p-4 flex flex-col gap-1";

      card.innerHTML = `
        <h2 class="font-semibold text-lg">${entry.place}</h2>
        <p class="text-sm text-gray-600">📍 Координаты: широта ${entry.lat}, долгота ${entry.lon}</p>
        <p class="text-sm text-gray-600">🌡 Температура: ${entry.temp ?? "—"}°C, Состояние: ${entry.condition ?? "—"}</p>
        <p class="text-xs text-gray-500">🕒 ${entry.date}</p>
      `;

      historyContainer.appendChild(card);
    });
  }

  // Кнопка "Вернуться к карте"
  document.getElementById("backToMap").addEventListener("click", () => {
    window.location.href = "map.html";
  });
});
