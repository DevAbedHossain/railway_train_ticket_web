import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { bookingCollection, type Booking, type BookingStatus, type Ticket } from "./booking.model.ts";
import { trainCollection } from "../train/train.model.ts";
import {
    failure,
    validationError,
    type ServiceIssue,
    type ServiceResult,
} from "../platform/result.ts";
import type { AuthUser } from "../identity/auth.guard.ts";

/** Fields a client may send — mirrors openapi CreateBookingRequest (strict). */
const ALLOWED_FIELDS = ["trainId", "quantity", "passengerNames"] as const;

/** Server-owned fields; rejected if a client tries to write them. */
const SERVER_OWNED_FIELDS = ["userId", "status", "bookingReference", "totalPaid", "providerTransactionId"] as const;

const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;
const MAX_QUANTITY = 100;
const MAX_NAME_LENGTH = 100;

/** Response projection (openapi Booking). */
export type BookingDetail = {
    id: string;
    userId: string;
    trainId: string;
    status: BookingStatus;
    quantity: number;
    tickets: Ticket[];
    bookingReference: string | null;
    totalPaid: Booking["totalPaid"];
    createdAt: string;
    updatedAt: string;
};

function toDetail(booking: Booking): BookingDetail {
    return {
        id: String(booking._id),
        userId: booking.userId,
        trainId: String(booking.trainId),
        status: booking.status,
        quantity: booking.quantity,
        tickets: booking.tickets,
        bookingReference: booking.bookingReference,
        totalPaid: booking.totalPaid ?? null,
        createdAt: booking.createdAt.toISOString(),
        updatedAt: booking.updatedAt.toISOString(),
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** 403 when a body carries a server-owned field (AGENTS.md / API_DESIGN). */
function serverOwnedFieldError(record: Record<string, unknown>): ServiceResult<never> | null {
    for (const field of SERVER_OWNED_FIELDS) {
        if (field in record) {
            return failure(403, "FORBIDDEN", `${field} is server-owned and may not be supplied.`, [
                { path: field, code: "SERVER_OWNED_FIELD", message: `${field} may not be supplied by any role.` },
            ]);
        }
    }
    return null;
}

type BookingFieldValues = {
    trainId: ObjectId;
    quantity: number;
    tickets: Ticket[];
};

/** Validation for CreateBookingRequest: exactly one non-empty name per ticket (AC-UC-005-03). */
function validateFields(record: Record<string, unknown>): { issues: ServiceIssue[]; values: BookingFieldValues | null } {
    const issues: ServiceIssue[] = [];

    for (const key of Object.keys(record)) {
        if (!(ALLOWED_FIELDS as readonly string[]).includes(key)) {
            issues.push({ path: key, code: "UNKNOWN_FIELD", message: "Unknown field; bodies are strict." });
        }
    }

    const { trainId, quantity, passengerNames } = record;

    if (typeof trainId !== "string" || !OBJECT_ID_PATTERN.test(trainId)) {
        issues.push({
            path: "trainId",
            code: "trainId" in record ? "INVALID_ID" : "REQUIRED",
            message: "trainId must be a 24-character hex id.",
        });
    }

    const quantityValid =
        typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY;
    if (!quantityValid) {
        issues.push({
            path: "quantity",
            code: "quantity" in record ? "INVALID_QUANTITY" : "REQUIRED",
            message: `quantity must be an integer between 1 and ${MAX_QUANTITY}.`,
        });
    }

    const tickets: Ticket[] = [];
    if (!Array.isArray(passengerNames) || passengerNames.length === 0) {
        issues.push({
            path: "passengerNames",
            code: "passengerNames" in record ? "INVALID_FIELD" : "REQUIRED",
            message: "passengerNames must be a non-empty array of names.",
        });
    } else {
        passengerNames.forEach((name, index) => {
            if (typeof name !== "string" || name.trim() === "" || name.trim().length > MAX_NAME_LENGTH) {
                issues.push({
                    path: `passengerNames.${index}`,
                    code: "INVALID_NAME",
                    message: `Passenger name must be 1-${MAX_NAME_LENGTH} characters.`,
                });
            } else {
                tickets.push({ passengerName: name.trim() });
            }
        });

        if (quantityValid && passengerNames.length !== quantity) {
            issues.push({
                path: "passengerNames",
                code: "PASSENGER_COUNT_MISMATCH",
                message: "passengerNames must contain exactly `quantity` names.",
            });
        }
    }

    if (issues.length > 0) return { issues, values: null };

    return {
        issues,
        values: { trainId: new ObjectId(trainId as string), quantity: quantity as number, tickets },
    };
}

/**
 * UC-005 — Passenger submits a booking. Saved as `PENDING_PAYMENT` (unpaid).
 *
 * No seat is held, `confirmedCount` is not touched, no bookingReference and no
 * payment record are created here (openapi createBooking). The owner comes
 * from the session attached by the route guard.
 *
 * NOTE: SSLCommerz checkout and `Idempotency-Key` handling are not wired yet.
 */
export async function createBooking(
    body: unknown,
    passenger: AuthUser
): Promise<ServiceResult<{ booking: BookingDetail }>> {
    if (!isRecord(body)) {
        return validationError("Request validation failed.", [
            { path: "", code: "INVALID_BODY", message: "Body must be a JSON object." },
        ]);
    }

    const ownedError = serverOwnedFieldError(body);
    if (ownedError) return ownedError;

    const { issues, values } = validateFields(body);
    if (issues.length > 0 || values === null) {
        return validationError("Request validation failed.", issues);
    }

    const train = await trainCollection.findOne({ _id: values.trainId }, { projection: { _id: 1 } });
    if (train === null) return failure(404, "NOT_FOUND", "Train not found.");

    const now = new Date();
    const booking: Booking = {
        _id: new ObjectId(),
        userId: passenger.userId,
        trainId: values.trainId,
        providerTransactionId: `txn_${randomUUID().replace(/-/g, "")}`,
        status: "PENDING_PAYMENT",
        quantity: values.quantity,
        tickets: values.tickets,
        totalPaid: null,
        bookingReference: null,
        paymentSucceededAt: null,
        confirmedAt: null,
        refundNotice: null,
        createdAt: now,
        updatedAt: now,
    };

    await bookingCollection.insertOne(booking);

    return { ok: true, data: { booking: toDetail(booking) } };
}

/** Path-id validation: 400 INVALID_REQUEST for a malformed id (API_DESIGN 5.3). */
function parseBookingId(bookingId: unknown): ObjectId | ServiceResult<never> {
    if (typeof bookingId !== "string" || !OBJECT_ID_PATTERN.test(bookingId)) {
        return failure(400, "INVALID_REQUEST", "Request validation failed.", [
            { path: "bookingId", code: "INVALID_ID", message: "bookingId must be a 24-character hex id." },
        ]);
    }
    return new ObjectId(bookingId);
}

/**
 * Read one booking (openapi getBooking). A Passenger may read only their own
 * booking; another user's booking returns 404 so its existence is not
 * exposed. Operator/Admin reads are unscoped.
 */
export async function getBooking(
    bookingId: unknown,
    actor: AuthUser
): Promise<ServiceResult<{ booking: BookingDetail }>> {
    const id = parseBookingId(bookingId);
    if (!(id instanceof ObjectId)) return id;

    const filter = actor.role === "PASSENGER" ? { _id: id, userId: actor.userId } : { _id: id };
    const booking = await bookingCollection.findOne(filter);
    if (booking === null) return failure(404, "NOT_FOUND", "Booking not found.");

    return { ok: true, data: { booking: toDetail(booking) } };
}

/** API_DESIGN.md 5.5 offset pagination defaults/limits. */
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

/** openapi Pagination schema. */
export type Pagination = {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasNext: boolean;
};

export type BookingPage = {
    data: BookingDetail[];
    pagination: Pagination;
};

/**
 * Parses one positive-integer query param. Absent → fallback; anything that is
 * not a plain integer string within [1, max] is an issue (no silent clamping).
 */
function parsePositiveInt(
    raw: unknown,
    path: string,
    fallback: number,
    max: number,
    issues: ServiceIssue[]
): number {
    if (raw === undefined) return fallback;

    const value = typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : NaN;
    if (!Number.isSafeInteger(value) || value < 1 || value > max) {
        issues.push({
            path,
            code: "INVALID_PAGINATION",
            message: Number.isFinite(max)
                ? `${path} must be an integer between 1 and ${max}.`
                : `${path} must be an integer of at least 1.`,
        });
    }
    return value;
}

/**
 * List bookings (openapi listBookings). A Passenger always gets only their
 * own bookings (scoped by the session user id); Operator/Admin are unscoped.
 * Optional `trainId` filter (openapi TrainIdFilter). An Operator may filter
 * only by a train they created (owner scope). Newest first.
 *
 * Offset-paginated per API_DESIGN.md 5.5: `page` (default 1) and `pageSize`
 * (default 20, max 100). A page past the end returns empty `data` with the
 * real totals, so the client can recover.
 */
export async function listBookings(
    actor: AuthUser,
    query: Record<string, unknown> = {}
): Promise<ServiceResult<BookingPage>> {
    const paginationIssues: ServiceIssue[] = [];
    const page = parsePositiveInt(query.page, "page", 1, Number.POSITIVE_INFINITY, paginationIssues);
    const pageSize = parsePositiveInt(query.pageSize, "pageSize", DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE, paginationIssues);
    if (paginationIssues.length > 0) {
        return validationError("Request validation failed.", paginationIssues);
    }

    const filter: { userId?: string; trainId?: ObjectId } =
        actor.role === "PASSENGER" ? { userId: actor.userId } : {};

    if (query.trainId !== undefined) {
        if (typeof query.trainId !== "string" || !OBJECT_ID_PATTERN.test(query.trainId)) {
            return validationError("Request validation failed.", [
                { path: "trainId", code: "INVALID_ID", message: "trainId must be a 24-character hex id." },
            ]);
        }
        filter.trainId = new ObjectId(query.trainId);

        if (actor.role === "OPERATOR") {
            const train = await trainCollection.findOne({ _id: filter.trainId }, { projection: { createdBy: 1 } });
            if (train === null) return failure(404, "NOT_FOUND", "Train not found.");
            if (train.createdBy !== actor.userId) {
                return failure(403, "FORBIDDEN", "You may only view bookings for trains you created.");
            }
        }
    }

    // Count and page fetch run in parallel; `_id` tie-break keeps page order stable.
    const [totalItems, bookings] = await Promise.all([
        bookingCollection.countDocuments(filter),
        bookingCollection
            .find(filter)
            .sort({ createdAt: -1, _id: -1 })
            .skip((page - 1) * pageSize)
            .limit(pageSize)
            .toArray(),
    ]);
    const totalPages = Math.ceil(totalItems / pageSize);

    return {
        ok: true,
        data: {
            data: bookings.map(toDetail),
            pagination: { page, pageSize, totalItems, totalPages, hasNext: page < totalPages },
        },
    };
}

export default {
    createBooking,
    getBooking,
    listBookings,
};
