import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Branch } from "@/types";

const COL = "branches";

/** Seeds two default branches if the collection is empty */
export async function seedDefaultBranches(): Promise<void> {
  const snap = await getDocs(collection(db, COL));
  if (snap.size > 0) return;

  const defaults: Omit<Branch, "id">[] = [
    {
      name: "Main Clinic",
      address:
        "Chawl bazar ward, Jai Ambika nagar, near Rolex hotel, Halav Pool, Kunchi kurway, Mumbai, Maharashtra 400070",
      phone: "+91 8591434914",
      email: "somilg449@gmail.com",
      timing: "Mon - Sat: 6:30 PM - 10:00 PM | Sunday: Closed",
      isActive: true,
    },
    {
      name: "Chamber",
      address: "Address to be updated",
      phone: "+91 8591434914",
      email: "somilg449@gmail.com",
      timing: "By Appointment Only",
      isActive: true,
    },
  ];

  for (const branch of defaults) {
    await addDoc(collection(db, COL), { ...branch });
  }
}

export async function getBranches(): Promise<Branch[]> {
  const snap = await getDocs(collection(db, COL));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Branch));
}

export async function addBranch(data: Omit<Branch, "id">): Promise<string> {
  const ref = await addDoc(collection(db, COL), data);
  return ref.id;
}

export async function updateBranch(id: string, data: Partial<Branch>): Promise<void> {
  await updateDoc(doc(db, COL, id), data);
}

export async function deleteBranch(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
