export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'booking' | 'refund' | 'earning';

export type ThemeMode = 'light' | 'dark';

export interface Member {
  id: string;
  name: string;
  startingCredits: number;
}

export interface Slot {
  id: string;
  start: number;
  bookingId: string | null;
}

export interface Offer {
  id: string;
  title: string;
  mentorId: string;
  category: string;
  level: SkillLevel;
  duration: SessionDuration;
  cost: number;
  slots: Slot[];
  ratings: number[];
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  start: number;
  duration: SessionDuration;
  cost: number;
  status: BookingStatus;
  rating: number | null;
  createdAt: number;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amount: number;
  bookingId: string;
  offerTitle: string;
  timestamp: number;
  note?: string;
}

export interface AppState {
  version: number;
  members: Member[];
  offers: Offer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  selectedMemberId: string;
  theme: ThemeMode;
}

export interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  state: AppState;
  data?: T;
  fieldErrors?: Record<string, string>;
}
