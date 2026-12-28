import { useState } from 'react';
import { ArrowRight, Check, Download, Info } from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { trackEvent } from '../lib/analytics';
import { ASSETS, COPY, MODDER_INSTALLER, type PageRoute } from '../lib/site';

interface ModderEditionPageProps {
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

type DownloadState = 'idle' | 'checking' | 'started' | 'missing';

export function ModderEditionPage({ onNavigate }: ModderEditionPageProps) {
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');

  const handleDownload = async () => {
    setDownloadState('checking');
    try {
      const response = await fetch(MODDER_INSTALLER.downloadUrl, { method: 'HEAD' });
      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || contentType.includes('text/html')) {
        setDownloadState('missing');
        return;
      }

      void trackEvent('download_modder', '/modder');

      const link = document.createElement('a');
      link.href = MODDER_INSTALLER.downloadUrl;
      link.download = MODDER_INSTALLER.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadState('started');
    } catch {
      setDownloadState('missing');
    }
  };

  return (
    <section className="mx-auto max-w-[920px] px-6 py-16 lg:px-8 lg:py-24">
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-8">
          <p className="text-sm font-medium text-neutral-500">
            <span>{COPY.brandDomain}</span>
            <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
            <span className="text-emerald-800">Modder Edition</span>
          </p>

          <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.1] font-bold tracking-tight text-neutral-900">
            Javator Modder Edition
          </h1>

          <p className="mt-4 max-w-[60ch] text-base leading-[1.7] text-neutral-600">
            {COPY.whatIsModder} Download the Windows setup executable below and run the installer to get started.
          </p>
        </div>

        <div className="flex justify-start md:col-span-4 md:justify-end">
          <div className="flex aspect-square w-full max-w-[220px] items-center justify-center rounded-2xl border border-neutral-200 bg-neutral-50/60 p-6">
            <BrandImage
              src={ASSETS.javatorModderLogo}
              alt="Javator Modder Edition logo"
              fallbackLabel="Modder Edition"
              accent="green"
              className="h-full w-full object-contain mix-blend-multiply"
            />
          </div>
        </div>
      </div>

      {/* Primary Download Card */}
      <div className="mt-12 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <BrandImage
              src={ASSETS.javatorModderLogo}
              alt="Javator Modder Edition installer icon"
              fallbackLabel="Modder"
              accent="green"
              className="h-16 w-16 object-contain mix-blend-multiply shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold tracking-tight text-neutral-900">
                Javator Modder Edition for Windows
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                <span>{MODDER_INSTALLER.platform}</span>
                <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
                <span>{MODDER_INSTALLER.channel}</span>
              </p>
              <p className="mt-1.5 break-all font-mono text-xs text-neutral-500">
                {MODDER_INSTALLER.filename}
              </p>
            </div>
          </div>

          <a
            href={MODDER_INSTALLER.downloadUrl}
            download={MODDER_INSTALLER.filename}
            onClick={(e) => {
              e.preventDefault();
              void handleDownload();
            }}
            aria-disabled={downloadState === 'checking'}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-emerald-800 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {downloadState === 'checking'
                ? 'Preparing file...'
                : 'Download Modder Edition'}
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
              Download started for{' '}
              <span className="font-mono text-xs text-neutral-900">{MODDER_INSTALLER.filename}</span>.
              Open the executable once finished and follow the setup wizard.
            </p>
          </div>
        )}

        {downloadState === 'missing' && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 border-t border-neutral-200 pt-4 text-sm text-neutral-700"
          >
            <Info className="mt-0.5 h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <p>
              The Modder Edition installer could not be found in storage. Place{' '}
              <span className="font-mono text-xs text-neutral-900">{MODDER_INSTALLER.filename}</span>{' '}
              inside{' '}
              <span className="font-mono text-xs text-neutral-900">{MODDER_INSTALLER.storagePath}</span>{' '}
              before deploying so this button downloads it directly.
            </p>
          </div>
        )}
      </div>

      {/* Quick Install Notes */}
      <div className="mt-10 divide-y divide-neutral-200 border-t border-b border-neutral-200">
        <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6">
          <span className="font-mono text-sm font-medium text-neutral-500 tabular-nums sm:col-span-2">
            Step 01
          </span>
          <p className="text-sm leading-relaxed text-neutral-700 sm:col-span-10">
            Click <span className="font-medium text-neutral-900">Download Modder Edition</span> to save <span className="font-mono text-xs text-neutral-900">{MODDER_INSTALLER.filename}</span> to your computer.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6">
          <span className="font-mono text-sm font-medium text-neutral-500 tabular-nums sm:col-span-2">
            Step 02
          </span>
          <p className="text-sm leading-relaxed text-neutral-700 sm:col-span-10">
            Wait for the browser download to complete, then open the Windows installer file.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6">
          <span className="font-mono text-sm font-medium text-neutral-500 tabular-nums sm:col-span-2">
            Step 03
          </span>
          <p className="text-sm leading-relaxed text-neutral-700 sm:col-span-10">
            Follow the setup wizard prompts to complete the Javator Modder Edition installation.
          </p>
        </div>
      </div>

      {/* Cross-links */}
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <a
          href="/documentation"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/documentation');
          }}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-emerald-800 hover:decoration-emerald-400"
        >
          <span>View Documentation</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <a
          href="/what-is-javator"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/what-is-javator');
          }}
          className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
        >
          What is Javator
        </a>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
        >
          Back to Overview
        </a>
      </div>
    </section>
  );
}
