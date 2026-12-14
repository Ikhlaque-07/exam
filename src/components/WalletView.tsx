import { ArrowDownLeft, ArrowUpRight, CheckCircle2, Download, RotateCcw, Wallet } from 'lucide-react';
import { AppState, LedgerEntryType } from '../types';
import {
  exportLedgerCsv,
  getMemberLedger,
  getMemberName,
  getReconciliation,
} from '../store';
import { formatDateTime } from '../utils/format';

interface WalletViewProps {
  state: AppState;
  onNotify: (ok: boolean, message: string) => void;
}

function getTypeLabel(type: LedgerEntryType): {
  label: string;
  textClass: string;
  bgClass: string;
} {
  switch (type) {
    case 'booking':
      return {
        label: 'Booking',
        textClass: 'text-rose-700 dark:text-rose-300',
        bgClass: 'bg-rose-50 dark:bg-rose-950/60',
      };
    case 'refund':
      return {
        label: 'Refund',
        textClass: 'text-amber-700 dark:text-amber-300',
        bgClass: 'bg-amber-50 dark:bg-amber-950/60',
      };
    case 'earning':
      return {
        label: 'Earning',
        textClass: 'text-emerald-700 dark:text-emerald-300',
        bgClass: 'bg-emerald-50 dark:bg-emerald-950/60',
      };
  }
}

export function WalletView({ state, onNotify }: WalletViewProps) {
  const memberId = state.selectedMemberId;
  const memberName = getMemberName(state, memberId);
  const ledger = getMemberLedger(state, memberId);
  const reconciliation = getReconciliation(state, memberId);

  const handleExportCsv = () => {
    const csv = exportLedgerCsv(state, memberId);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillswap-ledger-${memberName.toLowerCase().replace(/\s+/g, '-')}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(true, `Exported ${ledger.length} ledger entries for ${memberName} as CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Balance & Reconciliation Summary */}
      <section
        aria-label="Wallet balance summary"
        className="surface-card rounded-xl p-6"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Wallet className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
              <span>{memberName}&apos;s Time-Credit Wallet</span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-slate-100">
                {reconciliation.balance}
              </span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {reconciliation.balance === 1 ? 'credit available' : 'credits available'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={ledger.length === 0}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium whitespace-nowrap text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 sm:self-auto dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200/80 bg-[#F8F9FB] px-4 py-3 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <span className="font-medium">Reconciliation check:</span>
          <span className="font-mono tabular-nums">
            Starting {reconciliation.starting} + Ledger sum (
            {reconciliation.ledgerSum >= 0
              ? `+${reconciliation.ledgerSum}`
              : reconciliation.ledgerSum}
            ) = {reconciliation.balance} credits
          </span>
        </div>
      </section>

      {/* Ledger Table */}
      <section
        aria-label="Transaction ledger"
        className="surface-card rounded-xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Credit Ledger
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Newest transactions appear first. Every credit movement is recorded here.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {ledger.length} {ledger.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {ledger.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              No transactions yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {memberName} starts with 10 credits. Book a session or complete a mentored session to
              see ledger activity here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200/80 bg-[#F8F9FB] text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                  <th className="px-6 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Related Session &amp; Booking ID</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ledger.map((entry) => {
                  const badge = getTypeLabel(entry.type);
                  const isPositive = entry.amount > 0;
                  const isZero = entry.amount === 0;
                  return (
                    <tr
                      key={entry.id}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-3.5 text-xs whitespace-nowrap text-slate-600 tabular-nums dark:text-slate-400">
                        {formatDateTime(entry.timestamp)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ${badge.bgClass} ${badge.textClass}`}
                        >
                          {entry.type === 'booking' && (
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          )}
                          {entry.type === 'refund' && (
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          )}
                          {entry.type === 'earning' && (
                            <ArrowDownLeft className="h-3 w-3" aria-hidden="true" />
                          )}
                          <span>{badge.label}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {entry.offerTitle}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono">{entry.bookingId}</span>
                          {entry.note && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{entry.note}</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td
                        className={`px-6 py-3.5 text-right font-mono text-sm font-semibold whitespace-nowrap tabular-nums ${
                          isPositive
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isZero
                              ? 'text-slate-500 dark:text-slate-400'
                              : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isPositive ? `+${entry.amount}` : entry.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
