import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface LoadingScreenProps {
  onStartReveal: () => void;
  onComplete: () => void;
  onImmediateDismiss: () => void;
}

const LOADING_VIDEO_SRC =
  '/assets/aistudio/Air_Crown_logo_animation_reveal_3c6a7ebe_c9a2b229.mp4';

// Safety timeouts so visitors are never stuck if the network stalls or onEnded fails
const LOAD_TIMEOUT_MS = 8000;
const PLAYBACK_SAFETY_TIMEOUT_MS = 12000;
const FADE_DURATION_MS = 800;
const EASE_CINEMA = [0.16, 1, 0.3, 1] as const;

export function LoadingScreen({
  onStartReveal,
  onComplete,
  onImmediateDismiss,
}: LoadingScreenProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const startedFadeRef = useRef(false);
  const completedRef = useRef(false);
  const loadTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  const prefersReducedMotion = useReducedMotion();
  const [isVideoVisible, setIsVideoVisible] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  const clearTimers = useCallback(() => {
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  const finishOnce = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearTimers();
    onComplete();
  }, [clearTimers, onComplete]);

  const startTransitionOut = useCallback(() => {
    if (startedFadeRef.current) return;
    startedFadeRef.current = true;
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    setIsFadingOut(true);
    onStartReveal();
    // Guarantee unmount even if animation events are throttled
    unmountTimerRef.current = window.setTimeout(finishOnce, FADE_DURATION_MS + 120);
  }, [onStartReveal, finishOnce]);

  const attemptPlay = useCallback((video: HTMLVideoElement) => {
    // Enforce muted & playsInline imperatively for strict browser autoplay policies
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.playbackRate = 1;
    video.defaultPlaybackRate = 1;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    if (!video.paused) return;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        // Ignore AbortError caused by remounts or overlapping load/play calls
        const name = err instanceof Error ? err.name : '';
        if (name === 'AbortError') return;
        // Let the load safety timeout handle unrecoverable autoplay restrictions gracefully
      });
    }
  }, []);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // If the video never reaches a playable state, transition smoothly into the homepage
    loadTimerRef.current = window.setTimeout(() => {
      startTransitionOut();
    }, LOAD_TIMEOUT_MS);

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.playbackRate = 1;
      video.defaultPlaybackRate = 1;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');

      // If cached and already ready, reveal and start immediately
      if (video.readyState >= 2) {
        setIsVideoVisible(true);
        if (loadTimerRef.current !== null) {
          window.clearTimeout(loadTimerRef.current);
          loadTimerRef.current = null;
        }
        attemptPlay(video);
      } else if (video.networkState === HTMLMediaElement.NETWORK_EMPTY) {
        video.load();
      }
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      clearTimers();
    };
  }, [attemptPlay, clearTimers, startTransitionOut]);

  const handleVideoReady = () => {
    const video = videoRef.current;
    if (!video || startedFadeRef.current) return;

    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }

    setIsVideoVisible(true);
    attemptPlay(video);

    if (safetyTimerRef.current === null) {
      safetyTimerRef.current = window.setTimeout(() => {
        startTransitionOut();
      }, PLAYBACK_SAFETY_TIMEOUT_MS);
    }
  };

  const handleVideoPlaying = () => {
    if (startedFadeRef.current) return;
    if (loadTimerRef.current !== null) {
      window.clearTimeout(loadTimerRef.current);
      loadTimerRef.current = null;
    }
    setIsVideoVisible(true);
    if (safetyTimerRef.current === null) {
      safetyTimerRef.current = window.setTimeout(() => {
        startTransitionOut();
      }, PLAYBACK_SAFETY_TIMEOUT_MS);
    }
  };

  const handleVideoEnded = () => {
    startTransitionOut();
  };

  const handleVideoError = () => {
    if (startedFadeRef.current || completedRef.current) return;
    startedFadeRef.current = true;
    completedRef.current = true;
    clearTimers();
    onImmediateDismiss();
  };

  return (
    <motion.div
      role="presentation"
      aria-hidden={isFadingOut}
      initial={{ opacity: 1 }}
      animate={{ opacity: isFadingOut ? 0 : 1 }}
      transition={{ duration: FADE_DURATION_MS / 1000, ease: EASE_CINEMA }}
      onAnimationComplete={() => {
        if (isFadingOut) finishOnce();
      }}
      style={{
        background:
          'radial-gradient(circle at 50% 50%, #05281c 0%, #021810 48%, #01100a 100%)',
      }}
      className={`fixed inset-0 z-[9999] flex h-[100dvh] w-screen items-center justify-center overflow-hidden ${
        isFadingOut ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Aspect-locked wrapper so radial edge feathering always hugs the real 16:9 video */}
      <motion.div
        initial={{ scale: 1 }}
        animate={{
          scale: isFadingOut && !prefersReducedMotion ? 1.04 : 1,
        }}
        transition={{ duration: FADE_DURATION_MS / 1000, ease: EASE_CINEMA }}
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 94% 94% at 50% 50%, #000 76%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 94% 94% at 50% 50%, #000 76%, transparent 100%)',
        }}
        className="relative flex aspect-video w-[min(100vw,calc(100dvh*16/9))] items-center justify-center"
      >
        <video
          ref={videoRef}
          src={LOADING_VIDEO_SRC}
          autoPlay
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          disableRemotePlayback
          controls={false}
          tabIndex={-1}
          aria-hidden="true"
          onLoadedData={handleVideoReady}
          onCanPlay={handleVideoReady}
          onPlaying={handleVideoPlaying}
          onEnded={handleVideoEnded}
          onError={handleVideoError}
          className={`h-full w-full object-contain object-center select-none transition-opacity duration-300 ease-out ${
            isVideoVisible ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </motion.div>
    </motion.div>
  );
}
