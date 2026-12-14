import {
  ActionResult,
  AppState,
  Booking,
  LedgerEntry,
  Member,
  Offer,
  SessionDuration,
  SkillLevel,
  Slot,
  ThemeMode,
} from './types';

export const STORAGE_KEY = 'skillswap_state_v1';
export const STATE_VERSION = 1;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const MINUTE_MS = 60 * 1000;
export const HOUR_MS = 60 * MINUTE_MS;
export const DAY_MS = 24 * HOUR_MS;

export const CATEGORIES = [
  'Programming',
  'Languages',
  'Music',
  'Design',
  'Academics',
  'Career & Writing',
] as const;

export const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
export const DURATIONS: SessionDuration[] = [30, 60];

function shortUid(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

function makeUniqueBookingId(existing: Booking[]): string {
  const used = new Set(existing.map((b) => b.id));
  let candidate = shortUid('BK');
  while (used.has(candidate)) {
    candidate = shortUid('BK');
  }
  return candidate;
}

function makeUniqueId(prefix: string, existingIds: Set<string>): string {
  let candidate = shortUid(prefix);
  while (existingIds.has(candidate)) {
    candidate = shortUid(prefix);
  }
  return candidate;
}

export function createSeedState(now: number = Date.now()): AppState {
  const members: Member[] = [
    { id: 'm1', name: 'Aarav', startingCredits: 10 },
    { id: 'm2', name: 'Meera', startingCredits: 10 },
    { id: 'm3', name: 'Kabir', startingCredits: 10 },
    { id: 'm4', name: 'Isha', startingCredits: 10 },
    { id: 'm5', name: 'Rohan', startingCredits: 10 },
  ];

  const offers: Offer[] = [
    // Aarav (m1)
    {
      id: 'off-1',
      title: 'TypeScript & React State Architecture',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      ratings: [5, 5, 4],
      slots: [
        { id: 'slot-1-0', start: now - 3 * DAY_MS, bookingId: 'BK-SEED08' },
        { id: 'slot-1-1', start: now - 45 * MINUTE_MS, bookingId: 'BK-SEED01' },
        { id: 'slot-1-2', start: now + 55 * MINUTE_MS, bookingId: 'BK-SEED02' },
        { id: 'slot-1-3', start: now + 6 * HOUR_MS, bookingId: null },
        { id: 'slot-1-4', start: now + 26 * HOUR_MS, bookingId: null },
        { id: 'slot-1-5', start: now + 52 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-2',
      title: 'SQL Query Tuning & Indexing',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      ratings: [5, 4],
      slots: [
        { id: 'slot-2-1', start: now + 8 * HOUR_MS, bookingId: null },
        { id: 'slot-2-2', start: now + 28 * HOUR_MS, bookingId: null },
        { id: 'slot-2-3', start: now + 72 * HOUR_MS, bookingId: null },
        { id: 'slot-2-4', start: now + 120 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-3',
      title: 'Git Workflows & Clean Code Reviews',
      mentorId: 'm1',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      ratings: [5, 5, 5],
      slots: [
        { id: 'slot-3-1', start: now + 26 * HOUR_MS, bookingId: 'BK-SEED03' },
        { id: 'slot-3-2', start: now + 50 * HOUR_MS, bookingId: 'BK-SEED04' },
        { id: 'slot-3-3', start: now + 74 * HOUR_MS, bookingId: 'BK-SEED05' },
      ],
    },

    // Meera (m2)
    {
      id: 'off-4',
      title: 'Conversational Spanish for Beginners',
      mentorId: 'm2',
      category: 'Languages',
      level: 'Beginner',
      duration: 60,
      cost: 4,
      ratings: [5, 4, 5],
      slots: [
        { id: 'slot-4-1', start: now - 60 * MINUTE_MS, bookingId: 'BK-SEED06' },
        { id: 'slot-4-2', start: now + 5 * HOUR_MS, bookingId: null },
        { id: 'slot-4-3', start: now + 30 * HOUR_MS, bookingId: null },
        { id: 'slot-4-4', start: now + 78 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-5',
      title: 'Japanese Hiragana & Travel Phrases',
      mentorId: 'm2',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      cost: 1,
      ratings: [],
      slots: [
        { id: 'slot-5-1', start: now + 70 * MINUTE_MS, bookingId: null },
        { id: 'slot-5-2', start: now + 6 * HOUR_MS + 30 * MINUTE_MS, bookingId: null },
        { id: 'slot-5-3', start: now + 32 * HOUR_MS, bookingId: null },
        { id: 'slot-5-4', start: now + 96 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-6',
      title: 'Technical Interview Storytelling',
      mentorId: 'm2',
      category: 'Career & Writing',
      level: 'Intermediate',
      duration: 30,
      cost: 2,
      ratings: [4, 4, 5],
      slots: [
        { id: 'slot-6-1', start: now + 9 * HOUR_MS, bookingId: null },
        { id: 'slot-6-2', start: now + 36 * HOUR_MS, bookingId: null },
        { id: 'slot-6-3', start: now + 84 * HOUR_MS, bookingId: null },
      ],
    },

    // Kabir (m3)
    {
      id: 'off-7',
      title: 'Acoustic Guitar Fingerpicking Basics',
      mentorId: 'm3',
      category: 'Music',
      level: 'Beginner',
      duration: 60,
      cost: 3,
      ratings: [5, 5, 4],
      slots: [
        { id: 'slot-7-1', start: now + 65 * MINUTE_MS, bookingId: null },
        { id: 'slot-7-2', start: now + 7 * HOUR_MS, bookingId: null },
        { id: 'slot-7-3', start: now + 40 * HOUR_MS, bookingId: null },
        { id: 'slot-7-4', start: now + 100 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-8',
      title: 'Music Theory & Chord Progressions',
      mentorId: 'm3',
      category: 'Music',
      level: 'Intermediate',
      duration: 30,
      cost: 2,
      ratings: [4, 5],
      slots: [
        { id: 'slot-8-1', start: now - 50 * MINUTE_MS, bookingId: 'BK-SEED09' },
        { id: 'slot-8-2', start: now + 10 * HOUR_MS, bookingId: null },
        { id: 'slot-8-3', start: now + 44 * HOUR_MS, bookingId: null },
        { id: 'slot-8-4', start: now + 90 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-9',
      title: 'Ableton Live Beat Production',
      mentorId: 'm3',
      category: 'Music',
      level: 'Advanced',
      duration: 60,
      cost: 4,
      ratings: [5, 4, 5],
      slots: [
        { id: 'slot-9-1', start: now + 12 * HOUR_MS, bookingId: null },
        { id: 'slot-9-2', start: now + 48 * HOUR_MS, bookingId: null },
        { id: 'slot-9-3', start: now + 110 * HOUR_MS, bookingId: null },
      ],
    },

    // Isha (m4)
    {
      id: 'off-10',
      title: 'Figma Design Systems & Auto-Layout',
      mentorId: 'm4',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      ratings: [5, 5, 5, 4],
      slots: [
        { id: 'slot-10-1', start: now + 85 * MINUTE_MS, bookingId: null },
        { id: 'slot-10-2', start: now + 14 * HOUR_MS, bookingId: null },
        { id: 'slot-10-3', start: now + 54 * HOUR_MS, bookingId: null },
        { id: 'slot-10-4', start: now + 120 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-11',
      title: 'UI Typography & Color Hierarchy',
      mentorId: 'm4',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      ratings: [4, 4],
      slots: [
        { id: 'slot-11-1', start: now - 40 * MINUTE_MS, bookingId: 'BK-SEED10' },
        { id: 'slot-11-2', start: now + 16 * HOUR_MS, bookingId: null },
        { id: 'slot-11-3', start: now + 60 * HOUR_MS, bookingId: null },
        { id: 'slot-11-4', start: now + 105 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-12',
      title: 'Portfolio Case Study Critique',
      mentorId: 'm4',
      category: 'Design',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      ratings: [],
      slots: [
        { id: 'slot-12-1', start: now + 18 * HOUR_MS, bookingId: null },
        { id: 'slot-12-2', start: now + 64 * HOUR_MS, bookingId: null },
        { id: 'slot-12-3', start: now + 130 * HOUR_MS, bookingId: null },
      ],
    },

    // Rohan (m5)
    {
      id: 'off-13',
      title: 'Linear Algebra Intuition & Matrices',
      mentorId: 'm5',
      category: 'Academics',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      ratings: [5, 4, 5],
      slots: [
        { id: 'slot-13-0', start: now - 2 * DAY_MS, bookingId: 'BK-SEED07' },
        { id: 'slot-13-1', start: now + 75 * MINUTE_MS, bookingId: 'BK-SEED11' },
        { id: 'slot-13-2', start: now + 20 * HOUR_MS, bookingId: null },
        { id: 'slot-13-3', start: now + 68 * HOUR_MS, bookingId: null },
        { id: 'slot-13-4', start: now + 140 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-14',
      title: 'Probability & Bayes Theorem Drills',
      mentorId: 'm5',
      category: 'Academics',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      ratings: [4, 5, 4],
      slots: [
        { id: 'slot-14-1', start: now + 80 * MINUTE_MS, bookingId: null },
        { id: 'slot-14-2', start: now + 22 * HOUR_MS, bookingId: null },
        { id: 'slot-14-3', start: now + 76 * HOUR_MS, bookingId: null },
        { id: 'slot-14-4', start: now + 144 * HOUR_MS, bookingId: null },
      ],
    },
    {
      id: 'off-15',
      title: 'Academic Paper Structuring & LaTeX',
      mentorId: 'm5',
      category: 'Career & Writing',
      level: 'Advanced',
      duration: 60,
      cost: 4,
      ratings: [5, 4],
      slots: [
        { id: 'slot-15-1', start: now + 24 * HOUR_MS, bookingId: null },
        { id: 'slot-15-2', start: now + 80 * HOUR_MS, bookingId: null },
        { id: 'slot-15-3', start: now + 150 * HOUR_MS, bookingId: null },
      ],
    },
  ];

  const bookings: Booking[] = [
    // Past Booked sessions (ready for mentor completion)
    {
      id: 'BK-SEED01',
      offerId: 'off-1',
      slotId: 'slot-1-1',
      learnerId: 'm2',
      mentorId: 'm1',
      start: now - 45 * MINUTE_MS,
      duration: 60,
      cost: 3,
      status: 'Booked',
      rating: null,
      createdAt: now - 2 * DAY_MS,
    },
    {
      id: 'BK-SEED06',
      offerId: 'off-4',
      slotId: 'slot-4-1',
      learnerId: 'm3',
      mentorId: 'm2',
      start: now - 60 * MINUTE_MS,
      duration: 60,
      cost: 4,
      status: 'Booked',
      rating: null,
      createdAt: now - 2 * DAY_MS,
    },
    {
      id: 'BK-SEED09',
      offerId: 'off-8',
      slotId: 'slot-8-1',
      learnerId: 'm4',
      mentorId: 'm3',
      start: now - 50 * MINUTE_MS,
      duration: 30,
      cost: 2,
      status: 'Booked',
      rating: null,
      createdAt: now - 1 * DAY_MS,
    },
    {
      id: 'BK-SEED10',
      offerId: 'off-11',
      slotId: 'slot-11-1',
      learnerId: 'm5',
      mentorId: 'm4',
      start: now - 40 * MINUTE_MS,
      duration: 30,
      cost: 2,
      status: 'Booked',
      rating: null,
      createdAt: now - 1 * DAY_MS,
    },

    // Future < 2h Booked sessions
    {
      id: 'BK-SEED02',
      offerId: 'off-1',
      slotId: 'slot-1-2',
      learnerId: 'm5',
      mentorId: 'm1',
      start: now + 55 * MINUTE_MS,
      duration: 60,
      cost: 3,
      status: 'Booked',
      rating: null,
      createdAt: now - 5 * HOUR_MS,
    },
    {
      id: 'BK-SEED11',
      offerId: 'off-13',
      slotId: 'slot-13-1',
      learnerId: 'm2',
      mentorId: 'm5',
      start: now + 75 * MINUTE_MS,
      duration: 60,
      cost: 3,
      status: 'Booked',
      rating: null,
      createdAt: now - 4 * HOUR_MS,
    },

    // Fully booked offer (off-3) slots
    {
      id: 'BK-SEED03',
      offerId: 'off-3',
      slotId: 'slot-3-1',
      learnerId: 'm2',
      mentorId: 'm1',
      start: now + 26 * HOUR_MS,
      duration: 30,
      cost: 2,
      status: 'Booked',
      rating: null,
      createdAt: now - 6 * HOUR_MS,
    },
    {
      id: 'BK-SEED04',
      offerId: 'off-3',
      slotId: 'slot-3-2',
      learnerId: 'm3',
      mentorId: 'm1',
      start: now + 50 * HOUR_MS,
      duration: 30,
      cost: 2,
      status: 'Booked',
      rating: null,
      createdAt: now - 6 * HOUR_MS,
    },
    {
      id: 'BK-SEED05',
      offerId: 'off-3',
      slotId: 'slot-3-3',
      learnerId: 'm4',
      mentorId: 'm1',
      start: now + 74 * HOUR_MS,
      duration: 30,
      cost: 2,
      status: 'Booked',
      rating: null,
      createdAt: now - 5 * HOUR_MS,
    },

    // Completed sessions (one unrated for Aarav to rate, one already rated for Isha)
    {
      id: 'BK-SEED07',
      offerId: 'off-13',
      slotId: 'slot-13-0',
      learnerId: 'm1',
      mentorId: 'm5',
      start: now - 2 * DAY_MS,
      duration: 60,
      cost: 3,
      status: 'Completed',
      rating: null,
      createdAt: now - 4 * DAY_MS,
    },
    {
      id: 'BK-SEED08',
      offerId: 'off-1',
      slotId: 'slot-1-0',
      learnerId: 'm4',
      mentorId: 'm1',
      start: now - 3 * DAY_MS,
      duration: 60,
      cost: 3,
      status: 'Completed',
      rating: 5,
      createdAt: now - 5 * DAY_MS,
    },
  ];

  const ledger: LedgerEntry[] = [
    {
      id: 'LED-S08B',
      memberId: 'm4',
      type: 'booking',
      amount: -3,
      bookingId: 'BK-SEED08',
      offerTitle: 'TypeScript & React State Architecture',
      timestamp: now - 5 * DAY_MS,
    },
    {
      id: 'LED-S08E',
      memberId: 'm1',
      type: 'earning',
      amount: 3,
      bookingId: 'BK-SEED08',
      offerTitle: 'TypeScript & React State Architecture',
      timestamp: now - 3 * DAY_MS + HOUR_MS,
    },
    {
      id: 'LED-S07B',
      memberId: 'm1',
      type: 'booking',
      amount: -3,
      bookingId: 'BK-SEED07',
      offerTitle: 'Linear Algebra Intuition & Matrices',
      timestamp: now - 4 * DAY_MS,
    },
    {
      id: 'LED-S07E',
      memberId: 'm5',
      type: 'earning',
      amount: 3,
      bookingId: 'BK-SEED07',
      offerTitle: 'Linear Algebra Intuition & Matrices',
      timestamp: now - 2 * DAY_MS + HOUR_MS,
    },
    {
      id: 'LED-S01B',
      memberId: 'm2',
      type: 'booking',
      amount: -3,
      bookingId: 'BK-SEED01',
      offerTitle: 'TypeScript & React State Architecture',
      timestamp: now - 2 * DAY_MS,
    },
    {
      id: 'LED-S06B',
      memberId: 'm3',
      type: 'booking',
      amount: -4,
      bookingId: 'BK-SEED06',
      offerTitle: 'Conversational Spanish for Beginners',
      timestamp: now - 2 * DAY_MS + 1000,
    },
    {
      id: 'LED-S09B',
      memberId: 'm4',
      type: 'booking',
      amount: -2,
      bookingId: 'BK-SEED09',
      offerTitle: 'Music Theory & Chord Progressions',
      timestamp: now - 1 * DAY_MS,
    },
    {
      id: 'LED-S10B',
      memberId: 'm5',
      type: 'booking',
      amount: -2,
      bookingId: 'BK-SEED10',
      offerTitle: 'UI Typography & Color Hierarchy',
      timestamp: now - 1 * DAY_MS + 1000,
    },
    {
      id: 'LED-S03B',
      memberId: 'm2',
      type: 'booking',
      amount: -2,
      bookingId: 'BK-SEED03',
      offerTitle: 'Git Workflows & Clean Code Reviews',
      timestamp: now - 6 * HOUR_MS,
    },
    {
      id: 'LED-S04B',
      memberId: 'm3',
      type: 'booking',
      amount: -2,
      bookingId: 'BK-SEED04',
      offerTitle: 'Git Workflows & Clean Code Reviews',
      timestamp: now - 6 * HOUR_MS + 1000,
    },
    {
      id: 'LED-S05B',
      memberId: 'm4',
      type: 'booking',
      amount: -2,
      bookingId: 'BK-SEED05',
      offerTitle: 'Git Workflows & Clean Code Reviews',
      timestamp: now - 5 * HOUR_MS + 2000,
    },
    {
      id: 'LED-S02B',
      memberId: 'm5',
      type: 'booking',
      amount: -3,
      bookingId: 'BK-SEED02',
      offerTitle: 'TypeScript & React State Architecture',
      timestamp: now - 5 * HOUR_MS,
    },
    {
      id: 'LED-S11B',
      memberId: 'm2',
      type: 'booking',
      amount: -3,
      bookingId: 'BK-SEED11',
      offerTitle: 'Linear Algebra Intuition & Matrices',
      timestamp: now - 4 * HOUR_MS,
    },
  ];

  return {
    version: STATE_VERSION,
    members,
    offers,
    bookings,
    ledger,
    selectedMemberId: 'm1',
    theme: 'light',
  };
}

function isValidState(raw: unknown): raw is AppState {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<AppState>;
  if (
    !Array.isArray(candidate.members) ||
    !Array.isArray(candidate.offers) ||
    !Array.isArray(candidate.bookings) ||
    !Array.isArray(candidate.ledger) ||
    typeof candidate.selectedMemberId !== 'string'
  ) {
    return false;
  }
  const hasMembers = candidate.members.length > 0;
  const memberExists = candidate.members.some((m) => m.id === candidate.selectedMemberId);
  return hasMembers && memberExists;
}

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidState(parsed)) {
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }
    return {
      ...parsed,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    };
  } catch {
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }
}

export function saveState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetDemoState(now: number = Date.now()): ActionResult {
  const seed = createSeedState(now);
  saveState(seed);
  return {
    ok: true,
    message: 'Demo data restored to initial seed state.',
    state: seed,
  };
}

// ---------- Selectors & Computations ----------

export function getMemberById(state: AppState, memberId: string): Member | undefined {
  return state.members.find((m) => m.id === memberId);
}

export function getMemberName(state: AppState, memberId: string): string {
  return getMemberById(state, memberId)?.name ?? 'Unknown Member';
}

export function getMemberLedger(state: AppState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .slice()
    .sort((a, b) => b.timestamp - a.timestamp);
}

export function getReconciliation(
  state: AppState,
  memberId: string
): { starting: number; ledgerSum: number; balance: number } {
  const member = getMemberById(state, memberId);
  const starting = member ? member.startingCredits : 10;
  const ledgerSum = state.ledger
    .filter((entry) => entry.memberId === memberId)
    .reduce((acc, entry) => acc + entry.amount, 0);
  return {
    starting,
    ledgerSum,
    balance: starting + ledgerSum,
  };
}

export function getMemberBalance(state: AppState, memberId: string): number {
  return getReconciliation(state, memberId).balance;
}

export function getActiveBookingsForLearner(state: AppState, learnerId: string): Booking[] {
  return state.bookings.filter((b) => b.learnerId === learnerId && b.status === 'Booked');
}

export function getOpenSlots(offer: Offer, now: number = Date.now()): Slot[] {
  return offer.slots
    .filter((slot) => slot.bookingId === null && slot.start > now)
    .slice()
    .sort((a, b) => a.start - b.start);
}

export function getAverageRating(offer: Offer): number | null {
  if (!offer.ratings || offer.ratings.length === 0) return null;
  const total = offer.ratings.reduce((sum, r) => sum + r, 0);
  return Math.round((total / offer.ratings.length) * 10) / 10;
}

export function getRecommendedOffers(
  state: AppState,
  memberId: string,
  now: number = Date.now()
): Offer[] {
  const memberBookings = state.bookings.filter((b) => b.learnerId === memberId);
  if (memberBookings.length === 0) return [];

  const offerCategoryMap = new Map(state.offers.map((o) => [o.id, o.category]));
  const preferredCategories = new Set<string>();
  const alreadyBookedOfferIds = new Set<string>();

  for (const b of memberBookings) {
    const cat = offerCategoryMap.get(b.offerId);
    if (cat) preferredCategories.add(cat);
    if (b.status === 'Booked') alreadyBookedOfferIds.add(b.offerId);
  }

  return state.offers
    .filter(
      (offer) =>
        offer.mentorId !== memberId &&
        !alreadyBookedOfferIds.has(offer.id) &&
        preferredCategories.has(offer.category) &&
        getOpenSlots(offer, now).length > 0
    )
    .sort((a, b) => (getAverageRating(b) ?? 0) - (getAverageRating(a) ?? 0))
    .slice(0, 3);
}

export interface MentorLeaderboardRow {
  mentorId: string;
  mentorName: string;
  completedCount: number;
  earnedCredits: number;
  avgRating: number | null;
}

export function getTopMentorsLeaderboard(state: AppState): MentorLeaderboardRow[] {
  return state.members
    .map((member) => {
      const completed = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      );
      const mentorOffers = state.offers.filter((o) => o.mentorId === member.id);
      const allRatings = mentorOffers.flatMap((o) => o.ratings);
      const avgRating =
        allRatings.length > 0
          ? Math.round((allRatings.reduce((s, r) => s + r, 0) / allRatings.length) * 10) / 10
          : null;
      const earnedCredits = completed.reduce((s, b) => s + b.cost, 0);
      return {
        mentorId: member.id,
        mentorName: member.name,
        completedCount: completed.length,
        earnedCredits,
        avgRating,
      };
    })
    .sort((a, b) => {
      if (b.completedCount !== a.completedCount) return b.completedCount - a.completedCount;
      return (b.avgRating ?? 0) - (a.avgRating ?? 0);
    });
}

export function exportLedgerCsv(state: AppState, memberId: string): string {
  const entries = getMemberLedger(state, memberId);
  const header = ['Timestamp', 'Date', 'Type', 'Amount', 'Booking ID', 'Offer Title', 'Note'];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const rows = entries.map((e) => [
    String(e.timestamp),
    new Date(e.timestamp).toISOString(),
    e.type,
    e.amount >= 0 ? `+${e.amount}` : String(e.amount),
    e.bookingId,
    e.offerTitle,
    e.note ?? '',
  ]);
  return [header, ...rows].map((row) => row.map(escape).join(',')).join('\n');
}

// ---------- Pure Business Rule Functions ----------

export function selectMember(state: AppState, memberId: string): ActionResult {
  const member = getMemberById(state, memberId);
  if (!member) {
    return { ok: false, message: 'Selected member does not exist.', state };
  }
  const nextState: AppState = { ...state, selectedMemberId: memberId };
  return { ok: true, message: `Switched active member to ${member.name}.`, state: nextState };
}

export function setThemeMode(state: AppState, theme: ThemeMode): ActionResult {
  const nextState: AppState = { ...state, theme };
  return { ok: true, message: `Switched to ${theme} mode.`, state: nextState };
}

export interface BookSessionParams {
  learnerId: string;
  offerId: string;
  slotId: string;
  now?: number;
}

export function bookSession(
  state: AppState,
  { learnerId, offerId, slotId, now = Date.now() }: BookSessionParams
): ActionResult<{ bookingId: string }> {
  const learner = getMemberById(state, learnerId);
  if (!learner) {
    return { ok: false, message: 'Learner account not found.', state };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, message: 'Skill offer not found.', state };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, message: 'Selected time slot not found.', state };
  }

  // 1. Own offer check
  if (offer.mentorId === learnerId) {
    return { ok: false, message: 'You cannot book your own offer.', state };
  }

  // 2. Slot already taken check
  if (slot.bookingId !== null) {
    return { ok: false, message: 'This slot is no longer available.', state };
  }

  // 3. Slot in the past check
  if (slot.start <= now) {
    return { ok: false, message: 'This slot has already started/passed.', state };
  }

  // 4. Max 3 active bookings check
  const activeBookings = getActiveBookingsForLearner(state, learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      message: 'Booking limit reached (max 3 active bookings).',
      state,
    };
  }

  // 5. Overlap check with any of learner's other Booked sessions
  const newStart = slot.start;
  const newEnd = slot.start + offer.duration * MINUTE_MS;
  const hasOverlap = activeBookings.some((other) => {
    const otherStart = other.start;
    const otherEnd = other.start + other.duration * MINUTE_MS;
    return newStart < otherEnd && newEnd > otherStart;
  });
  if (hasOverlap) {
    return { ok: false, message: 'You already have a session at this time.', state };
  }

  // 6. Insufficient credits check
  const currentBalance = getMemberBalance(state, learnerId);
  if (currentBalance < offer.cost) {
    return {
      ok: false,
      message: `Not enough credits. Need ${offer.cost}, you have ${currentBalance}.`,
      state,
    };
  }

  // Execute booking atomically
  const bookingId = makeUniqueBookingId(state.bookings);
  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId,
    mentorId: offer.mentorId,
    start: slot.start,
    duration: offer.duration,
    cost: offer.cost,
    status: 'Booked',
    rating: null,
    createdAt: now,
  };

  const ledgerIds = new Set(state.ledger.map((l) => l.id));
  const ledgerEntry: LedgerEntry = {
    id: makeUniqueId('LED', ledgerIds),
    memberId: learnerId,
    type: 'booking',
    amount: -offer.cost,
    bookingId,
    offerTitle: offer.title,
    timestamp: now,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) => (s.id === slot.id ? { ...s, bookingId } : s)),
        }
  );

  const nextState: AppState = {
    ...state,
    offers: nextOffers,
    bookings: [...state.bookings, newBooking],
    ledger: [...state.ledger, ledgerEntry],
  };

  return {
    ok: true,
    message: `Session booked! Confirmation ID: ${bookingId} (${offer.cost} credits deducted).`,
    state: nextState,
    data: { bookingId },
  };
}

export interface CancelSessionParams {
  memberId: string;
  bookingId: string;
  now?: number;
}

export function cancelSession(
  state: AppState,
  { memberId, bookingId, now = Date.now() }: CancelSessionParams
): ActionResult<{ refundAmount: number }> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }

  if (booking.learnerId !== memberId) {
    return { ok: false, message: 'Only the learner can cancel this booking.', state };
  }

  if (booking.status === 'Completed') {
    return { ok: false, message: 'Completed sessions cannot be cancelled.', state };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, message: 'This session is already cancelled.', state };
  }

  const timeUntilStart = booking.start - now;
  const isFullRefund = timeUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund ? booking.cost : Math.floor(booking.cost * 0.5);

  const offer = state.offers.find((o) => o.id === booking.offerId);
  const offerTitle = offer?.title ?? 'Skill Session';

  const ledgerIds = new Set(state.ledger.map((l) => l.id));
  const note = isFullRefund
    ? 'Cancelled at least 2 hours before start (100% refund)'
    : `Cancelled less than 2 hours before start (50% of ${booking.cost}, rounded down to ${refundAmount})`;

  const refundEntry: LedgerEntry = {
    id: makeUniqueId('LED', ledgerIds),
    memberId: booking.learnerId,
    type: 'refund',
    amount: refundAmount,
    bookingId: booking.id,
    offerTitle,
    timestamp: now,
    note,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, status: 'Cancelled' as const } : b
  );

  // Free the slot so it is bookable again
  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId && s.bookingId === booking.id
              ? { ...s, bookingId: null }
              : s
          ),
        }
  );

  const nextState: AppState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
    ledger: [...state.ledger, refundEntry],
  };

  const ruleLabel = isFullRefund
    ? 'Full refund (≥ 2 hours notice)'
    : '50% late-cancellation refund (< 2 hours notice, rounded down)';

  return {
    ok: true,
    message: `Booking ${booking.id} cancelled. ${ruleLabel}: +${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded.`,
    state: nextState,
    data: { refundAmount },
  };
}

