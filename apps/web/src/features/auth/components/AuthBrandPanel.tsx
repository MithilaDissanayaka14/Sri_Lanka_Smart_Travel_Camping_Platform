import { Check, Compass } from 'lucide-react';
import destHighlandViaductImg from '@/assets/images/dest-highland-viaduct.jpg';
import { AUTH_COPY } from '@/features/auth/data/auth.i18n';
import { useLanguage } from '@/hooks/useLanguage';

export function AuthBrandPanel() {
  const { language } = useLanguage();
  const copy = AUTH_COPY[language].brandPanel;

  return (
    <aside className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-forest p-6 text-warm-white md:p-7 lg:col-span-5 lg:min-h-[540px] lg:rounded-none lg:rounded-l-3xl lg:p-9">
      <img
        src={destHighlandViaductImg}
        alt="Sri Lankan hill-country forest valley and stone viaduct in morning light"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-forest-deep/95 via-forest-deep/75 to-forest/65"
      />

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
