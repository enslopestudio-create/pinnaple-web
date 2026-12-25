import { ArrowRight } from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { ASSETS, COPY, type PageRoute } from '../lib/site';

interface HomePageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div>
      {/* Hero Section */}
      <section className="mx-auto max-w-[1160px] px-6 pt-16 pb-20 lg:px-8 lg:pt-24 lg:pb-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-neutral-500">
              <span>{COPY.companyName}</span>
              <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
              <span>Established by {COPY.teamName}</span>
            </p>

            <h1 className="mt-4 max-w-2xl font-display text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.08] font-bold tracking-tight text-neutral-900">
              Built for fast, hardware-accelerated Java gaming.
            </h1>

            <p className="mt-6 max-w-[62ch] text-base leading-[1.7] text-neutral-600 lg:text-[17px]">
              {COPY.whatIsPinnaple}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="/what-is-javator"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/what-is-javator');
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-orange-700 whitespace-nowrap shrink-0"
              >
                <span>What is Javator</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="/documentation#downloads"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/documentation', 'downloads');
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-neutral-800 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:text-orange-700 hover:decoration-orange-400 whitespace-nowrap shrink-0"
              >
                Downloads and Documentation
              </a>
            </div>
          </div>

          <div className="flex items-center justify-center lg:col-span-5 lg:justify-end">
            <div className="flex aspect-square w-full max-w-[340px] items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50/60 p-8 sm:p-10">
              <BrandImage
                src={ASSETS.pinnapleLogo}
                alt="pinnaple logo featuring an orange pineapple mark"
                fallbackLabel="pinnaple"
                className="h-full w-full object-contain mix-blend-multiply"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Projects & Ecosystem */}
      <section className="border-t border-neutral-200 bg-neutral-50/50">
        <div className="mx-auto max-w-[1160px] px-6 py-20 lg:px-8 lg:py-24">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
              Software &amp; Archive
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-600">
              Focused tools built around OpenGL acceleration and clean distribution for Java games and applications.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-12">
            {/* Primary project: Javator */}
            <article className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-8 md:col-span-7">
              <div>
                <div className="flex items-center gap-4">
                  <BrandImage
                    src={ASSETS.javatorLogo}
                    alt="Javator logo"
                    fallbackLabel="JavaTOR"
                    className="h-14 w-14 rounded-xl object-contain shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-tight text-neutral-900">
                      Javator
                    </h3>
                    <p className="mt-0.5 text-sm text-neutral-500">
                      Runtime &amp; OpenGL patch · First project
                    </p>
                  </div>
                </div>

                <p className="mt-6 max-w-[58ch] text-[15px] leading-[1.7] text-neutral-600">
                  Run OpenGL-based games and applications written in Java with specialized compilation optimizations and hardware acceleration tuned for game development.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-neutral-100 pt-5">
                <a
                  href="/what-is-javator"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/what-is-javator');
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 transition-colors duration-150 hover:text-orange-700 whitespace-nowrap"
                >
                  <span>Read overview</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <a
                  href="/documentation#downloads"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/documentation', 'downloads');
                  }}
                  className="text-sm font-medium text-neutral-600 transition-colors duration-150 hover:text-neutral-900 whitespace-nowrap"
                >
                  Download for Windows
                </a>
              </div>
            </article>

            {/* Companion: JTAR Archive */}
            <article className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-8 md:col-span-5">
              <div>
                <div className="flex items-center gap-4">
                  <BrandImage
                    src={ASSETS.jtarLogo}
                    alt="JTAR Javator Archive logo"
                    fallbackLabel="JTAR"
                    accent="blue"
                    className="h-14 w-14 rounded-xl object-contain shrink-0"
                  />
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-tight text-neutral-900">
                      JTAR
                    </h3>
                    <p className="mt-0.5 text-sm text-neutral-500">
                      Javator Archive format
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-[15px] leading-[1.7] text-neutral-600">
                  The companion archive format for packaging and organizing Javator assets, patches, and runtime builds alongside the main Windows installer.
                </p>
              </div>

              <div className="mt-8 border-t border-neutral-100 pt-5">
                <a
                  href="/documentation#jtar"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('/documentation', 'jtar');
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 transition-colors duration-150 hover:text-sky-900 whitespace-nowrap"
                >
                  <span>View archive notes</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Quiet Origin & Documentation Path */}
      <section className="mx-auto max-w-[1160px] px-6 py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-10 border-t border-neutral-200 pt-14 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-4">
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-900">
              Getting Started
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
              Official installation steps and Windows package downloads for Javator.
            </p>
          </div>

          <div className="divide-y divide-neutral-200 md:col-span-8">
            <div className="flex flex-col justify-between gap-4 pb-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  01. Learn how Javator works
                </h3>
                <p className="mt-1 text-sm text-neutral-600">
                  Understand OpenGL hardware acceleration and Java compilation optimizations.
                </p>
              </div>
              <a
                href="/what-is-javator"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/what-is-javator');
                }}
                className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:text-orange-700 hover:decoration-orange-400 whitespace-nowrap shrink-0"
              >
                Open page
              </a>
            </div>

            <div className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  02. Read the installation guide
                </h3>
                <p className="mt-1 text-sm text-neutral-600">
                  Follow the concise setup steps before running the Windows installer wizard.
                </p>
              </div>
              <a
                href="/documentation"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/documentation');
                }}
                className="text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors duration-150 hover:text-orange-700 hover:decoration-orange-400 whitespace-nowrap shrink-0"
              >
                Read docs
              </a>
            </div>

            <div className="flex flex-col justify-between gap-4 pt-6 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-base font-semibold text-neutral-900">
                  03. Download Javator for Windows
                </h3>
                <p className="mt-1 font-mono text-xs text-neutral-500">
                  JavaTor_installer_windows_stable_x86_64.exe
                </p>
              </div>
              <a
                href="/documentation#downloads"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/documentation', 'downloads');
                }}
                className="text-sm font-medium text-orange-700 underline decoration-orange-300 underline-offset-4 transition-colors duration-150 hover:text-orange-900 hover:decoration-orange-500 whitespace-nowrap shrink-0"
              >
                Go to downloads
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
