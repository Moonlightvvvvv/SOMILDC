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
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Appointment, AppointmentStatus } from "@/types";

const COL = "appointments";

/** Returns today's date in local time as YYYY-MM-DD */
function getLocalToday(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export async function addAppointment(
  data: Omit<Appointment, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data,
    status: data.status ?? "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function getAppointments(branchId?: string): Promise<Appointment[]> {
  // Use only orderBy (no compound where+orderBy) to avoid composite index requirement.
  // Filter by branchId client-side when needed.
  const q = query(collection(db, COL), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Appointment));
  return branchId ? all.filter((a) => a.branchId === branchId) : all;
}

export async function getTodaysAppointments(branchId?: string): Promise<Appointment[]> {
  const today = getLocalToday();
  // Query by date only (no orderBy on different field)
  const q = query(collection(db, COL), where("date", "==", today));
  const snap = await getDocs(q);
  const all = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Appointment));
  return branchId ? all.filter((a) => a.branchId === branchId) : all;
}

export async function getAppointment(id: string): Promise<Appointment | null> {
  const snap = await getDoc(doc(db, COL, id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Appointment;
}

export async function updateAppointmentStatus(
  id: string,
  status: AppointmentStatus,
  extra?: Partial<Appointment>
): Promise<void> {
  await updateDoc(doc(db, COL, id), {
    status,
    ...extra,
    updatedAt: serverTimestamp(),
  });
}

export async function updateAppointment(
  id: string,
  data: Partial<Appointment>
): Promise<void> {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteAppointment(id: string): Promise<void> {
  await deleteDoc(doc(db, COL, id));
}
