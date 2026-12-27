import { useCallback, useEffect, useRef, useState } from 'react';
import { WEDDING } from '../data/wedding';

const TARGET_VOLUME = 0.85;
const FADE_MS = 950;

function safeGetVolume(audio: HTMLAudioElement): number {
  try {
    return typeof audio.volume === 'number' ? audio.volume : TARGET_VOLUME;
  } catch {
    return TARGET_VOLUME;
  }
}

function safeSetVolume(audio: HTMLAudioElement, value: number): void {
  try {
    audio.volume = Math.max(0, Math.min(1, value));
  } catch {
    // iOS Safari treats audio.volume as read-only
  }
}

export function useWeddingAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const desiredPlayingRef = useRef(false);
  const pausedByVisibilityRef = useRef(false);
  const userMutedRef = useRef(false);
  const unlockedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeVolume = useCallback(
    (audio: HTMLAudioElement, to: number, duration = FADE_MS, onDone?: () => void) => {
      cancelFade();
      const from = safeGetVolume(audio);
      const start = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        safeSetVolume(audio, from + (to - from) * eased);
        if (t < 1) {
          fadeRafRef.current = requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onDone?.();
        }
      };

      fadeRafRef.current = requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const play = useCallback(
    (fromGesture = false) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (!fromGesture && userMutedRef.current) return;
      if (fromGesture && userMutedRef.current) return;

      desiredPlayingRef.current = true;
      pausedByVisibilityRef.current = false;

      if (document.hidden) return;

      if (!audio.paused) {
        unlockedRef.current = true;
        if (safeGetVolume(audio) < TARGET_VOLUME) {
          fadeVolume(audio, TARGET_VOLUME, 600);
        }
        setIsPlaying(true);
        setIsMuted(false);
        return;
      }

      // Invoke audio.play() synchronously to preserve iOS Safari user gesture activation
      safeSetVolume(audio, 0);
      const result = audio.play();
      if (result && typeof result.then === 'function') {
        result
          .then(() => {
            unlockedRef.current = true;
            setIsPlaying(true);
            setIsMuted(false);
            fadeVolume(audio, TARGET_VOLUME, FADE_MS);
          })
          .catch(() => {
            // Autoplay blocked until the next explicit user gesture
          });
      }
    },
    [fadeVolume]
  );

  const startMusic = useCallback(() => {
    play(true);
  }, [play]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!isPlaying || isMuted || audio.paused) {
      userMutedRef.current = false;
      desiredPlayingRef.current = true;
      setIsMuted(false);
      // Synchronous audio.play() inside the toggle click handler for iOS Safari
      safeSetVolume(audio, 0);
      const result = audio.play();
      if (result && typeof result.then === 'function') {
        result
          .then(() => {
            unlockedRef.current = true;
            setIsPlaying(true);
            fadeVolume(audio, TARGET_VOLUME, 650);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    } else {
      userMutedRef.current = true;
      desiredPlayingRef.current = false;
      setIsMuted(true);
      fadeVolume(audio, 0, 500, () => {
        audio.pause();
        setIsPlaying(false);
      });
    }
  }, [fadeVolume, isMuted, isPlaying]);

  useEffect(() => {
    const audio = new Audio(WEDDING.audioUrl);
    audio.loop = true;
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    safeSetVolume(audio, 0);
    audioRef.current = audio;

    const handleVisibility = () => {
      const current = audioRef.current;
      if (!current) return;
      if (document.hidden) {
        if (!current.paused) {
          pausedByVisibilityRef.current = true;
          cancelFade();
          current.pause();
          setIsPlaying(false);
        }
      } else if (
        pausedByVisibilityRef.current &&
        desiredPlayingRef.current &&
        !userMutedRef.current
      ) {
        pausedByVisibilityRef.current = false;
        safeSetVolume(current, 0);
        current
          .play()
          .then(() => {
            setIsPlaying(true);
            fadeVolume(current, TARGET_VOLUME, 700);
          })
          .catch(() => {
            setIsPlaying(false);
          });
      }
    };

    const handleFirstGesture = (e: Event) => {
      if (unlockedRef.current || userMutedRef.current) return;
      const target = e.target as HTMLElement | null;
      // Ignore clicks inside the floating music toggle button so mute/unmute never races
      if (target && target.closest('button[aria-pressed]')) return;
      play(true);
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('touchend', handleFirstGesture, { passive: true });
    window.addEventListener('click', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('touchend', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      cancelFade();
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [cancelFade, fadeVolume, play]);

  return { isPlaying, isMuted, play, startMusic, toggleMute };
}
