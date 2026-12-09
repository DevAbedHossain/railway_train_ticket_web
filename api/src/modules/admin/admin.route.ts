import { Router } from "express";
import { requireRole } from "../identity/auth.guard.ts";
import adminController from "./admin.controller.ts";

/**
 * Admin user and role management (API_DESIGN.md section 6.4, x-module admin).
 *
 * PERM-009: only an ADMIN may list users or change roles (UC-013, AC-UC-013-03).
 * The guard reads the session cookie server-side; the persisted role is the
 * only authority (UC-014).
 */
const adminRouter = Router();

const adminOnly = requireRole("ADMIN");

adminRouter.get("/users", adminOnly, adminController.getUsers);
adminRouter.patch("/users/:userId/role", adminOnly, adminController.changeUserRole);

// Dashboard overview summary. NOTE: not yet in openapi.yaml — needs a doc update.
adminRouter.get("/stats", adminOnly, adminController.getStats);

export default adminRouter;
