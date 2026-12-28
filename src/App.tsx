/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { trackPageViewOncePerSession, type TrackablePage } from './lib/analytics';
import { COPY, type PageRoute } from './lib/site';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { EnterpriseDownloadPage } from './pages/EnterpriseDownloadPage';
import { HomePage } from './pages/HomePage';
import { JavatorPage } from './pages/JavatorPage';
import { ModderEditionPage } from './pages/ModderEditionPage';
import { NotFoundPage } from './pages/NotFoundPage';

interface EnterpriseSession {
  code: string;
  label: string;
}

type RouteMatch =
  | { kind: 'public'; route: PageRoute; sectionId?: string }
  | { kind: 'unknown'; slug: string };

const ENTERPRISE_SESSION_KEY = 'javator_enterprise_session';

function loadEnterpriseSession(): EnterpriseSession | null {
  try {
    const raw = window.sessionStorage.getItem(ENTERPRISE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<EnterpriseSession>;
    if (typeof parsed.code === 'string' && typeof parsed.label === 'string') {
      return { code: parsed.code, label: parsed.label };
    }
    return null;
  } catch {
    return null;
  }
}

function saveEnterpriseSession(session: EnterpriseSession | null): void {
  try {
    if (session) {
      window.sessionStorage.setItem(ENTERPRISE_SESSION_KEY, JSON.stringify(session));
    } else {
      window.sessionStorage.removeItem(ENTERPRISE_SESSION_KEY);
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
}

function resolveLocation(): RouteMatch {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const hash = window.location.hash.replace(/^#/, '') || undefined;

  if (path === '/') {
    return { kind: 'public', route: '/', sectionId: hash };
  }
  if (path === '/what-is-javator' || path === '/javator') {
    return { kind: 'public', route: '/what-is-javator', sectionId: hash };
  }
  if (path === '/documentation' || path === '/docs') {
    return { kind: 'public', route: '/documentation', sectionId: hash };
  }
  if (path === '/downloads' || path === '/download') {
    return { kind: 'public', route: '/documentation', sectionId: 'downloads' };
  }
  if (path === '/modder' || path === '/modder-edition') {
    return { kind: 'public', route: '/modder', sectionId: hash };
  }
  if (path === '/enterprise') {
    return { kind: 'public', route: '/enterprise', sectionId: hash };
  }

  return { kind: 'unknown', slug: path.replace(/^\/+/, '') };
}

const PAGE_TITLES: Record<PageRoute, string> = {
  '/': `${COPY.brandDomain} — Javator & Documentation`,
  '/what-is-javator': `What is Javator — ${COPY.brandDomain}`,
  '/documentation': `Documentation & Downloads — ${COPY.brandDomain}`,
  '/modder': `Javator Modder Edition — ${COPY.brandDomain}`,
  '/enterprise': `Enterprise Download — ${COPY.brandDomain}`,
};

export default function App() {
  const [match, setMatch] = useState<RouteMatch>(() => resolveLocation());
  const [adminCheckState, setAdminCheckState] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [enterpriseSession, setEnterpriseSession] = useState<EnterpriseSession | null>(() =>
    loadEnterpriseSession()
  );

  // Check unknown single-segment path strictly on the server against ADMIN_ROUTE_CODE
  useEffect(() => {
    if (match.kind !== 'unknown') {
      setAdminCheckState('idle');
      return;
    }

    const slug = match.slug;
    if (!slug || !/^[a-zA-Z0-9_-]{4,128}$/.test(slug)) {
      setAdminCheckState('invalid');
      return;
    }

    let cancelled = false;
    setAdminCheckState('checking');

    fetch('/api/admin/verify-route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
    })
      .then(async (res) => {
        if (!res.ok) return { valid: false };
        return (await res.json()) as { valid?: boolean };
      })
      .then((data) => {
        if (!cancelled) {
          setAdminCheckState(data.valid === true ? 'valid' : 'invalid');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAdminCheckState('invalid');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [match]);

  useEffect(() => {
    if (match.kind === 'public') {
      document.title = PAGE_TITLES[match.route];
      trackPageViewOncePerSession(match.route as TrackablePage);
    } else if (match.kind === 'unknown' && adminCheckState === 'invalid') {
      document.title = `Page not found — ${COPY.brandDomain}`;
    }
  }, [match, adminCheckState]);

  useEffect(() => {
    const onPopState = () => {
      setMatch(resolveLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (match.kind === 'public' && match.sectionId) {
      const target = document.getElementById(match.sectionId);
      if (target) {
        window.requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [match]);

  const handleNavigate = useCallback((route: PageRoute, sectionId?: string) => {
    const nextUrl = sectionId ? `${route}#${sectionId}` : route;
    if (window.location.pathname + window.location.hash !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setMatch({ kind: 'public', route, sectionId });
  }, []);

  const handleEnterpriseUnlock = useCallback(
    (session: EnterpriseSession) => {
      saveEnterpriseSession(session);
      setEnterpriseSession(session);
      handleNavigate('/enterprise');
    },
    [handleNavigate]
  );

  const handleEnterpriseLock = useCallback(() => {
    saveEnterpriseSession(null);
    setEnterpriseSession(null);
  }, []);

  // Secret admin console renders standalone with no public navigation references
  if (match.kind === 'unknown') {
    if (adminCheckState === 'valid') {
      return <AdminPanelPage />;
    }
    if (adminCheckState === 'checking' || adminCheckState === 'idle') {
      return <div className="min-h-screen bg-white" />;
    }
    return (
      <div className="flex min-h-screen flex-col bg-white text-neutral-900">
        <Header currentRoute="/" onNavigate={handleNavigate} />
        <main className="flex-1">
          <NotFoundPage onNavigate={handleNavigate} />
        </main>
        <Footer onNavigate={handleNavigate} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <Header
        currentRoute={match.route}
        activeSection={match.sectionId}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {match.route === '/' && (
          <HomePage
            onNavigate={handleNavigate}
            onEnterpriseUnlock={handleEnterpriseUnlock}
          />
        )}
        {match.route === '/what-is-javator' && (
          <JavatorPage onNavigate={handleNavigate} />
        )}
        {match.route === '/documentation' && (
          <DocumentationPage onNavigate={handleNavigate} />
        )}
        {match.route === '/modder' && (
          <ModderEditionPage onNavigate={handleNavigate} />
        )}
        {match.route === '/enterprise' && (
          <EnterpriseDownloadPage
            session={enterpriseSession}
            onUnlock={handleEnterpriseUnlock}
            onLock={handleEnterpriseLock}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
