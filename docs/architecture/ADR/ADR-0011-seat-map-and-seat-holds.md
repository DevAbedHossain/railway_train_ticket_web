# ADR-0011: Seat Map with Coaches and Short Seat Holds

**Status:** Proposed — awaiting product-owner acceptance  
**Date:** 2026-12-02  
**Supersedes (when accepted):** ADR-0008 (no seat hold); FR-027, CON-004, BINV-020, AC-UC-004-05, AC-US-010-02; DCON-004/DCON-005 deferral  
**Keeps:** DAMB-001 deferred (no dated service), BINV-001 (capacity fixed at 100), SSLCommerz payment-success as the only confirmation trigger

## Context

The product owner asked that passengers pick specific seats on a seat map, with taken seats disabled. The v2 baseline is count-only: `trains.confirmedCount` is the only inventory, there is no seat identity, and there is no hold (ADR-0008). Product decisions taken on 2026-12-02:

1. **Layout:** 4 coaches × 25 seats (capacity stays 100).
2. **Dates:** unchanged — a seat belongs to the train, not to a travel date (DAMB-001 stays deferred).
3. **Conflicts:** short seat holds, reversing ADR-0008.

## Decision

### Seat identity

- A train has a fixed, derived layout; nothing per-seat is stored on the train document.
- Coaches `KA`, `KHA`, `GA`, `GHA`; seats `1–25` per coach, 2+3 seating in 5 rows. Seat id: `KHA-12`.
- The layout is a pure function of capacity (100), so capacity remains server-owned and fixed.

### Inventory

- New collection `seatAssignments` — one document per **confirmed** seat: `{ trainId, seatId, bookingId, createdAt }`, unique index `{ trainId: 1, seatId: 1 }`.
- `trains.confirmedCount` remains the counter. Inside the payment-success transaction, the service inserts one `seatAssignments` document per seat **and** increments `confirmedCount` under the existing guard `confirmedCount + quantity <= capacity`. A duplicate-key error on any seat aborts the transaction → existing `PAID_UNCONFIRMED` path.
- Bookings gain `seatIds: string[]`; `quantity == seatIds.length`.

### Holds

- New collection `seatHolds` — `{ trainId, seatId, userId, holdId, expiresAt, createdAt }`, unique index `{ trainId: 1, seatId: 1 }`.
- **Hold duration: 10 minutes.** Only an authenticated Passenger may hold (PERM-004); `userId` comes from the session.
- **Lazy expiry, no background job:** a hold with `expiresAt <= now` is treated as free on every read and may be taken over by a conditional write (`expiresAt <= now` in the filter). An optional MongoDB TTL index on `expiresAt` only cleans up storage; correctness never depends on it.
- Acquire is all-or-nothing for the requested seats (transaction). A seat that is confirmed or validly held by someone else → `409 SEAT_UNAVAILABLE` with the conflicting seat ids.
- A user can hold at most one seat set per train at a time; re-holding replaces the previous set.
- Holds are released after the payment-success transaction commits (side effect after commit). Payment success with an **expired** hold still confirms if the seats are free; if they were taken meanwhile → `PAID_UNCONFIRMED` (unchanged message, BINV-010).

### API (additions)

- `GET /api/v1/trains/{trainId}/seats` — public; layout plus per-seat status `AVAILABLE | HELD | BOOKED` (advisory, never cached).
- `POST /api/v1/trains/{trainId}/holds` — Passenger; body `{ seatIds }` (1–8); returns `{ holdId, seatIds, expiresAt }`.
- `DELETE /api/v1/holds/{holdId}` — owner only; releases early.
- The booking/payment-init request carries `holdId`; the server reads seat ids from the hold, never from the client.

## Alternatives

- **No holds, first payment wins** — rejected by product owner (worse UX on conflicts).
- **Holds with a scheduled expiry job** — rejected: lazy expiry gives the same behaviour with no job.
- **Per-date seats** — deferred with DAMB-001; once a train has 100 confirmed seats it is full permanently.

## Consequences

**Positive**

- Passengers choose seats; taken seats are visibly disabled.
- Conflicts are caught before payment in the common case.
- No background worker; TTL index is optional housekeeping.

**Negative**

- Two new collections and indexes; the payment transaction writes more documents.
- Hold abuse is possible (one user holding seats across many trains); per-user limits stay out of scope (CON-005) — revisit if observed.
- Still no dated service: inventory is per train, not per journey date.
- `PAID_UNCONFIRMED` remains possible when a hold expires during payment.

## Documents to update on acceptance

| Document | Change |
|---|---|
| `requirements/SRS.md` | Replace FR-027 / CON-004; add seat selection + hold FRs; move DCON-004/005 to in-scope. |
| `requirements/ACCEPTANCE_CRITERIA.md` | Replace AC-UC-004-05, AC-US-010-02; add seat map, hold, and conflict criteria. |
| `requirements/USE_CASES.md` | UC-004/UC-005: select seats, acquire hold. |
| `domain/BUSINESS_RULES.md` | Replace BINV-007, BINV-020; BINV-003 quantity = selected seats; DRULE-001 becomes active. |
| `database/COLLECTION_SCHEMAS.md` | Add `seatAssignments`, `seatHolds`; `bookings.seatIds`. |
| `database/INDEX_STRATEGY.md` | Add the two unique indexes and optional TTL. |
| `database/TRANSACTION_STRATEGY.md` | Hold acquisition transaction; seat inserts in payment success. |
| `api/API_DESIGN.md`, `api/openapi.yaml` | New endpoints, `SEAT_UNAVAILABLE`, `holdId` on booking. |
| `design/SCREEN_SPECIFICATIONS.md` | SCR-003 gains the seat map. |
| `architecture/ADR/README.md`, `ADR-0008` | Mark ADR-0008 superseded by ADR-0011. |
| `AGENTS.md` | Remove holds / seat numbers from the "do not add" list. |
