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
import type { Doctor } from "@/types";

const COL = "doctors";

export async function addDoctor(
  data: Omit<Doctor, "id" | "createdAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    isActive: data.isActive ?? true,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getDoctors(): Promise<Doctor[]> {
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Doctor));
}

export async function getDoctor(id: string): Promise<Doctor | null> {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Doctor;
}

export async function updateDoctor(id: string, data: Partial<Doctor>): Promise<void> {
  await updateDoc(doc(db, COL, id), data);
}

export async function deleteDoctor(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
