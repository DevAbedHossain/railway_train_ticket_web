import { Router } from "express";
import { requireRole } from "../identity/auth.guard.ts";
import bookingController from "./booking.controller.ts";

export const bookingRouter = Router();

// PERM-004: only a Passenger may submit a booking. The owner (userId) is taken
// from the session by the guard, never from the request body.
const passengerOnly = requireRole("PASSENGER");

bookingRouter.post("/", passengerOnly, bookingController.createBooking);

// listBookings: Passenger → own bookings only (scoped in the service);
// Operator/Admin see all.
bookingRouter.get("/", requireRole("PASSENGER", "OPERATOR", "ADMIN"), bookingController.listBookings);

// getBooking: Passenger → own booking only (404 otherwise, enforced in the
// service); Operator/Admin may read any booking.
bookingRouter.get(
    "/:bookingId",
    requireRole("PASSENGER", "OPERATOR", "ADMIN"),
    bookingController.getBooking
);