export interface CompleteSessionParams {
  mentorId: string;
  bookingId: string;
  now?: number;
}

export function completeSession(
  state: AppState,
  { mentorId, bookingId, now = Date.now() }: CompleteSessionParams
): ActionResult {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer || offer.mentorId !== mentorId || booking.mentorId !== mentorId) {
    return { ok: false, message: 'You can only complete sessions for your own offers.', state };
  }

  if (booking.status === 'Cancelled') {
    return { ok: false, message: 'Cancelled sessions cannot be completed.', state };
  }

  if (booking.status === 'Completed') {
    return { ok: false, message: 'This session is already marked as completed.', state };
  }

  if (now < booking.start) {
    return { ok: false, message: 'Cannot complete before the session starts.', state };
  }

  const ledgerIds = new Set(state.ledger.map((l) => l.id));
  const earningEntry: LedgerEntry = {
    id: makeUniqueId('LED', ledgerIds),
    memberId: mentorId,
    type: 'earning',
    amount: booking.cost,
    bookingId: booking.id,
    offerTitle: offer.title,
    timestamp: now,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, status: 'Completed' as const } : b
  );

  const nextState: AppState = {
    ...state,
    bookings: nextBookings,
    ledger: [...state.ledger, earningEntry],
  };

  return {
    ok: true,
    message: `Session ${booking.id} marked Completed! +${booking.cost} credit${booking.cost === 1 ? '' : 's'} added to your wallet.`,
    state: nextState,
  };
}

