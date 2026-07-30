import { useState, useEffect } from "react";
import { getBranches, addBranch, updateBranch, deleteBranch } from "@/lib/services/branches";
import { useBranch } from "@/context/BranchContext";
import type { Branch } from "@/types";
import { Plus, Edit2, Trash2, Activity, Building2, Phone, Clock, MapPin, CheckCircle2, XCircle } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

const EMPTY_FORM: Omit<Branch, "id"> = {
  name: "",
  address: "",
  phone: "",
  email: "",
  timing: "",
  isActive: true,
};

export default function Branches() {
  const { reload: reloadBranchContext } = useBranch();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [current, setCurrent] = useState<Branch | null>(null);
  const [formData, setFormData] = useState<Omit<Branch, "id">>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      setBranches(await getBranches());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAdd = () => {
    setFormData(EMPTY_FORM);
    setError("");
    setIsAddOpen(true);
  };

  const openEdit = (branch: Branch) => {
    setCurrent(branch);
    setFormData({
      name: branch.name,
      address: branch.address,
      phone: branch.phone,
      email: branch.email ?? "",
      timing: branch.timing,
      isActive: branch.isActive,
    });
    setError("");
    setIsEditOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await addBranch(formData);
      setIsAddOpen(false);
      await loadData();
      reloadBranchContext();
    } catch (err: any) {
      setError("Failed to add branch. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current?.id) return;
    setSaving(true);
    setError("");
    try {
      await updateBranch(current.id, formData);
      setIsEditOpen(false);
      setCurrent(null);
      await loadData();
      reloadBranchContext();
    } catch (err: any) {
      setError("Failed to update branch. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (branch: Branch) => {
    if (!branch.id) return;
    try {
      await updateBranch(branch.id, { isActive: !branch.isActive });
      await loadData();
      reloadBranchContext();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (branch: Branch) => {
    if (branches.length <= 1) {
      alert("You must keep at least one branch.");
      return;
    }
    if (!confirm(`Delete "${branch.name}"? This cannot be undone.`)) return;
    try {
      await deleteBranch(branch.id!);
      await loadData();
      reloadBranchContext();
    } catch (err) {
      console.error(err);
    }
  };

  const BranchForm = () => (
    <form onSubmit={isEditOpen ? handleEditSubmit : handleAddSubmit} className="space-y-4">
      {error && (
        <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">{error}</div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="text-sm font-medium text-slate-700">Branch Name *</label>
          <input
            required
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none"
            placeholder="e.g. Main Clinic"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Phone *</label>
          <input
            required
            type="tel"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none"
            placeholder="+91 XXXXX XXXXX"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none"
            placeholder="branch@clinic.com"
          />
        </div>
        <div className="col-span-2">
          <label className="text-sm font-medium text-slate-700">Address *</label>
          <textarea
            required
            rows={2}
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none"
            placeholder="Full street address"
          />
        </div>
        <div className="col-span-2">
          <label className="text-sm font-medium text-slate-700">Timing *</label>
          <input
            required
            type="text"
            value={formData.timing}
            onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
            className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none"
            placeholder="Mon–Sat: 6:30 PM–10:00 PM | Sunday: Closed"
          />
        </div>
        <div className="col-span-2 flex items-center gap-2">
          <input
            type="checkbox"
            id="branchActive"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="w-4 h-4 text-primary rounded border-slate-300"
          />
          <label htmlFor="branchActive" className="text-sm font-medium text-slate-700">
            Branch is active
          </label>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
        <button
          type="button"
          disabled={saving}
          onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }}
          className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
        >
          {saving && <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
          {isEditOpen ? "Save Changes" : "Add Branch"}
        </button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Branches</h2>
        <button
          onClick={openAdd}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Branch
        </button>
      </div>

      {loading ? (
        <div className="flex py-12 items-center justify-center">
          <Activity className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {branches.map((branch) => (
            <div
              key={branch.id}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col"
            >
              <div className="p-6 flex items-start gap-4 border-b border-slate-100">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold text-slate-900">{branch.name}</h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        branch.isActive
                          ? "bg-green-100 text-green-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {branch.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  {branch.email && (
                    <p className="text-sm text-slate-500 mt-0.5">{branch.email}</p>
                  )}
                </div>
              </div>

              <div className="p-6 flex-1 space-y-3 text-sm">
                <div className="flex items-start gap-2 text-slate-700">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>{branch.address}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{branch.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{branch.timing}</span>
                </div>
              </div>

              <div className="px-6 pb-6 flex gap-2 flex-wrap">
                <button
                  onClick={() => openEdit(branch)}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleToggleActive(branch)}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    branch.isActive
                      ? "text-amber-600 bg-amber-50 hover:bg-amber-100"
                      : "text-green-600 bg-green-50 hover:bg-green-100"
                  }`}
                >
                  {branch.isActive ? (
                    <><XCircle className="w-3.5 h-3.5" /> Deactivate</>
                  ) : (
                    <><CheckCircle2 className="w-3.5 h-3.5" /> Activate</>
                  )}
                </button>
                <button
                  onClick={() => handleDelete(branch)}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}

          {branches.length === 0 && (
            <div className="col-span-full py-16 text-center bg-white rounded-2xl border border-slate-200">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-semibold text-slate-700 mb-1">No branches yet</h3>
              <p className="text-sm text-slate-500">Add your first clinic branch to get started.</p>
            </div>
          )}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog.Root open={isAddOpen} onOpenChange={setIsAddOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 z-50 max-h-[90vh] overflow-y-auto">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">Add Branch</Dialog.Title>
            <BranchForm />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Edit Dialog */}
      <Dialog.Root open={isEditOpen} onOpenChange={setIsEditOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 z-50 max-h-[90vh] overflow-y-auto">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">Edit Branch</Dialog.Title>
            <BranchForm />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
