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
import type { Review } from "@/types";

const COL = "reviews";

export async function addReview(
  data: Omit<Review, "id" | "createdAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    isVisible: data.isVisible ?? true,
    source: data.source ?? "manual",
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getReviews(): Promise<Review[]> {
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review));
}

export async function getVisibleReviews(): Promise<Review[]> {
  const q = query(
    collection(db, COL),
    where("isVisible", "==", true),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review));
}

export async function updateReview(
  id: string,
  data: Partial<Review>
): Promise<void> {
  await updateDoc(doc(db, COL, id), data);
}

export async function deleteReview(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
