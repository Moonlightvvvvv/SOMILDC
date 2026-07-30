import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { DailyUpdate } from "@/types";

const COL = "dailyUpdates";

export async function addDailyUpdate(
  data: Omit<DailyUpdate, "id" | "createdAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getDailyUpdates(): Promise<DailyUpdate[]> {
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as DailyUpdate));
}

export async function deleteDailyUpdate(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
