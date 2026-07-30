import { useState, useEffect } from "react";
import { getReviews, addReview, updateReview, deleteReview } from "@/lib/services/reviews";
import type { Review } from "@/types";
import { Plus, Search, MoreVertical, Edit2, Trash2, Activity, Star, Eye, EyeOff } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [currentReview, setCurrentReview] = useState<Review | null>(null);

  const [formData, setFormData] = useState({
    patientName: "",
    rating: 5,
    comment: "",
    treatment: "",
    isVisible: true
  });

  const loadData = () => {
    setLoading(true);
    getReviews()
      .then(setReviews)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addReview({
        ...formData,
        source: "manual"
      });
      setIsAddOpen(false);
      resetForm();
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to add review");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentReview?.id) return;
    try {
      await updateReview(currentReview.id, formData);
      setIsEditOpen(false);
      setCurrentReview(null);
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to update review");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review?")) return;
    try {
      await deleteReview(id);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleVisibility = async (id: string, isVisible: boolean) => {
    try {
      await updateReview(id, { isVisible: !isVisible });
      setReviews(reviews.map(r => r.id === id ? { ...r, isVisible: !isVisible } : r));
    } catch (err) {
      console.error(err);
    }
  };

  const openEdit = (rev: Review) => {
    setCurrentReview(rev);
    setFormData({
      patientName: rev.patientName,
      rating: rev.rating,
      comment: rev.comment,
      treatment: rev.treatment || "",
      isVisible: rev.isVisible
    });
    setIsEditOpen(true);
  };

  const resetForm = () => {
    setFormData({
      patientName: "", rating: 5, comment: "", treatment: "", isVisible: true
    });
  };

  const filtered = reviews.filter(r => 
    r.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.comment.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Patient Reviews</h2>
        <button 
          onClick={() => { resetForm(); setIsAddOpen(true); }}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Review
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search reviews..."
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
                  <th className="px-6 py-4 font-medium">Rating</th>
                  <th className="px-6 py-4 font-medium w-1/3">Comment</th>
                  <th className="px-6 py-4 font-medium text-center">Visible</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((rev) => (
                  <tr key={rev.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{rev.patientName}</div>
                      <div className="text-xs text-slate-500">{rev.treatment || 'General'}</div>
                      <div className="text-xs text-slate-400 mt-1">{rev.createdAt?.toDate().toLocaleDateString() || ''}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, j) => (
                          <Star key={j} className={`w-3.5 h-3.5 ${j < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="line-clamp-2 text-slate-700" title={rev.comment}>{rev.comment}</p>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button 
                        onClick={() => toggleVisibility(rev.id!, rev.isVisible)}
                        className={`p-1.5 rounded-lg transition-colors ${rev.isVisible ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
                        title={rev.isVisible ? "Visible on website" : "Hidden from website"}
                      >
                        {rev.isVisible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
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
                            <DropdownMenu.Item onClick={() => openEdit(rev)} className="flex items-center gap-2 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer outline-none">
                              <Edit2 className="w-4 h-4" /> Edit
                            </DropdownMenu.Item>
                            <DropdownMenu.Item onClick={() => handleDelete(rev.id!)} className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg cursor-pointer outline-none">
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
                      No reviews found.
                    </td>
                  </tr>
                )}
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
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">{isEditOpen ? "Edit Review" : "Add Review"}</Dialog.Title>
            <form onSubmit={isEditOpen ? handleEditSubmit : handleAddSubmit} className="space-y-4">
              
              <div>
                <label className="text-sm font-medium text-slate-700">Patient Name *</label>
                <input required type="text" value={formData.patientName} onChange={e => setFormData({...formData, patientName: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Treatment (Optional)</label>
                <input type="text" value={formData.treatment} onChange={e => setFormData({...formData, treatment: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 block mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button type="button" key={star} onClick={() => setFormData({...formData, rating: star})}>
                      <Star className={`w-8 h-8 ${star <= formData.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Comment *</label>
                <textarea required rows={4} value={formData.comment} onChange={e => setFormData({...formData, comment: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" />
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="visible" checked={formData.isVisible} onChange={e => setFormData({...formData, isVisible: e.target.checked})} className="w-4 h-4 text-primary rounded border-slate-300" />
                <label htmlFor="visible" className="text-sm font-medium text-slate-700">Show on public website</label>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setIsAddOpen(false); setIsEditOpen(false); }} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">Save Review</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}