import { useRef } from 'react';
import { Upload, RotateCcw, Film, Play, Pause } from 'lucide-react';
import { REEL_SCENES } from '../data/agencyData';
import { KineticButton } from './KineticButton';
import { KineticLabel } from './KineticLabel';

interface StudioReelSectionProps {
  activeSceneIndex: number;
  onSelectScene: (idx: number) => void;
  autoCycle: boolean;
  onToggleAutoCycle: () => void;
  playbackSpeed: number;
  onChangeSpeed: (speed: number) => void;
  customVideoName: string | null;
  onUploadVideo: (file: File) => void;
  onClearCustomVideo: () => void;
}

export function StudioReelSection({
  activeSceneIndex,
  onSelectScene,
  autoCycle,
  onToggleAutoCycle,
  playbackSpeed,
  onChangeSpeed,
  customVideoName,
  onUploadVideo,
  onClearCustomVideo,
}: StudioReelSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <section id="studio-reel" className="relative py-24 md:py-32 px-6 border-t border-white/12">
      <div className="mx-auto max-w-[1240px]">
        <div className="grid gap-12 lg:grid-cols-12 items-start">
          {/* Left Editorial Column: Controls + Stage Plate Switcher */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B82F6]">
              Behind The Scenes Backdrop
            </p>
            <h2 className="mt-3 font-display text-5xl md:text-6xl text-white leading-[0.92]">
              MORE THAN JUST
              <br />
              VIRAL CLIPS.
            </h2>
            <p className="mt-5 text-sm md:text-base text-neutral-300 leading-relaxed">
              The scrolling backdrop responds directly to your depth position. Preview our built-in obsidian studio reels or drop in your own behind-the-scenes MP4 / WebM cut right now.
            </p>

            {/* Primary Upload & Auto-Cut Action Row */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onUploadVideo(file);
                  }
                }}
              />
              <KineticButton
                onClick={() => fileInputRef.current?.click()}
                text={customVideoName ? 'Replace BTS Video' : 'Load Your BTS Video'}
                variant="crimson"
                rightIcon="arrow-up-right"
                leftIcon={
                  <Upload
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  />
                }
                className="px-5 py-2.5 text-xs font-semibold tracking-wide"
              />

              {customVideoName ? (
                <KineticButton
                  onClick={onClearCustomVideo}
                  text="Restore Agency Reel"
                  variant="dark"
                  rightIcon="none"
                  leftIcon={
                    <RotateCcw
                      className="h-3.5 w-3.5"
                      aria-hidden="true"
                    />
                  }
                  className="px-4 py-2.5 text-xs font-semibold tracking-wide"
                />
              ) : (
                <KineticButton
                  onClick={onToggleAutoCycle}
                  text={autoCycle ? 'Auto-Cut: On' : 'Auto-Cut: Locked'}
                  variant="dark"
                  rightIcon="none"
                  leftIcon={
                    autoCycle ? (
                      <Pause className="h-3.5 w-3.5 text-[#EF233C]" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5 text-[#3B82F6]" aria-hidden="true" />
                    )
                  }
                  className="px-4 py-2.5 text-xs font-semibold tracking-wide"
                />
              )}
            </div>

            {/* Active Backdrop & Speed Controls */}
            <div className="mt-7 rounded-2xl border border-white/12 bg-[#0D0E14]/96 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-xs text-neutral-300">
                  <Film className="h-4 w-4 text-[#EF233C] shrink-0" aria-hidden="true" />
                  <span>
                    Active:{' '}
                    <strong className="font-semibold text-white">
                      {customVideoName ? customVideoName : REEL_SCENES[activeSceneIndex].title}
                    </strong>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] uppercase tracking-[0.06em] text-neutral-400 mr-1">
                    Pace
                  </span>
                  {[0.75, 1, 1.5].map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => onChangeSpeed(speed)}
                      className={`group rounded-full px-3 py-1 font-mono text-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        playbackSpeed === speed
                          ? 'bg-[#2563EB] text-white font-semibold'
                          : 'bg-white/[0.06] text-neutral-300 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <KineticLabel text={`${speed}x`} staggerMs={20} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {REEL_SCENES.map((scene, idx) => {
                  const selected = !customVideoName && activeSceneIndex === idx;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => onSelectScene(idx)}
                      aria-pressed={selected}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 cursor-pointer ${
                        selected
                          ? 'border-[#EF233C] bg-[#141419] text-white'
                          : 'border-white/10 bg-white/[0.02] text-neutral-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-semibold">
                          <span className="font-mono text-[#EF233C] mr-2">{scene.index}</span>
                          {scene.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-neutral-400 line-clamp-1">
                          {scene.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: HNG-Style Staggered 6-Column Studio Photo Collage */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-6 auto-rows-[76px] md:auto-rows-[92px] gap-3">
              {/* Tile 1: Left tall cinema rig plate */}
              <button
                type="button"
                onClick={() => onSelectScene(0)}
                className={`group relative col-span-3 row-span-4 overflow-hidden rounded-2xl border bg-[#141419] text-left transition-colors cursor-pointer ${
                  !customVideoName && activeSceneIndex === 0
                    ? 'border-[#EF233C]'
                    : 'border-white/12 hover:border-white/35'
                }`}
              >
                <img
                  src={REEL_SCENES[0].imageSrc}
                  alt={REEL_SCENES[0].title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080B] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="font-mono text-[11px] text-[#EF233C]">01 · STAGE A</p>
                  <p className="font-display text-xl text-white">CINEMA GIMBAL RIG</p>
                </div>
              </button>

              {/* Tile 2: Top-right edit suite wide plate */}
              <button
                type="button"
                onClick={() => onSelectScene(1)}
                className={`group relative col-span-3 row-span-2 overflow-hidden rounded-2xl border bg-[#141419] text-left transition-colors cursor-pointer ${
                  !customVideoName && activeSceneIndex === 1
                    ? 'border-[#2563EB]'
                    : 'border-white/12 hover:border-white/35'
                }`}
              >
                <img
                  src={REEL_SCENES[1].imageSrc}
                  alt={REEL_SCENES[1].title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080B] via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-3 right-3">
                  <p className="font-mono text-[11px] text-[#3B82F6]">02 · POST SUITE</p>
                  <p className="font-display text-lg text-white">COLOR &amp; RETENTION CUT</p>
                </div>
              </button>

              {/* Tile 3: Bottom-right cyclorama creator shoot */}
              <button
                type="button"
                onClick={() => onSelectScene(2)}
                className={`group relative col-span-3 row-span-3 overflow-hidden rounded-2xl border bg-[#141419] text-left transition-colors cursor-pointer ${
                  !customVideoName && activeSceneIndex === 2
                    ? 'border-white'
                    : 'border-white/12 hover:border-white/35'
                }`}
              >
                <img
                  src={REEL_SCENES[2].imageSrc}
                  alt={REEL_SCENES[2].title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#08080B] via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="font-mono text-[11px] text-white/80">03 · CYCLORAMA</p>
                  <p className="font-display text-xl text-white">ANAMORPHIC TUBES</p>
                </div>
              </button>

              {/* Tile 4: Bottom-left studio spec accent block */}
              <div className="col-span-3 row-span-1 flex items-center justify-between rounded-2xl border border-white/12 bg-[#141419] px-4">
                <span className="font-mono text-xs text-neutral-300">RAW 4K 60FPS · 9:16 MASTER</span>
                <span className="font-display text-lg text-[#EF233C]">72H SLA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
