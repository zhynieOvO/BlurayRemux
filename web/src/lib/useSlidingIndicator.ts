import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, DependencyList, RefObject } from 'react';

export type SlidingIndicatorState = {
  visible: boolean;
  animated: boolean;
  style: CSSProperties;
};

/**
 * Measures the active element inside a `position: relative` container and returns
 * GPU-composited positioning styles for a sliding Liquid Glass highlight pill.
 */
export function useSlidingIndicator(
  containerRef: RefObject<HTMLElement | null>,
  activeSelector: string,
  deps: DependencyList
): SlidingIndicatorState {
  const hasMeasuredRef = useRef(false);
  const [state, setState] = useState<SlidingIndicatorState>({
    visible: false,
    animated: false,
    style: {},
  });

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const measure = () => {
      const active = container.querySelector<HTMLElement>(activeSelector);
      if (!active) {
        setState((prev) => (prev.visible ? { visible: false, animated: false, style: {} } : prev));
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      if (activeRect.width === 0 || activeRect.height === 0) {
        setState((prev) => (prev.visible ? { visible: false, animated: false, style: {} } : prev));
        return;
      }

      const left = activeRect.left - containerRect.left - container.clientLeft;
      const top = activeRect.top - containerRect.top - container.clientTop;
      const width = activeRect.width;
      const height = activeRect.height;
      const animated = hasMeasuredRef.current;
      hasMeasuredRef.current = true;

      setState({
        visible: true,
        animated,
        style: {
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate3d(${left}px, ${top}px, 0)`,
        },
      });
    };

    measure();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function') {
      resizeObserver = new ResizeObserver(() => measure());
      resizeObserver.observe(container);
    }
    window.addEventListener('resize', measure);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSelector, containerRef, ...deps]);

  return state;
}
