import { useState, useEffect } from "react";
import { useBranch } from "@/context/BranchContext";
import { getPayments, addPayment, updatePayment, deletePayment } from "@/lib/services/payments";
import { getPatients } from "@/lib/services/patients";
import type { Payment, Patient } from "@/types";
import { Plus, Search, MoreVertical, Edit2, Trash2, Activity, IndianRupee } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

export default function Payments() {
  const { selectedBranch } = useBranch();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [methodFilter, setMethodFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [currentPayment, setCurrentPayment] = useState<Payment | null>(null);

  const [formData, setFormData] = useState({
    patientId: "",
    patientName: "",
    treatmentName: "",
    amount: 0,
    method: "cash" as "cash" | "upi" | "card" | "online",
    status: "paid" as "paid" | "pending" | "partial",
    notes: ""
  });

  const loadData = () => {
    if (!selectedBranch) return;
    setLoading(true);
    Promise.all([
      getPayments(selectedBranch.id),
      getPatients(selectedBranch.id)
    ])
    .then(([pays, pats]) => {
      setPayments(pays);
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
      await addPayment({
        ...formData,
        branchId: selectedBranch.id,
      });
      setIsAddOpen(false);
      resetForm();
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to add payment");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPayment?.id) return;
    try {
      await updatePayment(currentPayment.id, formData);
      setIsEditOpen(false);
      setCurrentPayment(null);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to update payment");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this payment record?")) return;
    try {
      await deletePayment(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (pay: Payment) => {
    setCurrentPayment(pay);
    setFormData({
      patientId: pay.patientId,
      patientName: pay.patientName,
      treatmentName: pay.treatmentName || "",
      amount: pay.amount,
      method: pay.method,
      status: pay.status,
      notes: pay.notes || ""
    });
    setIsEditOpen(true);
  };

  const resetForm = () => {
    setFormData({
      patientId: "", patientName: "", treatmentName: "", amount: 0, method: "cash", status: "paid", notes: ""
    });
  };

  const filtered = payments.filter(p => {
    if (methodFilter !== "all" && p.method !== methodFilter) return false;
    if (statusFilter !== "all" && p.status !== statusFilter) return false;
    if (searchTerm && !p.patientName.toLowerCase().includes(searchTerm.toLowerCase()) && !p.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const totalRevenue = payments.filter(p => p.status === "paid").reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Payments & Invoices</h2>
        <button 
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Record Payment
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-6">
        <div className="w-14 h-14 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
          <IndianRupee className="w-7 h-7" />
        </div>
        <div>
          <div className="text-sm text-slate-500 font-medium">Total Collected Revenue</div>
          <div className="text-3xl font-bold text-slate-900">₹{totalRevenue.toLocaleString()}</div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search invoice or patient..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:border-primary bg-slate-50"
          />
        </div>
        <select value={methodFilter} onChange={e => setMethodFilter(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-primary bg-slate-50">
          <option value="all">All Methods</option>
          <option value="cash">Cash</option>
          <option value="upi">UPI</option>
          <option value="card">Card</option>
          <option value="online">Online</option>
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-slate-200 rounded-lg px-3 py-2 outline-none focus:border-primary bg-slate-50">
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="partial">Partial</option>
        </select>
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
                  <th className="px-6 py-4 font-medium">Invoice No</th>
                  <th className="px-6 py-4 font-medium">Patient & Treatment</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Method</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{pay.invoiceNumber}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{pay.patientName}</div>
                      <div className="text-xs text-slate-500">{pay.treatmentName || 'General'}</div>
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-900">₹{pay.amount}</td>
                    <td className="px-6 py-4 capitalize">{pay.method}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                        pay.status === 'paid' ? 'bg-green-100 text-green-700' :
                        pay.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {pay.status}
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
                            <DropdownMenu.Item onClick={() => openEdit(pay)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none">
                              <Edit2 className="w-4 h-4" /> Edit
                            </DropdownMenu.Item>
                            <DropdownMenu.Item onClick={() => handleDelete(pay.id!)} className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg cursor-pointer outline-none">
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
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-xl p-6 z-50">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">{isEditOpen ? "Edit Payment" : "Record Payment"}</Dialog.Title>
            <form onSubmit={isEditOpen ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              
              {!isEditOpen && (
                <div>
                  <label className="text-sm font-medium text-slate-700">Patient *</label>
                  <select required value={formData.patientId} onChange={e => handlePatientSelect(e.target.value)} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-slate-700">Treatment / Reason</label>
                <input type="text" value={formData.treatmentName} onChange={e => setFormData({...formData, treatmentName: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Amount (₹) *</label>
                <input required type="number" min="0" value={formData.amount} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">Method</label>
                  <select required value={formData.method} onChange={e => setFormData({...formData, method: e.target.value as any})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                    <option value="cash">Cash</option>
                    <option value="upi">UPI</option>
                    <option value="card">Card</option>
                    <option value="online">Online</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700">Status</label>
                  <select required value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                    <option value="paid">Paid</option>
                    <option value="partial">Partial</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Notes (Optional)</label>
                <textarea rows={2} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">Save Payment</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}