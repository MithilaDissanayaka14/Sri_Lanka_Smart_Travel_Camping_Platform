import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowRight, Compass, MapPin, Sparkles } from 'lucide-react';
import { Link } from 'react-router';
import { HERO_CHAPTERS, HERO_FALLBACK_IMAGE } from '@/features/home/data/home.data';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { cn } from '@/utils/cn';

const LazyHeroThreeScene = lazy(() => import('@/features/home/components/HeroThreeScene'));

function supportsWebGL(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

function isLowSpecDevice(): boolean {
  if (typeof navigator === 'undefined') {
    return false;
  }
  const navWithMem = navigator as Navigator & { deviceMemory?: number };
  if (typeof navWithMem.deviceMemory === 'number' && navWithMem.deviceMemory < 2) {
    return true;
  }
  return false;
}

export function HeroSection() {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];
  const prefersReducedMotion = usePrefersReducedMotion();

  const [activeChapter, setActiveChapter] = useState(0);
  const [threeReady, setThreeReady] = useState(false);
  const [threeFailed, setThreeFailed] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  const canRender3D = useMemo(
    () => !prefersReducedMotion && !isLowSpecDevice() && supportsWebGL(),
    [prefersReducedMotion],
  );

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleChapterProgress = useCallback((idx: number) => {
    setActiveChapter(idx);
  }, []);

  const currentChapter = HERO_CHAPTERS[activeChapter] ?? HERO_CHAPTERS[0]!;
  const showThreeScene = canRender3D && !threeFailed && !prefersReducedMotion;

  return (
    <section
      aria-label="Hero journey across Sri Lanka"
      className="relative flex min-h-[580px] w-full items-end overflow-hidden bg-forest-deep pt-20 pb-20 sm:min-h-[650px] lg:min-h-[88vh] lg:items-center lg:pb-24"
    >
      {/* Static high-craft fallback / initial immediate paint layer */}
      <div
        className={cn(
          'absolute inset-0 transition-opacity duration-700',
          showThreeScene && threeReady ? 'opacity-0 pointer-events-none' : 'opacity-100',
        )}
      >
        <img
          src={HERO_FALLBACK_IMAGE}
          alt="Golden hour light over Sri Lanka's misty emerald central highlands"
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Lazy-loaded continuous 3D world */}
      {showThreeScene ? (
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-700',
            threeReady ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Suspense fallback={null}>
            <LazyHeroThreeScene
              activeChapterIndex={activeChapter}
              lightweight={isMobileViewport}
              onChapterProgress={handleChapterProgress}
              onReady={() => setThreeReady(true)}
              onError={() => setThreeFailed(true)}
            />
          </Suspense>
        </div>
      ) : null}

      {/* Golden-hour atmospheric scrim ensuring legible foreground copy */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-deep/90 via-forest-deep/60 to-forest-deep/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-forest-deep/75 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="max-w-2xl lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-forest-deep/65 px-3.5 py-1 text-xs font-semibold tracking-wide text-gold backdrop-blur-md">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.hero.eyebrow}</span>
            </span>

            <h1 className="mt-5 font-heading text-4xl leading-[1.12] font-extrabold tracking-tight text-warm-white sm:text-5xl lg:text-6xl">
              {copy.hero.heading}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-sage/95 sm:text-lg">
              {copy.hero.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/destinations"
                className="group inline-flex items-center gap-2 rounded-xl bg-nature px-5 py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-nature-dark sm:text-base"
              >
                <span>{copy.hero.primaryCta}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <Link
                to="/planner"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/12 px-5 py-3 text-sm font-semibold text-warm-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 sm:text-base"
              >
                <Sparkles className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>{copy.hero.secondaryCta}</span>
              </Link>
            </div>

            {!showThreeScene ? (
              <p className="mt-4 text-xs text-sage/80">{copy.hero.staticNotice}</p>
            ) : null}
          </div>

          {/* Interactive 3D scene chapter readout & selector */}
          <div className="lg:col-span-5 lg:justify-self-end">
            <div className="rounded-2xl border border-white/15 bg-forest-deep/70 p-4 text-warm-white shadow-xl backdrop-blur-md sm:p-5">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-gold">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{currentChapter.region[language]}</span>
                </span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-sage">
                  {copy.hero.interactiveLabel} • 0{currentChapter.order}/05
                </span>
              </div>

              <p className="mt-2 font-heading text-lg font-bold text-white">
                {currentChapter.title[language]}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-sage/90 sm:text-sm">
                {currentChapter.caption[language]}
              </p>

              <div
                role="group"
                aria-label="3D journey waypoints"
                className="mt-4 flex flex-wrap gap-1.5"
              >
                {HERO_CHAPTERS.map((chapter, index) => {
                  const active = index === activeChapter;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => setActiveChapter(index)}
                      aria-pressed={active}
                      className={cn(
                        'cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors',
                        active
                          ? 'bg-gold text-forest-deep'
                          : 'bg-white/10 text-warm-white/85 hover:bg-white/20',
                      )}
                    >
                      0{chapter.order} · {chapter.title[language].split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
