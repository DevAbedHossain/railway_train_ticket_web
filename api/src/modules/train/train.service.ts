import { ObjectId } from "mongodb";
import { trainCollection, type Money, type Train } from "./train.model.ts";
import {
    failure,
    validationError,
    type ServiceIssue,
    type ServiceResult,
} from "../platform/result.ts";
import type { AuthUser } from "../identity/auth.guard.ts";

/** Fields a client may send — mirrors Create/UpdateTrainRequest. */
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
const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

const MAX_STATION_LENGTH = 100;

/**
 * GET /api/v1/trains — catalog list with optional route filter (FR-005/006).
 *
 * - No filter: the whole catalog (used by the staff dashboard list).
 * - `origin` / `destination`: exact equality, served by the approved
 *   `{ origin, destination, departureTime }` index and ordered by departure
 *   time (default sort `departureTime:asc`, API_DESIGN 5.5).
 * - `departureDate` is accepted but not applied: trains have no service date
 *   yet (DAMB-001 / AMB-004).
 */
const searchTrains = async (query: Record<string, unknown>): Promise<ServiceResult<Train[]>> => {
    const issues: ServiceIssue[] = [];
    const filter: { origin?: string; destination?: string } = {};

    for (const field of ["origin", "destination"] as const) {
        const value = query[field];
        if (value === undefined) continue;
        if (typeof value !== "string" || value.trim() === "" || value.length > MAX_STATION_LENGTH) {
            issues.push({
                path: field,
                code: "INVALID_FIELD",
                message: `${field} must be a non-empty string of at most ${MAX_STATION_LENGTH} characters.`,
            });
            continue;
        }
        filter[field] = value.trim();
    }

    if (issues.length > 0) return validationError("Request validation failed.", issues);

    const isFiltered = Object.keys(filter).length > 0;
    const cursor = trainCollection.find(filter);
    const trains = await (isFiltered ? cursor.sort({ departureTime: 1 }) : cursor).toArray();

    return { ok: true, data: trains };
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
    capacity: number;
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

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim() !== "";
}

function validateFare(fare: unknown, issues: ServiceIssue[]): Money | null {
    if (!isRecord(fare)) {
        issues.push({ path: "fare", code: "INVALID_FIELD", message: "fare must be an object with amountMinor and currency." });
        return null;
    }

    const unknownKeys = Object.keys(fare).filter((key) => key !== "amountMinor" && key !== "currency");
    for (const key of unknownKeys) {
        issues.push({ path: `fare.${key}`, code: "UNKNOWN_FIELD", message: "Unknown field; bodies are strict." });
    }

    if (fare.currency !== "BDT") {
        issues.push({ path: "fare.currency", code: "INVALID_CURRENCY", message: 'fare.currency must be "BDT".' });
    }

    const amountMinor = fare.amountMinor;
    if (typeof amountMinor !== "number" || !Number.isInteger(amountMinor) || amountMinor < 0) {
        issues.push({ path: "fare.amountMinor", code: "INVALID_AMOUNT", message: "fare.amountMinor must be a non-negative integer in paisa." });
        return null;
    }

    if (unknownKeys.length > 0 || fare.currency !== "BDT") return null;

    return { amountMinor, currency: "BDT" };
}

/** 403 when a body carries a server-owned field (AC-UC-011-03, PERM-008). */
function serverOwnedFieldError(record: Record<string, unknown>): ServiceResult<never> | null {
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
    return null;
}

type TrainFieldValues = Partial<{
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    fare: Money;
}>;

/**
 * Field validation shared by create (all fields required) and update
 * (partial; at least one allowed field, openapi UpdateTrainRequest).
 * Unknown fields are always rejected so clients cannot mass-assign.
 */
function validateFields(
    record: Record<string, unknown>,
    mode: "create" | "update"
): { issues: ServiceIssue[]; values: TrainFieldValues } {
    const issues: ServiceIssue[] = [];
    const values: TrainFieldValues = {};

    if (mode === "update") {
        const hasAllowedField = Object.keys(record).some((key) =>
            (ALLOWED_FIELDS as readonly string[]).includes(key)
        );
        if (!hasAllowedField) {
            issues.push({
                path: "",
                code: "REQUIRED",
                message: `At least one allowed field is required: ${ALLOWED_FIELDS.join(", ")}.`,
            });
        }
    }

    for (const key of Object.keys(record)) {
        if (!(ALLOWED_FIELDS as readonly string[]).includes(key)) {
            issues.push({ path: key, code: "UNKNOWN_FIELD", message: "Unknown field; bodies are strict." });
        }
    }

    for (const field of ["name", "number", "origin", "destination"] as const) {
        const present = field in record;
        if (!present && mode === "update") continue;
        if (!isNonEmptyString(record[field])) {
            issues.push({ path: field, code: present ? "INVALID_FIELD" : "REQUIRED", message: `${field} is required.` });
        } else {
            values[field] = String(record[field]).trim();
        }
    }

    for (const field of ["departureTime", "arrivalTime"] as const) {
        const present = field in record;
        if (!present && mode === "update") continue;
        const value = record[field];
        if (typeof value !== "string" || !TIME_PATTERN.test(value)) {
            issues.push({ path: field, code: "INVALID_TIME", message: `${field} must be a local 24-hour time as HH:MM.` });
        } else {
            values[field] = value;
        }
    }

    if ("fare" in record || mode === "create") {
        const fare = validateFare(record.fare, issues);
        if (fare !== null) values.fare = fare;
    }

    return { issues, values };
}

