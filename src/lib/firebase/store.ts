import "server-only";
import { FieldValue, Timestamp, type DocumentData, type Query } from "firebase-admin/firestore";
import { getFirebaseAdminDb } from "@/lib/firebase/admin";

export const db = () => getFirebaseAdminDb();
export const now = () => Timestamp.now();
export const iso = (value: unknown): string => value instanceof Timestamp ? value.toDate().toISOString() : value instanceof Date ? value.toISOString() : typeof value === "string" ? value : new Date().toISOString();
export const plain = (value: DocumentData) => JSON.parse(JSON.stringify(value, (_key, item) => item instanceof Timestamp ? item.toDate().toISOString() : item) || "{}") as Record<string, unknown>;
export const idDoc = <T extends DocumentData>(id: string, data: T) => ({ id, ...plain(data) });
export const serverTimestamp = FieldValue.serverTimestamp;
export async function listDocs<T extends DocumentData>(query: Query<T>) {
  const snap = await query.get();
  return snap.docs.map(d => idDoc(d.id, d.data()));
}
export function asDate(value: unknown) {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  if (typeof value === "string") return new Date(value);
  return new Date();
}
