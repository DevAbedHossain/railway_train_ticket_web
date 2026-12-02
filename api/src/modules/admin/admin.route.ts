import { Router } from "express";
import adminController from "./admin.controller.ts";

/**
 * Admin user and role management (API_DESIGN.md section 6.4, x-module admin).
 *
 * TODO(authorization): PERM-009 / UC-014 require an ADMIN session on these
 * endpoints. Enforcement is deferred by instruction until the dashboard step;
 * no session check runs yet.
 */
const adminRouter = Router();

adminRouter.get("/users", adminController.getUsers);
adminRouter.patch("/users/:userId/role", adminController.changeUserRole);

export default adminRouter;
