import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { SiteSettings } from "@/types";

const DOC_PATH = "settings/site";

const DEFAULT_SETTINGS: Partial<SiteSettings> = {
  heroTitle: "Your Perfect Smile Starts Here",
  heroSubtitle:
    "Top Rated Dental Clinic in Mumbai — Advanced care with a gentle touch.",
  heroCtaText: "Book Appointment",
  aboutDescription:
    "Somil Dental Clinic provides world-class dental care with a gentle touch. Dr. Somil V Gupta and his team are committed to your comfort and smile.",
  clinicName: "Somil Dental Clinic",
  phone: "+91 8591434914",
  email: "somilg449@gmail.com",
  address:
    "Chawl bazar ward, Jai Ambika nagar, near Rolex hotel, Halav Pool, Kunchi kurway, Mumbai, Maharashtra 400070",
  timing: "Mon - Sat: 6:30 PM - 10:00 PM | Sunday: Closed",
  instagramUrl: "https://www.instagram.com/solironsmile",
  facebookUrl: "https://www.facebook.com/",
  linkedinUrl: "https://www.linkedin.com/",
  branch1Address:
    "Chawl bazar ward, Jai Ambika nagar, near Rolex hotel, Halav Pool, Kunchi kurway, Mumbai, Maharashtra 400070",
  branch2Address: "Address to be updated",
  upiId: "tanutapase@okicici",
};

export async function getSettings(): Promise<SiteSettings> {
  const snap = await getDoc(doc(db, "settings", "site"));
  if (!snap.exists()) return DEFAULT_SETTINGS as SiteSettings;
  return { ...DEFAULT_SETTINGS, ...snap.data() } as SiteSettings;
}

export async function updateSettings(data: Partial<SiteSettings>): Promise<void> {
  await setDoc(
    doc(db, "settings", "site"),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true }
  );
}
