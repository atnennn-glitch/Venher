const audience = document.querySelector('#audience');
const checkout = document.querySelector('#access');
const floatingAccess = document.querySelector('#floating-access');

function updateFloatingAccess() {
  const checkoutBounds = checkout.getBoundingClientRect();
  const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const passedAudience = audience.getBoundingClientRect().bottom <= scrollPadding + 1;
  const checkoutInView = checkoutBounds.top < window.innerHeight && checkoutBounds.bottom > 0;
  floatingAccess.hidden = !passedAudience || checkoutInView;
}

window.addEventListener('scroll', updateFloatingAccess, { passive: true });
window.addEventListener('resize', updateFloatingAccess);
window.addEventListener('pageshow', updateFloatingAccess);
updateFloatingAccess();

const clock = document.querySelector('#checkout-clock');
const timer = document.querySelector('#checkout-time');
const cycleInSeconds = 10 * 60;
const storageKey = 'venher-beauty-timer-start';
let startedAt = Date.now();

try {
  const previousStart = Number(sessionStorage.getItem(storageKey));
  if (previousStart > 0 && previousStart <= startedAt) {
    startedAt = previousStart;
  } else {
    sessionStorage.setItem(storageKey, String(startedAt));
  }
} catch {
  // The timer still runs when session storage is unavailable.
}

function updateTimer() {
  const elapsedSeconds = Math.floor(Math.max(0, Date.now() - startedAt) / 1000);
  const remaining = cycleInSeconds - elapsedSeconds % cycleInSeconds;
  const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
  const seconds = String(remaining % 60).padStart(2, '0');
  timer.textContent = minutes + ':' + seconds;
}

updateTimer();
clock.hidden = false;
window.setInterval(updateTimer, 1000);
