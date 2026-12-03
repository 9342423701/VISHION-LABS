import { useEffect, useRef } from 'react';
import { REEL_SCENES } from '../data/agencyData';

interface BackgroundVideoReelProps {
  activeSceneIndex: number;
  autoCycle: boolean;
  customVideoUrl: string | null;
  playbackSpeed: number;
  scrollProgressRef: React.MutableRefObject<number>;
}

export function BackgroundVideoReel({
  activeSceneIndex,
  autoCycle,
  customVideoUrl,
  playbackSpeed,
  scrollProgressRef,
}: BackgroundVideoReelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sweepRedRef = useRef<HTMLDivElement | null>(null);
  const sweepBlueRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !customVideoUrl) return;
    video.playbackRate = playbackSpeed;
    video.play().catch(() => {
      // Browser autoplay guard fallback handled silently
    });
  }, [customVideoUrl, playbackSpeed]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let lastScroll = -1;

    const updateTransforms = (timeMs: number) => {
      const p = scrollProgressRef.current;
      const t = reducedMotion ? 0 : timeMs * 0.00025 * playbackSpeed;

      frameRefs.current.forEach((el, idx) => {
        if (!el) return;
        const driftX = reducedMotion ? 0 : Math.sin(t + idx * 1.9) * 1.4;
        const driftY = reducedMotion ? 0 : Math.cos(t * 0.8 + idx) * 1.1;
        const scrollZoom = 1.06 + p * 0.14;
        const scrollPanY = (p - 0.5) * -4.5;
        el.style.transform = `translate3d(${driftX.toFixed(2)}%, ${(driftY + scrollPanY).toFixed(2)}%, 0) scale(${scrollZoom.toFixed(4)})`;
      });

      if (videoRef.current && customVideoUrl) {
        const videoZoom = 1.04 + p * 0.12;
        const videoY = (p - 0.5) * -3.5;
        videoRef.current.style.transform = `translate3d(0, ${videoY.toFixed(2)}%, 0) scale(${videoZoom.toFixed(4)})`;
      }

      if (sweepRedRef.current) {
        const redShift = (p * 32 - 16) + Math.sin(t * 1.4) * 4;
        sweepRedRef.current.style.transform = `translate3d(${redShift.toFixed(2)}%, 0, 0)`;
      }
      if (sweepBlueRef.current) {
        const blueShift = (16 - p * 32) + Math.cos(t * 1.2) * 4;
        sweepBlueRef.current.style.transform = `translate3d(${blueShift.toFixed(2)}%, 0, 0)`;
      }

      lastScroll = p;
    };

    const loop = (now: number) => {
      updateTransforms(now);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    };

    if (reducedMotion) {
      updateTransforms(0);
      const onScroll = () => {
        if (Math.abs(scrollProgressRef.current - lastScroll) > 0.002) {
          updateTransforms(0);
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [customVideoUrl, playbackSpeed, scrollProgressRef]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden bg-[#08080B] pointer-events-none select-none"
      aria-hidden="true"
      data-testid="background-video-reel"
      data-mode={customVideoUrl ? 'custom-video' : autoCycle ? 'auto-reel' : 'locked-scene'}
    >
      {customVideoUrl ? (
        <video
          ref={videoRef}
          src={customVideoUrl}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover opacity-50 transition-opacity duration-500 will-change-transform"
        />
      ) : (
        REEL_SCENES.map((scene, idx) => {
          const isActive = idx === activeSceneIndex;
          return (
            <div
              key={scene.id}
              ref={(el) => {
                frameRefs.current[idx] = el;
              }}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out will-change-transform ${
                isActive ? 'opacity-50' : 'opacity-0'
              }`}
            >
              <img
                src={scene.imageSrc}
                alt={scene.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          );
        })
      )}

      {/* Crimson and cobalt studio rim sweeps */}
      <div
        ref={sweepRedRef}
        className="absolute -left-1/4 top-0 h-full w-3/4 opacity-35 will-change-transform"
        style={{
          background:
            'radial-gradient(ellipse at 25% 35%, rgba(239, 35, 60, 0.34), transparent 62%)',
        }}
      />
      <div
        ref={sweepBlueRef}
        className="absolute -right-1/4 bottom-0 h-full w-3/4 opacity-35 will-change-transform"
        style={{
          background:
            'radial-gradient(ellipse at 75% 65%, rgba(37, 99, 235, 0.34), transparent 62%)',
        }}
      />

      {/* High-contrast editorial scrim matching #08080B base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,8,11,0.72) 0%, rgba(8,8,11,0.46) 45%, rgba(8,8,11,0.92) 100%)',
        }}
      />
    </div>
  );
}
