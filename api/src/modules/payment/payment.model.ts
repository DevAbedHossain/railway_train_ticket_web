import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Money {
    amountMinor: number;
    currency: "BDT";
}

export type PaymentProvider = "SSLCOMMERZ";

export type PaymentStatus = "SUCCEEDED";

export interface Payment {
    _id: ObjectId;
    bookingId: ObjectId;
    provider: PaymentProvider;
    providerTransactionId: string;
    providerValidationId: string | null;
    status: PaymentStatus;
    amount: Money;
    receivedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}


export const paymentsCollection = db.collection<Payment>("payments");