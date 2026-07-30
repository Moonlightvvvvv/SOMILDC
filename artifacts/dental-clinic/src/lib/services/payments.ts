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
  const q = branchId
    ? query(collection(db, COL), where("branchId", "==", branchId), orderBy("createdAt", "desc"))
    : query(collection(db, COL), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
}

export async function getPatientPayments(patientId: string): Promise<Payment[]> {
  const q = query(
    collection(db, COL),
    where("patientId", "==", patientId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Payment));
}

export async function updatePayment(id: string, data: Partial<Payment>): Promise<void> {
  await updateDoc(doc(db, COL, id), data);
}

export async function deletePayment(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
