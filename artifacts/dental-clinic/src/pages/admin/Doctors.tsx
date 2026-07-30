import { useState, useEffect } from "react";
import { getDoctors, addDoctor, updateDoctor, deleteDoctor } from "@/lib/services/doctors";
import type { Doctor } from "@/types";
import { Plus, Search, MoreVertical, Edit2, Trash2, Activity, UserRound } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

export default function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [currentDoctor, setCurrentDoctor] = useState<Doctor | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    qualification: "",
    experience: "",
    specializations: "",
    availableDays: "",
    timeSlots: "",
    bio: "",
    isActive: true
  });

  const loadData = () => {
    setLoading(true);
    getDoctors()
      .then(setDoctors)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoctor({
        name: formData.name,
        qualification: formData.qualification,
        experience: formData.experience,
        specializations: formData.specializations.split(",").map(s => s.trim()),
        availableDays: formData.availableDays.split(",").map(s => s.trim()),
        timeSlots: formData.timeSlots.split(",").map(s => s.trim()),
        leaveDates: [],
        branchIds: [],
        bio: formData.bio,
        isActive: formData.isActive
      });
      setIsAddOpen(false);
      resetForm();
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to add doctor");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDoctor?.id) return;
    try {
      await updateDoctor(currentDoctor.id, {
        name: formData.name,
        qualification: formData.qualification,
        experience: formData.experience,
        specializations: formData.specializations.split(",").map(s => s.trim()),
        availableDays: formData.availableDays.split(",").map(s => s.trim()),
        timeSlots: formData.timeSlots.split(",").map(s => s.trim()),
        bio: formData.bio,
        isActive: formData.isActive
      });
      setIsEditOpen(false);
      setCurrentDoctor(null);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to update doctor");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this doctor?")) return;
    try {
      await deleteDoctor(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (doc: Doctor) => {
    setCurrentDoctor(doc);
    setFormData({
      name: doc.name,
      qualification: doc.qualification,
      experience: doc.experience,
      specializations: doc.specializations.join(", "),
      availableDays: doc.availableDays.join(", "),
      timeSlots: doc.timeSlots.join(", "),
      bio: doc.bio || "",
      isActive: doc.isActive
    });
    setIsEditOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: "", qualification: "", experience: "", specializations: "", availableDays: "", timeSlots: "", bio: "", isActive: true
    });
  };

  const filtered = doctors.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Doctors</h2>
        <button 
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Doctor
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search doctors..."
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
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((doc) => (
            <div key={doc.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
              <div className="p-6 border-b border-slate-100 flex items-start gap-4">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0">
                  <UserRound className="w-8 h-8" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{doc.name}</h3>
                  <div className="text-sm text-primary font-medium">{doc.qualification}</div>
                  <div className="text-xs text-slate-500 mt-1">{doc.experience} Experience</div>
                </div>
                <DropdownMenu.Root>
                  <DropdownMenu.Trigger asChild>
                    <button className="p-1.5 -mr-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors">
                      <MoreVertical className="w-5 h-5" />
                    </button>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Portal>
                    <DropdownMenu.Content className="min-w-[120px] bg-white rounded-xl shadow-lg border border-slate-100 p-1 z-50">
                      <DropdownMenu.Item onClick={() => openEdit(doc)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none">
                        <Edit2 className="w-4 h-4" /> Edit
                      </DropdownMenu.Item>
                      <DropdownMenu.Item onClick={() => handleDelete(doc.id!)} className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg cursor-pointer outline-none">
                        <Trash2 className="w-4 h-4" /> Delete
                      </DropdownMenu.Item>
                    </DropdownMenu.Content>
                  </DropdownMenu.Portal>
                </DropdownMenu.Root>
              </div>
              <div className="p-6 flex-1 flex flex-col gap-4">
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Specializations</div>
                  <div className="flex flex-wrap gap-2">
                    {doc.specializations.map((s, i) => (
                      <span key={i} className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-medium">{s}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Availability</div>
                  <p className="text-sm text-slate-700">{doc.availableDays.join(", ")}</p>
                  <p className="text-sm text-slate-500 mt-1">{doc.timeSlots.join(", ")}</p>
                </div>
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${doc.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {doc.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
              No doctors found.
            </div>
          )}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog.Root open={isAddOpen || isEditOpen} onOpenChange={(open) => {
        if (!open) { setIsAddOpen(false); setIsEditOpen(false); }
      }}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-2xl shadow-xl p-6 z-50 max-h-[90vh] overflow-y-auto">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">{isEditOpen ? "Edit Doctor" : "Add Doctor"}</Dialog.Title>
            <form onSubmit={isEditOpen ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Name *</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="Dr. Jane Doe" />
                </div>
                
                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Qualification *</label>
                  <input required type="text" value={formData.qualification} onChange={e => setFormData({...formData, qualification: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="BDS, MDS" />
                </div>

                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Experience *</label>
                  <input required type="text" value={formData.experience} onChange={e => setFormData({...formData, experience: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="10+ Years" />
                </div>

                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Specializations (comma separated) *</label>
                  <input required type="text" value={formData.specializations} onChange={e => setFormData({...formData, specializations: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="Root Canal, Implants" />
                </div>

                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Available Days (comma separated) *</label>
                  <input required type="text" value={formData.availableDays} onChange={e => setFormData({...formData, availableDays: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="Mon, Tue, Wed" />
                </div>

                <div className="col-span-2 md:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Time Slots (comma separated) *</label>
                  <input required type="text" value={formData.timeSlots} onChange={e => setFormData({...formData, timeSlots: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="6:30 PM - 10:00 PM" />
                </div>

                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Bio</label>
                  <textarea rows={3} value={formData.bio} onChange={e => setFormData({...formData, bio: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" />
                </div>

                <div className="col-span-2 flex items-center gap-2">
                  <input type="checkbox" id="isActive" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-4 h-4 text-primary rounded border-slate-300" />
                  <label htmlFor="isActive" className="text-sm font-medium text-slate-700">Active (Available for appointments)</label>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">Save Doctor</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}