import { useState, useEffect } from "react";
import { getGalleryItems, uploadGalleryItem, deleteGalleryItem } from "@/lib/services/gallery";
import type { GalleryItem } from "@/types";
import { Upload, Trash2, Activity, Image as ImageIcon } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

const CATEGORIES = ["all", "before-after", "clinic", "certificate", "team"];

export default function Gallery() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    category: "clinic" as GalleryItem["category"],
    caption: "",
    file: null as File | null
  });

  const loadData = () => {
    setLoading(true);
    getGalleryItems()
      .then(setItems)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.file) return;
    
    setUploading(true);
    try {
      await uploadGalleryItem(formData.file, formData.title, formData.category, formData.caption);
      setIsUploadOpen(false);
      setFormData({ title: "", category: "clinic", caption: "", file: null });
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, storagePath?: string) => {
    if (!confirm("Delete this image?")) return;
    try {
      await deleteGalleryItem(id, storagePath);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = items.filter(i => filter === "all" || i.category === filter);

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Gallery</h2>
        <button 
          onClick={() => { setFormData({ title: "", category: "clinic", caption: "", file: null }); setIsUploadOpen(true); }}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Upload className="w-4 h-4" /> Upload Image
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap capitalize transition-colors ${
              filter === cat 
                ? "bg-slate-900 text-white" 
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {cat.replace('-', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex py-12 items-center justify-center">
          <Activity className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
          {filtered.map((item) => (
            <div key={item.id} className="break-inside-avoid bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden group">
              <div className="relative aspect-auto">
                <img src={item.imageUrl} alt={item.title} className="w-full h-auto object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-4">
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleDelete(item.id!, item.storagePath)}
                      className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                      title="Delete Image"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div>
                    <div className="text-white font-bold mb-1">{item.title}</div>
                    <div className="text-white/80 text-xs capitalize bg-white/20 inline-block px-2 py-0.5 rounded backdrop-blur-sm">{item.category.replace('-', ' ')}</div>
                  </div>
                </div>
              </div>
              {item.caption && (
                <div className="p-4 text-sm text-slate-600">
                  {item.caption}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="py-24 text-center bg-white rounded-3xl border border-slate-200">
          <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <ImageIcon className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">No images found</h3>
          <p className="text-slate-500">Upload some images to populate the gallery.</p>
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog.Root open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-xl p-6 z-50">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">Upload Gallery Image</Dialog.Title>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              
              <div>
                <label className="text-sm font-medium text-slate-700">Image Title *</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. Front Desk" />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Category</label>
                <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                  <option value="clinic">Clinic / Infrastructure</option>
                  <option value="before-after">Before & After</option>
                  <option value="team">Team & Doctors</option>
                  <option value="certificate">Certificates / Awards</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Image File *</label>
                <input required type="file" accept="image/*" onChange={e => setFormData({...formData, file: e.target.files?.[0] || null})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Caption (Optional)</label>
                <textarea rows={2} value={formData.caption} onChange={e => setFormData({...formData, caption: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" placeholder="Short description..." />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsUploadOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium" disabled={uploading}>Cancel</button>
                <button type="submit" disabled={uploading || !formData.file} className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2">
                  {uploading ? <Activity className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploading ? "Uploading..." : "Upload Image"}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}