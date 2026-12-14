import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, List, Star, XCircle } from 'lucide-react';
import { AppState, BookingStatus } from '../types';
import { MAX_ACTIVE_BOOKINGS, getActiveBookingsForLearner, getMemberName } from '../store';
import { formatRelativeTime, formatTimeRange, getRefundPreview } from '../utils/format';

interface MySessionsViewProps {
  state: AppState;
  now: number;
  onCancelSession: (bookingId: string) => void;
  onRateSession: (bookingId: string, rating: number) => void;
  onNavigateMarketplace: () => void;
}

function StatusBadge({ status }: { status: BookingStatus }) {
  if (status === 'Booked') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
        <Clock className="h-3 w-3" aria-hidden="true" />
        <span>Booked</span>
      </span>
    );
  }
  if (status === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium whitespace-nowrap text-slate-600 dark:bg-slate-800 dark:text-slate-300">
      <XCircle className="h-3 w-3" aria-hidden="true" />
      <span>Cancelled</span>
    </span>
  );
}

export function MySessionsView({
  state,
  now,
  onCancelSession,
  onRateSession,
  onNavigateMarketplace,
}: MySessionsViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const memberId = state.selectedMemberId;
  const memberName = getMemberName(state, memberId);
  const activeCount = getActiveBookingsForLearner(state, memberId).length;

  const offerTitleMap = useMemo(
    () => new Map(state.offers.map((o) => [o.id, o.title])),
    [state.offers]
  );

  const myBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === memberId)
      .slice()
      .sort((a, b) => {
        const order: Record<BookingStatus, number> = { Booked: 0, Completed: 1, Cancelled: 2 };
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return b.start - a.start;
      });
  }, [state.bookings, memberId]);

  const upcomingBookedByDay = useMemo(() => {
    const booked = myBookings
      .filter((b) => b.status === 'Booked')
      .slice()
      .sort((a, b) => a.start - b.start);

    const groups = new Map<string, typeof booked>();
    for (const b of booked) {
      const dayKey = new Intl.DateTimeFormat(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }).format(new Date(b.start));
      const existing = groups.get(dayKey) ?? [];
      existing.push(b);
      groups.set(dayKey, existing);
    }
    return Array.from(groups.entries());
  }, [myBookings]);

  return (
    <div className="space-y-6">
      <section className="surface-card flex flex-col justify-between gap-4 rounded-xl p-5 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {memberName}&apos;s Learning Sessions
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
            Active bookings: {activeCount} of {MAX_ACTIVE_BOOKINGS} maximum · Cancel ≥ 2 hours
            before start for 100% refund, or &lt; 2 hours for 50% rounded down.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 self-start rounded-lg bg-[#F1F3F6] p-1 sm:self-auto dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              viewMode === 'list'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Sessions</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              viewMode === 'calendar'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Schedule View</span>
          </button>
        </div>
      </section>

      {myBookings.length === 0 ? (
        <div className="surface-card rounded-xl px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No booked sessions yet
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Explore the marketplace to book a peer mentoring session using your time credits.
          </p>
          <button
            type="button"
            onClick={onNavigateMarketplace}
            className="mt-4 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
          >
            Browse Marketplace
          </button>
        </div>
      ) : viewMode === 'calendar' ? (
        <section
          aria-label="Upcoming schedule"
          className="surface-card rounded-xl p-6"
        >
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Upcoming &amp; Active Schedule
          </h3>
          {upcomingBookedByDay.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              No active Booked sessions on the calendar. Switch to All Sessions to view completed
              or cancelled history.
            </p>
          ) : (
            <div className="mt-4 space-y-5">
              {upcomingBookedByDay.map(([dayLabel, items]) => (
                <div key={dayLabel} className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {dayLabel}
                  </h4>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                    {items.map((b) => {
                      const title = offerTitleMap.get(b.offerId) ?? 'Skill Session';
                      const mentor = getMemberName(state, b.mentorId);
                      const refund = getRefundPreview(b.start, b.cost, now);
                      return (
                        <div
                          key={b.id}
                          className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="font-medium text-slate-900 dark:text-slate-100">
                              {title}
                            </div>
                            <div className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                              <span className="font-mono">{b.id}</span> · Mentor: {mentor} ·{' '}
                              {formatTimeRange(b.start, b.duration)} ({formatRelativeTime(b.start, now)})
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                              {b.cost} cr
                            </span>
                            <button
                              type="button"
                              onClick={() => onCancelSession(b.id)}
                              className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium whitespace-nowrap text-rose-700 transition-colors hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-950 dark:text-rose-300 dark:hover:bg-rose-950/60"
                            >
                              Cancel ({refund.label})
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section
          aria-label="Sessions list"
          className="surface-card overflow-hidden rounded-xl"
        >
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {myBookings.map((booking) => {
              const title = offerTitleMap.get(booking.offerId) ?? 'Skill Session';
              const mentorName = getMemberName(state, booking.mentorId);
              const refundInfo = getRefundPreview(booking.start, booking.cost, now);

              return (
                <div
                  key={booking.id}
                  className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-medium text-slate-500 dark:text-slate-400">
                        {booking.id}
                      </span>
                      <StatusBadge status={booking.status} />
                      <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {formatRelativeTime(booking.start, now)}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 tabular-nums dark:text-slate-400">
                      <span>Mentor: {mentorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTimeRange(booking.start, booking.duration)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
                        {booking.cost} {booking.cost === 1 ? 'credit' : 'credits'}
                      </span>
                    </div>
                  </div>

                  {/* Actions: Cancel only when Booked; Rating when Completed */}
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {booking.status === 'Booked' && (
                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <button
                          type="button"
                          onClick={() => onCancelSession(booking.id)}
                          className="rounded-lg border border-rose-300 bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap text-rose-700 transition-colors hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-950 dark:text-rose-300 dark:hover:bg-rose-950/60"
                        >
                          Cancel Session
                        </button>
                        <span className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                          {refundInfo.label}
                        </span>
                      </div>
                    )}

                    {booking.status === 'Completed' && (
                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <div className="flex items-center gap-1" role="group" aria-label={`Rate ${title}`}>
                          {[1, 2, 3, 4, 5].map((starValue) => {
                            const filled =
                              booking.rating !== null && starValue <= booking.rating;
                            return (
                              <button
                                key={starValue}
                                type="button"
                                onClick={() => onRateSession(booking.id, starValue)}
                                aria-label={`Rate ${starValue} out of 5 stars`}
                                className="rounded-md p-1 transition-colors hover:bg-amber-50 dark:hover:bg-amber-950/50"
                              >
                                <Star
                                  className={`h-4 w-4 ${
                                    filled
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-slate-300 hover:text-amber-400 dark:text-slate-600'
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                        <span className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                          {booking.rating !== null
                            ? `Rated ${booking.rating}/5 (locked)`
                            : 'Select 1–5 stars to rate'}
                        </span>
                      </div>
                    )}

                    {booking.status === 'Cancelled' && (
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        Slot released
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
