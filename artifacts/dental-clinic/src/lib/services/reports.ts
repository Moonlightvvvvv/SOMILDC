import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import type { Report } from "@/types";

const COL = "reports";

export async function uploadReport(
  patientId: string,
  patientName: string,
  file: File,
  type: Report["type"],
  notes?: string
): Promise<Report> {
  // Store the storage path so we can delete the file later
  const storagePath = `reports/${patientId}/${Date.now()}_${file.name}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file);
  const fileUrl = await getDownloadURL(storageRef);

  const data: Omit<Report, "id"> = {
    patientId,
    patientName,
    type,
    fileName: file.name,
    fileUrl,
    storagePath,
    fileSize: file.size,
    notes,
    uploadedAt: serverTimestamp() as any,
  };

  const docRef = await addDoc(collection(db, COL), data);
  return { id: docRef.id, ...data };
}

export async function getPatientReports(patientId: string): Promise<Report[]> {
  // Avoid composite index: use only where, sort client-side
  const q = query(collection(db, COL), where("patientId", "==", patientId));
  const snap = await getDocs(q);
  const reports = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Report));
  reports.sort((a, b) => {
    const aTime = (a.uploadedAt as any)?.seconds ?? 0;
    const bTime = (b.uploadedAt as any)?.seconds ?? 0;
    return bTime - aTime;
  });
  return reports;
}

export async function getAllReports(): Promise<Report[]> {
  const q = query(collection(db, COL), orderBy("uploadedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Report));
}

export async function deleteReport(
  id: string,
  storagePath?: string
): Promise<void> {
  await deleteDoc(doc(db, COL, id));
  if (storagePath) {
    try {
      const storageRef = ref(storage, storagePath);
      await deleteObject(storageRef);
    } catch {
      // File may already be gone
    }
  }
}
