import { ObjectId, type ObjectId as ObjectIdType } from "mongodb";
import { db } from "../../config/db.ts";

/**
 * Read/write access to the Better Auth `user` collection.
 *
 * The collection is adapter-owned (COLLECTION_SCHEMAS.md, DB-002); only the
 * server-owned `role` field and `updatedAt` are written here. MongoDB access
 * stays in repositories (SYSTEM_ARCHITECTURE.md layering).
 */
const USER_COLLECTION = "user";

type UserDocument = {
    _id: ObjectIdType | string;
    name?: string | null;
    email?: string;
    role?: string;
    createdAt?: Date;
    updatedAt?: Date;
};

/** Response shape of the approved `AdminUserResponse` schema. */
export type UserSummary = {
    id: string;
    name: string;
    email: string;
    role: string;
};

function toUserSummary(doc: UserDocument): UserSummary {
    return {
        // The adapter stores _id as an ObjectId; the wire format is its hex string.
        id: String(doc._id),
        name: typeof doc.name === "string" ? doc.name : "",
        email: typeof doc.email === "string" ? doc.email : "",
        role: typeof doc.role === "string" ? doc.role : "",
    };
}

export async function listUsers(options: {
    skip: number;
    limit: number;
}): Promise<{ users: UserSummary[]; totalItems: number }> {
    const collection = db.collection<UserDocument>(USER_COLLECTION);
    const [docs, totalItems] = await Promise.all([
        collection
            .find({}, { projection: { name: 1, email: 1, role: 1, createdAt: 1 } })
            .sort({ createdAt: -1 })
            .skip(options.skip)
            .limit(options.limit)
            .toArray(),
        collection.countDocuments({}),
    ]);

    return { users: docs.map(toUserSummary), totalItems };
}

/**
 * Sets the server-owned role in a single atomic document update.
 * Better Auth rejects `input: false` fields on its own update API, so the
 * role mutation goes straight to the adapter-owned collection.
 */
export async function updateUserRole(
    userId: string,
    role: string
): Promise<UserSummary | null> {
    // The adapter stores _id as an ObjectId, so a hex id must be converted
    // before it can match a document.
    const _id = ObjectId.isValid(userId) ? new ObjectId(userId) : userId;

    const doc = await db
        .collection<UserDocument>(USER_COLLECTION)
        .findOneAndUpdate(
            { _id },
            { $set: { role, updatedAt: new Date() } },
            { returnDocument: "after" }
        );

    return doc ? toUserSummary(doc) : null;
}