/** Path-id validation: 400 INVALID_REQUEST for a malformed id (API_DESIGN 5.3). */
function parseTrainId(trainId: unknown): ObjectId | ServiceResult<never> {
    if (typeof trainId !== "string" || !OBJECT_ID_PATTERN.test(trainId)) {
        return failure(400, "INVALID_REQUEST", "Request validation failed.", [
            { path: "trainId", code: "INVALID_ID", message: "trainId must be a 24-character hex id." },
        ]);
    }
    return new ObjectId(trainId);
}

/**
 * Ownership scope for staff train management (product rule: an Operator may
 * add/edit/delete/read only the trains they created; Admin may manage all).
 * NOTE: the owner scoping is a product instruction beyond the approved
 * openapi contract, which does not restrict PATCH /trains by creator.
 */
function mayManage(train: Train, actor: AuthUser): boolean {
    return actor.role === "ADMIN" || train.createdBy === actor.userId;
}

const NOT_FOUND = () => failure(404, "NOT_FOUND", "Train not found.");

/**
 * UC-011 — Operator/Admin create a train.
 *
 * The creator identity comes from the authenticated session attached by the
 * route guard; it is persisted with the train so edits/deletes can be scoped
 * to the train's owner.
 */
export async function createTrain(
    body: unknown,
    creator: AuthUser
): Promise<ServiceResult<{ train: TrainDetail }>> {
    if (!isRecord(body)) {
        return validationError("Request validation failed.", [
            { path: "", code: "INVALID_BODY", message: "Body must be a JSON object." },
        ]);
    }

    const capacityError = serverOwnedFieldError(body);
    if (capacityError) return capacityError;

    const { issues, values } = validateFields(body, "create");
    if (issues.length > 0) {
        return validationError("Request validation failed.", issues);
    }

    const now = new Date().toISOString();
    const train: Train = {
        _id: new ObjectId(),
        name: values.name!,
        number: values.number!,
        origin: values.origin!,
        destination: values.destination!,
        departureTime: values.departureTime!,
        arrivalTime: values.arrivalTime!,
        timezone: "Asia/Dhaka",
        fare: values.fare!,
        capacity: 100,
        confirmedCount: 0,
        createdBy: creator.userId,
        createdByName: creator.name,
        createdByEmail: creator.email,
        createdAt: now,
        updatedAt: now,
    };

    await trainCollection.insertOne(train);

    return { ok: true, data: { train: toDetail(train) } };
}

/** Read one train (approved GET /api/v1/trains/{trainId}, openapi getTrain). */
export async function getTrain(
    trainId: unknown
): Promise<ServiceResult<{ train: TrainDetail }>> {
    const id = parseTrainId(trainId);
    if (!(id instanceof ObjectId)) return id;

    const train = await trainCollection.findOne({ _id: id });
    if (train === null) return NOT_FOUND();

    return { ok: true, data: { train: toDetail(train) } };
}

/**
 * UC-011 / PERM-007 — update schedule fields and fare only (openapi
 * updateTrain, AC-UC-011-02). Capacity stays 100; confirmed bookings are not
 * affected because they store their own paid amount (API_DESIGN section 6.3).
 */
export async function updateTrain(
    trainId: unknown,
    body: unknown,
    actor: AuthUser
): Promise<ServiceResult<{ train: TrainDetail }>> {
    const id = parseTrainId(trainId);
    if (!(id instanceof ObjectId)) return id;

    if (!isRecord(body)) {
        return validationError("Request validation failed.", [
            { path: "", code: "INVALID_BODY", message: "Body must be a JSON object." },
        ]);
    }

    const capacityError = serverOwnedFieldError(body);
    if (capacityError) return capacityError;

    const train = await trainCollection.findOne({ _id: id });
    if (train === null) return NOT_FOUND();

    if (!mayManage(train, actor)) {
        return failure(403, "FORBIDDEN", "You may only update trains you created.");
    }

    const { issues, values } = validateFields(body, "update");
    if (issues.length > 0) {
        return validationError("Request validation failed.", issues);
    }

    const updatedAt = new Date().toISOString();
    await trainCollection.updateOne({ _id: id }, { $set: { ...values, updatedAt } });

    return { ok: true, data: { train: toDetail({ ...train, ...values, updatedAt }) } };
}

/**
 * Delete a train.
 *
 * NOTE: not in the approved spec (openapi.yaml defines no delete operation)
 * — implemented on explicit product instruction, alongside the owner scope.
 * A train with confirmed tickets cannot be deleted (409), so confirmed
 * bookings are never orphaned.
 */
export async function deleteTrain(
    trainId: unknown,
    actor: AuthUser
): Promise<ServiceResult<{ trainId: string }>> {
    const id = parseTrainId(trainId);
    if (!(id instanceof ObjectId)) return id;

    const train = await trainCollection.findOne({ _id: id });
    if (train === null) return NOT_FOUND();

    if (!mayManage(train, actor)) {
        return failure(403, "FORBIDDEN", "You may only delete trains you created.");
    }

    if (train.confirmedCount > 0) {
        return failure(
            409,
            "TRAIN_HAS_CONFIRMED_TICKETS",
            `Train cannot be deleted: ${train.confirmedCount} confirmed ticket(s) exist.`
        );
    }

    // Guard in the filter: a payment confirming between the read and the
    // delete makes this match nothing instead of orphaning a confirmed booking.
    const deleted = await trainCollection.deleteOne({ _id: id, confirmedCount: 0 });
    if (deleted.deletedCount !== 1) {
        return failure(409, "TRAIN_HAS_CONFIRMED_TICKETS", "Train cannot be deleted: confirmed ticket(s) exist.");
    }

    return { ok: true, data: { trainId: String(id) } };
}

export default {
    searchTrains,
    createTrain,
    getTrain,
    updateTrain,
    deleteTrain,
};
