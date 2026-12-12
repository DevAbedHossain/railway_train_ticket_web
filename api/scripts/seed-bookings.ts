/**
 * Dev-only seed: inserts 20 fake bookings.
 *
 * - PENDING_PAYMENT bookings: plain insert, no seat taken, no payment (same as createBooking).
 * - CONFIRMED bookings: one transaction per booking that inserts a SUCCEEDED payment and
 *   increments trains.confirmedCount only while confirmedCount + quantity <= capacity.
 *
 * Every seeded record uses a `txn_seed_` providerTransactionId, so it can be found/removed:
 *   bookings.deleteMany({ providerTransactionId: /^txn_seed_/ })  (and matching payments,
 *   then decrement confirmedCount for the confirmed ones).
 *
 * Run: npx tsx scripts/seed-bookings.ts
 */
import { randomUUID } from "node:crypto";
import { ObjectId } from "mongodb";
import { client, db } from "../src/config/db.ts";
import { bookingCollection, type Booking } from "../src/modules/booking/booking.model.ts";
import { paymentsCollection, type Payment } from "../src/modules/payment/payment.model.ts";
import { trainCollection } from "../src/modules/train/train.model.ts";

const TOTAL = 20;
const CONFIRMED_COUNT = 8;

const FAKE_NAMES = [
    "Rahim Uddin", "Karim Ahmed", "Fatema Begum", "Nusrat Jahan", "Tanvir Hasan",
    "Sadia Islam", "Mehedi Hasan", "Ayesha Siddika", "Rakib Hossain", "Sumaiya Akter",
    "Imran Khan", "Farhana Yasmin", "Shakil Ahmed", "Mim Chowdhury", "Arif Rahman",
    "Jannatul Ferdous", "Hasan Mahmud", "Tasnim Sultana", "Sabbir Hossain", "Lamia Haque",
];

const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)]!;
const randInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const txnId = () => `txn_seed_${randomUUID().replace(/-/g, "").slice(0, 24)}`;

async function main() {
    await client.connect();

    const passengers = await db
        .collection("user")
        .find({ role: "PASSENGER" }, { projection: { _id: 1, name: 1 } })
        .toArray();
    const trains = await trainCollection.find({}).toArray();
    if (passengers.length === 0 || trains.length === 0) throw new Error("Need passengers and trains first.");

    let pending = 0;
    let confirmed = 0;
    let skipped = 0;

    for (let i = 0; i < TOTAL; i++) {
        const passenger = pick(passengers);
        const train = pick(trains);
        const quantity = randInt(1, 4);
        const tickets = [
            { passengerName: String(passenger.name) },
            ...Array.from({ length: quantity - 1 }, () => ({ passengerName: pick(FAKE_NAMES) })),
        ];
        const createdAt = new Date(Date.now() - randInt(1, 10 * 24 * 60) * 60_000);

        const booking: Booking = {
            _id: new ObjectId(),
            userId: String(passenger._id),
            trainId: train._id,
            providerTransactionId: txnId(),
            status: "PENDING_PAYMENT",
            quantity,
            tickets,
            totalPaid: null,
            bookingReference: null,
            paymentSucceededAt: null,
            confirmedAt: null,
            refundNotice: null,
            createdAt,
            updatedAt: createdAt,
        };

        if (i >= CONFIRMED_COUNT) {
            await bookingCollection.insertOne(booking);
            pending++;
            continue;
        }

        // CONFIRMED: payment + guarded seat increment + booking, atomically.
        const paidAt = new Date(createdAt.getTime() + randInt(1, 15) * 60_000);
        const amount = { amountMinor: train.fare.amountMinor * quantity, currency: "BDT" as const };
        const session = client.startSession();
        try {
            await session.withTransaction(async () => {
                const inc = await trainCollection.updateOne(
                    { _id: train._id, $expr: { $lte: [{ $add: ["$confirmedCount", quantity] }, "$capacity"] } },
                    { $inc: { confirmedCount: quantity }, $set: { updatedAt: paidAt.toISOString() } },
                    { session }
                );
                if (inc.modifiedCount !== 1) throw new Error("CAPACITY");

                const payment: Payment = {
                    _id: new ObjectId(),
                    bookingId: booking._id,
                    provider: "SSLCOMMERZ",
                    providerTransactionId: booking.providerTransactionId,
                    providerValidationId: `VAL-SEED-${randomUUID().slice(0, 8).toUpperCase()}`,
                    status: "SUCCEEDED",
                    amount,
                    receivedAt: paidAt,
                    createdAt: paidAt,
                    updatedAt: paidAt,
                };
                await paymentsCollection.insertOne(payment, { session });
                await bookingCollection.insertOne(
                    {
                        ...booking,
                        status: "CONFIRMED",
                        totalPaid: amount,
                        paymentSucceededAt: paidAt,
                        confirmedAt: paidAt,
                        updatedAt: paidAt,
                    },
                    { session }
                );
            });
            confirmed++;
        } catch (err) {
            if (err instanceof Error && err.message === "CAPACITY") {
                skipped++;
                i--; // retry with another train
            } else {
                throw err;
            }
        } finally {
            await session.endSession();
        }
        if (skipped > 50) throw new Error("Too many full trains; aborting.");
    }

    console.log(`Seeded ${pending + confirmed} bookings: ${confirmed} CONFIRMED (with payments), ${pending} PENDING_PAYMENT.`);
}

main()
    .catch((err) => {
        console.error(err);
        process.exitCode = 1;
    })
    .finally(() => client.close());
