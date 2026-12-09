import { db } from "../../config/db.ts";
import { bookingCollection } from "../booking/booking.model.ts";
import { trainCollection } from "../train/train.model.ts";

/**
 * Read-only aggregations for the Admin dashboard overview.
 * MongoDB access stays in repositories (SYSTEM_ARCHITECTURE.md layering).
 */

type CountById = { _id: string | null; count: number };

export type BookingStatsRaw = {
    byStatus: CountById[];
    totals: { revenueMinor: number; ticketsSold: number }[];
    last7Days: CountById[];
    topTrains: { _id: unknown; tickets: number; train: { name: string; number: string } }[];
};

/** One pass over `bookings`: status counts, totals, daily trend, top trains. */
export async function aggregateBookingStats(since: Date): Promise<BookingStatsRaw> {
    const [result] = await bookingCollection
        .aggregate<BookingStatsRaw>([
            {
                $facet: {
                    byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
                    totals: [
                        { $match: { status: { $in: ["CONFIRMED", "PAID_UNCONFIRMED"] } } },
                        {
                            $group: {
                                _id: null,
                                revenueMinor: { $sum: { $ifNull: ["$totalPaid.amountMinor", 0] } },
                                ticketsSold: {
                                    $sum: { $cond: [{ $eq: ["$status", "CONFIRMED"] }, "$quantity", 0] },
                                },
                            },
                        },
                    ],
                    last7Days: [
                        { $match: { createdAt: { $gte: since } } },
                        {
                            $group: {
                                _id: {
                                    $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Dhaka" },
                                },
                                count: { $sum: 1 },
                            },
                        },
                        { $sort: { _id: 1 } },
                    ],
                    topTrains: [
                        { $match: { status: "CONFIRMED" } },
                        { $group: { _id: "$trainId", tickets: { $sum: "$quantity" } } },
                        { $sort: { tickets: -1 } },
                        { $limit: 5 },
                        {
                            $lookup: {
                                from: "trains",
                                localField: "_id",
                                foreignField: "_id",
                                as: "train",
                                pipeline: [{ $project: { _id: 0, name: 1, number: 1 } }],
                            },
                        },
                        { $unwind: "$train" },
                    ],
                },
            },
        ])
        .toArray();

    return result ?? { byStatus: [], totals: [], last7Days: [], topTrains: [] };
}

/** Seat occupancy across all trains (derived from the authoritative counter). */
export async function aggregateOccupancy(): Promise<{ trains: number; capacity: number; confirmed: number }> {
    const [result] = await trainCollection
        .aggregate<{ trains: number; capacity: number; confirmed: number }>([
            {
                $group: {
                    _id: null,
                    trains: { $sum: 1 },
                    capacity: { $sum: "$capacity" },
                    confirmed: { $sum: "$confirmedCount" },
                },
            },
            { $project: { _id: 0 } },
        ])
        .toArray();

    return result ?? { trains: 0, capacity: 0, confirmed: 0 };
}

/** User counts per role (Better Auth `user` collection, read-only). */
export async function aggregateUsersByRole(): Promise<CountById[]> {
    return db
        .collection("user")
        .aggregate<CountById>([{ $group: { _id: "$role", count: { $sum: 1 } } }])
        .toArray();
}
