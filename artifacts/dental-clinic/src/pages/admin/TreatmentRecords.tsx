import { useState, useEffect } from "react";
import { useBranch } from "@/context/BranchContext";
import { getTreatmentRecords, addTreatmentRecord, updateTreatmentRecord, deleteTreatmentRecord } from "@/lib/services/treatmentService";
import { getPatients } from "@/lib/services/patients";
import type { TreatmentRecord, Patient } from "@/types";
import { Plus, Search, MoreVertical, Edit2, Trash2, Activity } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

export default function TreatmentRecords() {
  const { selectedBranch } = useBranch();
  const [records, setRecords] = useState<TreatmentRecord[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<TreatmentRecord | null>(null);

  const [formData, setFormData] = useState({
    patientId: "",
    patientName: "",
    treatmentName: "",
    totalCost: 0,
    paidAmount: 0,
    totalSessions: 1,
    completedSessions: 0,
    nextVisit: "",
    notes: "",
    status: "active" as "active" | "completed" | "paused"
  });

  const loadData = () => {
    if (!selectedBranch) return;
    setLoading(true);
    Promise.all([
      getTreatmentRecords(undefined, selectedBranch.id),
      getPatients(selectedBranch.id)
    ])
    .then(([recs, pats]) => {
      setRecords(recs);
      setPatients(pats);
    })
    .catch(console.error)
    .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [selectedBranch]);

  const handlePatientSelect = (patientId: string) => {
    const p = patients.find(p => p.id === patientId);
    if (p) {
      setFormData(prev => ({ ...prev, patientId, patientName: p.name }));
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranch) return;
    try {
      await addTreatmentRecord({
        ...formData,
        branchId: selectedBranch.id,
        remainingAmount: formData.totalCost - formData.paidAmount
      });
      setIsAddOpen(false);
      resetForm();
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to add record");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentRecord?.id) return;
    try {
      await updateTreatmentRecord(currentRecord.id, formData);
      setIsEditOpen(false);
      setCurrentRecord(null);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to update record");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this treatment record?")) return;
    try {
      await deleteTreatmentRecord(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (rec: TreatmentRecord) => {
    setCurrentRecord(rec);
    setFormData({
      patientId: rec.patientId,
      patientName: rec.patientName,
      treatmentName: rec.treatmentName,
      totalCost: rec.totalCost,
      paidAmount: rec.paidAmount,
      totalSessions: rec.totalSessions,
      completedSessions: rec.completedSessions,
      nextVisit: rec.nextVisit || "",
      notes: rec.notes || "",
      status: rec.status
    });
    setIsEditOpen(true);
  };

  const resetForm = () => {
    setFormData({
      patientId: "", patientName: "", treatmentName: "", totalCost: 0, paidAmount: 0,
      totalSessions: 1, completedSessions: 0, nextVisit: "", notes: "", status: "active"
    });
  };

  const filtered = records.filter(r => 
    r.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.treatmentName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Treatment Records</h2>
        <button 
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> New Record
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by patient or treatment..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-primary bg-slate-50"
          />
        </div>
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
                  <th className="px-6 py-4 font-medium">Patient</th>
                  <th className="px-6 py-4 font-medium">Treatment</th>
                  <th className="px-6 py-4 font-medium">Financials</th>
                  <th className="px-6 py-4 font-medium">Progress</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{rec.patientName}</td>
                    <td className="px-6 py-4">{rec.treatmentName}</td>
                    <td className="px-6 py-4">
                      <div className="text-slate-900">Total: ₹{rec.totalCost}</div>
                      <div className="text-xs text-slate-500">Paid: ₹{rec.paidAmount}</div>
                      {rec.remainingAmount > 0 && <div className="text-xs text-red-500 font-medium">Due: ₹{rec.remainingAmount}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-full bg-slate-200 rounded-full h-1.5 mb-1">
                        <div className="bg-primary h-1.5 rounded-full" style={{ width: `${(rec.completedSessions / rec.totalSessions) * 100}%` }}></div>
                      </div>
                      <div className="text-xs text-slate-500 text-center">{rec.completedSessions} of {rec.totalSessions} sessions</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        rec.status === 'completed' ? 'bg-green-100 text-green-700' :
                        rec.status === 'active' ? 'bg-blue-100 text-blue-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {rec.status.toUpperCase()}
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
                          <DropdownMenu.Content className="min-w-[120px] bg-white rounded-xl shadow-lg border border-slate-100 p-1 z-50">
                            <DropdownMenu.Item onClick={() => openEdit(rec)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none">
                              <Edit2 className="w-4 h-4" /> Edit
                            </DropdownMenu.Item>
                            <DropdownMenu.Item onClick={() => handleDelete(rec.id!)} className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg cursor-pointer outline-none">
                              <Trash2 className="w-4 h-4" /> Delete
                            </DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu.Portal>
                      </DropdownMenu.Root>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog.Root open={isAddOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) { setIsAddOpen(false); setIsEditOpen(false); }
      }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-xl bg-white rounded-2xl shadow-xl p-6 z-50 max-h-[90vh] overflow-y-auto">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">{isEditOpen ? "Edit" : "New"} Treatment Record</Dialog.Title>
            <form onSubmit={isEditOpen ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Patient *</label>
                  <select required value={formData.patientId} onChange={e => handlePatientSelect(e.target.value)} disabled={isEditOpen} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name} - {p.mobile}</option>)}
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Treatment Name *</label>
                  <input required type="text" value={formData.treatmentName} onChange={e => setFormData({...formData, treatmentName: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-slate-700">Total Cost (₹) *</label>
                  <input required type="number" min="0" value={formData.totalCost} onChange={e => setFormData({...formData, totalCost: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Paid Amount (₹)</label>
                  <input required type="number" min="0" value={formData.paidAmount} onChange={e => setFormData({...formData, paidAmount: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="col-span-2 bg-slate-50 p-3 rounded-lg flex justify-between items-center">
                  <span className="text-sm font-medium text-slate-700">Remaining Due:</span>
                  <span className="text-lg font-bold text-slate-900">₹{formData.totalCost - formData.paidAmount}</span>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">Total Sessions</label>
                  <input required type="number" min="1" value={formData.totalSessions} onChange={e => setFormData({...formData, totalSessions: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Completed Sessions</label>
                  <input required type="number" min="0" max={formData.totalSessions} value={formData.completedSessions} onChange={e => setFormData({...formData, completedSessions: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">Next Visit</label>
                  <input type="date" value={formData.nextVisit} onChange={e => setFormData({...formData, nextVisit: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Status</label>
                  <select required value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Clinical Notes</label>
                  <textarea rows={3} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">Save Record</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}