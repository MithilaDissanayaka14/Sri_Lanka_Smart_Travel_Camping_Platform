import { Compass, Globe } from 'lucide-react';
import { Link } from 'react-router';
import { HOME_COPY } from '@/features/home/data/home.i18n';
import { useLanguage } from '@/hooks/useLanguage';

export function Footer() {
  const { language, toggleLanguage } = useLanguage();
  const copy = HOME_COPY[language];

  const groups = [
    {
      title: copy.footer.groups.platform,
      links: [
        { label: copy.footer.links.about, to: '/about' },
        { label: copy.footer.links.explore, to: '/destinations' },
        { label: copy.footer.links.camping, to: '/camping' },
        { label: copy.footer.links.aiPlanner, to: '/planner' },
      ],
    },
    {
      title: copy.footer.groups.resources,
      links: [
        { label: copy.footer.links.routes, to: '/routes' },
        { label: copy.footer.links.map, to: '/map' },
        { label: copy.footer.links.publicTransport, to: '/transport' },
        { label: copy.footer.links.responsibleTravel, to: '/responsible-tourism' },
      ],
    },
    {
      title: copy.footer.groups.support,
      links: [
        { label: copy.footer.links.help, to: '/support' },
        { label: copy.footer.links.contact, to: '/contact' },
        { label: copy.footer.links.faq, to: '/faq' },
      ],
    },
    {
      title: copy.footer.groups.legal,
      links: [
        { label: copy.footer.links.privacy, to: '/privacy' },
        { label: copy.footer.links.terms, to: '/terms' },
      ],
    },
  ];

  return (
    <footer className="border-t border-white/10 bg-forest text-warm-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5 text-warm-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-nature text-white ring-1 ring-white/20">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-heading text-lg font-bold tracking-tight">
                {copy.brandName}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-sage/85">
              {copy.footer.description}
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-white/8 px-3 py-1.5 text-xs font-semibold text-warm-white transition-colors hover:bg-white/15"
              >
                <Globe className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>{language === 'en' ? 'English / සිංහල' : 'සිංහල / English'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-4">
            {groups.map((group) => (
              <div key={group.title}>
                <h3 className="font-heading text-xs font-bold tracking-wider text-gold uppercase">
                  {group.title}
                </h3>
                <ul className="mt-3.5 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="text-sm text-sage/85 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/12 pt-6 text-xs text-sage/75 sm:flex-row sm:items-center sm:justify-between">
          <p>{copy.footer.copyright}</p>
          <p>Nature-inspired Travel &amp; Camping Intelligence • Sri Lanka</p>
        </div>
      </div>
    </footer>
  );
}
