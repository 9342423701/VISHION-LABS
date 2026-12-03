import { useEffect, useMemo, useRef, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { BackgroundVideoReel } from './components/BackgroundVideoReel';
import { Vishion3DScene } from './components/Vishion3DScene';
import { TopNav } from './components/TopNav';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { CampaignEstimator } from './components/CampaignEstimator';
import { StudioReelSection } from './components/StudioReelSection';
import { ContactSection } from './components/ContactSection';
import { KineticButton } from './components/KineticButton';
import {
  CASE_STUDIES,
  CaseStudy,
  DIFFERENCE_PILLARS,
  PARTNER_CREWS,
  REEL_SCENES,
  SERVICES,
  VERTICAL_REELS,
  VerticalReelCard,
} from './data/agencyData';
import { clamp01, getActiveChapterIndex } from './utils/scrollMath';

type ServiceFilter = 'all' | 'production' | 'distribution' | 'paid';

export default function App() {
  const scrollProgressRef = useRef(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [fxEnabled, setFxEnabled] = useState(true);

  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>('all');
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [customVideoUrl, setCustomVideoUrl] = useState<string | null>(null);
  const [customVideoName, setCustomVideoName] = useState<string | null>(null);

  const [selectedCase, setSelectedCase] = useState<CaseStudy | null>(null);
  const [selectedReel, setSelectedReel] = useState<VerticalReelCard | null>(null);

  // Sync scroll progress cleanly without 60Hz React re-renders
  useEffect(() => {
    let lastChapter = 0;
    let lastBucket = -1;

    const handleScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = clamp01(window.scrollY / maxScroll);
      scrollProgressRef.current = p;

      const ch = getActiveChapterIndex(p);
      const bucket = Math.round(p * 50);
      if (ch !== lastChapter || bucket !== lastBucket) {
        lastChapter = ch;
        lastBucket = bucket;
        setActiveChapter(ch);
        setScrollProgress(p);
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Auto-cycle background BTS reel plates when enabled
  useEffect(() => {
    if (!autoCycle || customVideoUrl) return;
    const intervalMs = Math.round(4500 / playbackSpeed);
    const id = window.setInterval(() => {
      setActiveSceneIndex((prev) => (prev + 1) % REEL_SCENES.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [autoCycle, customVideoUrl, playbackSpeed]);

  // Revoke object URL cleanly
  useEffect(() => {
    return () => {
      if (customVideoUrl) {
        URL.revokeObjectURL(customVideoUrl);
      }
    };
  }, [customVideoUrl]);

  // Escape closes inspection modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCase(null);
        setSelectedReel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredServices = useMemo(() => {
    if (serviceFilter === 'all') return SERVICES;
    return SERVICES.filter((s) => s.category === serviceFilter);
  }, [serviceFilter]);

  const handleUploadVideo = (file: File) => {
    if (customVideoUrl) {
      URL.revokeObjectURL(customVideoUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setCustomVideoUrl(nextUrl);
    setCustomVideoName(file.name);
    setAutoCycle(false);
  };

  const handleClearCustomVideo = () => {
    if (customVideoUrl) {
      URL.revokeObjectURL(customVideoUrl);
    }
    setCustomVideoUrl(null);
    setCustomVideoName(null);
    setAutoCycle(true);
  };

  const handleSelectScene = (idx: number) => {
    if (customVideoUrl) {
      handleClearCustomVideo();
    }
    setActiveSceneIndex(idx);
    setAutoCycle(false);
  };

  const accentMode = REEL_SCENES[activeSceneIndex]?.focusBias ?? 'balanced';

  return (
    <div
      className="relative min-h-screen bg-[#08080B] text-[#F7F7FA]"
      data-chapter={activeChapter}
      data-scroll-pct={Math.round(scrollProgress * 100)}
    >
      {/* Layer 0: Scroll-reactive BTS video / agency reel backdrop for scrolled sections */}
      <BackgroundVideoReel
        activeSceneIndex={activeSceneIndex}
        autoCycle={autoCycle}
        customVideoUrl={customVideoUrl}
        playbackSpeed={playbackSpeed}
        scrollProgressRef={scrollProgressRef}
      />

      {/* Layer 2: Fixed editorial header & progress rail */}
      <TopNav />
      <ScrollProgressRail activeChapter={activeChapter} scrollProgress={scrollProgress} />

      <main className="relative z-20">
        {/* Section 1: Flickering-to-VISHION-LABS 3D Studio Sequence (Shows Only At First) */}
        <section
          id="hero"
          className="relative min-h-[100svh] flex flex-col justify-end pt-24 pb-8 md:pb-12 px-6 overflow-hidden bg-[#030508]"
        >
          <Vishion3DScene accentMode={accentMode} fxEnabled={fxEnabled} />

          {/* Measured left/bottom scrim keeps the compact thought readable while leaving 3D VISHION LABS vivid */}
          <div className="pointer-events-none absolute inset-0 hng-hero-shade" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030508]/90 via-[#030508]/35 to-transparent sm:bg-gradient-to-r sm:from-[#030508]/80 sm:via-[#030508]/25 sm:to-transparent"
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-0 hng-grain" aria-hidden="true" />

          {/* Medium-sized left-side thought + curved action buttons, positioned clear of the right-side 3D VISHION LABS */}
          <div className="relative z-10 mx-auto w-full max-w-[1240px]">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-[500px]">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#3B82F6]">
                  Creative &amp; Growth Lab
                </p>
                <h1 className="mt-2.5 font-display text-[clamp(2.4rem,4.2vw,4rem)] leading-[0.95] tracking-[0.02em] text-white text-balance">
                  CRAFTED FRAMES THAT TURN SCROLLERS INTO DEMAND.
                </h1>
                <p className="mt-3 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-[42ch]">
                  Short-form stage cinema, daily channel velocity, and paid whitelisting built to scale modern brands.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <KineticButton
                    href="#contact"
                    text="Book Strategy Call"
                    variant="crimson"
                    rightIcon="arrow-up-right"
                    className="px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide"
                  />

                  <KineticButton
                    href="#campaigns"
                    text="Explore Campaigns"
                    variant="outline"
                    rightIcon="arrow-up-right"
                    className="px-6 py-2.5 text-xs sm:text-sm font-semibold tracking-wide"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <KineticButton
                  onClick={() => setFxEnabled((v) => !v)}
                  aria-pressed={fxEnabled}
                  text={`3D FX: ${fxEnabled ? 'On' : 'Off'}`}
                  variant="dark"
                  rightIcon="none"
                  leftIcon={
                    <Sparkles
                      className={`h-3.5 w-3.5 transition-transform duration-300 ${fxEnabled ? 'text-[#EF233C]' : 'text-neutral-300'}`}
                      aria-hidden="true"
                    />
                  }
                  className="px-4 py-2 text-xs font-semibold tracking-wide"
                />

                <a
                  href="#campaigns"
                  aria-label="Scroll to Featured Campaigns"
                  className="hidden sm:flex h-10 w-6 justify-center rounded-full border border-white/25 pt-2 hover:border-white/60 transition-colors"
                >
                  <span className="h-2.5 w-0.5 rounded-full bg-white hng-scroll-dot" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Featured Campaigns (.ev-editorial asymmetric 12-col layout) */}
        <section id="campaigns" className="relative py-24 md:py-32 px-6 border-t border-white/12">
          <div className="mx-auto max-w-[1240px]">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EF233C]">
                  Featured Work
                </p>
                <h2 className="mt-2 font-display text-5xl md:text-7xl text-white">
                  BUILT FOR VELOCITY.
                </h2>
              </div>
              <p className="max-w-md text-sm text-neutral-300 leading-relaxed">
                Every sprint pairs obsidian stage cinema production with relentless hook iteration and paid whitelisting.
              </p>
            </div>

            {/* HNG 12-Col Asymmetric Editorial Grid: Card 0 spans 7x2, Cards 1 & 2 span 5x1 */}
            <div className="mt-10 grid gap-5 lg:grid-cols-12 lg:grid-rows-2">
              {CASE_STUDIES.map((study, idx) => {
                const isLead = idx === 0;
                return (
                  <article
                    key={study.id}
                    className={`group relative overflow-hidden rounded-2xl border border-white/12 bg-[#141419] flex flex-col justify-end transition-colors duration-200 hover:border-white/35 ${
                      isLead
                        ? 'lg:col-span-7 lg:row-span-2 min-h-[380px] lg:min-h-[580px]'
                        : 'lg:col-span-5 min-h-[280px]'
                    }`}
                  >
                    <img
                      src={study.imageSrc}
                      alt={study.client}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(8,8,11,0.18) 18%, rgba(8,8,11,0.92) 86%, #08080B 100%)',
                      }}
                    />

                    <div className="relative z-10 p-6 md:p-8">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-300">
                        <span className="uppercase tracking-[0.08em]">{study.sector}</span>
                        <span className="font-mono text-neutral-400">{study.timeframe}</span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
                        <h3 className="font-display text-3xl md:text-4xl text-white">
                          {study.client}
                        </h3>
                        <div className="text-right">
                          <span
                            className={`font-display text-4xl md:text-5xl tabular-nums ${
                              idx === 0 ? 'text-[#EF233C]' : idx === 1 ? 'text-[#3B82F6]' : 'text-white'
                            }`}
                          >
                            {study.primaryMetric}
                          </span>
                          <p className="text-[11px] uppercase tracking-[0.06em] text-neutral-300">
                            {study.metricLabel}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 text-sm text-neutral-300 leading-relaxed max-w-xl">
                        {study.outcome}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-4">
                        <dl className="flex flex-wrap gap-6">
                          {study.secondaryMetrics.map((m) => (
                            <div key={m.label}>
                              <dt className="text-[11px] uppercase tracking-[0.05em] text-neutral-400">
                                {m.label}
                              </dt>
                              <dd className="font-mono text-sm font-semibold text-white tabular-nums">
                                {m.value}
                              </dd>
                            </div>
                          ))}
                        </dl>

                        <KineticButton
                          onClick={() => setSelectedCase(study)}
                          text="Inspect Case"
                          variant={idx === 1 ? 'blue' : 'crimson'}
                          rightIcon="arrow-up-right"
                          className="px-4 py-2 text-xs font-semibold tracking-wide"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 3: Partner / Client Infinite Horizontal Marquee */}
        <section className="relative py-16 border-y border-white/12 bg-[#08080B]/95 overflow-hidden">
          <div className="mx-auto max-w-[1240px] px-6 mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-3xl md:text-4xl text-white">
              PARTNERS WE SCALE.
            </h2>
            <p className="text-xs uppercase tracking-[0.1em] text-neutral-400">
              Active Retainer Roster
            </p>
          </div>

          <div className="hng-marquee-wrap overflow-hidden">
            <div className="hng-marquee-track gap-4 px-4">
              {[...PARTNER_CREWS, ...PARTNER_CREWS].map((partner, i) => (
                <div
                  key={`${partner.id}-${i}`}
                  className="w-[270px] shrink-0 rounded-2xl border border-white/12 bg-[#141419] p-5 transition-colors hover:border-[#EF233C]"
                >
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.08em] text-neutral-400">
                    <span>{partner.category}</span>
                    <span className="font-mono text-[#3B82F6]">{partner.handle}</span>
                  </div>
                  <p className="mt-2 font-display text-2xl text-white">{partner.name}</p>
                  <p
                    className={`mt-1 font-mono text-xs font-semibold ${
                      partner.accent === 'red'
                        ? 'text-[#EF233C]'
                        : partner.accent === 'blue'
                          ? 'text-[#3B82F6]'
                          : 'text-neutral-200'
                    }`}
                  >
                    {partner.stat}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 4: Work With Vishion Labs (4-Col Capabilities + Estimator) */}
        <section id="capabilities" className="relative py-24 md:py-32 px-6">
          <div className="mx-auto max-w-[1240px] space-y-12">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B82F6]">
                  Full-Stack Capabilities
                </p>
                <h2 className="mt-2 font-display text-5xl md:text-7xl text-white">
                  WORK WITH VISHION LABS.
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Filter capabilities by discipline"
                className="inline-flex flex-wrap items-center gap-1.5 rounded-full border border-white/15 bg-[#141419] p-1.5 self-start"
              >
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'production', label: 'Production' },
                    { key: 'distribution', label: 'Growth' },
                    { key: 'paid', label: 'Paid Scale' },
                  ] as const
                ).map((tab) => {
                  const active = serviceFilter === tab.key;
                  return (
                    <KineticButton
                      key={tab.key}
                      role="tab"
                      aria-selected={active}
                      onClick={() => setServiceFilter(tab.key)}
                      text={tab.label}
                      variant={active ? 'blue' : 'link'}
                      rightIcon="none"
                      className={`px-4 py-1.5 text-xs font-semibold tracking-wide border-transparent ${
                        active ? '' : 'text-neutral-300'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {filteredServices.map((service) => {
                const accentColor =
                  service.accent === 'red'
                    ? 'text-[#EF233C]'
                    : service.accent === 'blue'
                      ? 'text-[#3B82F6]'
                      : 'text-white';

                return (
                  <article
                    key={service.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#0D0E14]/96 p-6 transition-colors duration-150 hover:border-white/30"
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs uppercase tracking-[0.08em] text-neutral-400">
                        <span>{service.categoryLabel}</span>
                        <span className={`font-display text-2xl ${accentColor}`}>{service.index}</span>
                      </div>

                      <h3 className="mt-4 font-display text-3xl text-white leading-[0.95]">
                        {service.title}
                      </h3>
                      <p className="mt-3 text-sm text-neutral-300 leading-relaxed">
                        {service.summary}
                      </p>
                    </div>

                    <ul className="mt-6 space-y-2 border-t border-white/10 pt-4 text-xs text-neutral-300">
                      {service.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#EF233C]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>

            <CampaignEstimator />
          </div>
        </section>

        {/* Section 5: BTS Studio Backdrop + 6-Col Staggered Collage */}
        <StudioReelSection
          activeSceneIndex={activeSceneIndex}
          onSelectScene={handleSelectScene}
          autoCycle={autoCycle}
          onToggleAutoCycle={() => setAutoCycle((v) => !v)}
          playbackSpeed={playbackSpeed}
          onChangeSpeed={setPlaybackSpeed}
          customVideoName={customVideoName}
          onUploadVideo={handleUploadVideo}
          onClearCustomVideo={handleClearCustomVideo}
        />

        {/* Section 6: The Vishion Difference (HNG 01..05 Horizontal Grid) */}
        <section id="process" className="relative py-24 px-6 border-t border-white/12 bg-[#08080B]/95">
          <div className="mx-auto max-w-[1240px]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#EF233C]">
              Operating System
            </p>
            <h2 className="mt-2 font-display text-5xl md:text-7xl text-white">
              THE VISHION DIFFERENCE.
            </h2>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5 border-t border-white/12 pt-8">
              {DIFFERENCE_PILLARS.map((item) => (
                <div
                  key={item.num}
                  className="flex flex-col justify-between border-b border-white/10 pb-6"
                >
                  <div>
                    <p
                      className={`font-display text-4xl ${
                        item.accent === 'red'
                          ? 'text-[#EF233C]'
                          : item.accent === 'blue'
                            ? 'text-[#3B82F6]'
                            : 'text-white'
                      }`}
                    >
                      {item.num}
                    </p>
                    <h3 className="mt-3 font-display text-2xl text-white">{item.title}</h3>
                    <p className="mt-2 text-sm text-neutral-300 leading-relaxed">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 7: Staggered 9:14 Vertical Reel Strip (.ig-grid) */}
        <section id="reels" className="relative py-24 px-6 border-t border-white/12">
          <div className="mx-auto max-w-[1240px]">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#3B82F6]">
                  On-Feed Output
                </p>
                <h2 className="mt-2 font-display text-5xl md:text-7xl text-white">
                  RECENT VERTICAL REELS.
                </h2>
              </div>
              <p className="text-sm text-neutral-300 max-w-md">
                Click any vertical master below to inspect hook performance or push its stage rig directly to your background reel.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 items-start">
              {VERTICAL_REELS.map((reel, idx) => (
                <button
                  key={reel.id}
                  type="button"
                  onClick={() => setSelectedReel(reel)}
                  className={`group relative aspect-[9/14] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#141419] text-left transition-all duration-200 hover:border-[#EF233C] ${
                    idx % 2 === 1 ? 'lg:mt-8' : ''
                  }`}
                >
                  <img
                    src={reel.imageSrc}
                    alt={reel.format}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full object-cover ${reel.cropClass} transition-transform duration-500 group-hover:scale-105`}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 45%, rgba(8,8,11,0.92) 96%)',
                    }}
                  />
                  <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between font-mono text-[10px] text-white/90">
                    <span>{reel.handle}</span>
                    <span className="text-[#EF233C] font-semibold">{reel.views}</span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="font-display text-lg text-white leading-tight">{reel.format}</p>
                    <p className="mt-1 text-[11px] text-neutral-300 line-clamp-2">{reel.hook}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 8: Atmospheric CTA Band + Lead Capture */}
        <ContactSection />
      </main>

      {/* HNG 4-Column Architectural Footer */}
      <footer className="relative z-20 border-t border-white/12 bg-[#08080B] px-6 py-16">
        <div className="mx-auto max-w-[1240px]">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 pb-12 border-b border-white/10">
            <div>
              <p className="font-display text-3xl text-white tracking-[0.04em]">VISHION LABS</p>
              <p className="mt-3 text-sm text-neutral-400 leading-relaxed">
                Futuristic short-form cinema production, daily organic channel growth, and paid creative engineering.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">Explore</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
                <li>
                  <a href="#campaigns" className="hover:text-white transition-colors">
                    Featured Campaigns
                  </a>
                </li>
                <li>
                  <a href="#capabilities" className="hover:text-white transition-colors">
                    Work With Us
                  </a>
                </li>
                <li>
                  <a href="#studio-reel" className="hover:text-white transition-colors">
                    BTS Backdrop Stage
                  </a>
                </li>
                <li>
                  <a href="#reels" className="hover:text-white transition-colors">
                    Vertical Reels
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">Disciplines</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
                <li>Short-Form Cinema</li>
                <li>Algorithmic Distribution</li>
                <li>Paid Social Whitelisting</li>
                <li>Founder Authority</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white">Stages</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
                <li>Los Angeles · Stage A</li>
                <li>New York · Stage B</li>
                <li>
                  <a href="mailto:hello@vishionlabs.com" className="text-[#3B82F6] hover:underline">
                    hello@vishionlabs.com
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-neutral-500">
            <p>© 2026 Vishion Labs. All rights reserved.</p>
            <p className="font-mono">BLACK · CRIMSON · COBALT · WHITE</p>
          </div>
        </div>
      </footer>

      {/* Case Study Detail Modal */}
      {selectedCase && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6"
          onClick={() => setSelectedCase(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/20 bg-[#0D0E14] p-7 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.1em] text-[#EF233C]">
                  {selectedCase.sector} · {selectedCase.timeframe}
                </p>
                <h3 id="case-modal-title" className="mt-2 font-display text-4xl text-white">
                  {selectedCase.client}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close case breakdown"
                onClick={() => setSelectedCase(null)}
                className="rounded-full border border-white/15 p-2 text-neutral-300 hover:border-white/40 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 border-y border-white/12 py-4 flex items-baseline justify-between">
              <span className="font-display text-5xl text-[#3B82F6] tabular-nums">
                {selectedCase.primaryMetric}
              </span>
              <span className="text-xs uppercase tracking-[0.08em] text-neutral-300">
                {selectedCase.metricLabel}
              </span>
            </div>

            <p className="mt-4 text-sm text-neutral-300 leading-relaxed">{selectedCase.outcome}</p>

            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-white/12 pt-4">
              {selectedCase.secondaryMetrics.map((m) => (
                <div key={m.label}>
                  <dt className="text-[11px] uppercase tracking-[0.06em] text-neutral-400">
                    {m.label}
                  </dt>
                  <dd className="mt-0.5 font-mono text-base font-semibold text-white">
                    {m.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 flex justify-end gap-3">
              <KineticButton
                href="#contact"
                onClick={() => setSelectedCase(null)}
                text="Book Similar Sprint"
                variant="crimson"
                rightIcon="arrow-up-right"
                className="px-5 py-2.5 text-xs font-semibold tracking-wide"
              />
            </div>
          </div>
        </div>
      )}

      {/* Vertical Reel Preview Modal */}
      {selectedReel && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reel-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6"
          onClick={() => setSelectedReel(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/20 bg-[#0D0E14] p-6 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#3B82F6]">{selectedReel.handle}</p>
                <h3 id="reel-modal-title" className="mt-1 font-display text-3xl text-white">
                  {selectedReel.format}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close reel preview"
                onClick={() => setSelectedReel(null)}
                className="rounded-full border border-white/15 p-2 text-neutral-300 hover:border-white/40 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 aspect-[9/12] w-full overflow-hidden rounded-xl border border-white/12">
              <img
                src={selectedReel.imageSrc}
                alt={selectedReel.format}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-cover ${selectedReel.cropClass}`}
              />
            </div>

            <p className="mt-4 text-sm text-neutral-200 leading-relaxed">
              &ldquo;{selectedReel.hook}&rdquo;
            </p>
            <p className="mt-2 font-mono text-xs text-[#EF233C]">{selectedReel.views} organic views</p>

            <div className="mt-5 flex justify-end gap-3">
              <KineticButton
                onClick={() => {
                  handleSelectScene(selectedReel.sceneIndex);
                  setSelectedReel(null);
                }}
                text="Set Stage as Backdrop"
                variant="crimson"
                rightIcon="arrow-up-right"
                className="px-5 py-2.5 text-xs font-semibold tracking-wide"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
