import { useState } from 'react';
import { Check, Copy, Download, Info } from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { trackEvent } from '../lib/analytics';
import {
  ASSETS,
  COPY,
  ENTERPRISE_INSTALLER,
  INSTALLER,
  INSTALL_STEPS,
  MODDER_INSTALLER,
  type PageRoute,
} from '../lib/site';

interface DocumentationPageProps {
  onNavigate?: (route: PageRoute, sectionId?: string) => void;
}

const TOC_ITEMS = [
  { id: 'overview', label: 'Overview' },
  { id: 'downloads', label: 'Downloads' },
  { id: 'installation', label: 'Installation Guide' },
  { id: 'modder', label: 'Modder Edition' },
  { id: 'enterprise', label: 'Javator Enterprise' },
  { id: 'jtar', label: 'JTAR Archive' },
  { id: 'storage-path', label: 'Deployment Storage' },
] as const;

type DownloadState = 'idle' | 'checking' | 'started' | 'missing';

export function DocumentationPage({ onNavigate }: DocumentationPageProps) {
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const handleDownload = async () => {
    setDownloadState('checking');
    try {
      const response = await fetch(INSTALLER.downloadUrl, { method: 'HEAD' });
      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || contentType.includes('text/html')) {
        setDownloadState('missing');
        return;
      }

      void trackEvent('download_standard', '/documentation');

      const link = document.createElement('a');
      link.href = INSTALLER.downloadUrl;
      link.download = INSTALLER.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadState('started');
    } catch {
      setDownloadState('missing');
    }
  };

  const handleCopyPath = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedPath(value);
      window.setTimeout(() => setCopiedPath((prev) => (prev === value ? null : prev)), 2000);
    } catch {
      setCopiedPath(null);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] px-6 py-14 lg:px-8 lg:py-20">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Sticky sidebar navigation (Desktop) */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24">
            <p className="text-xs font-semibold text-neutral-500">
              On this page
            </p>
            <nav aria-label="Documentation sections" className="mt-4 flex flex-col gap-1">
              {TOC_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className="rounded-md px-2.5 py-1.5 text-sm text-neutral-600 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main documentation column */}
        <div className="min-w-0 lg:col-span-9">
          {/* Overview */}
          <section id="overview" className="scroll-mt-24 pb-14">
            <p className="text-sm font-medium text-neutral-500">
              <span>{COPY.brandDomain}</span>
              <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
              <span>Documentation &amp; Downloads</span>
            </p>

            <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.1] font-bold tracking-tight text-neutral-900">
              Documentation &amp; Downloads
            </h1>

            <p className="mt-5 max-w-[68ch] text-base leading-[1.7] text-neutral-600">
              Download the official Windows installer for Javator and follow the step-by-step setup documentation below to get started.
            </p>
          </section>

          {/* Downloads Section */}
          <section
            id="downloads"
            className="scroll-mt-24 border-t border-neutral-200 py-14"
          >
            <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
              Downloads
            </h2>
            <p className="mt-2 max-w-[64ch] text-[15px] leading-relaxed text-neutral-600">
              To ensure a smooth experience with OpenGL hardware acceleration in Java games and applications, download the stable Windows installer package.
            </p>

            <div className="mt-8 rounded-xl border border-neutral-200 bg-neutral-50/60 p-6 sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <BrandImage
                    src={ASSETS.javatorLogo}
                    alt="Javator Windows installer icon"
                    fallbackLabel="JavaTOR"
                    className="h-14 w-14 rounded-xl object-contain shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold tracking-tight text-neutral-900">
                      Javator for Windows
                    </h3>
                    <p className="mt-1 text-sm text-neutral-600">
                      <span>{INSTALLER.platform}</span>
                      <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
                      <span>{INSTALLER.channel}</span>
                    </p>
                    <p className="mt-1.5 break-all font-mono text-xs text-neutral-500">
                      {INSTALLER.filename}
                    </p>
                  </div>
                </div>

                <a
                  href={INSTALLER.downloadUrl}
                  download={INSTALLER.filename}
                  onClick={(e) => {
                    e.preventDefault();
                    void handleDownload();
                  }}
                  aria-disabled={downloadState === 'checking'}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-orange-700 whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {downloadState === 'checking'
                      ? 'Preparing file...'
                      : 'Download Javator for Windows'}
                  </span>
                </a>
              </div>

              {downloadState === 'started' && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-2.5 border-t border-neutral-200 pt-4 text-sm text-neutral-700"
                >
                  <Check className="mt-0.5 h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <p>
                    Download started for <span className="font-mono text-xs text-neutral-900">{INSTALLER.filename}</span>. Open the file once complete and follow the setup wizard.
                  </p>
                </div>
              )}

              {downloadState === 'missing' && (
                <div
                  role="status"
                  className="mt-5 flex items-start gap-2.5 border-t border-neutral-200 pt-4 text-sm text-neutral-700"
                >
                  <Info className="mt-0.5 h-4 w-4 text-orange-700 shrink-0" aria-hidden="true" />
                  <p>
                    The installer file is not in storage yet. Place{' '}
                    <span className="font-mono text-xs text-neutral-900">{INSTALLER.filename}</span>{' '}
                    inside{' '}
                    <span className="font-mono text-xs text-neutral-900">public/storage/</span>{' '}
                    before deploying to Cloudflare Pages so this button downloads it directly.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Installation Guide */}
          <section
            id="installation"
            className="scroll-mt-24 border-t border-neutral-200 py-14"
          >
            <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
              Installation Guide
            </h2>

            <p className="mt-4 max-w-[68ch] text-base leading-[1.7] text-neutral-700">
              {COPY.installDocumentation}
            </p>

            <ol className="mt-10 divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {INSTALL_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                >
                  <span className="font-mono text-sm font-medium text-neutral-500 tabular-nums sm:col-span-2">
                    Step {step.number}
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="text-base font-semibold text-neutral-900">
                      {step.title}
                    </h3>
                    <p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-neutral-600">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Javator Modder Edition Section */}
          <section
            id="modder"
            className="scroll-mt-24 border-t border-neutral-200 py-14"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <BrandImage
                src={ASSETS.javatorModderLogo}
                alt="Javator Modder Edition logo"
                fallbackLabel="Modder"
                accent="green"
                className="h-24 w-24 object-contain mix-blend-multiply shrink-0"
              />
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
                  Javator Modder Edition
                </h2>
                <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.7] text-neutral-600">
                  {COPY.whatIsModder}
                </p>
                <p className="mt-3 text-sm text-neutral-500">
                  Visit the{' '}
                  <a
                    href="/modder"
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('/modder');
                      }
                    }}
                    className="font-medium text-emerald-800 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-950"
                  >
                    Modder Edition download page
                  </a>{' '}
                  to download <span className="font-mono text-xs text-neutral-800">{MODDER_INSTALLER.filename}</span>.
                </p>
              </div>
            </div>
          </section>

          {/* Javator Enterprise Section */}
          <section
            id="enterprise"
            className="scroll-mt-24 border-t border-neutral-200 py-14"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <BrandImage
                src={ASSETS.javatorEnterpriseLogo}
                alt="Javator Enterprise logo"
                fallbackLabel="Enterprise"
                accent="purple"
                className="h-24 w-24 object-contain mix-blend-multiply shrink-0"
              />
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
                  Javator Enterprise
                </h2>
                <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.7] text-neutral-600">
                  {COPY.whatIsEnterprise}
                </p>
                <p className="mt-3 text-sm text-neutral-500">
                  Registered customers can unlock <span className="font-mono text-xs text-neutral-800">{ENTERPRISE_INSTALLER.filename}</span> from the{' '}
                  <a
                    href="/enterprise"
                    onClick={(e) => {
                      if (onNavigate) {
                        e.preventDefault();
                        onNavigate('/enterprise');
                      }
                    }}
                    className="font-medium text-purple-800 underline decoration-purple-300 underline-offset-4 hover:text-purple-950"
                  >
                    Enterprise Code
                  </a>{' '}
                  page.
                </p>
              </div>
            </div>
          </section>

          {/* JTAR Archive Section */}
          <section
            id="jtar"
            className="scroll-mt-24 border-t border-neutral-200 py-14"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <BrandImage
                src={ASSETS.jtarLogo}
                alt="JTAR Javator Archive icon"
                fallbackLabel="JTAR"
                accent="blue"
                className="h-16 w-16 rounded-xl object-contain shrink-0"
              />
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
                  JTAR — Javator Archive
                </h2>
                <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.7] text-neutral-600">
                  JTAR is the Javator archive emblem and companion format used to organize packaged Javator modules, patch assets, and archived releases alongside the main Windows installer.
                </p>
              </div>
            </div>
          </section>

          {/* Deployment Storage Folder Reference */}
          <section
            id="storage-path"
            className="scroll-mt-24 border-t border-neutral-200 py-14"
          >
            <h2 className="font-display text-xl font-bold tracking-tight text-neutral-900">
              Deployment Storage (Cloudflare Workers)
            </h2>
            <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-neutral-600">
              Place all Windows installer executables inside{' '}
              <span className="font-mono text-xs text-neutral-900">public/storage/</span>{' '}
              at the exact paths below:
            </p>

            <div className="mt-4 space-y-3">
              {[INSTALLER.storagePath, MODDER_INSTALLER.storagePath, ENTERPRISE_INSTALLER.storagePath].map((storagePath) => {
                const isCopied = copiedPath === storagePath;
                return (
                  <div
                    key={storagePath}
                    className="flex flex-col gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <code className="break-all font-mono text-xs text-neutral-900 sm:text-[13px]">
                      {storagePath}
                    </code>
                    <button
                      type="button"
                      onClick={() => void handleCopyPath(storagePath)}
                      className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition-colors duration-150 hover:bg-neutral-100 whitespace-nowrap shrink-0"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy path</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
