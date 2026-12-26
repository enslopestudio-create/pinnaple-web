import { useState, type FormEvent } from 'react';
import { AlertCircle, Check, Download, Info, KeyRound } from 'lucide-react';
import { BrandImage } from '../components/BrandImage';
import { trackEvent } from '../lib/analytics';
import { verifyEnterpriseCode } from '../lib/enterprise';
import { ASSETS, COPY, ENTERPRISE_INSTALLER, type PageRoute } from '../lib/site';

interface EnterpriseSession {
  code: string;
  label: string;
}

interface EnterpriseDownloadPageProps {
  session: EnterpriseSession | null;
  onUnlock: (session: EnterpriseSession) => void;
  onLock: () => void;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

type DownloadState = 'idle' | 'checking' | 'started' | 'missing';

export function EnterpriseDownloadPage({
  session,
  onUnlock,
  onLock,
  onNavigate,
}: EnterpriseDownloadPageProps) {
  const [codeInput, setCodeInput] = useState('');
  const [checkingCode, setCheckingCode] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');

  const handleUnlockSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCodeError(null);

    if (!codeInput.trim()) {
      setCodeError('Please enter your registered Enterprise code.');
      return;
    }

    setCheckingCode(true);
    try {
      const result = await verifyEnterpriseCode(codeInput);
      if (!result.valid || !result.code) {
        if (result.reason === 'invalid_format') {
          setCodeError('Invalid code format. Enterprise codes use uppercase letters, numbers, and hyphens.');
        } else if (result.reason === 'inactive') {
          setCodeError('This Enterprise code has been revoked and can no longer be used.');
        } else if (result.reason === 'error') {
          setCodeError('Unable to verify your code right now. Please try again shortly.');
        } else {
          setCodeError('Enterprise code is not registered. Please verify the code from your purchase.');
        }
        return;
      }

      void trackEvent('enterprise_unlock', '/enterprise');
      onUnlock({
        code: result.code,
        label: result.label || 'Enterprise Customer',
      });
      setCodeInput('');
    } finally {
      setCheckingCode(false);
    }
  };

  const handleDownload = async () => {
    setDownloadState('checking');
    try {
      const response = await fetch(ENTERPRISE_INSTALLER.downloadUrl, { method: 'HEAD' });
      const contentType = response.headers.get('content-type') || '';

      if (!response.ok || contentType.includes('text/html')) {
        setDownloadState('missing');
        return;
      }

      void trackEvent('download_enterprise', '/enterprise');

      const link = document.createElement('a');
      link.href = ENTERPRISE_INSTALLER.downloadUrl;
      link.download = ENTERPRISE_INSTALLER.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloadState('started');
    } catch {
      setDownloadState('missing');
    }
  };

