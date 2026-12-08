import { Router } from "express";
import { requireRole } from "../identity/auth.guard.ts";
import bookingController from "./booking.controller.ts";
import { bookingCollection } from "./booking.model.ts";

export const bookingRouter = Router();

// PERM-004: only a Passenger may submit a booking. The owner (userId) is taken
// from the session by the guard, never from the request body.
const passengerOnly = requireRole("PASSENGER");

bookingRouter.post("/", passengerOnly, bookingController.createBooking);

// listBookings: Passenger → own bookings only (scoped in the service);
// Operator/Admin see all.
bookingRouter.get("/", requireRole("PASSENGER", "OPERATOR", "ADMIN"), bookingController.listBookings);

bookingRouter.get("/agg", async (req, res) => {
    // const pipline = [
    //     {
    //         $match: {
    //             status: "CONFIRMED"
    //         }
    //     },
    //     {
    //         $project: {
    //             _id: 0,
    //             status: 1,
    //             quantity: 1
    //         }
    //     }

    // ];


    // const pipline = [
    //     {
    //         $group: {
    //             _id: "$status",
    //             totalBookings: {
    //                 $sum: 1
    //             },
    //             totalPassengers: {
    //                 $sum: "$quantity"
    //             }
    //         }
    //     }
    // ]

    const pipline = [
        {
            $addFields: {
                userObjectId: {
                    $toObjectId: "$userId"
                }
            }
        },
        {
            $lookup: {
                from: "user",
                localField: "userObjectId",
                foreignField: "_id",
                as: "user"
            }
        }
    ]

    const result = await bookingCollection.aggregate(pipline).toArray();
    // const result = await bookingCollection.find().toArray();
    res.send(result)
})

// getBooking: Passenger → own booking only (404 otherwise, enforced in the
// service); Operator/Admin may read any booking.
bookingRouter.get(
    "/:bookingId",
    requireRole("PASSENGER", "OPERATOR", "ADMIN"),
    bookingController.getBooking
);
