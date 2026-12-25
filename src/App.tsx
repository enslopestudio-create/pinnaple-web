/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { COPY, type PageRoute } from './lib/site';
import { DocumentationPage } from './pages/DocumentationPage';
import { HomePage } from './pages/HomePage';
import { JavatorPage } from './pages/JavatorPage';

function resolveLocation(): { route: PageRoute; sectionId?: string } {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash.replace(/^#/, '') || undefined;

  if (path === '/what-is-javator' || path === '/javator') {
    return { route: '/what-is-javator', sectionId: hash };
  }
  if (path === '/documentation' || path === '/docs') {
    return { route: '/documentation', sectionId: hash };
  }
  if (path === '/downloads' || path === '/download') {
    return { route: '/documentation', sectionId: 'downloads' };
  }
  return { route: '/', sectionId: hash };
}

const PAGE_TITLES: Record<PageRoute, string> = {
  '/': `${COPY.brandDomain} — Javator & Documentation`,
  '/what-is-javator': `What is Javator — ${COPY.brandDomain}`,
  '/documentation': `Documentation & Downloads — ${COPY.brandDomain}`,
};

export default function App() {
  const [routeState, setRouteState] = useState<{ route: PageRoute; sectionId?: string }>(() =>
    resolveLocation()
  );

  useEffect(() => {
    document.title = PAGE_TITLES[routeState.route];
  }, [routeState.route]);

  useEffect(() => {
    const onPopState = () => {
      setRouteState(resolveLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (routeState.sectionId) {
      const target = document.getElementById(routeState.sectionId);
      if (target) {
        window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [routeState]);

  const handleNavigate = useCallback((route: PageRoute, sectionId?: string) => {
    const nextUrl = sectionId ? `${route}#${sectionId}` : route;
    if (window.location.pathname + window.location.hash !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setRouteState({ route, sectionId });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <Header
        currentRoute={routeState.route}
        activeSection={routeState.sectionId}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {routeState.route === '/' && <HomePage onNavigate={handleNavigate} />}
        {routeState.route === '/what-is-javator' && (
          <JavatorPage onNavigate={handleNavigate} />
        )}
        {routeState.route === '/documentation' && <DocumentationPage />}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
