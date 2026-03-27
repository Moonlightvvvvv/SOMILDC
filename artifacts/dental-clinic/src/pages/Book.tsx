import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TREATMENTS, CLINIC_INFO, EMAIL_CONFIG } from "@/data/constants";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  User,
  Phone,
  Clock,
  Stethoscope,
  MessageSquare,
  ArrowRight,
  CalendarCheck,
} from "lucide-react";
import emailjs from "@emailjs/browser";

const mockEmailSend = async (params: any) => {
  console.log("Mock Email Sent:", params);
  return new Promise((resolve) => setTimeout(resolve, 1000));
};

const DAYS_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const ALL_TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM",
];

function getAvailableSlots(dateStr: string): string[] {
  if (!dateStr) return ALL_TIME_SLOTS;
  const day = new Date(dateStr + "T00:00:00").getDay();
  if (day === 1) return ALL_TIME_SLOTS.filter((_, i) => i >= 3);
  if (day === 5) return ALL_TIME_SLOTS.filter((_, i) => i <= 5);
  if (day === 3) return ALL_TIME_SLOTS.filter((_, i) => i !== 2 && i !== 5);
  return ALL_TIME_SLOTS;
}

function CalendarPicker({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (date: string) => void;
}) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstDayOfMonth).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const toDateStr = (day: number) =>
    `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const isPast = (day: number) => new Date(viewYear, viewMonth, day) < today;
  const isSunday = (day: number) =>
    new Date(viewYear, viewMonth, day).getDay() === 0;

  const nowKey = today.getFullYear() * 100 + today.getMonth();
  const viewKey = viewYear * 100 + viewMonth;
  const canGoBack = viewKey > nowKey;

  const goBack = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  };
  const goForward = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm select-none">
      <div className="flex items-center justify-between mb-4">
        <motion.button
          type="button"
          onClick={goBack}
          disabled={!canGoBack}
          whileHover={canGoBack ? { scale: 1.1 } : undefined}
          whileTap={canGoBack ? { scale: 0.9 } : undefined}
          className="p-2 rounded-xl hover:bg-slate-100 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-slate-600" />
        </motion.button>
        <span className="font-bold text-slate-800">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <motion.button
          type="button"
          onClick={goForward}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="p-2 rounded-xl hover:bg-slate-100 transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-slate-600" />
        </motion.button>
      </div>

      <div className="grid grid-cols-7 mb-1">
        {DAYS_SHORT.map((d) => (
          <div
            key={d}
            className={`text-center text-xs font-bold py-1.5 ${
              d === "Su" ? "text-red-400" : "text-slate-400"
            }`}
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} />;
          const disabled = isPast(day) || isSunday(day);
          const dateStr = toDateStr(day);
          const isSelected = selected === dateStr;
          const isToday =
            day === today.getDate() &&
            viewMonth === today.getMonth() &&
            viewYear === today.getFullYear();

          return (
            <motion.button
              key={day}
              type="button"
              disabled={disabled}
              whileHover={!disabled ? { scale: 1.15 } : undefined}
              whileTap={!disabled ? { scale: 0.88 } : undefined}
              onClick={() => !disabled && onSelect(dateStr)}
              className={`aspect-square flex items-center justify-center rounded-xl text-sm font-medium transition-all
                ${disabled ? "text-slate-200 cursor-not-allowed" : "cursor-pointer"}
                ${isSelected ? "bg-primary text-white shadow-lg shadow-primary/40 font-bold" : ""}
                ${!isSelected && !disabled && !isSunday(day) ? "hover:bg-blue-50 text-slate-700" : ""}
                ${isToday && !isSelected ? "ring-2 ring-primary/50 text-primary font-bold" : ""}
                ${isSunday(day) && !isSelected ? "text-red-200" : ""}
              `}
            >
              {day}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-4 text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full ring-2 ring-primary/40 inline-block" />
          Today
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-primary inline-block" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-slate-100 inline-block" />
          Closed
        </span>
      </div>
    </div>
  );
}

function TimeSlotPicker({
  date,
  selected,
  onSelect,
}: {
  date: string;
  selected: string;
  onSelect: (slot: string) => void;
}) {
  const available = getAvailableSlots(date);

  if (!date) {
    return (
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-6 text-center">
        <Clock className="w-8 h-8 text-blue-300 mx-auto mb-2" />
        <p className="text-sm text-blue-400 font-medium">
          Please select a date first
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {ALL_TIME_SLOTS.map((slot) => {
          const isAvailable = available.includes(slot);
          const isSelected = selected === slot;
          return (
            <motion.button
              key={slot}
              type="button"
              disabled={!isAvailable}
              whileHover={isAvailable ? { scale: 1.05 } : undefined}
              whileTap={isAvailable ? { scale: 0.94 } : undefined}
              onClick={() => isAvailable && onSelect(slot)}
              className={`py-2.5 px-2 rounded-xl text-sm font-semibold border-2 transition-all
                ${isSelected
                  ? "bg-primary border-primary text-white shadow-lg shadow-primary/30"
                  : isAvailable
                  ? "border-slate-200 text-slate-700 hover:border-primary/60 hover:bg-blue-50"
                  : "border-slate-100 text-slate-300 bg-slate-50 cursor-not-allowed line-through"
                }
              `}
            >
              {slot}
            </motion.button>
          );
        })}
      </div>
      <p className="text-xs text-slate-400 text-center">
        <span className="text-green-500 font-semibold">{available.length}</span> slots available ·{" "}
        <span className="text-slate-300 line-through text-xs">unavailable</span> = booked
      </p>
    </div>
  );
}

export default function Book() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingDetails, setBookingDetails] = useState<typeof formData | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    treatment: "",
    date: "",
    time: "",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const treatmentId = params.get("treatment");
    if (treatmentId) {
      setFormData((prev) => ({ ...prev, treatment: treatmentId }));
    }
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleDateSelect = (date: string) => {
    setFormData((prev) => ({ ...prev, date, time: "" }));
  };

  const handleTimeSelect = (time: string) => {
    setFormData((prev) => ({ ...prev, time }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.date) { setError("Please select a date."); return; }
    if (!formData.time) { setError("Please select a time slot."); return; }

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
      date: new Date(formData.date + "T00:00:00").toLocaleDateString("en-IN", {
        weekday: "long", day: "numeric", month: "long", year: "numeric",
      }),
      time: formData.time,
    };

    try {
      if (EMAIL_CONFIG.publicKey !== "YOUR_EMAILJS_PUBLIC_KEY") {
        await emailjs.send(
          EMAIL_CONFIG.serviceId,
          EMAIL_CONFIG.templateId,
          templateParams,
          EMAIL_CONFIG.publicKey
        );
      } else {
        await mockEmailSend(templateParams);
      }

      setBookingDetails(formData);
      setIsSuccess(true);

      const waMessage = encodeURIComponent(
        `Hello Doctor, I want to book an appointment.\n*Name:* ${formData.name}\n*Treatment:* ${treatmentName}\n*Date:* ${templateParams.date}\n*Time:* ${formData.time}`
      );
      const waUrl = `https://wa.me/${CLINIC_INFO.phone}?text=${waMessage}`;

      setTimeout(() => {
        window.open(waUrl, "_blank");
      }, 2500);
    } catch (err) {
      console.error("Booking Error:", err);
      setError("Failed to submit booking. Please try WhatsApp directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedTreatmentName =
    TREATMENTS.find((t) => t.id === formData.treatment)?.name || "";
  const formattedDate = formData.date
    ? new Date(formData.date + "T00:00:00").toLocaleDateString("en-IN", {
        weekday: "short", day: "numeric", month: "short",
      })
    : "";

  return (
    <div className="pt-28 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Page Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-primary font-semibold text-sm px-4 py-2 rounded-full mb-4">
              <CalendarCheck className="w-4 h-4" /> Book Your Appointment
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-3">
              Schedule a Visit
            </h1>
            <p className="text-slate-500 max-w-md mx-auto">
              Choose your treatment, pick a date and available time slot. We'll
              confirm via WhatsApp instantly.
            </p>
          </div>

          <AnimatePresence mode="wait">
            {isSuccess && bookingDetails ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
              >
                <div className="bg-gradient-to-br from-green-400 to-emerald-500 p-10 text-center text-white">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                    className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white/30"
                  >
                    <CheckCircle2 className="w-12 h-12 text-white" />
                  </motion.div>
                  <h2 className="text-3xl font-extrabold mb-2">Appointment Requested!</h2>
                  <p className="text-green-50 text-lg">Your booking is confirmed</p>
                </div>

                <div className="p-8 md:p-12">
                  <div className="bg-slate-50 rounded-2xl p-6 mb-8 border border-slate-100">
                    <h3 className="font-bold text-slate-800 text-lg mb-5 flex items-center gap-2">
                      <CalendarCheck className="w-5 h-5 text-primary" />
                      Booking Summary
                    </h3>
                    <div className="space-y-3">
                      {[
                        { label: "Patient", value: bookingDetails.name, icon: <User className="w-4 h-4" /> },
                        { label: "Phone", value: bookingDetails.phone, icon: <Phone className="w-4 h-4" /> },
                        {
                          label: "Treatment",
                          value: TREATMENTS.find((t) => t.id === bookingDetails.treatment)?.name || bookingDetails.treatment,
                          icon: <Stethoscope className="w-4 h-4" />,
                        },
                        {
                          label: "Date",
                          value: new Date(bookingDetails.date + "T00:00:00").toLocaleDateString("en-IN", {
                            weekday: "long", day: "numeric", month: "long", year: "numeric",
                          }),
                          icon: <CalendarCheck className="w-4 h-4" />,
                        },
                        { label: "Time", value: bookingDetails.time, icon: <Clock className="w-4 h-4" /> },
                      ].map(({ label, value, icon }) => (
                        <div key={label} className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0">
                          <div className="w-8 h-8 rounded-lg bg-blue-50 text-primary flex items-center justify-center shrink-0">
                            {icon}
                          </div>
                          <div>
                            <p className="text-xs text-slate-400 font-medium">{label}</p>
                            <p className="text-slate-800 font-semibold">{value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3 mb-6">
                    <MessageSquare className="w-5 h-5 text-green-600 shrink-0" />
                    <p className="text-green-700 text-sm font-medium">
                      Redirecting you to WhatsApp to complete your booking confirmation...
                    </p>
                    <div className="ml-auto shrink-0">
                      <div className="w-5 h-5 border-2 border-green-400 border-t-green-600 rounded-full animate-spin" />
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => { setIsSuccess(false); setFormData({ name: "", phone: "", treatment: "", date: "", time: "" }); }}
                    className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:border-primary hover:text-primary transition-colors"
                  >
                    Book Another Appointment
                  </motion.button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden"
              >
                {/* Progress summary bar */}
                {(formData.treatment || formData.date || formData.time) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="bg-blue-50 border-b border-blue-100 px-6 py-3 flex flex-wrap gap-3"
                  >
                    {selectedTreatmentName && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-blue-200 text-primary px-3 py-1.5 rounded-full">
                        <Stethoscope className="w-3 h-3" /> {selectedTreatmentName}
                      </span>
                    )}
                    {formattedDate && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-blue-200 text-primary px-3 py-1.5 rounded-full">
                        <CalendarCheck className="w-3 h-3" /> {formattedDate}
                      </span>
                    )}
                    {formData.time && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white border border-blue-200 text-primary px-3 py-1.5 rounded-full">
                        <Clock className="w-3 h-3" /> {formData.time}
                      </span>
                    )}
                  </motion.div>
                )}

                <form onSubmit={handleSubmit} className="p-6 md:p-10 space-y-8">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-red-50 text-red-700 rounded-xl flex items-center gap-3 text-sm font-medium border border-red-200"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      <p>{error}</p>
                    </motion.div>
                  )}

                  {/* Step 1: Patient Info */}
                  <div>
                    <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-primary text-white text-sm flex items-center justify-center font-bold">1</span>
                      Patient Details
                    </h2>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-600 mb-2">Full Name *</label>
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="text" name="name" required
                            value={formData.name} onChange={handleChange}
                            placeholder="Your full name"
                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-600 mb-2">Phone Number *</label>
                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                          <input
                            type="tel" name="phone" required
                            value={formData.phone} onChange={handleChange}
                            placeholder="+91 XXXXX XXXXX"
                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Treatment */}
                  <div>
                    <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-primary text-white text-sm flex items-center justify-center font-bold">2</span>
                      Select Treatment
                    </h2>
                    <div className="relative">
                      <Stethoscope className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                      <select
                        name="treatment" required
                        value={formData.treatment} onChange={handleChange}
                        className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors appearance-none text-sm"
                      >
                        <option value="" disabled>-- Choose a treatment --</option>
                        {TREATMENTS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} — from ₹{t.price}
                          </option>
                        ))}
                        <option value="other">Other / Not Sure</option>
                      </select>
                    </div>
                  </div>

                  {/* Step 3: Date & Time */}
                  <div>
                    <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                      <span className="w-7 h-7 rounded-full bg-primary text-white text-sm flex items-center justify-center font-bold">3</span>
                      Choose Date &amp; Time
                    </h2>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <p className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-1.5">
                          <CalendarCheck className="w-4 h-4 text-primary" /> Preferred Date
                        </p>
                        <CalendarPicker
                          selected={formData.date}
                          onSelect={handleDateSelect}
                        />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-slate-600 mb-3 flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-primary" /> Available Time Slots
                        </p>
                        <TimeSlotPicker
                          date={formData.date}
                          selected={formData.time}
                          onSelect={handleTimeSelect}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Submit */}
                  <div className="pt-2">
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      className="w-full py-4 rounded-2xl bg-primary text-white font-bold text-lg shadow-xl shadow-primary/25 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors hover:bg-primary/90"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Processing...
                        </>
                      ) : (
                        <>
                          Confirm Appointment <ArrowRight className="w-5 h-5" />
                        </>
                      )}
                    </motion.button>
                    <p className="text-center text-xs text-slate-400 mt-3">
                      You'll be redirected to WhatsApp to complete the booking confirmation.
                    </p>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
