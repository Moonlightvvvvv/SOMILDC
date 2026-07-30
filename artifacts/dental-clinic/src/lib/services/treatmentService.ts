import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { TreatmentRecord } from "@/types";

const COL = "treatmentRecords";

export async function addTreatmentRecord(
  data: Omit<TreatmentRecord, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    remainingAmount: data.totalCost - data.paidAmount,
    status: data.status ?? "active",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getTreatmentRecords(
  patientId?: string,
  branchId?: string
): Promise<TreatmentRecord[]> {
  // Avoid composite index: when filtering by a field, skip orderBy and sort client-side
  let records: TreatmentRecord[];

  if (patientId) {
    const q = query(collection(db, COL), where("patientId", "==", patientId));
    const snap = await getDocs(q);
    records = snap.docs.map((d) => ({ id: d.id, ...d.data() } as TreatmentRecord));
  } else {
    const q = query(collection(db, COL), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    records = snap.docs.map((d) => ({ id: d.id, ...d.data() } as TreatmentRecord));
    if (branchId) records = records.filter((r) => r.branchId === branchId);
    return records;
  }

  // Sort client-side
  records.sort((a, b) => {
    const aTime = (a.createdAt as any)?.seconds ?? 0;
    const bTime = (b.createdAt as any)?.seconds ?? 0;
    return bTime - aTime;
  });
  return records;
}

export async function getTreatmentRecord(id: string): Promise<TreatmentRecord | null> {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as TreatmentRecord;
}

export async function updateTreatmentRecord(
  id: string,
  data: Partial<TreatmentRecord>
): Promise<void> {
  const updates: Partial<TreatmentRecord> & Record<string, unknown> = {
    ...data,
    updatedAt: serverTimestamp(),
  };
  if (data.totalCost !== undefined || data.paidAmount !== undefined) {
    const existing = await getTreatmentRecord(id);
    const total = data.totalCost ?? existing?.totalCost ?? 0;
    const paid = data.paidAmount ?? existing?.paidAmount ?? 0;
    updates.remainingAmount = total - paid;
  }
  await updateDoc(doc(db, COL, id), updates);
}

export async function deleteTreatmentRecord(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
