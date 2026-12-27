import { useEffect, useRef } from 'react';

const SECTION_IDS = [
  'ganesh',
  'scroll',
  'blessings',
  'families',
  'celebrations',
  'venue',
  'rsvp',
  'pre-wedding',
  'send-wishes',
  'share-photos',
] as const;

// All holds/pauses include +2s as requested
const IDLE_RESUME_MS = 6500;
const VERTICAL_GLIDE_MS = 1150;
const HORIZONTAL_GLIDE_MS = 850;

const FIRST_HOLD_MS: Record<string, number> = {
  ganesh: 6700,
  scroll: 6800,
  blessings: 5000,
  families: 5200,
  celebrations: 5800,
  venue: 5400,
  rsvp: 5400,
  'send-wishes': 5400,
  'share-photos': 0,
};

const RETURN_HOLD_MS: Record<string, number> = {
  ganesh: 4600,
  scroll: 5000,
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface UseAutoScrollOptions {
  onArriveScrollSection: () => void;
  carouselRef: React.RefObject<HTMLDivElement | null>;
}

export function useAutoScroll({ onArriveScrollSection, carouselRef }: UseAutoScrollOptions) {
  const programmaticRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const finishedRef = useRef(false);
  const visitedRef = useRef<Set<string>>(new Set());
  const onArriveRef = useRef(onArriveScrollSection);

  useEffect(() => {
    onArriveRef.current = onArriveScrollSection;
  }, [onArriveScrollSection]);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const clearTimers = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };

    const clearIdle = () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };

    const isBlockedByUi = () => {
      if (document.hidden) return true;
      if (document.querySelector('[role="dialog"]')) return true;
      const active = document.activeElement;
      if (
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          (active as HTMLElement).isContentEditable)
      ) {
        return true;
      }
      return false;
    };

    const getCurrentSectionIndex = (): number => {
      const mid = window.scrollY + window.innerHeight * 0.42;
      let best = 0;
      for (let i = 0; i < SECTION_IDS.length; i++) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (!el) continue;
        if (el.offsetTop <= mid) {
          best = i;
        }
      }
      return best;
    };

    const animateScrollY = (targetY: number, onDone: () => void) => {
      clearTimers();
      const startY = window.scrollY;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const clampedTarget = Math.max(0, Math.min(maxScroll, targetY));
      const delta = clampedTarget - startY;

      if (Math.abs(delta) < 6) {
        onDone();
        return;
      }

      const start = performance.now();
      programmaticRef.current = true;

      const step = (now: number) => {
        if (pausedRef.current || isBlockedByUi()) {
          programmaticRef.current = false;
          rafRef.current = null;
          scheduleIdleResume();
          return;
        }
        const t = Math.min(1, (now - start) / VERTICAL_GLIDE_MS);
        window.scrollTo(0, startY + delta * easeInOutCubic(t));
        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          rafRef.current = null;
          window.setTimeout(() => {
            programmaticRef.current = false;
          }, 80);
          onDone();
        }
      };

      rafRef.current = requestAnimationFrame(step);
    };

    const animateCarousel = (onAllDone: () => void) => {
      const scroller = carouselRef.current;
      if (!scroller) {
        timerRef.current = window.setTimeout(onAllDone, 4800);
        return;
      }

      const isDesktopGrid = window.getComputedStyle(scroller).display === 'none';
      if (isDesktopGrid) {
        timerRef.current = window.setTimeout(onAllDone, 5800);
        return;
      }

      const maxLeft = scroller.scrollWidth - scroller.clientWidth;
      if (maxLeft <= 24) {
        timerRef.current = window.setTimeout(onAllDone, 4800);
        return;
      }

      if (scroller.scrollLeft >= maxLeft - 12) {
        timerRef.current = window.setTimeout(onAllDone, 3600);
        return;
      }

      const stepNext = () => {
        if (pausedRef.current || isBlockedByUi()) {
          scheduleIdleResume();
          return;
        }
        const curMax = scroller.scrollWidth - scroller.clientWidth;
        if (scroller.scrollLeft >= curMax - 12) {
          timerRef.current = window.setTimeout(onAllDone, 3700);
          return;
        }
        const stride = Math.max(240, Math.round(scroller.clientWidth * 0.78));
        const target = Math.min(curMax, scroller.scrollLeft + stride);
        const startLeft = scroller.scrollLeft;
        const delta = target - startLeft;
        const start = performance.now();
        programmaticRef.current = true;

        const tick = (now: number) => {
          if (pausedRef.current || isBlockedByUi()) {
            programmaticRef.current = false;
            rafRef.current = null;
            scheduleIdleResume();
            return;
          }
          const t = Math.min(1, (now - start) / HORIZONTAL_GLIDE_MS);
          scroller.scrollLeft = startLeft + delta * easeInOutCubic(t);
          if (t < 1) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            rafRef.current = null;
            window.setTimeout(() => {
              programmaticRef.current = false;
            }, 80);
            const reachedEnd = scroller.scrollLeft >= curMax - 12;
            timerRef.current = window.setTimeout(
              reachedEnd ? onAllDone : stepNext,
              reachedEnd ? 3700 : 3800
            );
          }
        };

        rafRef.current = requestAnimationFrame(tick);
      };

      // Initial pause on photo gallery carousel
      timerRef.current = window.setTimeout(stepNext, 3400);
    };

    const runFromIndex = (idx: number) => {
      if (pausedRef.current || finishedRef.current) return;
      if (isBlockedByUi()) {
        scheduleIdleResume();
        return;
      }
      if (idx >= SECTION_IDS.length - 1) {
        // Resting on final section ('share-photos') — stop naturally
        finishedRef.current = true;
        return;
      }

      const currentId = SECTION_IDS[idx];
      const nextId = SECTION_IDS[idx + 1];
      const alreadyVisited = visitedRef.current.has(currentId);
      visitedRef.current.add(currentId);

      const proceedToNext = () => {
        if (pausedRef.current || isBlockedByUi()) {
          scheduleIdleResume();
          return;
        }
        const nextEl = document.getElementById(nextId);
        if (!nextEl) {
          finishedRef.current = true;
          return;
        }
        animateScrollY(nextEl.offsetTop, () => {
          if (nextId === 'share-photos') {
            finishedRef.current = true;
            return;
          }
          if (nextId === 'scroll' && !visitedRef.current.has('scroll')) {
            // Wait 850ms before auto-opening the scroll + petals, then hold 6800ms
            visitedRef.current.add('scroll');
            timerRef.current = window.setTimeout(() => {
              if (pausedRef.current || isBlockedByUi()) {
                scheduleIdleResume();
                return;
              }
              onArriveRef.current();
              timerRef.current = window.setTimeout(() => {
                runFromIndex(idx + 1);
              }, FIRST_HOLD_MS.scroll);
            }, 850);
            return;
          }
          runFromIndex(idx + 1);
        });
      };

      if (currentId === 'pre-wedding') {
        animateCarousel(proceedToNext);
        return;
      }

      const hold =
        alreadyVisited && currentId in RETURN_HOLD_MS
          ? RETURN_HOLD_MS[currentId]
          : FIRST_HOLD_MS[currentId] ?? 5400;

      timerRef.current = window.setTimeout(proceedToNext, hold);
    };

    const scheduleIdleResume = () => {
      clearIdle();
      const curIdx = getCurrentSectionIndex();
      if (curIdx >= SECTION_IDS.length - 1) {
        finishedRef.current = true;
        return;
      }
      if (finishedRef.current) return;
      idleTimerRef.current = window.setTimeout(() => {
        if (isBlockedByUi()) {
          scheduleIdleResume();
          return;
        }
        const resumeIdx = getCurrentSectionIndex();
        if (resumeIdx >= SECTION_IDS.length - 1) {
          finishedRef.current = true;
          return;
        }
        pausedRef.current = false;
        runFromIndex(resumeIdx);
      }, IDLE_RESUME_MS);
    };

    const pauseByUser = () => {
      if (programmaticRef.current) return;
      pausedRef.current = true;
      clearTimers();
      const curIdx = getCurrentSectionIndex();
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
      finishedRef.current = atBottom || curIdx >= SECTION_IDS.length - 1;
      if (!finishedRef.current) {
        scheduleIdleResume();
      } else {
        clearIdle();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (
        [
          'ArrowDown',
          'ArrowUp',
          'ArrowLeft',
          'ArrowRight',
          'PageDown',
          'PageUp',
          'Home',
          'End',
          ' ',
        ].includes(e.key)
      ) {
        pauseByUser();
      }
    };

    const onWheel = () => pauseByUser();
    const onTouchStart = () => pauseByUser();
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button[aria-pressed]')) return;
      pauseByUser();
    };
    const onFocusIn = () => {
      if (isBlockedByUi()) {
        pausedRef.current = true;
        clearTimers();
        clearIdle();
      }
    };
    const onFocusOut = () => {
      scheduleIdleResume();
    };
    const onVisibility = () => {
      if (document.hidden) {
        pausedRef.current = true;
        clearTimers();
        clearIdle();
      } else {
        scheduleIdleResume();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibility);

    // Initial check: don't auto-start if already resting on final section
    const startIdx = getCurrentSectionIndex();
    if (startIdx >= SECTION_IDS.length - 1) {
      finishedRef.current = true;
    } else {
      runFromIndex(startIdx);
    }

    return () => {
      clearTimers();
      clearIdle();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [carouselRef]);
}
