import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";

export interface Money {
    amountMinor: number;
    currency: "BDT";
}

/**
 * `createdBy` and the two snapshots record who created the train, so the
 * future per-Owner CRUD scope ("an Operator may only add/edit/delete/read the
 * trains they created") can be enforced from the stored record alone.
 *
 * NOTE: these three fields extend the approved `trains` schema
 * (COLLECTION_SCHEMAS.md section 3.1, which lists no creator field); the doc
 * needs a matching update.
 */
export interface TrainCreator {
    /** Better Auth user id of the authenticated Operator/Admin session. */
    createdBy: string;
    /** Display snapshot; the account can be renamed later. */
    createdByName: string;
    createdByEmail: string;
}

export interface Train extends TrainCreator {
    _id: ObjectId;
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    timezone: "Asia/Dhaka";
    fare: Money;
    /** New trains are created at 100 (AC-UC-011-01); existing data may differ. */
    capacity: number;
    confirmedCount: number;
    createdAt: string;
    updatedAt: string;
}

export const trainCollection = db.collection<Train>("trains");
