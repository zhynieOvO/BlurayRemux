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
      meta.setAttribute('content', isDark ? '#1c1c1e' : '#f5f5f7');
    }
  } catch (_e) {}
})();
