import {
  collection,
  addDoc,
  getDocs,
  doc,
  deleteDoc,
  query,
  orderBy,
  where,
  serverTimestamp,
} from "firebase/firestore";
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { db, storage } from "@/lib/firebase";
import type { GalleryItem } from "@/types";

const COL = "gallery";

export async function uploadGalleryItem(
  file: File,
  title: string,
  category: GalleryItem["category"],
  caption?: string
): Promise<GalleryItem> {
  const storageRef = ref(
    storage,
    `gallery/${category}/${Date.now()}_${file.name}`
  );
  await uploadBytes(storageRef, file);
  const imageUrl = await getDownloadURL(storageRef);

  const data: Omit<GalleryItem, "id"> = {
    title,
    category,
    imageUrl,
    caption,
    uploadedAt: serverTimestamp() as any,
  };

  const docRef = await addDoc(collection(db, COL), data);
  return { id: docRef.id, ...data };
}

export async function getGalleryItems(
  category?: GalleryItem["category"]
): Promise<GalleryItem[]> {
  const q = category
    ? query(collection(db, COL), where("category", "==", category), orderBy("uploadedAt", "desc"))
    : query(collection(db, COL), orderBy("uploadedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as GalleryItem));
}

export async function deleteGalleryItem(
  id: string,
  imageUrl: string
): Promise<void> {
  await deleteDoc(doc(db, COL, id));
  try {
    const storageRef = ref(storage, imageUrl);
    await deleteObject(storageRef);
  } catch {
    // ignore if file not found
  }
}
