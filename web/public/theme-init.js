(() => {
  try {
    var stored = window.localStorage.getItem('mkv-maker-theme');
    var isDark =
      stored === 'dark' ||
      (stored !== 'light' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#0b0e14' : '#eef2f8');
    }
  } catch (_e) {}
})();
