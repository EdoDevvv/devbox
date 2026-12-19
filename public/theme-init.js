// Runs before the app renders so the correct theme is applied on first paint.
// Kept in a separate file so the Content-Security-Policy can forbid inline scripts.
(function () {
  try {
    var stored = localStorage.getItem('devbox:theme');
    var preference = stored ? JSON.parse(stored) : 'system';
    var dark =
      preference === 'dark' ||
      (preference !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (_error) {
    // Ignore storage errors (for example, when storage is disabled).
  }
})();
