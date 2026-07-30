import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useBranch } from "@/context/BranchContext";
import { getTodaysAppointments, getAppointments } from "@/lib/services/appointments";
import { getPatients } from "@/lib/services/patients";
import { getPayments } from "@/lib/services/payments";
import { addDailyUpdate } from "@/lib/services/dailyUpdates";
import { Calendar, Users, IndianRupee, Clock, ChevronRight, Activity, Plus } from "lucide-react";
import type { Appointment, Patient, Payment } from "@/types";
import * as Dialog from "@radix-ui/react-dialog";

export default function Dashboard() {
  const { selectedBranch } = useBranch();
  
  const [todaysAppts, setTodaysAppts] = useState<Appointment[]>([]);
  const [allAppts, setAllAppts] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [updateForm, setUpdateForm] = useState({ date: new Date().toISOString().split("T")[0], patientsTreated: 0, treatmentsDone: "", notes: "" });

  useEffect(() => {
    if (!selectedBranch) return;
    
    setLoading(true);
    Promise.all([
      getTodaysAppointments(selectedBranch.id),
      getAppointments(selectedBranch.id),
      getPatients(selectedBranch.id),
      getPayments(selectedBranch.id)
    ])
    .then(([today, all, pats, pays]) => {
      setTodaysAppts(today);
      setAllAppts(all);
      setPatients(pats);
      setPayments(pays);
    })
    .catch(console.error)
    .finally(() => setLoading(false));
  }, [selectedBranch]);

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDailyUpdate(updateForm);
      setIsUpdateOpen(false);
      setUpdateForm({ date: new Date().toISOString().split("T")[0], patientsTreated: 0, treatmentsDone: "", notes: "" });
      alert("Daily update posted!");
    } catch (err) {
      console.error(err);
      alert("Failed to post update.");
    }
  };

  const pendingPayments = payments.filter(p => p.status === "pending" || p.status === "partial");
  const pendingAmount = pendingPayments.reduce((acc, curr) => acc + curr.amount, 0);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Activity className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const statCards = [
    { label: "Today's Appointments", value: todaysAppts.length, icon: Clock, color: "text-blue-600", bg: "bg-blue-100" },
    { label: "Total Patients", value: patients.length, icon: Users, color: "text-green-600", bg: "bg-green-100" },
    { label: "Total Appointments", value: allAppts.length, icon: Calendar, color: "text-purple-600", bg: "bg-purple-100" },
    { label: "Pending Dues", value: `₹${pendingAmount}`, icon: IndianRupee, color: "text-orange-600", bg: "bg-orange-100" },
  ];

  return (
    <div className="space-y-6">
      
      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3 mb-8">
        <Link href="/admin/appointments" className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 transition-colors text-sm">
          + New Appointment
        </Link>
        <Link href="/admin/patients" className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg font-medium hover:bg-slate-50 transition-colors text-sm">
          + Add Patient
        </Link>
        <Link href="/admin/payments" className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg font-medium hover:bg-slate-50 transition-colors text-sm">
          Record Payment
        </Link>
        <button onClick={() => setIsUpdateOpen(true)} className="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-100 rounded-lg font-medium hover:bg-blue-100 transition-colors text-sm flex items-center gap-1">
          <Activity className="w-4 h-4" /> Post Daily Update
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.bg} ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Appointments */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden mt-8">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-900">Recent Appointments</h3>
          <Link href="/admin/appointments" className="text-sm font-medium text-primary hover:text-primary/80 flex items-center gap-1">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-6 py-4 font-medium">Patient</th>
                <th className="px-6 py-4 font-medium">Date & Time</th>
                <th className="px-6 py-4 font-medium">Treatment</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {allAppts.slice(0, 10).map((appt) => (
                <tr key={appt.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{appt.patientName}</div>
                    <div className="text-xs text-slate-500">{appt.patientMobile}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-slate-900">{appt.date}</div>
                    <div className="text-xs text-slate-500">{appt.time}</div>
                  </td>
                  <td className="px-6 py-4">{appt.treatment}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      appt.status === 'confirmed' ? 'bg-green-100 text-green-700' :
                      appt.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                      appt.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                      'bg-slate-100 text-slate-700'
                    }`}>
                      {appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
              {allAppts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    No recent appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Post Daily Update Dialog */}
      <Dialog.Root open={isUpdateOpen} onOpenChange={setIsUpdateOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-xl p-6 z-50">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">Post Daily Update</Dialog.Title>
            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700">Date</label>
                <input required type="date" value={updateForm.date} onChange={e => setUpdateForm({...updateForm, date: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Patients Treated Today</label>
                <input required type="number" min="0" value={updateForm.patientsTreated} onChange={e => setUpdateForm({...updateForm, patientsTreated: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Treatments Done (e.g. 2 RCTs, 5 Consultations)</label>
                <input required type="text" value={updateForm.treatmentsDone} onChange={e => setUpdateForm({...updateForm, treatmentsDone: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Additional Notes</label>
                <textarea rows={2} value={updateForm.notes} onChange={e => setUpdateForm({...updateForm, notes: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsUpdateOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">Post Update</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}