document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("startBtn");
  const historyBtn = document.getElementById("historyBtn");

  startBtn.addEventListener("click", () => {
    window.location.href = "map.html"; // переход на карту
  });

  historyBtn.addEventListener("click", () => {
    window.location.href = "history.html"; // переход на историю
  });
});
