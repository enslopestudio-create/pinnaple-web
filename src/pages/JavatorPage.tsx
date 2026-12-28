import { ArrowRight } from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { ASSETS, COPY, type PageRoute } from '../lib/site';

interface JavatorPageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

const CAPABILITIES = [
  {
    index: '01',
    title: 'OpenGL hardware acceleration',
    description:
      'Built to run OpenGL-based Java games and graphical applications directly on your system GPU for smoother frame delivery and lower overhead.',
  },
  {
    index: '02',
    title: 'Specialized compilation optimizations',
    description:
      'Applies targeted compilation tuning designed specifically for Java-based game development workloads rather than generic desktop execution.',
  },
  {
    index: '03',
    title: 'Direct patch distribution',
    description:
      'Shipped through a dedicated Windows setup wizard so players and developers can apply the Javator patch cleanly without manual configuration.',
  },
] as const;

export function JavatorPage({ onNavigate }: JavatorPageProps) {
  return (
    <div>
      {/* Page Hero */}
      <section className="mx-auto max-w-[1160px] px-6 pt-16 pb-16 lg:px-8 lg:pt-24 lg:pb-20">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <p className="text-sm font-medium text-neutral-500">
              <span>{COPY.companyName}</span>
              <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
              <span>First Project</span>
            </p>

            <h1 className="mt-4 font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.1] font-bold tracking-tight text-neutral-900">
              What is Javator
            </h1>

            <p className="mt-6 max-w-[66ch] text-base leading-[1.75] text-neutral-700 lg:text-[17px]">
              {COPY.whatIsJavator}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="/documentation#downloads"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/documentation', 'downloads');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-orange-700 whitespace-nowrap shrink-0"
              >
                <span>Downloads and Documentation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:text-neutral-900 whitespace-nowrap shrink-0"
              >
                Back to Overview
              </a>
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-4 lg:justify-end">
            <div className="flex aspect-square w-full max-w-[260px] items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50/70 p-8">
              <BrandImage
                src={ASSETS.javatorLogo}
                alt="Javator application icon"
                fallbackLabel="JavaTOR"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities List */}
      <section className="border-t border-neutral-200 bg-neutral-50/50">
        <div className="mx-auto max-w-[1160px] px-6 py-20 lg:px-8 lg:py-24">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
              Core focus
            </h2>
            <p className="mt-3 text-base text-neutral-600">
              Every decision in Javator centers on running OpenGL Java games reliably and fast.
            </p>
          </div>

          <div className="mt-12 divide-y divide-neutral-200 border-t border-b border-neutral-200">
            {CAPABILITIES.map((item) => (
              <div
                key={item.index}
                className="grid grid-cols-1 gap-4 py-8 md:grid-cols-12 md:items-baseline md:gap-8"
              >
                <div className="md:col-span-4">
                  <h3 className="font-display text-lg font-semibold tracking-tight text-neutral-900">
                    {item.index}. {item.title}
                  </h3>
                </div>
                <p className="max-w-[65ch] text-[15px] leading-[1.7] text-neutral-600 md:col-span-8">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Companion Ecosystem: Modder Edition, Enterprise & JTAR */}
      <section className="mx-auto max-w-[1160px] space-y-6 px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 rounded-2xl border border-neutral-200 bg-white p-8 sm:p-10 md:grid-cols-12">
          <div className="flex justify-start md:col-span-3 md:justify-center">
            <BrandImage
              src={ASSETS.javatorModderLogo}
              alt="Javator Modder Edition logo"
              fallbackLabel="Modder"
              accent="green"
              className="h-28 w-28 object-contain mix-blend-multiply sm:h-32 sm:w-32"
            />
          </div>

          <div className="md:col-span-9">
            <p className="text-sm font-medium text-emerald-800">
              Modder build
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-neutral-900">
              Javator Modder Edition
            </h2>
            <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.7] text-neutral-600">
              {COPY.whatIsModder}
            </p>

            <div className="mt-6">
              <a
                href="/modder"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/modder');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-800 underline decoration-emerald-300 underline-offset-4 transition-colors duration-150 hover:text-emerald-950"
              >
                <span>Open Modder Edition Download</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 rounded-2xl border border-neutral-200 bg-white p-8 sm:p-10 md:grid-cols-12">
          <div className="flex justify-start md:col-span-3 md:justify-center">
            <BrandImage
              src={ASSETS.javatorEnterpriseLogo}
              alt="Javator Enterprise logo"
              fallbackLabel="Enterprise"
              accent="purple"
              className="h-28 w-28 object-contain mix-blend-multiply sm:h-32 sm:w-32"
            />
          </div>

          <div className="md:col-span-9">
            <p className="text-sm font-medium text-purple-800">
              Enterprise edition
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-neutral-900">
              Javator Enterprise
            </h2>
            <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.7] text-neutral-600">
              {COPY.whatIsEnterprise}
            </p>

            <div className="mt-6">
              <a
                href="/enterprise"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/enterprise');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-purple-800 underline decoration-purple-300 underline-offset-4 transition-colors duration-150 hover:text-purple-950"
              >
                <span>Enter Enterprise Code</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-10 rounded-2xl border border-neutral-200 bg-white p-8 sm:p-10 md:grid-cols-12">
          <div className="flex justify-start md:col-span-3 md:justify-center">
            <BrandImage
              src={ASSETS.jtarLogo}
              alt="JTAR Javator Archive icon"
              fallbackLabel="JTAR"
              accent="blue"
              className="h-28 w-28 object-contain sm:h-32 sm:w-32"
            />
          </div>

          <div className="md:col-span-9">
            <p className="text-sm font-medium text-sky-700">
              Companion format
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-neutral-900">
              JTAR — Javator Archive
            </h2>
            <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.7] text-neutral-600">
              Alongside the main Javator runtime and installer, JTAR represents the Javator archive identity for storing and distributing packaged project bundles and patch archives cleanly.
            </p>

            <div className="mt-6">
              <a
                href="/documentation#downloads"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/documentation', 'downloads');
                }}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:text-orange-700 hover:decoration-orange-400"
              >
                <span>Open Downloads &amp; Documentation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
