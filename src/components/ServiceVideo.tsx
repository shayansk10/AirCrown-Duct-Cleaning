import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useDataSaver } from '../lib/network';

interface ServiceVideoProps {
  src: string;
  poster: string;
  title: string;
  posterAlt?: string;
}

export function ServiceVideo({ src, poster, title, posterAlt }: ServiceVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const conserveData = useDataSaver();
  const allowVideo = !prefersReducedMotion && !conserveData;

  const [shouldLoad, setShouldLoad] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Lazy-load the MP4 only shortly before entering the viewport
  useEffect(() => {
    if (!allowVideo) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return;
    }

    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          loadObserver.disconnect();
        }
      },
      { rootMargin: '200px 0px' }
    );

    loadObserver.observe(node);
    return () => loadObserver.disconnect();
  }, [allowVideo]);

  // Autoplay when visible in viewport, pause when leaving viewport
  useEffect(() => {
    if (!allowVideo) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const playObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setIsInView(visible);
      },
      { threshold: 0.35 }
    );

    playObserver.observe(node);
    return () => playObserver.disconnect();
  }, [allowVideo]);

  // Synchronize video playback state with viewport visibility
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad || hasError || !allowVideo) return;

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    if (isInView) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Ignore AbortError or blocked autoplay gracefully; poster remains visible
        });
      }
    } else if (!video.paused) {
      video.pause();
    }
  }, [isInView, shouldLoad, hasError, allowVideo]);

  return (
    <div
      ref={containerRef}
      style={{ aspectRatio: '16 / 9' }}
      className="relative w-full overflow-hidden rounded-[16px] bg-[#0B2C22] shadow-[0_26px_64px_-22px_rgba(1,14,10,0.82),0_1px_0_rgba(201,164,92,0.18),0_0_0_1px_rgba(201,164,92,0.12)]"
    >
      {/* Static frame fallback extracted from the actual uploaded video (prevents layout shift) */}
      <img
        src={poster}
        alt={posterAlt ?? `${title} preview`}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="block h-full w-full object-contain object-center"
      />

      {/* Lazy-loaded native 16:9 service video (skipped under reduced motion or data-saver) */}
      {allowVideo && shouldLoad && !hasError && (
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          controls={false}
          tabIndex={-1}
          aria-label={`${title} demonstration video`}
          onLoadedData={() => setIsReady(true)}
          onCanPlay={() => setIsReady(true)}
          onPlaying={() => setIsReady(true)}
          onError={() => setHasError(true)}
          className={`absolute inset-0 block h-full w-full object-contain object-center transition-opacity duration-500 ease-out ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
