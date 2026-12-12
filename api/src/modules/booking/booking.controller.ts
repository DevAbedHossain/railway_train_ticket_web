import type { Request, Response } from "express";
import bookingService from "./booking.service.ts";
import type { AuthUser } from "../identity/auth.guard.ts";

function requestIdOf(res: Response): string {
    return typeof res.locals?.requestId === "string" ? res.locals.requestId : "req_unknown";
}

function authUserOf(res: Response): AuthUser {
    // Populated by requireRole; the controller is only reachable behind it.
    return res.locals.authUser as AuthUser;
}

/** Maps service outcomes to the standard error envelope (API_DESIGN.md 5.3/5.4). */
function sendError(
    res: Response,
    error: {
        status: number;
        code: string;
        message: string;
        issues?: { path: string; code: string; message: string }[];
    }
): void {
    res.status(error.status).send({
        error: {
            code: error.code,
            message: error.message,
            requestId: requestIdOf(res),
            ...(error.issues && error.issues.length > 0 ? { issues: error.issues } : {}),
        },
    });
}

/** JSON-only guard for mutating handlers (415 UNSUPPORTED_MEDIA_TYPE). */
function rejectNonJson(req: Request, res: Response): boolean {
    if (req.is("application/json")) return false;
    res.status(415).send({
        error: {
            code: "UNSUPPORTED_MEDIA_TYPE",
            message: "Request content type must be application/json.",
            requestId: requestIdOf(res),
        },
    });
    return true;
}

/**
 * POST /api/v1/bookings — UC-005, Passenger only (enforced by the route guard).
 * Saves the booking as PENDING_PAYMENT (unpaid).
 */
const createBooking = async (req: Request, res: Response) => {
    if (rejectNonJson(req, res)) return;

    const result = await bookingService.createBooking(req.body, authUserOf(res));

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.status(201).send({ bookingId: result.data.booking.id, booking: result.data.booking });
};

/** GET /api/v1/bookings/{bookingId} — own booking for a Passenger (openapi getBooking). */
const getBooking = async (req: Request, res: Response) => {
    const result = await bookingService.getBooking(req.params.bookingId, authUserOf(res));

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.send(result.data.booking);
};

/**
 * GET /api/v1/bookings[?trainId=&page=&pageSize=] — own bookings for a
 * Passenger; all (or one train's) bookings for Operator/Admin (openapi
 * listBookings). Responds with the PaginatedBookingResponse envelope.
 */
const listBookings = async (req: Request, res: Response) => {
    const result = await bookingService.listBookings(authUserOf(res), req.query as Record<string, unknown>);

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.send(result.data);
};

export default {
    createBooking,
    getBooking,
    listBookings,
};
