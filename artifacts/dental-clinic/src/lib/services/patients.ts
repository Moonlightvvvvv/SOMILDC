import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Patient } from "@/types";

const COL = "patients";

export async function addPatient(
  data: Omit<Patient, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getPatients(branchId?: string): Promise<Patient[]> {
  // Avoid composite index: fetch all ordered, filter client-side
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Patient));
  return branchId ? all.filter((p) => p.branchId === branchId) : all;
}

export async function getPatient(id: string): Promise<Patient | null> {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Patient;
}

export async function updatePatient(
  id: string,
  data: Partial<Patient>
): Promise<void> {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deletePatient(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}

export async function searchPatients(term: string): Promise<Patient[]> {
  const all = await getPatients();
  const lower = term.toLowerCase();
  return all.filter(
    (p) =>
      p.name.toLowerCase().includes(lower) ||
      p.mobile.includes(term) ||
      (p.email ?? "").toLowerCase().includes(lower)
  );
}
