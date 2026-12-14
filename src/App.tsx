import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { AppState, SessionDuration, SkillLevel } from './types';
import {
  MAX_ACTIVE_BOOKINGS,
  bookSession,
  cancelSession,
  completeSession,
  createOffer,
  getActiveBookingsForLearner,
  getMemberBalance,
  getMemberName,
  loadState,
  rateSession,
  resetDemoState,
  saveState,
  selectMember,
  setThemeMode,
} from './store';
import { MarketplaceView } from './components/MarketplaceView';
import { WalletView } from './components/WalletView';
import { MySessionsView } from './components/MySessionsView';
import { MentorDeskView } from './components/MentorDeskView';

type TabKey = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

interface BannerNotification {
  id: number;
  ok: boolean;
  message: string;
}

const NAV_TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'marketplace', label: 'Marketplace' },
  { key: 'wallet', label: 'Wallet' },
  { key: 'sessions', label: 'My Sessions' },
  { key: 'mentor', label: 'Mentor Desk' },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabKey>('marketplace');
  const [now, setNow] = useState<number>(() => Date.now());
  const [toast, setToast] = useState<BannerNotification | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Keep real current time fresh for past/future/2-hour checks
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-dismiss toast after 7 seconds
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 7000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const notify = (ok: boolean, message: string) => {
    setToast({ id: Date.now(), ok, message });
  };

  const commitState = (nextState: AppState) => {
    setState(nextState);
    saveState(nextState);
  };

  const handleSelectMember = (memberId: string) => {
    const res = selectMember(state, memberId);
    if (res.ok) {
      commitState(res.state);
      notify(true, res.message);
    } else {
      notify(false, res.message);
    }
  };

  const handleToggleTheme = () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    const res = setThemeMode(state, nextTheme);
    commitState(res.state);
  };

  const handleResetDemo = () => {
    const currentTime = Date.now();
    setNow(currentTime);
    const res = resetDemoState(currentTime);
    setState(res.state);
    notify(res.ok, res.message);
  };

  const handleBookSlot = (offerId: string, slotId: string): boolean => {
    const currentTime = Date.now();
    setNow(currentTime);
    const res = bookSession(state, {
      learnerId: state.selectedMemberId,
      offerId,
      slotId,
      now: currentTime,
    });
    if (res.ok) {
      commitState(res.state);
    }
    notify(res.ok, res.message);
    return res.ok;
  };

  const handleCancelSession = (bookingId: string) => {
    const currentTime = Date.now();
    setNow(currentTime);
    const res = cancelSession(state, {
      memberId: state.selectedMemberId,
      bookingId,
      now: currentTime,
    });
    if (res.ok) {
      commitState(res.state);
    }
    notify(res.ok, res.message);
  };

  const handleRateSession = (bookingId: string, rating: number) => {
    const res = rateSession(state, {
      learnerId: state.selectedMemberId,
      bookingId,
      rating,
    });
    if (res.ok) {
      commitState(res.state);
    }
    notify(res.ok, res.message);
  };

  const handleCreateOffer = (payload: {
    title: string;
    category: string;
    level: SkillLevel;
    duration: SessionDuration;
    cost: number;
    slotStarts: number[];
  }): { ok: boolean; fieldErrors?: Record<string, string> } => {
    const currentTime = Date.now();
    setNow(currentTime);
    const res = createOffer(state, {
      mentorId: state.selectedMemberId,
      ...payload,
      now: currentTime,
    });
    if (res.ok) {
      commitState(res.state);
    }
    notify(res.ok, res.message);
    return { ok: res.ok, fieldErrors: res.fieldErrors };
  };

  const handleCompleteSession = (bookingId: string) => {
    const currentTime = Date.now();
    setNow(currentTime);
    const res = completeSession(state, {
      mentorId: state.selectedMemberId,
      bookingId,
      now: currentTime,
    });
    if (res.ok) {
      commitState(res.state);
    }
    notify(res.ok, res.message);
  };

  const currentMemberName = getMemberName(state, state.selectedMemberId);
  const currentBalance = getMemberBalance(state, state.selectedMemberId);
  const activeCount = getActiveBookingsForLearner(state, state.selectedMemberId).length;

  return (
    <div className="app-canvas min-h-screen text-slate-900 transition-colors dark:text-slate-100">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-900/[0.07] bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('marketplace');
            }}
            className="font-display text-xl font-bold tracking-tight whitespace-nowrap shrink-0 text-slate-900 dark:text-slate-100"
          >
            SkillSwap
          </a>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-blue-700 dark:text-blue-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-blue-700 dark:bg-blue-400"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Member Switcher & Utilities */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="flex items-center gap-1.5">
              <label
                htmlFor="acting-as-select"
                className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400"
              >
                Acting as
              </label>
              <select
                id="acting-as-select"
                aria-label="Acting as member"
                value={state.selectedMemberId}
                onChange={(e) => handleSelectMember(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {state.members.map((m) => {
                  const bal = getMemberBalance(state, m.id);
                  return (
                    <option key={m.id} value={m.id}>
                      {m.name} ({bal} cr)
                    </option>
                  );
                })}
              </select>
            </div>

            <button
              type="button"
              onClick={handleResetDemo}
              title="Restore seed demo data"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>

            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {state.theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <nav
          aria-label="Mobile navigation"
          className="flex items-center justify-around border-t border-slate-200 px-2 py-1.5 md:hidden dark:border-slate-800"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Fixed Toast Notification for immediate feedback across scrolls & modals */}
      {toast && (
        <div
          role={toast.ok ? 'status' : 'alert'}
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 w-[calc(100vw-2rem)] max-w-md sm:top-20 sm:bottom-auto"
        >
          <div
            className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg ${
              toast.ok
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100'
                : 'border-rose-200 bg-rose-50 text-rose-950 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100'
            }`}
          >
            {toast.ok ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                aria-hidden="true"
              />
            )}
            <p className="flex-1 text-sm leading-snug font-medium">{toast.message}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main id="top" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* Visible Landing Header & Roll Number Display */}
        <section
          aria-label="Platform overview"
          className="mb-7 flex flex-col justify-between gap-5 border-b border-slate-900/[0.08] pb-6 sm:flex-row sm:items-end dark:border-slate-800"
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                Roll No: 2601040069
              </span>
              <span aria-hidden="true">·</span>
              <span>Peer Skill Exchange &amp; Time-Credit Platform</span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
              {activeTab === 'marketplace' && 'Skill Marketplace'}
              {activeTab === 'wallet' && 'Credit Wallet & Ledger'}
              {activeTab === 'sessions' && 'My Learning Sessions'}
              {activeTab === 'mentor' && 'Mentor Desk'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Teach one hour. Learn one hour. Keep every credit honest.
            </p>
          </div>

          <div className="surface-card flex flex-wrap items-center gap-4 rounded-xl px-4 py-3 text-xs text-slate-600 tabular-nums dark:text-slate-400">
            <div>
              <div className="text-slate-500 dark:text-slate-400">Active Member</div>
              <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {currentMemberName}
              </div>
            </div>
            <div className="h-7 w-px bg-slate-200/80 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="text-slate-500 dark:text-slate-400">Credit Balance</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-blue-700 dark:text-blue-400">
                {currentBalance} credits
              </div>
            </div>
            <div className="h-7 w-px bg-slate-200/80 dark:bg-slate-800" aria-hidden="true" />
            <div>
              <div className="text-slate-500 dark:text-slate-400">Active Bookings</div>
              <div className="mt-0.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                {activeCount} / {MAX_ACTIVE_BOOKINGS}
              </div>
            </div>
          </div>
        </section>

        {/* Active View */}
        {activeTab === 'marketplace' && (
          <MarketplaceView state={state} now={now} onBookSlot={handleBookSlot} />
        )}
        {activeTab === 'wallet' && <WalletView state={state} onNotify={notify} />}
        {activeTab === 'sessions' && (
          <MySessionsView
            state={state}
            now={now}
            onCancelSession={handleCancelSession}
            onRateSession={handleRateSession}
            onNavigateMarketplace={() => setActiveTab('marketplace')}
          />
        )}
        {activeTab === 'mentor' && (
          <MentorDeskView
            state={state}
            now={now}
            onCreateOffer={handleCreateOffer}
            onCompleteSession={handleCompleteSession}
          />
        )}
      </main>
    </div>
  );
}
