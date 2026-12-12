import { Check, Compass } from 'lucide-react';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { useLanguage } from '@/hooks/useLanguage';

export function AuthBrandPanel() {
  const { language } = useLanguage();
  const copy = AUTH_COPY[language].brandPanel;

  return (
    <aside className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-forest-deep via-forest to-[#295740] p-6 text-warm-white md:p-7 lg:col-span-5 lg:min-h-[540px] lg:rounded-none lg:rounded-l-3xl lg:p-9">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 320"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 w-full opacity-25"
        preserveAspectRatio="none"
      >
        <path d="M0 240 Q 90 150, 190 210 T 400 175 L 400 320 L 0 320 Z" fill="#4D8060" />
        <path
          d="M0 270 Q 130 205, 250 245 T 400 225 L 400 320 L 0 320 Z"
          fill="#D9E8D8"
          opacity="0.35"
        />
      </svg>

      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-forest-deep/70 px-3 py-1 text-xs font-semibold text-gold backdrop-blur-xs">
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.eyebrow}</span>
        </span>

        <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-white lg:mt-6 lg:text-3xl">
          {copy.heading}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-sage/95">{copy.description}</p>
      </div>

      <ul className="relative z-10 mt-6 hidden space-y-2.5 border-t border-white/15 pt-5 text-xs text-sage/95 md:block lg:text-sm">
        {copy.highlights.map((item) => (
          <li key={item} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-nature/70 text-white">
              <Check className="h-3 w-3" aria-hidden="true" />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </aside>
  );
}
