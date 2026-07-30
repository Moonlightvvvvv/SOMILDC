import { useState } from "react";
import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { Calendar, Clock, MapPin, User, Phone, Mail, FileText, CheckCircle, ArrowRight } from "lucide-react";
import { TREATMENTS, CLINIC_INFO } from "@/data/constants";
import { useBranch } from "@/context/BranchContext";
import { addAppointment } from "@/lib/services/appointments";
import { searchPatients, addPatient } from "@/lib/services/patients";

const TIME_SLOTS = [
  "06:30 PM", "07:00 PM", "07:30 PM", "08:00 PM",
  "08:30 PM", "09:00 PM", "09:30 PM", "10:00 PM"
];

export default function Book() {
  const { branches } = useBranch();
  const [searchParams] = new URLSearchParams(window.location.search);
  const prefillTreatment = searchParams.get("treatment") || "";

  const [formData, setFormData] = useState({
    patientName: "",
    patientMobile: "",
    patientEmail: "",
    date: "",
    time: "",
    treatment: prefillTreatment,
    branchId: branches[0]?.id || "",
    notes: ""
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // 1. Check if patient exists, if not create
      try {
        const existing = await searchPatients(formData.patientMobile);
        if (existing.length === 0) {
          await addPatient({
            name: formData.patientName,
            mobile: formData.patientMobile,
            email: formData.patientEmail,
            branchId: formData.branchId,
          });
        }
      } catch (err) {
        console.error("Patient sync failed, continuing to appointment:", err);
      }

      // 2. Create appointment
      const branchName = branches.find(b => b.id === formData.branchId)?.name || "";
      const treatmentName = TREATMENTS.find(t => t.id === formData.treatment)?.name || formData.treatment;

      await addAppointment({
        patientName: formData.patientName,
        patientMobile: formData.patientMobile,
        patientEmail: formData.patientEmail,
        date: formData.date,
        time: formData.time,
        treatment: treatmentName,
        branchId: formData.branchId,
        branchName: branchName,
        notes: formData.notes,
        status: "pending"
      });

      setIsSuccess(true);
    } catch (error) {
      console.error(error);
      alert("Something went wrong. Please try again or call the clinic.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  if (isSuccess) {
    const message = `Hello SDC, I have booked an appointment online for ${formData.patientName} on ${formData.date} at ${formData.time}.`;
    const waLink = `https://wa.me/${CLINIC_INFO.phone}?text=${encodeURIComponent(message)}`;

    return (
      <div className="min-h-screen bg-slate-50 py-24 flex items-center justify-center px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 md:p-12 rounded-[2rem] shadow-xl max-w-lg w-full text-center border border-slate-100"
        >
          <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">Request Sent!</h2>
          <p className="text-slate-600 mb-8">
            Your appointment request has been received. Our team will review and confirm it shortly.
          </p>
          <div className="bg-slate-50 p-6 rounded-2xl text-left mb-8 space-y-3">
            <div className="flex justify-between border-b border-slate-200 pb-3">
              <span className="text-slate-500">Patient</span>
              <span className="font-medium text-slate-900">{formData.patientName}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-3">
              <span className="text-slate-500">Date</span>
              <span className="font-medium text-slate-900">{new Date(formData.date).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between border-b border-slate-200 pb-3">
              <span className="text-slate-500">Time</span>
              <span className="font-medium text-slate-900">{formData.time}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Clinic</span>
              <span className="font-medium text-slate-900 text-right max-w-[60%]">
                {branches.find(b => b.id === formData.branchId)?.name}
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <a 
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-4 px-6 bg-[#25D366] hover:bg-[#128C7E] text-white rounded-xl font-bold transition-colors flex items-center justify-center gap-2"
            >
              Confirm via WhatsApp
            </a>
            <button 
              onClick={() => {
                setFormData({ ...formData, patientName: "", date: "", time: "", notes: "" });
                setIsSuccess(false);
              }}
              className="w-full py-4 px-6 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl font-bold transition-colors"
            >
              Book Another
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 lg:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4">Book an Appointment</h1>
          <p className="text-lg text-slate-600">Schedule your visit in less than a minute.</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] shadow-xl border border-slate-100 overflow-hidden"
        >
          <div className="md:flex">
            {/* Info Sidebar */}
            <div className="bg-blue-600 text-white p-8 md:p-12 md:w-1/3 flex flex-col justify-between">
              <div>
                <h3 className="text-2xl font-bold mb-6">Clinic Info</h3>
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <MapPin className="w-6 h-6 text-blue-200 shrink-0 mt-1" />
                    <div>
                      <div className="font-semibold text-blue-50 mb-1">Main Clinic</div>
                      <div className="text-sm text-blue-100 leading-relaxed text-balance">
                        {CLINIC_INFO.address}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Clock className="w-6 h-6 text-blue-200 shrink-0 mt-1" />
                    <div>
                      <div className="font-semibold text-blue-50 mb-1">Timings</div>
                      <div className="text-sm text-blue-100 leading-relaxed">
                        Mon - Sat<br/>6:30 PM - 10:00 PM<br/>Sunday Closed
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <Phone className="w-6 h-6 text-blue-200 shrink-0 mt-1" />
                    <div>
                      <div className="font-semibold text-blue-50 mb-1">Contact</div>
                      <div className="text-sm text-blue-100 leading-relaxed">
                        {CLINIC_INFO.displayPhone}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Area */}
            <div className="p-8 md:p-12 md:w-2/3">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Patient Name <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        required
                        type="text"
                        value={formData.patientName}
                        onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                        placeholder="Full Name"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Mobile Number <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        required
                        type="tel"
                        pattern="[0-9]{10}"
                        value={formData.patientMobile}
                        onChange={(e) => setFormData({ ...formData, patientMobile: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                        placeholder="10 digit mobile"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Date <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Calendar className="h-5 w-5 text-slate-400" />
                      </div>
                      <input
                        required
                        type="date"
                        min={today}
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Time <span className="text-red-500">*</span></label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Clock className="h-5 w-5 text-slate-400" />
                      </div>
                      <select
                        required
                        value={formData.time}
                        onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all appearance-none"
                      >
                        <option value="" disabled>Select Slot</option>
                        {TIME_SLOTS.map(slot => (
                          <option key={slot} value={slot}>{slot}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Treatment (Optional)</label>
                  <select
                    value={formData.treatment}
                    onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all appearance-none"
                  >
                    <option value="">General Checkup / Unsure</option>
                    {TREATMENTS.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Select Clinic Branch</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {branches.map(b => (
                      <button
                        type="button"
                        key={b.id}
                        onClick={() => setFormData({ ...formData, branchId: b.id || "" })}
                        className={`p-4 rounded-xl border text-left transition-all ${
                          formData.branchId === b.id 
                            ? "border-blue-600 bg-blue-50 shadow-sm" 
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className={`font-semibold mb-1 ${formData.branchId === b.id ? "text-blue-700" : "text-slate-900"}`}>{b.name}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">{b.address}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Any notes for the doctor?</label>
                  <textarea
                    rows={3}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all resize-none"
                    placeholder="E.g. Toothache since 2 days..."
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? "Submitting..." : "Request Appointment"}
                  {!isSubmitting && <ArrowRight className="w-5 h-5" />}
                </button>
              </form>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}