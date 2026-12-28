import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  AlertCircle,
  Check,
  Copy,
  Database,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  fetchAnalyticsSummary,
  fetchRecentEvents,
  type AnalyticsEventRecord,
  type AnalyticsEventType,
  type AnalyticsSummary,
} from '../lib/analytics';
import {
  createEnterpriseCode,
  deleteEnterpriseCode,
  listEnterpriseCodes,
  setEnterpriseCodeActive,
  type EnterpriseCodeRecord,
} from '../lib/enterprise';
import { ADMIN_PRIMARY_EMAIL, auth, db, googleProvider } from '../lib/firebase';
import { COPY } from '../lib/site';

const EVENT_LABELS: Record<AnalyticsEventType, string> = {
  page_view: 'Page view',
  download_standard: 'Standard download (javator-setup.exe)',
  download_modder: 'Modder Edition download (javator-modder-setup.exe)',
  download_enterprise: 'Enterprise download (javator-enterprise-setup.exe)',
  enterprise_unlock: 'Enterprise code verified',
};

function formatTimestamp(ts: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(ts.toDate());
  } catch {
    return '—';
  }
}

export function AdminPanelPage() {
  // Server-verified PIN session token stored strictly in React memory
  const [pinToken, setPinToken] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [verifyingPin, setVerifyingPin] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  // Firebase Auth state solely for Firestore rule satisfaction
  const [authReady, setAuthReady] = useState(false);
  const [dbUser, setDbUser] = useState<User | null>(null);
  const [isDbAdmin, setIsDbAdmin] = useState(false);
  const [connectingDb, setConnectingDb] = useState(false);
  const [dbAuthError, setDbAuthError] = useState<string | null>(null);

  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [recentEvents, setRecentEvents] = useState<AnalyticsEventRecord[]>([]);
  const [codes, setCodes] = useState<EnterpriseCodeRecord[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [customerLabel, setCustomerLabel] = useState('');
  const [customSuffix, setCustomSuffix] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [pendingDeleteCode, setPendingDeleteCode] = useState<string | null>(null);
  const [busyCode, setBusyCode] = useState<string | null>(null);

  // Prevent search indexing of this hidden route
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    const previousTitle = document.title;
    document.title = `Control Console — ${COPY.brandDomain}`;

    return () => {
      document.head.removeChild(meta);
      document.title = previousTitle;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setDbUser(nextUser);
      if (!nextUser) {
        setIsDbAdmin(false);
        setAuthReady(true);
        return;
      }

      try {
        if (nextUser.email === ADMIN_PRIMARY_EMAIL && nextUser.emailVerified) {
          setIsDbAdmin(true);
        } else {
          const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsDbAdmin(adminDoc.exists());
        }
      } catch {
        setIsDbAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoadingData(true);
    setDataError(null);
    try {
      const [nextSummary, nextEvents, nextCodes] = await Promise.all([
        fetchAnalyticsSummary(),
        fetchRecentEvents(40),
        listEnterpriseCodes(100),
      ]);
      setSummary(nextSummary);
      setRecentEvents(nextEvents);
      setCodes(nextCodes);
    } catch {
      setDataError(
        'Unable to load dashboard data. Please ensure the connected account has admin access.'
      );
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (pinToken && authReady && isDbAdmin) {
      void loadDashboardData();
    }
  }, [pinToken, authReady, isDbAdmin, loadDashboardData]);

  const handlePinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPinError(null);

    const trimmed = pinInput.trim();
    if (!trimmed) {
      setPinError('Enter the administrator PIN.');
      return;
    }

    setVerifyingPin(true);
    try {
      const response = await fetch('/api/admin/verify-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: trimmed }),
      });

      const data = (await response.json()) as {
        valid?: boolean;
        token?: string;
        error?: string;
      };

      if (!response.ok || !data.valid || !data.token) {
        setPinError(data.error || 'Incorrect administrator PIN.');
        return;
      }

      setPinToken(data.token);
      setPinInput('');
    } catch {
      setPinError('Unable to verify PIN right now. Please try again.');
    } finally {
      setVerifyingPin(false);
    }
  };

  const handleConnectDatabase = async () => {
    setDbAuthError(null);
    setConnectingDb(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        error && typeof error === 'object' && 'code' in error && typeof (error as { code: unknown }).code === 'string'
          ? (error as { code: string }).code
          : '';
      const host = window.location.hostname;

      if (code === 'auth/unauthorized-domain') {
        setDbAuthError(
          `Domain "${host}" is not authorized in Firebase Authentication yet. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        setDbAuthError(
          'Browser blocked the sign-in popup. Please allow popups for this site and click Connect Database again.'
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setDbAuthError('Sign-in popup was closed before completing authentication.');
      } else if (code === 'auth/network-request-failed') {
        setDbAuthError('Network error while contacting Firebase. Check your connection or ad blocker.');
      } else {
        setDbAuthError(
          error instanceof Error ? error.message : 'Database connection failed.'
        );
      }
    } finally {
      setConnectingDb(false);
    }
  };

  const handleLockPanel = () => {
    setPinToken(null);
    setPinInput('');
    setPinError(null);
    setGeneratedCode(null);
  };

  const handleDisconnectDb = async () => {
    await signOut(auth);
    setSummary(null);
    setRecentEvents([]);
    setCodes([]);
  };

  const handleGenerateCode = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setGeneratedCode(null);

    if (!isDbAdmin) {
      setFormError('Connect the verified administrator account first to save Enterprise codes.');
      return;
    }

    if (!customerLabel.trim()) {
      setFormError('Enter a customer or organization name.');
      return;
    }

    setGenerating(true);
    try {
      const created = await createEnterpriseCode({
        label: customerLabel,
        customSuffix: customSuffix || undefined,
        notes: customerNotes,
      });
      setGeneratedCode(created.code);
      setCustomerLabel('');
      setCustomSuffix('');
      setCustomerNotes('');
      await loadDashboardData();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Failed to generate Enterprise code.'
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
    } catch {
      setCopiedCode(null);
    }
  };

  const handleToggleActive = async (record: EnterpriseCodeRecord) => {
    setBusyCode(record.code);
    try {
      await setEnterpriseCodeActive(record.code, !record.active);
      setCodes((prev) =>
        prev.map((c) => (c.code === record.code ? { ...c, active: !record.active } : c))
      );
    } catch {
      setDataError('Could not update license status.');
    } finally {
      setBusyCode(null);
    }
  };

  const handleDelete = async (code: string) => {
    setBusyCode(code);
    try {
      await deleteEnterpriseCode(code);
      setCodes((prev) => prev.filter((c) => c.code !== code));
      setPendingDeleteCode(null);
    } catch {
      setDataError('Could not delete license code.');
    } finally {
      setBusyCode(null);
    }
  };

  // Sole administrator sign-in screen: PIN only
  if (!pinToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-6 py-16">
        <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-800">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-neutral-900">
            Administrator PIN
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Enter your administrator PIN to unlock the console.
          </p>

          <form onSubmit={(e) => void handlePinSubmit(e)} className="mt-6" noValidate>
            <label htmlFor="admin-pin-input" className="block text-sm font-medium text-neutral-800">
              PIN
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/[^0-9]/g, ''));
                if (pinError) setPinError(null);
              }}
              placeholder="Enter PIN"
              maxLength={32}
              className={`mt-1.5 min-h-[44px] w-full rounded-lg border bg-white px-3.5 py-2.5 font-mono text-base tracking-widest text-neutral-900 placeholder:tracking-normal placeholder:text-neutral-400 ${
                pinError
                  ? 'border-red-500 focus-visible:outline-red-600'
                  : 'border-neutral-300 focus-visible:outline-orange-600'
              }`}
            />

            <button
              type="submit"
              disabled={verifyingPin}
              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-neutral-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-orange-600 disabled:opacity-60"
            >
              {verifyingPin ? 'Verifying...' : 'Sign in'}
            </button>

            {pinError && (
              <p role="alert" className="mt-4 flex items-start gap-2 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{pinError}</span>
              </p>
            )}
          </form>
        </div>
      </div>
    );
  }

  const activeCodesCount = codes.filter((c) => c.active).length;

  return (
    <div className="min-h-screen bg-neutral-50/70 text-neutral-900">
      <header className="sticky top-0 z-30 h-16 border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-6 px-6 lg:px-8">
          <span className="font-display text-base font-bold tracking-tight text-neutral-900 whitespace-nowrap shrink-0">
            {COPY.brandDomain} Console
          </span>

          <div className="flex items-center gap-3 shrink-0">
            {isDbAdmin && (
              <button
                type="button"
                onClick={() => void loadDashboardData()}
                disabled={loadingData}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>Refresh</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleLockPanel}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 transition-colors hover:bg-neutral-100 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] space-y-10 px-6 py-10 lg:px-8 lg:py-12">
        {/* Database session prompt required by Firestore rules */}
        {authReady && !isDbAdmin && (
          <div className="flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Database className="mt-0.5 h-5 w-5 text-orange-600 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-neutral-900">
                  Connect Firestore to sync live records
                </p>
                <p className="mt-0.5 text-sm text-neutral-600">
                  {dbUser
                    ? `Signed in as ${dbUser.email}, which is not authorized in Firestore rules.`
                    : `Authorize with ${ADMIN_PRIMARY_EMAIL} so Firestore permits reading analytics and saving entp-<code> licenses.`}
                </p>
                {dbAuthError && (
                  <p role="alert" className="mt-2 text-xs text-red-700">
                    {dbAuthError}
                  </p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {dbUser && (
                <button
                  type="button"
                  onClick={() => void handleDisconnectDb()}
                  className="inline-flex min-h-[38px] items-center rounded-lg border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 whitespace-nowrap"
                >
                  Disconnect
                </button>
              )}
              <button
                type="button"
                disabled={connectingDb}
                onClick={() => void handleConnectDatabase()}
                className="inline-flex min-h-[38px] items-center rounded-lg bg-neutral-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-orange-600 disabled:opacity-60 whitespace-nowrap"
              >
                {connectingDb ? 'Connecting...' : 'Connect Database'}
              </button>
            </div>
          </div>
        )}

        {dataError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{dataError}</span>
          </div>
        )}

        {/* Overview KPI Row */}
        <section aria-label="Traffic and download metrics">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <p className="text-xs font-medium text-neutral-500">Page views</p>
              <p className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
                {summary ? summary.pageViews.toLocaleString() : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <p className="text-xs font-medium text-neutral-500">Standard downloads</p>
              <p className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
                {summary ? summary.standardDownloads.toLocaleString() : '—'}
              </p>
              <p className="mt-1 font-mono text-[11px] text-neutral-500">javator-setup.exe</p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <p className="text-xs font-medium text-neutral-500">Modder downloads</p>
              <p className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
                {summary ? summary.modderDownloads.toLocaleString() : '—'}
              </p>
              <p className="mt-1 font-mono text-[11px] text-neutral-500">javator-modder-setup.exe</p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <p className="text-xs font-medium text-neutral-500">Enterprise downloads</p>
              <p className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
                {summary ? summary.enterpriseDownloads.toLocaleString() : '—'}
              </p>
              <p className="mt-1 font-mono text-[11px] text-neutral-500">javator-enterprise-setup.exe</p>
            </div>
            <div className="rounded-xl border border-neutral-200 bg-white p-5">
              <p className="text-xs font-medium text-neutral-500">Enterprise code unlocks</p>
              <p className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 tabular-nums">
                {summary ? summary.enterpriseUnlocks.toLocaleString() : '—'}
              </p>
              <p className="mt-1 text-xs text-neutral-500 tabular-nums">
                {activeCodesCount} active codes
              </p>
            </div>
          </div>
        </section>

        {/* Enterprise Code Generator (entp-<code> format) */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <KeyRound className="mt-1 h-5 w-5 text-orange-600 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="font-display text-xl font-bold tracking-tight text-neutral-900">
                Enterprise Code Generator
              </h1>
              <p className="mt-1 text-sm text-neutral-600">
                Generates registered codes in <span className="font-mono text-xs text-neutral-900">entp-code</span> format. Leave the custom code field blank to auto-generate a random code.
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => void handleGenerateCode(e)}
            className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
          >
            <div className="md:col-span-4">
              <label
                htmlFor="customer-label"
                className="block text-sm font-medium text-neutral-800"
              >
                Customer or company name
              </label>
              <input
                id="customer-label"
                type="text"
                value={customerLabel}
                onChange={(e) => {
                  setCustomerLabel(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Studio Example"
                maxLength={100}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="custom-suffix"
                className="block text-sm font-medium text-neutral-800"
              >
                Custom code (optional)
              </label>
              <div className="mt-1.5 flex min-h-[42px] items-center rounded-lg border border-neutral-300 bg-white overflow-hidden">
                <span className="select-none border-r border-neutral-200 bg-neutral-50 px-2.5 py-2 font-mono text-xs text-neutral-600">
                  entp-
                </span>
                <input
                  id="custom-suffix"
                  type="text"
                  value={customSuffix}
                  onChange={(e) =>
                    setCustomSuffix(
                      e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                    )
                  }
                  placeholder="auto"
                  maxLength={40}
                  className="w-full bg-white px-2.5 py-2 font-mono text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="customer-notes"
                className="block text-sm font-medium text-neutral-800"
              >
                Notes (optional)
              </label>
              <input
                id="customer-notes"
                type="text"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Order reference"
                maxLength={300}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-neutral-900 placeholder:text-neutral-400"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={generating}
                className="inline-flex min-h-[42px] w-full items-center justify-center rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-700 disabled:opacity-60 whitespace-nowrap"
              >
                {generating ? 'Saving...' : 'Generate'}
              </button>
            </div>
          </form>

          {formError && (
            <p role="alert" className="mt-4 flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </p>
          )}

          {generatedCode && (
            <div className="mt-6 flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium text-emerald-800">
                  New Enterprise code created
                </p>
                <p className="mt-1 font-mono text-base font-semibold tracking-wide text-neutral-900">
                  {generatedCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy(generatedCode)}
                className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-900 transition-colors hover:bg-emerald-50 whitespace-nowrap shrink-0"
              >
                {copiedCode === generatedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy code</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Codes Table */}
          <div className="mt-8 overflow-x-auto border-t border-neutral-200 pt-6">
            <h2 className="font-display text-base font-semibold text-neutral-900">
              Registered codes ({codes.length})
            </h2>

            {codes.length === 0 ? (
              <p className="mt-4 text-sm text-neutral-500">
                No Enterprise codes have been generated yet.
              </p>
            ) : (
              <table className="mt-4 w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs font-medium text-neutral-500">
                    <th className="py-2.5 pr-4">Code</th>
                    <th className="py-2.5 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 pr-4">Created</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {codes.map((record) => {
                    const isBusy = busyCode === record.code;
                    const isConfirmingDelete = pendingDeleteCode === record.code;
                    return (
                      <tr key={record.code} className="align-middle">
                        <td className="py-3 pr-4 font-mono text-xs font-medium text-neutral-900">
                          {record.code}
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-medium text-neutral-900">{record.label}</div>
                          {record.notes && (
                            <div className="text-xs text-neutral-500">{record.notes}</div>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs font-medium">
                          {record.active ? (
                            <span className="text-emerald-700">Active</span>
                          ) : (
                            <span className="text-neutral-500">Revoked</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs text-neutral-500 tabular-nums">
                          {formatTimestamp(record.createdAt)}
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => void handleCopy(record.code)}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100"
                            >
                              {copiedCode === record.code ? (
                                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              <span>{copiedCode === record.code ? 'Copied' : 'Copy'}</span>
                            </button>

                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleToggleActive(record)}
                              className="inline-flex h-8 items-center rounded-md border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 disabled:opacity-50"
                            >
                              {record.active ? 'Revoke' : 'Restore'}
                            </button>

                            {isConfirmingDelete ? (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDelete(record.code)}
                                className="inline-flex h-8 items-center rounded-md bg-red-600 px-2.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50"
                              >
                                Confirm
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => setPendingDeleteCode(record.code)}
                                aria-label={`Delete ${record.code}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Recent Activity Log */}
        <section className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8">
          <h2 className="font-display text-lg font-bold tracking-tight text-neutral-900">
            Recent activity
          </h2>
          <p className="mt-1 text-sm text-neutral-500">
            Latest anonymous page visits, license verifications, and download clicks.
          </p>

          {recentEvents.length === 0 ? (
            <p className="mt-6 text-sm text-neutral-500">No events recorded yet.</p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 text-xs font-medium text-neutral-500">
                    <th className="py-2.5 pr-4">Event</th>
                    <th className="py-2.5 pr-4">Page</th>
                    <th className="py-2.5 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {recentEvents.map((event) => (
                    <tr key={event.id}>
                      <td className="py-2.5 pr-4 text-neutral-900">
                        {EVENT_LABELS[event.eventType] ?? event.eventType}
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-xs text-neutral-600">
                        {event.page}
                      </td>
                      <td className="py-2.5 text-right text-xs text-neutral-500 tabular-nums">
                        {formatTimestamp(event.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
