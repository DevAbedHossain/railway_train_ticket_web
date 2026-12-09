import { Router } from "express";
import { requireRole } from "../identity/auth.guard.ts";
import bookingController from "./booking.controller.ts";
import { bookingCollection } from "./booking.model.ts";
import { userAc } from "better-auth/plugins/admin/access";

export const bookingRouter = Router();

// PERM-004: only a Passenger may submit a booking. The owner (userId) is taken
// from the session by the guard, never from the request body.
const passengerOnly = requireRole("PASSENGER");

bookingRouter.post("/", passengerOnly, bookingController.createBooking);

// listBookings: Passenger → own bookings only (scoped in the service);
// Operator/Admin see all.
bookingRouter.get("/", requireRole("PASSENGER", "OPERATOR", "ADMIN"), bookingController.listBookings);

// bookingRouter.get("/agg", requireRole("ADMIN"), async (req, res) => {
//     // const pipline = [
//     //     {
//     //         $match: {
//     //             status: "CONFIRMED"
//     //         }
//     //     },
//     //     {
//     //         $project: {
//     //             _id: 0,
//     //             status: 1,
//     //             quantity: 1
//     //         }
//     //     }

//     // ];


//     // const pipline = [
//     //     {
//     //         $group: {
//     //             _id: "$status",
//     //             totalBookings: {
//     //                 $sum: 1
//     //             },
//     //             totalPassengers: {
//     //                 $sum: "$quantity"
//     //             }
//     //         }
//     //     }
//     // ]

//     const pipline = [
//         {
//             $addFields: {
//                 userObjectId: {
//                     $toObjectId: "$userId"
//                 }
//             }
//         },
//         {
//             $lookup: {
//                 from: "user",
//                 localField: "userObjectId",
//                 foreignField: "_id",
//                 as: "user"
//             }
//         },
//         {
//             $unwind: "$user"
//         },
//         {
//             $addFields: {
//                 trainObjectId: {
//                     $toObjectId: "$trainId"
//                 }
//             }
//         },
//         {
//             $lookup: {
//                 from: "trains",
//                 localField: "trainObjectId",
//                 foreignField: "_id",
//                 as: "train"
//             }
//         },
//         {
//             $unwind: "$train"
//         },
//         {
//             $project: {
//                 _id: 1,
//                 userId: 1,
//                 trainId: 1,
//                 providerTransactionId: 1,
//                 status: 1,
//                 quantity: 1,
//                 tickets: {
//                     passengerName: 1
//                 },
//                 totalPaid: {
//                     amountMinor: 1,
//                     currency: 1
//                 },
//                 bookingReference: 1,
//                 paymentSucceededAt: 1,
//                 confirmedAt: 1,
//                 refundNotice: 1,
//                 createdAt: 1,
//                 updatedAt: 1,
//                 user: 1,
//                 userName: "$user.name",
//                 train: 1,
//                 trainName: "$train.name"
//             }
//         }
//     ]

//     const result = await bookingCollection.aggregate(pipline).toArray();
//     // const result = await bookingCollection.find().toArray();
//     res.send(result)
// })

// getBooking: Passenger → own booking only (404 otherwise, enforced in the
// service); Operator/Admin may read any booking.
bookingRouter.get(
    "/:bookingId",
    requireRole("PASSENGER", "OPERATOR", "ADMIN"),
    bookingController.getBooking
);
