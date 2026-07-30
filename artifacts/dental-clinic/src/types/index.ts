import { Timestamp } from "firebase/firestore";

export interface Patient {
  id?: string;
  name: string;
  mobile: string;
  email?: string;
  dob?: string;
  gender?: "male" | "female" | "other";
  address?: string;
  medicalHistory?: string;
  allergies?: string;
  notes?: string;
  branchId?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no-show"
  | "in-treatment";

export interface Appointment {
  id?: string;
  patientId?: string;
  patientName: string;
  patientMobile: string;
  patientEmail?: string;
  doctorId?: string;
  doctorName?: string;
  branchId: string;
  branchName?: string;
  date: string;
  time: string;
  treatment: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface TreatmentRecord {
  id?: string;
  patientId: string;
  patientName: string;
  treatmentName: string;
  doctorId?: string;
  doctorName?: string;
  branchId: string;
  totalCost: number;
  paidAmount: number;
  remainingAmount: number;
  totalSessions: number;
  completedSessions: number;
  nextVisit?: string;
  notes?: string;
  status: "active" | "completed" | "paused";
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type PaymentMethod = "cash" | "upi" | "card" | "online";
export type PaymentStatus = "paid" | "pending" | "partial";

export interface Payment {
  id?: string;
  patientId: string;
  patientName: string;
  treatmentId?: string;
  treatmentName?: string;
  branchId: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  invoiceNumber: string;
  notes?: string;
  createdAt?: Timestamp;
}

export interface Doctor {
  id?: string;
  name: string;
  qualification: string;
  experience: string;
  specializations: string[];
  availableDays: string[];
  timeSlots: string[];
  leaveDates: string[];
  branchIds: string[];
  bio?: string;
  photoUrl?: string;
  isActive: boolean;
  createdAt?: Timestamp;
}

export interface Branch {
  id?: string;
  name: string;
  address: string;
  phone: string;
  email?: string;
  timing: string;
  isActive: boolean;
}

export interface Report {
  id?: string;
  patientId: string;
  patientName: string;
  type: "pdf" | "xray" | "image" | "prescription" | "treatment-plan";
  fileName: string;
  fileUrl: string;
  /** Storage path used for deletion — e.g. "reports/{patientId}/{timestamp}_{filename}" */
  storagePath?: string;
  fileSize?: number;
  uploadedAt?: Timestamp;
  notes?: string;
}

export interface GalleryItem {
  id?: string;
  title: string;
  category: "before-after" | "clinic" | "certificate" | "team";
  imageUrl: string;
  /** Storage path used for deletion — e.g. "gallery/{category}/{timestamp}_{filename}" */
  storagePath?: string;
  caption?: string;
  uploadedAt?: Timestamp;
}

export interface Review {
  id?: string;
  patientName: string;
  rating: number;
  comment: string;
  treatment?: string;
  isVisible: boolean;
  source: "manual" | "google";
  createdAt?: Timestamp;
}

export interface SiteSettings {
  heroTitle?: string;
  heroSubtitle?: string;
  heroCtaText?: string;
  aboutDescription?: string;
  clinicName?: string;
  phone?: string;
  email?: string;
  address?: string;
  timing?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  branch1Address?: string;
  branch2Address?: string;
  offerText?: string;
  upiId?: string;
  updatedAt?: Timestamp;
}

export interface Notification {
  id?: string;
  type: "appointment" | "reminder" | "payment" | "general";
  channel: "in-app" | "whatsapp" | "sms" | "email";
  recipientId?: string;
  message: string;
  isRead: boolean;
  scheduledAt?: Timestamp;
  sentAt?: Timestamp;
  createdAt?: Timestamp;
}

export interface Reminder {
  id?: string;
  patientId: string;
  patientName: string;
  patientMobile: string;
  type: "appointment" | "medicine" | "cleaning" | "rct-session" | "custom";
  message: string;
  scheduledDate: string;
  isSent: boolean;
  channel: "whatsapp" | "sms" | "email";
  createdAt?: Timestamp;
}

export interface DailyUpdate {
  id?: string;
  date: string;
  patientsTreated: number;
  treatmentsDone: string;
  notes?: string;
  createdAt?: Timestamp;
}

export interface AdminUser {
  uid: string;
  email: string;
  displayName?: string;
  role: "admin" | "staff";
}
