import { useState, useEffect } from "react";
import { useBranch } from "@/context/BranchContext";
import { getAppointments, addAppointment, updateAppointmentStatus, updateAppointment, deleteAppointment } from "@/lib/services/appointments";
import { TREATMENTS } from "@/data/constants";
import type { Appointment, AppointmentStatus } from "@/types";
import { Plus, Search, Filter, MoreVertical, Edit2, CheckCircle, XCircle, Trash2, Activity } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  "in-treatment": "bg-purple-100 text-purple-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  "no-show": "bg-slate-200 text-slate-700"
};

export default function Appointments() {
  const { selectedBranch, branches } = useBranch();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("");

  // Dialog State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [currentAppt, setCurrentAppt] = useState<Appointment | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    patientName: "",
    patientMobile: "",
    date: "",
    time: "",
    treatment: "",
    notes: ""
  });

  const loadData = () => {
    if (!selectedBranch) return;
    setLoading(true);
    getAppointments(selectedBranch.id)
      .then(setAppointments)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [selectedBranch]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranch) return;
    
    try {
      await addAppointment({
        patientName: formData.patientName,
        patientMobile: formData.patientMobile,
        date: formData.date,
        time: formData.time,
        treatment: formData.treatment,
        branchId: selectedBranch.id,
        branchName: selectedBranch.name,
        notes: formData.notes,
        status: "pending"
      });
      setIsAddOpen(false);
      setFormData({ patientName: "", patientMobile: "", date: "", time: "", treatment: "", notes: "" });
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to add appointment");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentAppt || !currentAppt.id) return;
    
    try {
      await updateAppointment(currentAppt.id, {
        date: formData.date,
        time: formData.time,
        notes: formData.notes,
      });
      setIsEditOpen(false);
      setCurrentAppt(null);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to update appointment");
    }
  };

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    try {
      await updateAppointmentStatus(id, status);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this appointment?")) return;
    try {
      await deleteAppointment(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (appt: Appointment) => {
    setCurrentAppt(appt);
    setFormData({
      patientName: appt.patientName,
      patientMobile: appt.patientMobile,
      date: appt.date,
      time: appt.time,
      treatment: appt.treatment,
      notes: appt.notes || ""
    });
    setIsEditOpen(true);
  };

  const filtered = appointments.filter(a => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (dateFilter && a.date !== dateFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Appointments</h2>
        <button 
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Appointment
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-700">Filters:</span>
        </div>
        <select 
          value={statusFilter} 
          onChange={e => setStatusFilter(e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-primary bg-slate-50"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="in-treatment">In Treatment</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="no-show">No Show</option>
        </select>
        <input 
          type="date" 
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 outline-none focus:border-primary bg-slate-50"
        />
        {(statusFilter !== "all" || dateFilter) && (
          <button 
            onClick={() => { setStatusFilter("all"); setDateFilter(""); }}
            className="text-sm text-slate-500 hover:text-slate-900"
          >
            Clear Filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex py-12 items-center justify-center">
          <Activity className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Date & Time</th>
                  <th className="px-6 py-4 font-medium">Patient</th>
                  <th className="px-6 py-4 font-medium">Treatment</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900">{appt.date}</div>
                      <div className="text-slate-500">{appt.time}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{appt.patientName}</div>
                      <div className="text-slate-500">{appt.patientMobile}</div>
                    </td>
                    <td className="px-6 py-4">
                      {appt.treatment}
                      {appt.notes && <div className="text-xs text-slate-400 mt-1 line-clamp-1 max-w-xs" title={appt.notes}>Note: {appt.notes}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLORS[appt.status]}`}>
                        {appt.status.replace('-', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <DropdownMenu.Root>
                        <DropdownMenu.Trigger asChild>
                          <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </DropdownMenu.Trigger>
                        <DropdownMenu.Portal>
                          <DropdownMenu.Content className="min-w-[160px] bg-white rounded-xl shadow-lg border border-slate-100 p-1 z-50">
                            {appt.status !== 'confirmed' && (
                              <DropdownMenu.Item onClick={() => handleStatusChange(appt.id!, 'confirmed')} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-blue-600 rounded-lg cursor-pointer outline-none">
                                <CheckCircle className="w-4 h-4" /> Confirm
                              </DropdownMenu.Item>
                            )}
                            {appt.status !== 'completed' && (
                              <DropdownMenu.Item onClick={() => handleStatusChange(appt.id!, 'completed')} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-green-600 rounded-lg cursor-pointer outline-none">
                                <CheckCircle className="w-4 h-4" /> Mark Completed
                              </DropdownMenu.Item>
                            )}
                            <DropdownMenu.Item onClick={() => openEdit(appt)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none">
                              <Edit2 className="w-4 h-4" /> Reschedule/Edit
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="h-px bg-slate-100 my-1" />
                            {appt.status !== 'cancelled' && (
                              <DropdownMenu.Item onClick={() => handleStatusChange(appt.id!, 'cancelled')} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-red-600 rounded-lg cursor-pointer outline-none">
                                <XCircle className="w-4 h-4" /> Cancel
                              </DropdownMenu.Item>
                            )}
                            <DropdownMenu.Item onClick={() => handleDelete(appt.id!)} className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg cursor-pointer outline-none">
                              <Trash2 className="w-4 h-4" /> Delete
                            </DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                      </DropdownMenu.Root>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      No appointments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Dialog */}
      <Dialog.Root open={isAddOpen} onOpenChange={setIsAddOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 z-50">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">Add Appointment</Dialog.Title>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Patient Name</label>
                  <input required type="text" value={formData.patientName} onChange={e => setFormData({...formData, patientName: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Mobile</label>
                  <input required type="tel" value={formData.patientMobile} onChange={e => setFormData({...formData, patientMobile: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Date</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Time</label>
                  <select required value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                    <option value="">Select</option>
                    {["06:30 PM", "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM", "09:00 PM", "09:30 PM", "10:00 PM"].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Treatment</label>
                  <select required value={formData.treatment} onChange={e => setFormData({...formData, treatment: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                    <option value="">Select Treatment</option>
                    {TREATMENTS.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Notes (Optional)</label>
                  <textarea rows={2} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">Save Appointment</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Edit Dialog (Reschedule) */}
      <Dialog.Root open={isEditOpen} onOpenChange={setIsEditOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-xl p-6 z-50">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">Reschedule Appointment</Dialog.Title>
            <div className="mb-4 p-3 bg-slate-50 rounded-lg">
              <div className="font-medium">{formData.patientName}</div>
              <div className="text-sm text-slate-500">{formData.treatment}</div>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">New Date</label>
                  <input required type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">New Time</label>
                  <select required value={formData.time} onChange={e => setFormData({...formData, time: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                    <option value="">Select</option>
                    {["06:30 PM", "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM", "09:00 PM", "09:30 PM", "10:00 PM"].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Update Notes</label>
                  <textarea rows={2} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">Update</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}