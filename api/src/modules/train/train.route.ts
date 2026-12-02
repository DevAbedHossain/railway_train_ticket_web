import { Router } from "express";
import { requireRole } from "../identity/auth.guard.ts";
import trainController from "./train.controller.ts";

export const trainRouter = Router();

// Catalog reads are public (openapi getTrain/searchTrains, security: []).
trainRouter.get("/", trainController.getAllTrains);
trainRouter.get("/:trainId", trainController.getTrain);

const staffOnly = requireRole("OPERATOR", "ADMIN");

// PERM-007: only an Operator or Admin may create/update a train (UC-011,
// AC-UC-011-04). Owner scoping (Operator → own trains only) is applied in the
// service from the session identity attached by the guard.
trainRouter.post("/", staffOnly, trainController.createTrain);
trainRouter.patch("/:trainId", staffOnly, trainController.updateTrain);
trainRouter.delete("/:trainId", staffOnly, trainController.deleteTrain);
