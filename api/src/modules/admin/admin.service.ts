import {
    listUsers as listUsersRepo,
    updateUserRole as updateUserRoleRepo,
    type UserSummary,
} from "../identity/user.repository.ts";
import {
    aggregateBookingStats,
    aggregateOccupancy,
    aggregateUsersByRole,
} from "./admin.repository.ts";
import { validationError, type ServiceIssue, type ServiceResult } from "../platform/result.ts";

// Shared result shapes live in platform/result.ts (also used by the train module).
export type { ServiceIssue, ServiceResult };

/** The three approved roles only (USE_CASES.md UC-013 E2, CON-010). */
export const SUPPORTED_ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const;

export type PageQuery = {
    page?: unknown;
    pageSize?: unknown;
};

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 100;

/** UC-013 step 1 + API_DESIGN.md section 5.5 pagination rules. */
export async function listUsers(query: PageQuery): Promise<
    ServiceResult<{
        users: UserSummary[];
        totalItems: number;
        page: number;
        pageSize: number;
        totalPages: number;
        hasNext: boolean;
    }>
> {
    const page = query.page === undefined ? DEFAULT_PAGE : Number(query.page);
    const pageSize =
        query.pageSize === undefined ? DEFAULT_PAGE_SIZE : Number(query.pageSize);

    if (!Number.isInteger(page) || page < 1) {
        return validationError("Request validation failed.", [
            { path: "page", code: "INVALID_PAGE", message: "page must be an integer of 1 or more." },
        ]);
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
        return validationError("Request validation failed.", [
            {
                path: "pageSize",
                code: "INVALID_PAGE_SIZE",
                message: `pageSize must be an integer between 1 and ${MAX_PAGE_SIZE}.`,
            },
        ]);
    }

    const { users, totalItems } = await listUsersRepo({
        skip: (page - 1) * pageSize,
        limit: pageSize,
    });

    return {
        ok: true,
        data: {
            users,
            totalItems,
            page,
            pageSize,
            totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
            hasNext: page * pageSize < totalItems,
        },
    };
}

/**
 * UC-013 — Admin changes a user's role among the three approved values.
 * Role data stays server-owned; only the enum is accepted.
 */
export async function changeUserRole(
    userId: unknown,
    body: unknown
): Promise<ServiceResult<{ user: UserSummary }>> {
    if (typeof userId !== "string" || userId.trim() === "") {
        return {
            ok: false,
            status: 400,
            code: "INVALID_REQUEST",
            message: "Request validation failed.",
            issues: [
                { path: "userId", code: "INVALID_ID", message: "userId must be a non-empty opaque string." },
            ],
        };
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return validationError("Request validation failed.", [
            { path: "role", code: "MISSING_FIELD", message: "role is required." },
        ]);
    }

    const record = body as Record<string, unknown>;
    const unknownFields = Object.keys(record).filter((key) => key !== "role");
    if (unknownFields.length > 0) {
        return validationError("Request validation failed.", [
            ...unknownFields.map((path) => ({
                path,
                code: "UNKNOWN_FIELD",
                message: "Unknown field; bodies are strict.",
            })),
        ]);
    }

    const role = record.role;
    if (typeof role !== "string" || !SUPPORTED_ROLES.includes(role as (typeof SUPPORTED_ROLES)[number])) {
        return validationError("Request validation failed.", [
            {
                path: "role",
                code: "INVALID_ROLE",
                message: `role must be one of ${SUPPORTED_ROLES.join(", ")}.`,
            },
        ]);
    }

    const user = await updateUserRoleRepo(userId, role);
    if (!user) {
        return {
            ok: false,
            status: 404,
            code: "NOT_FOUND",
            message: "Resource absent.",
            issues: [{ path: "userId", code: "NOT_FOUND", message: "User not found." }],
        };
    }

    return { ok: true, data: { user } };
}


export type DashboardStats = {
    bookingsByStatus: Record<string, number>;
    ticketsSold: number;
    revenue: { amountMinor: number; currency: "BDT" };
    last7Days: { date: string; count: number }[];
    topTrains: { trainId: string; name: string; number: string; tickets: number }[];
    occupancy: { trains: number; capacity: number; confirmed: number; percent: number };
    usersByRole: Record<string, number>;
};

function toCountMap(rows: { _id: string | null; count: number }[]): Record<string, number> {
    return Object.fromEntries(rows.map((row) => [row._id ?? "UNKNOWN", row.count]));
}

/** Admin dashboard overview summary (read-only; no caching — AD-006). */
export async function getDashboardStats(): Promise<ServiceResult<DashboardStats>> {
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [bookings, occupancy, usersByRole] = await Promise.all([
        aggregateBookingStats(since),
        aggregateOccupancy(),
        aggregateUsersByRole(),
    ]);

    const totals = bookings.totals[0] ?? { revenueMinor: 0, ticketsSold: 0 };

    return {
        ok: true,
        data: {
            bookingsByStatus: toCountMap(bookings.byStatus),
            ticketsSold: totals.ticketsSold,
            revenue: { amountMinor: totals.revenueMinor, currency: "BDT" },
            last7Days: bookings.last7Days.map((row) => ({ date: String(row._id), count: row.count })),
            topTrains: bookings.topTrains.map((row) => ({
                trainId: String(row._id),
                name: row.train.name,
                number: row.train.number,
                tickets: row.tickets,
            })),
            occupancy: {
                ...occupancy,
                percent:
                    occupancy.capacity > 0
                        ? Math.round((occupancy.confirmed / occupancy.capacity) * 1000) / 10
                        : 0,
            },
            usersByRole: toCountMap(usersByRole),
        },
    };
}
