import { Router } from "express";
import { requireRole } from "../identity/auth.guard.ts";
import trainController from "./train.controller.ts";

export const trainRouter = Router();

trainRouter.get("/", trainController.getAllTrains);

// PERM-007: only an Operator or Admin may create a train (UC-011, AC-UC-011-04).
trainRouter.post("/", requireRole("OPERATOR", "ADMIN"), trainController.createTrain);
