import { COPY, NAV_ITEMS, type PageRoute } from '../lib/site';

interface FooterProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-8 px-6 py-12 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="font-display text-base font-bold tracking-tight text-neutral-900"
          >
            {COPY.brandDomain}
          </a>
          <p className="mt-1.5 text-sm text-neutral-600">
            {COPY.companyName} · Founded by the {COPY.teamName} team
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {NAV_ITEMS.map((item) => {
            const fullHref = item.sectionId ? `${item.href}#${item.sectionId}` : item.href;
            return (
              <a
                key={item.label}
                href={fullHref}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.href, item.sectionId);
                }}
                className="text-sm text-neutral-600 transition-colors duration-150 hover:text-neutral-900 whitespace-nowrap"
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <p className="text-xs text-neutral-500 tabular-nums">
          © {year} {COPY.companyName}
        </p>
      </div>
    </footer>
  );
}
