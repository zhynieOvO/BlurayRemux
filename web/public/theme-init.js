(() => {
  try {
    var stored = window.localStorage.getItem('mkv-maker-theme');
    var isDark =
      stored === 'dark' ||
      (stored !== 'light' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    var storedStyle = window.localStorage.getItem('mkv-maker-theme-style');
    var canvasByStyle = {
      macos: ['#f5f5f7', '#1c1c1e'],
      cinema: ['#f6f3ee', '#0e0d0c'],
      linear: ['#fafafa', '#09090b'],
      console: ['#ecebe6', '#111214'],
      paper: ['#f4f0e8', '#191815'],
    };
    var style = Object.prototype.hasOwnProperty.call(canvasByStyle, storedStyle)
      ? storedStyle
      : 'macos';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.dataset.themeStyle = style;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', canvasByStyle[style][isDark ? 1 : 0]);
    }
  } catch (_e) {}
})();
