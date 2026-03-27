import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { TREATMENTS, CLINIC_INFO, EMAIL_CONFIG } from "@/data/constants";
import {
  Calendar,
  Clock,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import emailjs from "@emailjs/browser";

// Mock function for when EmailJS isn't configured by user yet
const mockEmailSend = async (params: any) => {
  console.log("Mock Email Sent:", params);
  return new Promise((resolve) => setTimeout(resolve, 1000));
};

export default function Book() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    treatment: "",
    date: "",
    time: "",
  });

  // Pre-select treatment if passed in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const treatmentId = params.get("treatment");
    if (treatmentId) {
      setFormData((prev) => ({ ...prev, treatment: treatmentId }));
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const treatmentName =
      TREATMENTS.find((t) => t.id === formData.treatment)?.name ||
      formData.treatment;

    const templateParams = {
      to_name: CLINIC_INFO.name,
      from_name: formData.name,
      phone: formData.phone,
      treatment: treatmentName,
      date: formData.date,
      time: formData.time,
    };

    try {
      // Attempt EmailJS send
      if (EMAIL_CONFIG.publicKey !== "YOUR_EMAILJS_PUBLIC_KEY") {
        await emailjs.send(
          EMAIL_CONFIG.serviceId,
          EMAIL_CONFIG.templateId,
          templateParams,
          EMAIL_CONFIG.publicKey,
        );
      } else {
        // Fallback for demo
        await mockEmailSend(templateParams);
      }

      setIsSuccess(true);

      // WhatsApp Redirect logic
      const waMessage = `Hello Doctor, I want to book an appointment.%0A*Name:* ${formData.name}%0A*Treatment:* ${treatmentName}%0A*Date:* ${formData.date}%0A*Time:* ${formData.time}`;
      const waUrl = `https://wa.me/${CLINIC_INFO.phone}?text=${waMessage}`;

      // Redirect after showing success briefly
      setTimeout(() => {
        window.open(waUrl, "_blank");
      }, 2000);
    } catch (err) {
      console.error("Booking Error:", err);
      setError("Failed to submit booking. Please try WhatsApp directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 PM",
  ];

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100"
        >
          {/* Header */}
          <div className="bg-primary p-8 md:p-12 text-white text-center">
            <h1 className="text-3xl md:text-4xl font-bold font-display mb-3">
              Book Appointment
            </h1>
            <p className="text-blue-100">
              Fill the form below and we'll confirm via WhatsApp
            </p>
          </div>

          {/* Form */}
          <div className="p-8 md:p-12">
            {isSuccess ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-3">
                  Booking Requested!
                </h3>
                <p className="text-slate-600 mb-6">
                  Redirecting you to WhatsApp to complete the booking...
                </p>
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {error && (
                  <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 text-sm font-medium">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors"
                        placeholder="+91 8591434914"
                      />
                    </div>
                  </div>
                </div>

                {/* Treatment */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Select Treatment
                  </label>
                  <select
                    name="treatment"
                    required
                    value={formData.treatment}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors appearance-none"
                  >
                    <option value="" disabled>
                      -- Choose a treatment --
                    </option>
                    {TREATMENTS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} (from ₹{t.price})
                      </option>
                    ))}
                    <option value="other">Other / Not Sure</option>
                  </select>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {/* Date */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Preferred Date
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Calendar className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        type="date"
                        name="date"
                        required
                        min={new Date().toISOString().split("T")[0]}
                        value={formData.date}
                        onChange={handleChange}
                        className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  {/* Time */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Preferred Time
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Clock className="h-5 w-5 text-slate-400" />
                      </div>
                      <select
                        name="time"
                        required
                        value={formData.time}
                        onChange={handleChange}
                        className="block w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors appearance-none"
                      >
                        <option value="" disabled>
                          -- Select Time --
                        </option>
                        {timeSlots.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="pt-6">
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.96 }}
                    className="w-full py-4 rounded-xl bg-primary text-white font-bold text-lg hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Processing...
                      </>
                    ) : (
                      "Confirm Booking Request"
                    )}
                  </motion.button>
                  <p className="text-center text-sm text-slate-500 mt-4">
                    You will be redirected to WhatsApp to complete your booking.
                  </p>
                </div>
              </form>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
