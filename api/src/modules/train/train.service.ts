import { ObjectId } from "mongodb";
import { trainCollection, type Money, type Train } from "./train.model.ts";
import {
    failure,
    validationError,
    type ServiceIssue,
    type ServiceResult,
} from "../platform/result.ts";
import type { AuthUser } from "../identity/auth.guard.ts";

/** Fields a client may send on create — mirrors CreateTrainRequest. */
const ALLOWED_FIELDS = [
    "name",
    "number",
    "origin",
    "destination",
    "departureTime",
    "arrivalTime",
    "fare",
] as const;

/**
 * Server-owned fields. Present in a body means the client tried to write them:
 * capacity is rejected with the dedicated code, confirmedCount likewise
 * (API_DESIGN.md sections 6.2, CON-001, AC-UC-011-03).
 */
const SERVER_OWNED_FIELDS = ["capacity", "confirmedCount"] as const;

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const loadAllTrains = async (): Promise<Train[]> => {
    return trainCollection.find().toArray();
};

/** Response projection for a train detail (openapi TrainDetail). */
export type TrainDetail = {
    id: string;
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    fare: Money;
    capacity: 100;
    remainingSeats: number;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    createdByName: string;
    createdByEmail: string;
};

function toDetail(train: Train): TrainDetail {
    return {
        id: String(train._id),
        name: train.name,
        number: train.number,
        origin: train.origin,
        destination: train.destination,
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
        fare: train.fare,
        capacity: train.capacity,
        remainingSeats: Math.max(0, train.capacity - train.confirmedCount),
        createdAt: train.createdAt,
        updatedAt: train.updatedAt,
        createdBy: train.createdBy,
        createdByName: train.createdByName,
        createdByEmail: train.createdByEmail,
    };
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim() !== "";
}

function validateFare(fare: unknown, issues: ServiceIssue[]): Money | null {
    if (typeof fare !== "object" || fare === null || Array.isArray(fare)) {
        issues.push({ path: "fare", code: "INVALID_FIELD", message: "fare must be an object with amountMinor and currency." });
        return null;
    }

    const record = fare as Record<string, unknown>;
    const unknownKeys = Object.keys(record).filter((key) => key !== "amountMinor" && key !== "currency");
    for (const key of unknownKeys) {
        issues.push({ path: `fare.${key}`, code: "UNKNOWN_FIELD", message: "Unknown field; bodies are strict." });
    }

    if (record.currency !== "BDT") {
        issues.push({ path: "fare.currency", code: "INVALID_CURRENCY", message: 'fare.currency must be "BDT".' });
    }

    const amountMinor = record.amountMinor;
    if (typeof amountMinor !== "number" || !Number.isInteger(amountMinor) || amountMinor < 0) {
        issues.push({ path: "fare.amountMinor", code: "INVALID_AMOUNT", message: "fare.amountMinor must be a non-negative integer in paisa." });
        return null;
    }

    if (unknownKeys.length > 0 || record.currency !== "BDT") return null;

    return { amountMinor, currency: "BDT" };
}

/**
 * UC-011 — Operator/Admin create a train.
 *
 * The creator identity comes from the authenticated session attached by the
 * route guard; it is persisted with the train so future edits/deletes can be
 * scoped to the train's owner.
 */
export async function createTrain(
    body: unknown,
    creator: AuthUser
): Promise<ServiceResult<{ train: TrainDetail }>> {
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
        return validationError("Request validation failed.", [
            { path: "", code: "INVALID_BODY", message: "Body must be a JSON object." },
        ]);
    }

    const record = body as Record<string, unknown>;
    const issues: ServiceIssue[] = [];

    for (const field of SERVER_OWNED_FIELDS) {
        if (field in record) {
            return failure(
                403,
                "CAPACITY_CHANGE_FORBIDDEN",
                "capacity and confirmedCount are server-owned; capacity is fixed at 100.",
                [{ path: field, code: "SERVER_OWNED_FIELD", message: `${field} may not be supplied by any role.` }]
            );
        }
    }

    for (const key of Object.keys(record)) {
        if (!(ALLOWED_FIELDS as readonly string[]).includes(key)) {
            issues.push({ path: key, code: "UNKNOWN_FIELD", message: "Unknown field; bodies are strict." });
        }
    }

    for (const field of ["name", "number", "origin", "destination"] as const) {
        if (!isNonEmptyString(record[field])) {
            issues.push({ path: field, code: "REQUIRED", message: `${field} is required.` });
        }
    }

    for (const field of ["departureTime", "arrivalTime"] as const) {
        const value = record[field];
        if (typeof value !== "string" || !TIME_PATTERN.test(value)) {
            issues.push({ path: field, code: "INVALID_TIME", message: `${field} must be a local 24-hour time as HH:MM.` });
        }
    }

    const fare = validateFare(record.fare, issues);

    if (issues.length > 0 || fare === null) {
        return validationError("Request validation failed.", issues);
    }

    const now = new Date().toISOString();
    const train: Train = {
        _id: new ObjectId(),
        name: String(record.name).trim(),
        number: String(record.number).trim(),
        origin: String(record.origin).trim(),
        destination: String(record.destination).trim(),
        departureTime: record.departureTime as string,
        arrivalTime: record.arrivalTime as string,
        timezone: "Asia/Dhaka",
        fare,
        capacity: 100,
        confirmedCount: 0,
        createdBy: creator.userId,
        createdByName: creator.name,
        createdByEmail: creator.email,
        createdAt: now,
        updatedAt: now,
    };

    await trainCollection.insertOne(train);

    return {
        ok: true,
        data: { train: toDetail(train) },
    };
}

export default {
    loadAllTrains,
    createTrain,
};
