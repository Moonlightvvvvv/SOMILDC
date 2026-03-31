// Centralized Data Configuration for easy editing

export const CLINIC_INFO = {
  name: "Somil Dental Clinic",
  phone: "918591434914", // Format for WhatsApp link
  displayPhone: "+91 8591434914",
  email: "somilg449@gmail.com",
  address:
    "Chawl bazar ward, Jai Ambika nagar, near Rolex hotel, Halav Pool, Kunchi kurway, Mumbai, Maharashtra 400070",
  timing: "Mon - Sat: 6:30 PM - 10:00 PM | Sunday: Closed",
  whatsappMessageTemplate: "Hello Doctor, I want to book an appointment.",
};

export const DOCTOR_INFO = {
  name: "Dr. Somil V Gupta",
  qualifications: "BDS (JJ College)",
  experience: "10+ Years Experience",
  description:
    "Dr.Somil is a highly skilled endodontist dedicated to providing pain-free root canal treatments and comprehensive dental care. He believes in a patient-first approach, ensuring comfort and excellent results.",
  specializations: [
    "Root Canal Treatment",
    "Cosmetic Dentistry",
    "Pain Management",
  ],
};

// Pricing and Treatments Data
export const TREATMENTS = [
  {
    id: "checkup",
    name: "Dental Checkup",
    price: 100,
    description: "Complete oral examination and consultation.",
    icon: "Stethoscope",
  },
  {
    id: "cleaning",
    name: "Teeth Cleaning",
    price: 500,
    description: "Professional scaling and polishing to remove plaque.",
    icon: "Sparkles",
  },
  {
    id: "extraction",
    name: "Tooth Extraction",
    price: 500,
    description: "Safe and painless removal of damaged teeth.",
    icon: "Activity",
  },
  {
    id: "root-canal",
    name: "Root Canal Treatment",
    price: 3000,
    description: "Advanced endodontic therapy to save infected teeth.",
    icon: "ShieldAlert",
  },
  {
    id: "filling",
    name: "Dental Filling",
    price: 500,
    description: "Tooth-colored composite restorations for cavities.",
    icon: "Droplets",
  },
  {
    id: "whitening",
    name: "Teeth Whitening",
    price: 3000,
    description: "Advanced bleaching for a brighter, confident smile.",
    icon: "Sun",
  },
  {
    id: "braces",
    name: "Braces / Orthodontics",
    price: 20000,
    description: "Straighten your teeth and correct your bite.",
    icon: "Maximize",
  },
  {
    id: "crown",
    name: "Dental Crown",
    price: 1500,
    description: "Ceramic caps to restore tooth shape and strength.",
    icon: "Crown",
  },
  {
    id: "implant",
    name: "Dental Implant",
    price: 10000,
    description: "Permanent replacement for missing teeth.",
    icon: "Anchor",
  },
  {
    id: "pediatric",
    name: "Pediatric Dentistry",
    price: 300,
    description: "Specialized, gentle dental care for children.",
    icon: "Baby",
  },

  {
    id: "dentures and rpd",
    name: "Dentures And RPD ",
    price: 1500,
    description: "Removable bridge replacing missing teeth and gaps.",
    icon: "Gums",
  },
];

// EmailJS Configuration (To be replaced by user)
export const EMAIL_CONFIG = {
  serviceId: "service_dental", // Placeholder
  templateId: "template_appt", // Placeholder
  contactTemplateId: "template_contact", // Placeholder
  feedbackTemplateId: "template_feedback", // Placeholder
  publicKey: "YOUR_EMAILJS_PUBLIC_KEY", // Placeholder
};
