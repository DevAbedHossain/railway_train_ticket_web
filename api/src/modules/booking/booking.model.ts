import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Money {
    amountMinor: number;
    currency: "BDT";
}

/** COLLECTION_SCHEMAS.md 3.2 — `PENDING_PAYMENT` is the unpaid state. */
export type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "PAID_UNCONFIRMED";

export interface Ticket {
    passengerName: string;
}

export interface Booking {
    _id: ObjectId;
    /** Better Auth user id (string) taken from the session, never the body. */
    userId: string;
    trainId: ObjectId;
    /** Server-generated opaque `tran_id` for SSLCommerz; not a payment record. */
    providerTransactionId: string;
    status: BookingStatus;
    quantity: number;
    tickets: Ticket[];
    totalPaid: Money | null;
    bookingReference: string | null;
    paymentSucceededAt: Date | null;
    confirmedAt: Date | null;
    refundNotice: { code: "REFUND_48H"; shownAt: Date } | null;
    createdAt: Date;
    updatedAt: Date;
}

export const bookingCollection = db.collection<Booking>("bookings");
