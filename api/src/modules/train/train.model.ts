import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Money {
    amountMinor: number;
    currency: "BDT";
}

export interface Train {
    _id: string;
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    timezone: "Asia/Dhaka";
    fare: Money;
    capacity: 100;
    confirmedCount: number;
    createdAt: string;
    updatedAt: string;
}

export const trainCollection = db.collection<Train>("trains");