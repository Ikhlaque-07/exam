import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Award,
  CalendarClock,
  CheckCircle2,
  Clock,
  FilterX,
  Search,
  Star,
  X,
} from 'lucide-react';
import { AppState, Offer } from '../types';
import {
  CATEGORIES,
  LEVELS,
  MAX_ACTIVE_BOOKINGS,
  getActiveBookingsForLearner,
  getAverageRating,
  getMemberBalance,
  getMemberName,
  getOpenSlots,
  getRecommendedOffers,
  getTopMentorsLeaderboard,
} from '../store';
import { formatRelativeTime, formatTimeRange } from '../utils/format';

type SortOption = 'default' | 'cost-asc' | 'cost-desc' | 'rating-desc' | 'rating-asc';

interface MarketplaceViewProps {
  state: AppState;
  now: number;
  onBookSlot: (offerId: string, slotId: string) => boolean;
}

export function MarketplaceView({ state, now, onBookSlot }: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);

  const currentMemberId = state.selectedMemberId;
  const currentBalance = getMemberBalance(state, currentMemberId);
  const activeBookings = getActiveBookingsForLearner(state, currentMemberId);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(CATEGORIES);
    for (const o of state.offers) set.add(o.category);
    return Array.from(set);
  }, [state.offers]);

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = state.offers.filter((offer) => {
      const mentorName = getMemberName(state, offer.mentorId).toLowerCase();
      const matchesSearch =
        !q || offer.title.toLowerCase().includes(q) || mentorName.includes(q);
      const matchesCategory = categoryFilter === 'all' || offer.category === categoryFilter;
      const matchesLevel = levelFilter === 'all' || offer.level === levelFilter;
      return matchesSearch && matchesCategory && matchesLevel;
    });

    const sorted = list.slice();
    sorted.sort((a, b) => {
      if (sortBy === 'cost-asc') return a.cost - b.cost || a.title.localeCompare(b.title);
      if (sortBy === 'cost-desc') return b.cost - a.cost || a.title.localeCompare(b.title);
      if (sortBy === 'rating-desc') {
        const ra = getAverageRating(a);
        const rb = getAverageRating(b);
        if (ra === null && rb === null) return a.title.localeCompare(b.title);
        if (ra === null) return 1;
        if (rb === null) return -1;
        return rb - ra || b.ratings.length - a.ratings.length;
      }
      if (sortBy === 'rating-asc') {
        const ra = getAverageRating(a);
        const rb = getAverageRating(b);
        if (ra === null && rb === null) return a.title.localeCompare(b.title);
        if (ra === null) return 1;
        if (rb === null) return -1;
        return ra - rb || a.ratings.length - b.ratings.length;
      }
      // Default: open slots first, then highest rating
      const oa = getOpenSlots(a, now).length > 0 ? 1 : 0;
      const ob = getOpenSlots(b, now).length > 0 ? 1 : 0;
      if (ob !== oa) return ob - oa;
      return (getAverageRating(b) ?? 0) - (getAverageRating(a) ?? 0);
    });
    return sorted;
  }, [state, searchQuery, categoryFilter, levelFilter, sortBy, now]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'all' ||
    levelFilter !== 'all' ||
    sortBy !== 'default';

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setLevelFilter('all');
    setSortBy('default');
  };

  const recommendedOffers = useMemo(
    () => getRecommendedOffers(state, currentMemberId, now),
    [state, currentMemberId, now]
  );

  const leaderboard = useMemo(() => getTopMentorsLeaderboard(state), [state]);

  const selectedOffer: Offer | undefined = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId),
    [state.offers, selectedOfferId]
  );

  return (
    <div className="space-y-8">
      {/* Search, Filter & Sort Toolbar */}
      <section
        aria-label="Marketplace filters"
        className="surface-card rounded-xl p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label
              htmlFor="marketplace-search"
              className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Search skill or mentor
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="marketplace-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="e.g. TypeScript, Spanish, Meera..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="marketplace-category"
              className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Category
            </label>
            <select
              id="marketplace-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="marketplace-level"
              className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Level
            </label>
            <select
              id="marketplace-level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="all">All Levels</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3 flex items-end gap-2">
            <div className="flex-1">
              <label
                htmlFor="marketplace-sort"
                className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Sort by
              </label>
              <div className="relative">
                <ArrowUpDown
                  className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <select
                  id="marketplace-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-8 text-sm text-slate-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                >
                  <option value="default">Available &amp; Top Rated</option>
                  <option value="cost-asc">Credit Cost: Low to High</option>
                  <option value="cost-desc">Credit Cost: High to Low</option>
                  <option value="rating-desc">Rating: High to Low</option>
                  <option value="rating-asc">Rating: Low to High</option>
                </select>
              </div>
            </div>
            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="inline-flex h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium whitespace-nowrap shrink-0 text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear filters</span>
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span className="tabular-nums">
            Showing {filteredOffers.length} of {state.offers.length} skill offers
          </span>
          <span className="tabular-nums">
            Active bookings: {activeBookings.length}/{MAX_ACTIVE_BOOKINGS} · Wallet balance:{' '}
            {currentBalance} credits
          </span>
        </div>
      </section>

      {/* Recommended strip (optional enhancement based on previously booked categories) */}
      {!hasActiveFilters && recommendedOffers.length > 0 && (
        <section aria-label="Recommended for you" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recommended from your booked topics
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Based on {getMemberName(state, currentMemberId)}&apos;s session history
            </span>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {recommendedOffers.map((offer) => {
              const mentorName = getMemberName(state, offer.mentorId);
              const openSlots = getOpenSlots(offer, now);
              const avgRating = getAverageRating(offer);
              return (
                <div
                  key={`rec-${offer.id}`}
                  className="surface-card surface-card-interactive flex items-center justify-between gap-4 rounded-xl px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {offer.category} · {offer.level}
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedOfferId(offer.id)}
                      className="mt-0.5 block w-full truncate text-left text-sm font-semibold text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-blue-400"
                    >
                      {offer.title}
                    </button>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-600 tabular-nums dark:text-slate-400">
                      <span>{mentorName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{offer.cost} cr</span>
                      <span aria-hidden="true">·</span>
                      <span>{avgRating !== null ? `${avgRating.toFixed(1)}★` : 'No ratings'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{openSlots.length} open</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedOfferId(offer.id)}
                    className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 text-white transition-colors hover:bg-blue-800"
                  >
                    Pick slot
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Main Offer Grid */}
      {filteredOffers.length === 0 ? (
        <div className="surface-card rounded-xl px-6 py-14 text-center">
          <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
            No skill offers match your search or filters
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing one or more filters, or search for another topic or mentor name.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
          >
            <FilterX className="h-4 w-4" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        </div>
      ) : (
        <section aria-label="Skill offers" className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredOffers.map((offer) => {
            const mentorName = getMemberName(state, offer.mentorId);
            const openSlots = getOpenSlots(offer, now);
            const avgRating = getAverageRating(offer);
            const isOwnOffer = offer.mentorId === currentMemberId;
            const isFullyBooked = openSlots.length === 0;
            const nextOpenSlot = openSlots[0];

            return (
              <article
                key={offer.id}
                className="surface-card surface-card-interactive flex flex-col justify-between rounded-xl p-5"
              >
                <div>
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate">
                      {offer.category} · {offer.level} · {offer.duration} min
                    </span>
                    {isFullyBooked && (
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        Fully Booked
                      </span>
                    )}
                    {!isFullyBooked && isOwnOffer && (
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        Your offer
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2.5 text-lg leading-snug font-semibold text-slate-900 dark:text-slate-100">
                    <button
                      type="button"
                      onClick={() => setSelectedOfferId(offer.id)}
                      className="text-left transition-colors hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-blue-600 dark:hover:text-blue-400"
                    >
                      {offer.title}
                    </button>
                  </h3>

                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Mentor: <span className="font-medium text-slate-800 dark:text-slate-200">{mentorName}</span>
                  </p>
                </div>

                <div className="mt-5">
                  <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Cost</div>
                      <div className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                        {offer.cost} {offer.cost === 1 ? 'credit' : 'credits'}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Rating</div>
                      <div className="mt-0.5 flex items-center gap-1 font-medium text-slate-900 tabular-nums dark:text-slate-100">
                        {avgRating !== null ? (
                          <>
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                            <span>{avgRating.toFixed(1)}</span>
                            <span className="text-slate-400">({offer.ratings.length})</span>
                          </>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">No ratings</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Open slots</div>
                      <div
                        className={`mt-0.5 font-mono font-semibold tabular-nums ${
                          isFullyBooked
                            ? 'text-rose-700 dark:text-rose-400'
                            : 'text-emerald-700 dark:text-emerald-400'
                        }`}
                      >
                        {openSlots.length} / {offer.slots.length}
                      </div>
                    </div>
                  </div>

                  {nextOpenSlot && (
                    <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Next: {formatTimeRange(nextOpenSlot.start, offer.duration)}
                      </span>
                    </div>
                  )}

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOfferId(offer.id)}
                      disabled={isOwnOffer || isFullyBooked}
                      className="flex-1 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                    >
                      {isOwnOffer
                        ? 'Your offer'
                        : isFullyBooked
                          ? 'Fully Booked'
                          : 'Book Session'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedOfferId(offer.id)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      View slots
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Top Mentors Leaderboard (Optional Enhancement) */}
      <section
        aria-label="Top mentors leaderboard"
        className="surface-card rounded-xl p-5"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Top Mentors Leaderboard
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Ranked by completed sessions &amp; rating
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-4">Rank</th>
                <th className="py-2 pr-4">Mentor</th>
                <th className="py-2 pr-4 text-right">Completed Sessions</th>
                <th className="py-2 pr-4 text-right">Credits Earned</th>
                <th className="py-2 text-right">Average Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {leaderboard.map((row, idx) => (
                <tr key={row.mentorId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    #{idx + 1}
                  </td>
                  <td className="py-2.5 pr-4 font-medium text-slate-900 dark:text-slate-100">
                    {row.mentorName}
                    {row.mentorId === currentMemberId && (
                      <span className="ml-2 text-xs font-normal text-blue-600 dark:text-blue-400">
                        (You)
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {row.completedCount}
                  </td>
                  <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    +{row.earnedCredits}
                  </td>
                  <td className="py-2.5 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {row.avgRating !== null ? `${row.avgRating.toFixed(1)} / 5` : 'No ratings'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Slot Picker / Booking Modal */}
      {selectedOffer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedOfferId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedOffer.category} · {selectedOffer.level} · {selectedOffer.duration} min
                </div>
                <h2
                  id="booking-modal-title"
                  className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100"
                >
                  {selectedOffer.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Mentor: <span className="font-medium text-slate-900 dark:text-slate-100">{getMemberName(state, selectedOffer.mentorId)}</span> · Cost:{' '}
                  <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {selectedOffer.cost} credits
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOfferId(null)}
                aria-label="Close slot picker"
                className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
              <span>
                Acting as <strong>{getMemberName(state, currentMemberId)}</strong>
              </span>
              <span className="font-mono tabular-nums">
                Balance: {currentBalance} cr · Active bookings: {activeBookings.length}/
                {MAX_ACTIVE_BOOKINGS}
              </span>
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Select a time slot</span>
                <span>{selectedOffer.slots.length} total slots</span>
              </div>

              {selectedOffer.slots
                .slice()
                .sort((a, b) => a.start - b.start)
                .map((slot) => {
                  const isTaken = slot.bookingId !== null;
                  const isPast = slot.start <= now;
                  const isOpen = !isTaken && !isPast;
                  const isOwnOffer = selectedOffer.mentorId === currentMemberId;

                  return (
                    <div
                      key={slot.id}
                      className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center ${
                        isOpen && !isOwnOffer
                          ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'
                          : 'border-slate-200/70 bg-slate-50/70 dark:border-slate-800/70 dark:bg-slate-950/50'
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-900 tabular-nums dark:text-slate-100">
                          <Clock className="h-4 w-4 text-slate-400" aria-hidden="true" />
                          <span>{formatTimeRange(slot.start, selectedOffer.duration)}</span>
                        </div>
                        <div className="mt-1 pl-6 text-xs text-slate-500 dark:text-slate-400">
                          {formatRelativeTime(slot.start, now)} ·{' '}
                          {isTaken
                            ? 'Already booked by a learner'
                            : isPast
                              ? 'Slot has already started/passed'
                              : 'Available to book'}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const ok = onBookSlot(selectedOffer.id, slot.id);
                          if (ok) setSelectedOfferId(null);
                        }}
                        className={
                          isOpen && !isOwnOffer
                            ? 'inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 text-white transition-colors hover:bg-blue-800'
                            : 'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                        }
                      >
                        {isOpen && !isOwnOffer && (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isOwnOffer
                            ? 'Your offer'
                            : isTaken
                              ? 'Slot Taken'
                              : isPast
                                ? 'Past Slot'
                                : `Book (${selectedOffer.cost} cr)`}
                        </span>
                      </button>
                    </div>
                  );
                })}
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSelectedOfferId(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
