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

const getAllTrains = async (req: Request, res: Response) => {
    const trains = await trainService.loadAllTrains();
    res.send({ data: trains });
};

/**
 * POST /api/v1/trains — UC-011, PERM-007 (Operator/Admin only; enforced by the
 * route guard). `capacity` is fixed at 100 by the server (AC-UC-011-01).
 */
const createTrain = async (req: Request, res: Response) => {
    if (!req.is("application/json")) {
        res.status(415).send({
            error: {
                code: "UNSUPPORTED_MEDIA_TYPE",
                message: "Request content type must be application/json.",
                requestId: requestIdOf(res),
            },
        });
        return;
    }

    const result = await trainService.createTrain(req.body, authUserOf(res));

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.status(201).send(result.data.train);
};

export default {
    getAllTrains,
    createTrain,
};
