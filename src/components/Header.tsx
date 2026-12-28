import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { COPY, NAV_ITEMS, type PageRoute } from '../lib/site';

interface HeaderProps {
  currentRoute: PageRoute;
  activeSection?: string;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export function Header({ currentRoute, activeSection, onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (route: PageRoute, sectionId?: string) => {
    setMenuOpen(false);
    onNavigate(route, sectionId);
  };

  const isActive = (route: PageRoute, sectionId?: string) => {
    if (sectionId) {
      return currentRoute === route && activeSection === sectionId;
    }
    if (route === '/documentation') {
      return currentRoute === '/documentation' && activeSection !== 'downloads';
    }
    return currentRoute === route;
  };

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-neutral-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-8 px-6 lg:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('/');
          }}
          className="font-display text-lg font-bold tracking-tight text-neutral-900 transition-opacity duration-150 hover:opacity-75 whitespace-nowrap shrink-0"
        >
          {COPY.brandDomain}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.href, item.sectionId);
            const fullHref = item.sectionId ? `${item.href}#${item.sectionId}` : item.href;
            return (
              <a
                key={item.label}
                href={fullHref}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.href, item.sectionId);
                }}
                aria-current={active ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-neutral-900'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 -bottom-0.5 left-0 h-[1.5px] bg-orange-600 transition-opacity duration-150 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (desktop) & menu trigger (mobile) */}
        <div className="flex items-center shrink-0">
          <a
            href="/documentation#downloads"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('/documentation', 'downloads');
            }}
            className="hidden rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-orange-600 lg:inline-flex whitespace-nowrap shrink-0"
          >
            Get Javator
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-neutral-800 transition-colors duration-150 hover:bg-neutral-100 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive mobile navigation panel */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-b border-neutral-200 bg-white px-6 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href, item.sectionId);
              const fullHref = item.sectionId ? `${item.href}#${item.sectionId}` : item.href;
              return (
                <a
                  key={item.label}
                  href={fullHref}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.href, item.sectionId);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors duration-150 ${
                    active
                      ? 'bg-neutral-100 text-neutral-900'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="/documentation#downloads"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('/documentation', 'downloads');
              }}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-orange-600"
            >
              Get Javator
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
