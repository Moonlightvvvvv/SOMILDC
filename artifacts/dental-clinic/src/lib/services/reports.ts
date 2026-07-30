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
  const storageRef = ref(
    storage,
    `reports/${patientId}/${Date.now()}_${file.name}`
  );
  await uploadBytes(storageRef, file);
  const fileUrl = await getDownloadURL(storageRef);

  const data: Omit<Report, "id"> = {
    patientId,
    patientName,
    type,
    fileName: file.name,
    fileUrl,
    fileSize: file.size,
    notes,
    uploadedAt: serverTimestamp() as any,
  };

  const docRef = await addDoc(collection(db, COL), data);
  return { id: docRef.id, ...data };
}

export async function getPatientReports(patientId: string): Promise<Report[]> {
  const q = query(
    collection(db, COL),
    where("patientId", "==", patientId),
    orderBy("uploadedAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Report));
}

export async function getAllReports(): Promise<Report[]> {
  const q = query(collection(db, COL), orderBy("uploadedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Report));
}

export async function deleteReport(
  id: string,
  fileUrl: string
): Promise<void> {
  await deleteDoc(doc(db, COL, id));
  try {
    const storageRef = ref(storage, fileUrl);
    await deleteObject(storageRef);
  } catch {
    // File may not exist in storage
  }
}
