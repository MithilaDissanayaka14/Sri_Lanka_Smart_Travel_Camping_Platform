import { ArrowRight, Play } from 'lucide-react';
import { Link } from 'react-router';
import { HERO_PUBLIC_IMAGE } from '@/features/home/data/home.data';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

export function HeroSection() {
  const { language } = useLanguage();
  const copy = HOME_COPY[language];
  const useScriptHeading = copy.hero.heading === 'Sri Lanka';

  return (
    <section
      aria-label="Discover the beauty of Sri Lanka"
      className="relative flex min-h-[600px] w-full items-center overflow-hidden bg-[#06131c] pt-28 pb-20 sm:min-h-[680px] lg:min-h-[92vh] lg:pt-32 lg:pb-24"
    >
      {/* Background Sigiriya Photograph (preloaded from /hero%20section.png) */}
      <div className="absolute inset-0">
        <img
          src={HERO_PUBLIC_IMAGE}
          alt="Golden hour sunlight over Sigiriya Rock Fortress rising from lush Sri Lankan jungle canopy"
          fetchPriority="high"
          className="h-full w-full object-cover object-[72%_42%] sm:object-[68%_45%] lg:object-center"
        />
      </div>

      {/* Subtle left-side scrim preserving Sigiriya sunlight & colors while guaranteeing legible white typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#051118]/80 via-[#051118]/36 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#051118]/65 to-transparent"
      />

      {/* Foreground Left-Aligned Composition */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p
            className={cn(
              'font-sans text-xs font-medium tracking-[0.26em] text-white/95 uppercase sm:text-base lg:text-[20px]',
              'hero-stagger',
            )}
            style={{ animationDelay: '100ms' }}
          >
            {copy.hero.eyebrow}
          </p>

          <h1
            className={cn(
              'mt-1 text-white drop-shadow-[0_6px_26px_rgba(0,0,0,0.45)]',
              useScriptHeading
                ? 'font-script -mt-1 text-[68px] leading-[0.9] font-normal sm:-mt-2 sm:text-[98px] lg:text-[128px]'
                : 'font-heading text-5xl leading-tight font-bold sm:text-7xl lg:text-8xl',
              'hero-stagger',
            )}
            style={{ animationDelay: '220ms' }}
          >
            {copy.hero.heading}
          </h1>

          <p
            className={cn(
              'mt-4 max-w-[450px] font-sans text-[15px] leading-relaxed font-normal text-white/90 sm:mt-5 sm:text-[17px]',
              'hero-stagger',
            )}
            style={{ animationDelay: '340ms' }}
          >
            {copy.hero.description}
          </p>

          <div
            className={cn(
              'mt-8 flex flex-col items-stretch gap-3.5 sm:flex-row sm:flex-wrap sm:items-center',
              'hero-stagger',
            )}
            style={{ animationDelay: '460ms' }}
          >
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
              to="/about"
              className="inline-flex items-center justify-center gap-2.5 rounded-full border border-white/80 bg-white/8 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/18 sm:text-[15px]"
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{copy.hero.secondaryCta}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
