import { Router } from "express";
import { requireRole } from "../identity/auth.guard.ts";
import bookingController from "./booking.controller.ts";

export const bookingRouter = Router();

// PERM-004: only a Passenger may submit a booking. The owner (userId) is taken
// from the session by the guard, never from the request body.
const passengerOnly = requireRole("PASSENGER");

bookingRouter.post("/", passengerOnly, bookingController.createBooking);