export interface RateSessionParams {
  learnerId: string;
  bookingId: string;
  rating: number;
}

export function rateSession(
  state: AppState,
  { learnerId, bookingId, rating }: RateSessionParams
): ActionResult {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }

  if (booking.learnerId !== learnerId) {
    return { ok: false, message: 'Only the learner can rate this session.', state };
  }

  if (booking.status !== 'Completed') {
    return { ok: false, message: 'You can only rate a completed session.', state };
  }

  if (booking.rating !== null) {
    return { ok: false, message: 'You have already rated this session.', state };
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, message: 'Rating must be a whole number from 1 to 5.', state };
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return { ok: false, message: 'Related offer not found.', state };
  }

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? { ...b, rating } : b
  );

  const nextOffers = state.offers.map((o) =>
    o.id === offer.id ? { ...o, ratings: [...o.ratings, rating] } : o
  );

  const nextState: AppState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
  };

  return {
    ok: true,
    message: `Thank you! Rated "${offer.title}" ${rating}/5 stars.`,
    state: nextState,
  };
}

export interface CreateOfferParams {
  mentorId: string;
  title: string;
  category: string;
  level: SkillLevel;
  duration: SessionDuration;
  cost: number;
  slotStarts: number[];
  now?: number;
}

export function createOffer(
  state: AppState,
  { mentorId, title, category, level, duration, cost, slotStarts, now = Date.now() }: CreateOfferParams
): ActionResult<{ offerId: string }> {
  const fieldErrors: Record<string, string> = {};

  const mentor = getMemberById(state, mentorId);
  if (!mentor) {
    return { ok: false, message: 'Mentor member not found.', state };
  }

  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    fieldErrors.title = 'Please enter a skill offer title.';
  } else if (trimmedTitle.length < 3) {
    fieldErrors.title = 'Title must be at least 3 characters.';
  }

  const trimmedCategory = category.trim();
  if (!trimmedCategory) {
    fieldErrors.category = 'Please choose a category.';
  }

  if (!LEVELS.includes(level)) {
    fieldErrors.level = 'Please choose Beginner, Intermediate, or Advanced.';
  }

  if (duration !== 30 && duration !== 60) {
    fieldErrors.duration = 'Duration must be 30 or 60 minutes.';
  }

  if (!Number.isInteger(cost) || cost < 1 || cost > 5) {
    fieldErrors.cost = 'Credit cost must be a whole number between 1 and 5.';
  }

  if (!Array.isArray(slotStarts) || slotStarts.length === 0) {
    fieldErrors.slots = 'Add at least one valid future time slot.';
  } else {
    const seenStarts = new Set<number>();
    const validRanges: Array<{ start: number; end: number; index: number }> = [];

    for (let i = 0; i < slotStarts.length; i++) {
      const start = slotStarts[i];
      if (!Number.isFinite(start) || Number.isNaN(start)) {
        fieldErrors[`slot_${i}`] = 'Enter a valid date and time.';
        continue;
      }
      if (start <= now) {
        fieldErrors[`slot_${i}`] = 'Slot time must be in the future.';
        continue;
      }
      if (seenStarts.has(start)) {
        fieldErrors[`slot_${i}`] = 'Duplicate time slot.';
        continue;
      }
      seenStarts.add(start);

      const end = start + duration * MINUTE_MS;
      const overlaps = validRanges.some((r) => start < r.end && end > r.start);
      if (overlaps) {
        fieldErrors[`slot_${i}`] = `Overlaps another ${duration}-minute slot in this offer.`;
        continue;
      }
      validRanges.push({ start, end, index: i });
    }

    if (Object.keys(fieldErrors).some((k) => k.startsWith('slot_')) && !fieldErrors.slots) {
      fieldErrors.slots = 'Fix invalid, past, duplicate, or overlapping time slots below.';
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstMsg =
      fieldErrors.title ||
      fieldErrors.category ||
      fieldErrors.level ||
      fieldErrors.duration ||
      fieldErrors.cost ||
      fieldErrors.slots ||
      'Please correct the highlighted offer fields.';
    return {
      ok: false,
      message: firstMsg,
      state,
      fieldErrors,
    };
  }

  const offerIds = new Set(state.offers.map((o) => o.id));
  const offerId = makeUniqueId('OFF', offerIds);
  const sortedStarts = slotStarts.slice().sort((a, b) => a - b);

  const slots: Slot[] = sortedStarts.map((start, idx) => ({
    id: `${offerId}-S${idx + 1}`,
    start,
    bookingId: null,
  }));

  const newOffer: Offer = {
    id: offerId,
    title: trimmedTitle,
    mentorId,
    category: trimmedCategory,
    level,
    duration,
    cost,
    slots,
    ratings: [],
  };

  const nextState: AppState = {
    ...state,
    offers: [newOffer, ...state.offers],
  };

  return {
    ok: true,
    message: `Offer "${trimmedTitle}" published with ${slots.length} open slot${slots.length === 1 ? '' : 's'}.`,
    state: nextState,
    data: { offerId },
  };
}
