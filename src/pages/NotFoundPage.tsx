import type { PageRoute } from '../lib/site';

interface NotFoundPageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export function NotFoundPage({ onNavigate }: NotFoundPageProps) {
  return (
    <section className="mx-auto flex max-w-[640px] flex-col items-start px-6 py-28 lg:px-8">
      <p className="font-mono text-sm text-neutral-500 tabular-nums">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900">
        Page not found
      </h1>
      <p className="mt-3 text-base leading-relaxed text-neutral-600">
        The page you requested does not exist or may have been moved.
      </p>
      <a
        href="/"
        onClick={(e) => {
          e.preventDefault();
          onNavigate('/');
        }}
        className="mt-8 inline-flex min-h-[44px] items-center rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-orange-600"
      >
        Return to Overview
      </a>
    </section>
  );
}
