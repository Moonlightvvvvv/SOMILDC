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
  let q;
  if (patientId) {
    q = query(collection(db, COL), where("patientId", "==", patientId), orderBy("createdAt", "desc"));
  } else if (branchId) {
    q = query(collection(db, COL), where("branchId", "==", branchId), orderBy("createdAt", "desc"));
  } else {
    q = query(collection(db, COL), orderBy("createdAt", "desc"));
  }
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as TreatmentRecord));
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
