import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Plus, Star, Trash2, XCircle } from 'lucide-react';
import { AppState, BookingStatus, SessionDuration, SkillLevel } from '../types';
import {
  CATEGORIES,
  DURATIONS,
  HOUR_MS,
  LEVELS,
  getAverageRating,
  getMemberName,
  getOpenSlots,
} from '../store';
import { formatRelativeTime, formatTimeRange, toDateTimeLocalValue } from '../utils/format';

interface MentorDeskViewProps {
  state: AppState;
  now: number;
  onCreateOffer: (payload: {
    title: string;
    category: string;
    level: SkillLevel;
    duration: SessionDuration;
    cost: number;
    slotStarts: number[];
  }) => { ok: boolean; fieldErrors?: Record<string, string> };
  onCompleteSession: (bookingId: string) => void;
}

function StatusLabel({ status }: { status: BookingStatus }) {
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

export function MentorDeskView({
  state,
  now,
  onCreateOffer,
  onCompleteSession,
}: MentorDeskViewProps) {
  const mentorId = state.selectedMemberId;
  const mentorName = getMemberName(state, mentorId);

  // Create Offer Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [cost, setCost] = useState<string>('2');
  const [slotInputs, setSlotInputs] = useState<string[]>(['']);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === mentorId),
    [state.offers, mentorId]
  );

  const offerMap = useMemo(
    () => new Map(state.offers.map((o) => [o.id, o])),
    [state.offers]
  );

  const bookingsOnMyOffers = useMemo(() => {
    return state.bookings
      .filter((b) => b.mentorId === mentorId)
      .slice()
      .sort((a, b) => a.start - b.start);
  }, [state.bookings, mentorId]);

  const handleAddSlotRow = (presetOffsetMs?: number) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.slots;
      return next;
    });
    if (presetOffsetMs) {
      const nextVal = toDateTimeLocalValue(Date.now() + presetOffsetMs);
      setSlotInputs((prev) => {
        if (prev.length === 1 && prev[0] === '') return [nextVal];
        return [...prev, nextVal];
      });
    } else {
      setSlotInputs((prev) => [...prev, '']);
    }
  };

  const handleRemoveSlotRow = (index: number) => {
    setSlotInputs((prev) => prev.filter((_, idx) => idx !== index));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`slot_${index}`];
      delete next.slots;
      return next;
    });
  };

  const handleSlotChange = (index: number, value: string) => {
    setSlotInputs((prev) => prev.map((v, idx) => (idx === index ? value : v)));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`slot_${index}`];
      delete next.slots;
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedStarts = slotInputs.map((raw) => {
      if (!raw.trim()) return Number.NaN;
      return new Date(raw).getTime();
    });

    const parsedCost = Number(cost);
    const result = onCreateOffer({
      title,
      category,
      level,
      duration,
      cost: parsedCost,
      slotStarts: parsedStarts,
    });

    if (!result.ok) {
      setFieldErrors(result.fieldErrors ?? {});
      return;
    }

    // Reset form on success
    setTitle('');
    setCategory(CATEGORIES[0]);
    setLevel('Beginner');
    setDuration(60);
    setCost('2');
    setSlotInputs(['']);
    setFieldErrors({});
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left column: Create Offer Form */}
      <section
        aria-label="Create a new skill offer"
        className="surface-card rounded-xl p-6 lg:col-span-5"
      >
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Create Skill Offer
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Publishing as <span className="font-medium text-slate-800 dark:text-slate-200">{mentorName}</span>.
          Credits transfer to your wallet when you mark a completed session.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="offer-title"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Skill Title
            </label>
            <input
              id="offer-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (fieldErrors.title) {
                  setFieldErrors((p) => {
                    const n = { ...p };
                    delete n.title;
                    return n;
                  });
                }
              }}
              placeholder="e.g. Python Pandas Data Cleaning"
              aria-invalid={Boolean(fieldErrors.title)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="offer-category"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Category
              </label>
              <select
                id="offer-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {fieldErrors.category}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="offer-level"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Level
              </label>
              <select
                id="offer-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              {fieldErrors.level && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {fieldErrors.level}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="offer-duration"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Duration (minutes)
              </label>
              <select
                id="offer-duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) as SessionDuration)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} minutes
                  </option>
                ))}
              </select>
              {fieldErrors.duration && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                  {fieldErrors.duration}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="offer-cost"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Credit Cost (1–5)
              </label>
              <input
                id="offer-cost"
                type="number"
                min={1}
                max={5}
                step={1}
                value={cost}
                onChange={(e) => {
                  setCost(e.target.value);
                  if (fieldErrors.cost) {
                    setFieldErrors((p) => {
                      const n = { ...p };
                      delete n.cost;
                      return n;
                    });
                  }
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {fieldErrors.cost && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{fieldErrors.cost}</p>
              )}
            </div>
          </div>

          {/* Time slots */}
          <div>
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Available Time Slots
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAddSlotRow(4 * HOUR_MS)}
                  className="text-xs font-medium text-blue-700 hover:underline dark:text-blue-400"
                >
                  + Quick slot (+4h)
                </button>
                <button
                  type="button"
                  onClick={() => handleAddSlotRow()}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add slot</span>
                </button>
              </div>
            </div>

            {slotInputs.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 px-3 py-3 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No time slots added. Add at least one future slot to publish this offer.
              </div>
            ) : (
              <div className="space-y-2.5">
                {slotInputs.map((val, idx) => (
                  <div key={idx}>
                    <div className="flex items-center gap-2">
                      <label htmlFor={`slot-input-${idx}`} className="sr-only">
                        Time slot {idx + 1}
                      </label>
                      <input
                        id={`slot-input-${idx}`}
                        type="datetime-local"
                        value={val}
                        onChange={(e) => handleSlotChange(idx, e.target.value)}
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSlotRow(idx)}
                        aria-label={`Remove time slot ${idx + 1}`}
                        className="rounded-lg border border-slate-300 bg-white p-2 text-slate-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 dark:hover:border-rose-800 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                    {fieldErrors[`slot_${idx}`] && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {fieldErrors[`slot_${idx}`]}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {fieldErrors.slots && (
              <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.slots}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
          >
            Publish Skill Offer
          </button>
        </form>
      </section>

      {/* Right column: Bookings on My Offers + My Published Offers */}
      <div className="space-y-6 lg:col-span-7">
        {/* Bookings on my offers */}
        <section
          aria-label="Bookings on my offers"
          className="surface-card rounded-xl"
        >
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Bookings on My Offers
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Sorted by start time ascending. Mark Booked sessions Completed after they begin.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {bookingsOnMyOffers.length} total
            </span>
          </div>

          {bookingsOnMyOffers.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No learners have booked your offers yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-[#F8F9FB] text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
                    <th className="px-5 py-3">Booking</th>
                    <th className="px-3 py-3">Learner</th>
                    <th className="px-3 py-3">Skill &amp; Time</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {bookingsOnMyOffers.map((booking) => {
                    const offer = offerMap.get(booking.offerId);
                    const learnerName = getMemberName(state, booking.learnerId);
                    const hasStarted = now >= booking.start;

                    return (
                      <tr
                        key={booking.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-5 py-3.5 align-top font-mono text-xs text-slate-600 dark:text-slate-400">
                          {booking.id}
                        </td>
                        <td className="px-3 py-3.5 align-top font-medium text-slate-900 dark:text-slate-100">
                          {learnerName}
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {offer?.title ?? 'Skill Session'}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 tabular-nums dark:text-slate-400">
                            {formatTimeRange(booking.start, booking.duration)} ·{' '}
                            {formatRelativeTime(booking.start, now)} · {booking.cost} cr
                          </div>
                        </td>
                        <td className="px-3 py-3.5 align-top">
                          <StatusLabel status={booking.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right align-top">
                          {booking.status === 'Booked' ? (
                            <button
                              type="button"
                              onClick={() => onCompleteSession(booking.id)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                                hasStarted
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                              }`}
                            >
                              Mark Completed
                            </button>
                          ) : booking.status === 'Completed' ? (
                            <span className="font-mono text-xs font-medium text-emerald-700 tabular-nums dark:text-emerald-400">
                              +{booking.cost} cr earned
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 dark:text-slate-500">
                              Cancelled
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Mentor's Own Offers */}
        <section
          aria-label="My published offers"
          className="surface-card rounded-xl p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              My Published Offers
            </h2>
            <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {myOffers.length} {myOffers.length === 1 ? 'offer' : 'offers'}
            </span>
          </div>

          {myOffers.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              You haven&apos;t published any skill offers yet. Use the form to create your first
              offer.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {myOffers.map((offer) => {
                const openCount = getOpenSlots(offer, now).length;
                const avg = getAverageRating(offer);
                return (
                  <div
                    key={offer.id}
                    className="flex flex-col justify-between gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {offer.category} · {offer.level} · {offer.duration} min
                      </div>
                      <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                        {offer.title}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600 tabular-nums dark:text-slate-400">
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {offer.cost} cr
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                        {avg !== null ? `${avg.toFixed(1)} (${offer.ratings.length})` : 'No ratings'}
                      </span>
                      <span
                        className={`font-mono ${
                          openCount === 0
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {openCount}/{offer.slots.length} open
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
