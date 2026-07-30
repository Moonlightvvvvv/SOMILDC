import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Payment } from "@/types";

const COL = "payments";

function generateInvoiceNumber(): string {
  const now = new Date();
  return `SDC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
}

export async function addPayment(
  data: Omit<Payment, "id" | "createdAt" | "invoiceNumber"> & { invoiceNumber?: string }
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    invoiceNumber: data.invoiceNumber ?? generateInvoiceNumber(),
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getPayments(branchId?: string): Promise<Payment[]> {
  // Avoid composite index: fetch all ordered, filter client-side
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
  return branchId ? all.filter((p) => p.branchId === branchId) : all;
}

export async function getPatientPayments(patientId: string): Promise<Payment[]> {
  // Avoid composite index: use only where, sort client-side
  const q = query(collection(db, COL), where("patientId", "==", patientId));
  const snap = await getDocs(q);
  const payments = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
  payments.sort((a, b) => {
    const aTime = (a.createdAt as any)?.seconds ?? 0;
    const bTime = (b.createdAt as any)?.seconds ?? 0;
    return bTime - aTime;
  });
  return payments;
}

export async function updatePayment(id: string, data: Partial<Payment>): Promise<void> {
  await updateDoc(doc(db, COL, id), data);
}

export async function deletePayment(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
