# SkillSwap – Peer Skill Exchange & Time-Credit Platform

**Roll No:** `2601040069`

SkillSwap is a responsive, client-side peer tutoring and time-credit exchange application built with React, TypeScript, Vite, and Tailwind CSS. All state persists in `localStorage` with zero backend or sign-in required.

## Folder Structure

```text
├── index.html                  # App entry HTML, title/meta, Google Fonts
├── metadata.json               # App metadata
├── package.json                # Dependencies and scripts
├── README.md                   # Documentation & self-test checklist
└── src
    ├── main.tsx                # React mount entry
    ├── index.css               # Tailwind CSS v4 + dark variant + typography rules
    ├── types.ts                # Data model & action result interfaces
    ├── store.ts                # Pure business-rule functions, seed generator & persistence
    ├── utils
    │   └── format.ts           # Date/time formatting & 2-hour refund preview helpers
    ├── components
    │   ├── MarketplaceView.tsx # Search, filters, sort, recommendations, leaderboard, booking modal
    │   ├── WalletView.tsx      # Computed balance, reconciliation line, CSV export, ledger table
    │   ├── MySessionsView.tsx  # Learner bookings, 2-hour cancel rule, 1-5 star rating, schedule view
    │   └── MentorDeskView.tsx  # Validated offer creation, mentor bookings table, mark completed
    └── App.tsx                 # Top bar, Roll No banner, member switcher, Reset Demo, theme toggle
```

## Implemented Features

- **Member Switcher & Persistence**: Switch between 5 demo members (`Aarav`, `Meera`, `Kabir`, `Isha`, `Rohan`) via the **Acting as** dropdown. Selected member and all state persist in `localStorage` across refreshes, with corrupt-storage fallback and a **Reset Demo** button.
- **Skill Marketplace**: 15 seeded skill offers across 6 categories (`Programming`, `Languages`, `Music`, `Design`, `Academics`, `Career & Writing`) with mixed levels, 30/60-min durations, costs 1–5, ratings, and open slot counts. Combined live search (title or mentor), category & level filters, cost/rating sorting, and clear filters.
- **Strict Session Booking Rules** (all in `src/store.ts`):
  1. Own offer blocked
  2. Taken slot blocked
  3. Past slot blocked
  4. Max 3 active (`Booked`) bookings limit enforced
  5. Time-overlap check (`start < otherEnd && end > otherStart`) enforced
  6. Insufficient credits blocked with exact needed vs. available balance
- **Credit Wallet & Reconciliation**: Balance is never stored directly—it is always computed as `10 + sum(ledger amounts)`, displayed alongside an explicit reconciliation formula line and newest-first ledger table.
- **My Sessions**: Learner session list with booking IDs, status badges, 2-hour cancellation refund rule (`>= 2h` full refund, `< 2h` `Math.floor(cost * 0.5)`), slot release on cancel, and one-time 1–5 star rating after completion.
- **Mentor Desk**: Offer creation form with field-level validation (trimmed title, category, level, duration, integer cost 1–5, >= 1 valid future non-duplicate non-overlapping slot), mentor offer list, and bookings table sorted by start time ascending with time-gated **Mark Completed** credit transfer.
- **Enhancements**: Category-based recommended offers, CSV ledger export, top-mentors leaderboard, upcoming schedule toggle in My Sessions, and light/dark mode.

## AI Tools Used

- Built with Google AI Studio Build coding assistant using Gemini for architecture, TypeScript business rules, UI implementation, and verification.

## Known Issues & Assumptions

- All timestamps are evaluated against the browser's real local clock (`Date.now()`); seed slots are generated relative to the timestamp when the app first initializes or when **Reset Demo** is clicked.
- Data is stored locally in `localStorage` under `skillswap_state_v1`, so clearing browser site data resets the demo state.

---

## Self-Test Checklist

1. [ ] **Book 3-credit session with 10 credits (`10 → 7`)**: Acting as **Aarav** (10 credits), book a 3-credit open future offer (e.g., *Acoustic Guitar Fingerpicking Basics* or *Figma Design Systems & Auto-Layout*). Confirm balance updates to `7` and Wallet shows a `-3` `booking` ledger entry with matching booking ID.
2. [ ] **Insufficient credits blocked**: Switch to **Kabir** (4 credits, 2 active bookings) and try to book a 5-credit offer (e.g., *SQL Query Tuning & Indexing* or *Portfolio Case Study Critique*). Confirm blocked with `"Not enough credits. Need 5, you have 4."`
3. [ ] **Own offer blocked**: Acting as **Aarav**, verify his own offers show disabled `"Your offer"` on the Marketplace card; open *View slots* and click a slot to confirm `"You cannot book your own offer."`
4. [ ] **Taken slot blocked**: Acting as **Rohan**, open *View slots* on *Git Workflows & Clean Code Reviews* (`Fully Booked`) and click a `Slot Taken` button. Confirm `"This slot is no longer available."`
5. [ ] **4th booking blocked**: Switch to **Meera** (3 active bookings) and try to book any open future slot. Confirm `"Booking limit reached (max 3 active bookings)."`
6. [ ] **Overlapping time blocked**: Switch to **Rohan** (who has a `Booked` session on *TypeScript & React State Architecture* at `+55m` for 60m) and try to book *Japanese Hiragana & Travel Phrases* (`+70m`) or *Probability & Bayes Theorem Drills* (`+80m`). Confirm `"You already have a session at this time."`
7. [ ] **Full-refund cancellation (`>= 2h`)**: Acting as **Meera**, go to **My Sessions**, cancel *Git Workflows & Clean Code Reviews* (`+26h`, cost 2). Confirm `+2` credits refunded, Wallet ledger adds `+2` `refund`, and the slot becomes open again in Marketplace.
8. [ ] **50% refund cancellation (`< 2h`, cost 3 → refund 1)**: Acting as **Meera** (or **Rohan**), cancel *Linear Algebra Intuition & Matrices* (`+75m`, cost 3). Confirm `+1` credit refunded (`Math.floor(3 * 0.5) = 1`) and recorded in Wallet ledger.
9. [ ] **Cancel Completed session blocked**: Verified in `src/store.ts` (`cancelSession` rejects `Completed` and `Cancelled` statuses with clear error messages; UI only renders Cancel on `Booked` sessions).
10. [ ] **Mentor complete before start blocked**: Acting as **Aarav**, go to **Mentor Desk** and click **Mark Completed** on Rohan's future session (`+55m`). Confirm `"Cannot complete before the session starts."`
11. [ ] **Mentor complete after start increases wallet**: Acting as **Aarav**, click **Mark Completed** on Meera's past session (`45m ago`, cost 3). Confirm status changes to `Completed` and Aarav's Wallet increases by `+3` with an `earning` ledger entry.
12. [ ] **Rate twice blocked**: Acting as **Aarav**, go to **My Sessions**, rate the completed *Linear Algebra Intuition & Matrices* session 5 stars, confirm offer average rating updates immediately, then click a star again and confirm `"You have already rated this session."`
13. [ ] **Create offer with no slot rejected**: In **Mentor Desk**, fill in Title/Category/Level/Duration/Cost, remove all time slots (or leave the slot empty), and click **Publish Skill Offer**. Confirm rejected with field-level slot error.
14. [ ] **Refresh persistence**: Reload the browser page (`F5` / `Cmd+R`). Confirm the selected member, wallet balances, ledger entries, bookings, ratings, and newly created offers all remain intact.
