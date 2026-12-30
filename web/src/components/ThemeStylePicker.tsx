import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Palette } from 'lucide-react';
import { getMessages, type Locale } from '../i18n';
import {
  THEME_STYLES,
  THEME_STYLE_SWATCHES,
  type Theme,
  type ThemeStyle,
} from '../theme';
import { Button } from './Button';

type ThemeStylePickerProps = {
  theme: Theme;
  themeStyle: ThemeStyle;
  locale: Locale;
  onSelect: (style: ThemeStyle) => void;
};

export function ThemeStylePicker({
  theme,
  themeStyle,
  locale,
  onSelect,
}: ThemeStylePickerProps) {
  const text = getMessages(locale);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const currentMeta = text.layout.themeStyles[themeStyle];
  const currentSwatch = THEME_STYLE_SWATCHES[themeStyle][theme];

  useEffect(() => {
    if (!open) {
      return;
    }
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <Button
        variant="ghost"
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${text.layout.themeStyleButton}: ${currentMeta.name}`}
        title={text.layout.themeStyleButton}
        onClick={() => setOpen((prev) => !prev)}
        className="px-2 sm:px-2.5"
      >
        <Palette className="h-3.5 w-3.5" aria-hidden="true" />
        <span
          className="h-2.5 w-2.5 rounded-full shrink-0 ring-1 ring-black/15 dark:ring-white/25"
          style={{ backgroundColor: currentSwatch.accent }}
          aria-hidden="true"
        />
        <span className="hidden sm:inline">{currentMeta.name}</span>
        <ChevronDown
          className={`h-3 w-3 opacity-70 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </Button>

      {open ? (
        <div
          role="menu"
          aria-label={text.layout.themeStyleHeading}
          className="mac-popover"
        >
          <div className="mac-popover__header">{text.layout.themeStyleHeading}</div>
          <div className="mac-popover__list">
            {THEME_STYLES.map((style) => {
              const isActive = style === themeStyle;
              const info = text.layout.themeStyles[style];
              const swatch = THEME_STYLE_SWATCHES[style][theme];
              return (
                <button
                  key={style}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isActive}
                  className="mac-popover__item"
                  onClick={() => {
                    onSelect(style);
                    setOpen(false);
                  }}
                >
                  <span
                    className="mac-popover__swatch"
                    style={{ backgroundColor: swatch.canvas }}
                    aria-hidden="true"
                  >
                    <span
                      className="mac-popover__swatch-card"
                      style={{ backgroundColor: swatch.surface }}
                    >
                      <span
                        className="mac-popover__swatch-accent"
                        style={{ backgroundColor: swatch.accent }}
                      />
                    </span>
                  </span>
                  <span className="mac-popover__copy">
                    <span className="mac-popover__title">{info.name}</span>
                    <span className="mac-popover__desc">{info.description}</span>
                  </span>
                  <span className="mac-popover__check" aria-hidden="true">
                    {isActive ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
