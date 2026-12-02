import type { Request, Response } from "express";
import trainService from "./train.service.ts";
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

/** GET /api/v1/trains[?origin=&destination=] — catalog list, optionally filtered by route. */
const getAllTrains = async (req: Request, res: Response) => {
    const result = await trainService.searchTrains(req.query as Record<string, unknown>);

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.send({ data: result.data });
};

/** GET /api/v1/trains/{trainId} — approved catalog read (openapi getTrain). */
const getTrain = async (req: Request, res: Response) => {
    const result = await trainService.getTrain(req.params.trainId);

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.send(result.data.train);
};

/**
 * POST /api/v1/trains — UC-011, PERM-007 (Operator/Admin only; enforced by the
 * route guard). `capacity` is fixed at 100 by the server (AC-UC-011-01).
 */
const createTrain = async (req: Request, res: Response) => {
    if (rejectNonJson(req, res)) return;

    const result = await trainService.createTrain(req.body, authUserOf(res));

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.status(201).send(result.data.train);
};

/**
 * PATCH /api/v1/trains/{trainId} — UC-011, PERM-007: schedule fields and fare
 * only (openapi updateTrain, AC-UC-011-02). Owner-scoped for Operators.
 */
const updateTrain = async (req: Request, res: Response) => {
    if (rejectNonJson(req, res)) return;

    const result = await trainService.updateTrain(req.params.trainId, req.body, authUserOf(res));

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.send(result.data.train);
};

/** DELETE /api/v1/trains/{trainId} — product-approved deviation, owner-scoped. */
const deleteTrain = async (req: Request, res: Response) => {
    const result = await trainService.deleteTrain(req.params.trainId, authUserOf(res));

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.status(200).send({ data: { trainId: result.data.trainId } });
};

export default {
    getAllTrains,
    getTrain,
    createTrain,
    updateTrain,
    deleteTrain,
};