  if (!session) {
    return (
      <section className="mx-auto max-w-[680px] px-6 py-20 lg:px-8 lg:py-28">
        <div className="rounded-2xl border border-neutral-200 bg-neutral-50/60 p-8 sm:p-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <BrandImage
              src={ASSETS.javatorEnterpriseLogo}
              alt="Javator Enterprise logo"
              fallbackLabel="Enterprise"
              accent="purple"
              className="h-20 w-20 object-contain mix-blend-multiply shrink-0"
            />
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">
                Enterprise Download Access
              </h1>
              <p className="mt-1 text-sm text-purple-800">
                {COPY.whatIsEnterprise}
              </p>
            </div>
          </div>

          <p className="mt-5 text-[15px] leading-[1.7] text-neutral-600">
            This download page is reserved for registered Enterprise customers. Enter your Enterprise license code below to unlock <span className="font-mono text-xs text-neutral-900">{ENTERPRISE_INSTALLER.filename}</span>.
          </p>

          <form onSubmit={(e) => void handleUnlockSubmit(e)} noValidate className="mt-8">
            <label
              htmlFor="enterprise-gate-input"
              className="block text-sm font-medium text-neutral-800"
            >
              Enterprise license code
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <KeyRound
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400"
                  aria-hidden="true"
                />
                <input
                  id="enterprise-gate-input"
                  type="text"
                  value={codeInput}
                  onChange={(e) => {
                    setCodeInput(e.target.value.toLowerCase());
                    if (codeError) setCodeError(null);
                  }}
                  placeholder="entp-xxxxxxxxxxxx"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={64}
                  className={`min-h-[44px] w-full rounded-lg border bg-white py-2.5 pr-3.5 pl-10 font-mono text-sm tracking-wide text-neutral-900 placeholder:text-neutral-400 ${
                    codeError
                      ? 'border-red-500 focus-visible:outline-red-600'
                      : 'border-neutral-300 focus-visible:outline-orange-600'
                  }`}
                />
              </div>
              <button
                type="submit"
                disabled={checkingCode}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-orange-600 disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                {checkingCode ? 'Verifying...' : 'Unlock Page'}
              </button>
            </div>

            {codeError && (
              <p
                role="alert"
                className="mt-3 flex items-start gap-2 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{codeError}</span>
              </p>
            )}
          </form>

          <div className="mt-8 border-t border-neutral-200 pt-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="text-sm font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-900"
            >
              Back to Overview
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-[920px] px-6 py-16 lg:px-8 lg:py-24">
      <p className="text-sm font-medium text-neutral-500">
        <span>{COPY.brandDomain}</span>
        <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
        <span>Enterprise Edition</span>
      </p>

      <h1 className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.1] font-bold tracking-tight text-neutral-900">
        Javator Enterprise Download
      </h1>

      <p className="mt-4 max-w-[64ch] text-base leading-[1.7] text-neutral-600">
        License verified for <span className="font-semibold text-neutral-900">{session.label}</span>{' '}
        (<span className="font-mono text-xs text-neutral-700">{session.code}</span>). {COPY.whatIsEnterprise}
      </p>

      <div className="mt-10 rounded-2xl border border-neutral-200 bg-neutral-50/60 p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <BrandImage
              src={ASSETS.javatorEnterpriseLogo}
              alt="Javator Enterprise installer icon"
              fallbackLabel="Enterprise"
              accent="purple"
              className="h-16 w-16 object-contain mix-blend-multiply shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold tracking-tight text-neutral-900">
                Javator Enterprise for Windows
              </h2>
              <p className="mt-1 text-sm text-neutral-600">
                <span>{ENTERPRISE_INSTALLER.platform}</span>
                <span aria-hidden="true" className="mx-2 text-neutral-300">·</span>
                <span>{ENTERPRISE_INSTALLER.channel}</span>
              </p>
              <p className="mt-1.5 break-all font-mono text-xs text-neutral-500">
                {ENTERPRISE_INSTALLER.filename}
              </p>
            </div>
          </div>

          <a
            href={ENTERPRISE_INSTALLER.downloadUrl}
            download={ENTERPRISE_INSTALLER.filename}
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
                : 'Download Javator Enterprise'}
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
              <span className="font-mono text-xs text-neutral-900">{ENTERPRISE_INSTALLER.filename}</span>.
              Open the executable once finished and follow the setup wizard.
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
              The Enterprise installer is not in storage yet. Place{' '}
              <span className="font-mono text-xs text-neutral-900">{ENTERPRISE_INSTALLER.filename}</span>{' '}
              inside{' '}
              <span className="font-mono text-xs text-neutral-900">public/storage/</span>{' '}
              before deploying to Cloudflare Pages so this button downloads it directly.
            </p>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-6">
        <button
          type="button"
          onClick={onLock}
          className="text-sm font-medium text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-900"
        >
          Use a different code
        </button>
        <a
          href="/documentation"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/documentation');
          }}
          className="text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-900"
        >
          View Documentation
        </a>
      </div>
    </section>
  );
}
