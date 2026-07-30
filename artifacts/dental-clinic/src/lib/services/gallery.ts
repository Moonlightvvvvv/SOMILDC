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
  // Store the storage path so we can delete the file later
  const storagePath = `gallery/${category}/${Date.now()}_${file.name}`;
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, file);
  const imageUrl = await getDownloadURL(storageRef);

  const data: Omit<GalleryItem, "id"> = {
    title,
    category,
    imageUrl,
    storagePath,
    caption,
    uploadedAt: serverTimestamp() as any,
  };

  const docRef = await addDoc(collection(db, COL), data);
  return { id: docRef.id, ...data };
}

export async function getGalleryItems(
  category?: GalleryItem["category"]
): Promise<GalleryItem[]> {
  // Avoid composite index requirement by not combining where + orderBy
  const q = category
    ? query(collection(db, COL), where("category", "==", category))
    : query(collection(db, COL), orderBy("uploadedAt", "desc"));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() } as GalleryItem));
  // Sort client-side when filtering by category (avoids composite index)
  if (category) {
    items.sort((a, b) => {
      const aTime = (a.uploadedAt as any)?.seconds ?? 0;
      const bTime = (b.uploadedAt as any)?.seconds ?? 0;
      return bTime - aTime;
    });
  }
  return items;
}

export async function deleteGalleryItem(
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
