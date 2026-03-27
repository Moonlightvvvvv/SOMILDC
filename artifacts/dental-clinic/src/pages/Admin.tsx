import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUpdates } from "@/hooks/use-updates";
import {
  Lock,
  LogOut,
  Plus,
  Trash2,
  Calendar,
  Users,
  Stethoscope,
  FileText,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

const ADMIN_PASSWORD = "dental@admin2024";

function formatDate(dateStr: string) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function Admin() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { updates, addUpdate, deleteUpdate } = useUpdates();

  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    patients: "",
    treatments: "",
    notes: "",
  });
  const [formError, setFormError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthed(true);
      setPwError(false);
    } else {
      setPwError(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.date || !form.patients || !form.treatments) {
      setFormError("Please fill in Date, Patients, and Treatments.");
      return;
    }
    setFormError(null);
    addUpdate({
      date: form.date,
      patients: parseInt(form.patients, 10),
      treatments: form.treatments,
      notes: form.notes,
    });
    setForm({
      date: new Date().toISOString().split("T")[0],
      patients: "",
      treatments: "",
      notes: "",
    });
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  if (!authed) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-sm bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 overflow-hidden"
        >
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 text-center">
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20">
              <Lock className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">Admin Panel</h1>
            <p className="text-slate-400 text-sm">SmileCare Dental Clinic</p>
          </div>

          <form onSubmit={handleLogin} className="p-8 space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-600 mb-2">
                Admin Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setPwError(false);
                }}
                placeholder="Enter password"
                autoFocus
                className={`w-full px-4 py-3 rounded-xl border-2 bg-slate-50 focus:bg-white focus:outline-none transition-colors text-slate-800 font-medium ${
                  pwError
                    ? "border-red-300 focus:border-red-400"
                    : "border-slate-200 focus:border-primary"
                }`}
              />
              <AnimatePresence>
                {pwError && (
                  <motion.p
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-red-500 text-sm font-medium mt-2 flex items-center gap-1.5"
                  >
                    <AlertCircle className="w-4 h-4" /> Incorrect password.
                    Try again.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3.5 rounded-xl bg-slate-900 text-white font-bold hover:bg-primary transition-colors shadow-lg"
            >
              Login to Admin
            </motion.button>

            <p className="text-center text-xs text-slate-400">
              This page is not publicly listed.
            </p>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-20 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Admin Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-primary uppercase tracking-wide">
                Admin Panel
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900">
              Daily Updates
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              Post clinic updates visible to the public on the homepage.
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setAuthed(false);
              setPassword("");
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-slate-200 text-slate-600 text-sm font-semibold hover:border-red-300 hover:text-red-500 transition-colors"
          >
            <LogOut className="w-4 h-4" /> Logout
          </motion.button>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Post Update Form */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden sticky top-24"
            >
              <div className="bg-primary p-6">
                <div className="flex items-center gap-2 text-white">
                  <Plus className="w-5 h-5" />
                  <h2 className="font-bold text-lg">Post New Update</h2>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <AnimatePresence>
                  {showSuccess && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm font-semibold"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Update posted!
                    </motion.div>
                  )}
                  {formError && (
                    <motion.div
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-medium"
                    >
                      <AlertCircle className="w-4 h-4" /> {formError}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    <Calendar className="w-3.5 h-3.5 inline mr-1" /> Date *
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, date: e.target.value }))
                    }
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none text-sm transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    <Users className="w-3.5 h-3.5 inline mr-1" /> Patients
                    Treated *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.patients}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, patients: e.target.value }))
                    }
                    placeholder="e.g. 8"
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none text-sm transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    <Stethoscope className="w-3.5 h-3.5 inline mr-1" />{" "}
                    Treatments Done *
                  </label>
                  <input
                    type="text"
                    value={form.treatments}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, treatments: e.target.value }))
                    }
                    placeholder="e.g. 3 root canals, 2 cleanings"
                    required
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none text-sm transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                    <FileText className="w-3.5 h-3.5 inline mr-1" /> Notes
                    (optional)
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, notes: e.target.value }))
                    }
                    placeholder="Any additional notes..."
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none text-sm transition-colors resize-none"
                  />
                </div>

                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm shadow-lg shadow-primary/25 hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Post Update
                </motion.button>
              </form>
            </motion.div>
          </div>

          {/* Updates List */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-slate-800 text-lg">
                All Updates{" "}
                <span className="text-slate-400 font-normal text-base">
                  ({updates.length})
                </span>
              </h2>
            </div>

            {updates.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
                <FileText className="w-10 h-10 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-400 font-medium">No updates yet.</p>
                <p className="text-slate-300 text-sm mt-1">
                  Post your first daily update using the form.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {updates.map((u) => (
                    <motion.div
                      key={u.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <p className="text-xs font-semibold text-primary uppercase tracking-wide">
                            {formatDate(u.date)}
                          </p>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => deleteUpdate(u.id)}
                          className="p-2 rounded-xl text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
                          title="Delete update"
                        >
                          <Trash2 className="w-4 h-4" />
                        </motion.button>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className="inline-flex items-center gap-1.5 bg-blue-50 text-primary text-sm font-semibold px-3 py-1.5 rounded-full border border-blue-100">
                          <Users className="w-3.5 h-3.5" />
                          {u.patients} Patients
                        </span>
                        <span className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-600 text-sm font-medium px-3 py-1.5 rounded-full border border-slate-100">
                          <Stethoscope className="w-3.5 h-3.5" />
                          {u.treatments}
                        </span>
                      </div>

                      {u.notes && (
                        <p className="text-sm text-slate-500 leading-relaxed">
                          {u.notes}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
