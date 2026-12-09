import type { Request, Response } from "express";
import * as adminService from "./admin.service.ts";

function requestIdOf(res: Response): string {
    return typeof res.locals?.requestId === "string" ? res.locals.requestId : "req_unknown";
}

/** Maps service outcomes to the standard error envelope (API_DESIGN.md 5.3/5.4). */
function sendError(
    res: Response,
    error: {
        status: number;
        code: string;
        message: string;
        issues?: adminService.ServiceIssue[];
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

/** GET /api/v1/admin/users — paginated list so an Admin can select a user (UC-013). */
const getUsers = async (req: Request, res: Response) => {
    const result = await adminService.listUsers({
        page: req.query.page,
        pageSize: req.query.pageSize,
    });

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    const { users, totalItems, page, pageSize, totalPages, hasNext } = result.data;
    res.send({
        data: users,
        pagination: { page, pageSize, totalItems, totalPages, hasNext },
    });
};

/** PATCH /api/v1/admin/users/{userId}/role — UC-013 role change. */
const changeUserRole = async (req: Request, res: Response) => {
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

    const result = await adminService.changeUserRole(req.params.userId, req.body);

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    // Approved AdminUserResponse shape: the object directly (openapi.yaml).
    res.send(result.data.user);
};

/** GET /api/v1/admin/stats — Admin dashboard overview summary. */
const getStats = async (req: Request, res: Response) => {
    const result = await adminService.getDashboardStats();

    if (!result.ok) {
        sendError(res, result);
        return;
    }

    res.send({ data: result.data });
};

export default {
    getUsers,
    changeUserRole,
    getStats,
};
