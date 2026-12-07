const floatingAccess = document.querySelector(".floating-access");
const audience = document.querySelector("#for-whom");
const offer = document.querySelector("#buy");

function updateFloatingAccess() {
  const passedAudience = audience.getBoundingClientRect().bottom <= 0;
  const offerBounds = offer.getBoundingClientRect();
  const offerVisible = offerBounds.top < window.innerHeight && offerBounds.bottom > 0;
  floatingAccess.hidden = !passedAudience || offerVisible;
}
window.addEventListener("scroll", updateFloatingAccess, { passive: true });
window.addEventListener("resize", updateFloatingAccess);
updateFloatingAccess();

function runCountdown(timers) {
  const duration = 10 * 60 * 1000;
  const storageKey = "venher-3v1-3-countdown-end";
  const start = Date.now();
  let deadline = start + duration;

  try {
    const savedDeadline = Number(sessionStorage.getItem(storageKey));
    if (savedDeadline > 0 && savedDeadline <= deadline) {
      deadline = savedDeadline;
    } else {
      sessionStorage.setItem(storageKey, String(deadline));
    }
  } catch {
    // Keep the countdown usable when browser storage is unavailable.
  }

  function update() {
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const minutes = String(Math.floor(remaining / 60)).padStart(2, "0");
    const seconds = String(remaining % 60).padStart(2, "0");
    const display = minutes + ":" + seconds;
    for (const timer of timers) {
      timer.textContent = display;
    }
    if (remaining > 0) {
      window.setTimeout(update, 250);
    }
  }

  update();
  for (const timer of timers) {
    timer.hidden = false;
  }
}

runCountdown(document.querySelectorAll("[data-countdown]"));
