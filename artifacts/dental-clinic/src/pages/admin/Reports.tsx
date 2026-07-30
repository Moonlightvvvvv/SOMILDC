import { useState, useEffect } from "react";
import { getPatients } from "@/lib/services/patients";
import { getAllReports, uploadReport, deleteReport } from "@/lib/services/reports";
import type { Patient, Report } from "@/types";
import { Search, Upload, File as FileIcon, FileText, Image as ImageIcon, Trash2, Activity, Download } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

const iconMap = {
  pdf: FileText,
  xray: ImageIcon,
  image: ImageIcon,
  prescription: FileText,
  "treatment-plan": FileText,
};

export default function Reports() {
  const [reports, setReports] = useState<Report[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    patientId: "",
    type: "pdf" as Report["type"],
    notes: "",
    file: null as File | null
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      getAllReports(),
      getPatients()
    ])
    .then(([reps, pats]) => {
      setReports(reps);
      setPatients(pats);
    })
    .catch(console.error)
    .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.file || !formData.patientId) return;
    
    setUploading(true);
    try {
      const patient = patients.find(p => p.id === formData.patientId);
      if (!patient) throw new Error("Patient not found");
      
      await uploadReport(patient.id!, patient.name, formData.file, formData.type, formData.notes);
      setIsUploadOpen(false);
      setFormData({ patientId: "", type: "pdf", notes: "", file: null });
      loadData();
    } catch (err) {
      console.error(err);
      alert("Failed to upload report");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, storagePath?: string) => {
    if (!confirm("Delete this report permanently?")) return;
    try {
      await deleteReport(id, storagePath);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = reports.filter(r => 
    r.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.fileName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Patient Reports</h2>
        <button 
          onClick={() => { setFormData({ patientId: "", type: "pdf", notes: "", file: null }); setIsUploadOpen(true); }}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Upload className="w-4 h-4" /> Upload Report
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by patient name or file name..."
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
          {filtered.map((report) => {
            const Icon = iconMap[report.type] || FileIcon;
            return (
              <div key={report.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col group">
                <div className="p-5 flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-slate-900 truncate" title={report.fileName}>{report.fileName}</div>
                    <div className="text-sm font-medium text-slate-600">{report.patientName}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <span className="capitalize px-2 py-0.5 bg-slate-100 rounded-md">{report.type}</span>
                      <span>{report.uploadedAt?.toDate().toLocaleDateString() || ""}</span>
                      {report.fileSize && <span>{(report.fileSize / 1024 / 1024).toFixed(2)} MB</span>}
                    </div>
                  </div>
                </div>
                {report.notes && (
                  <div className="px-5 pb-4 text-sm text-slate-600 line-clamp-2">
                    Note: {report.notes}
                  </div>
                )}
                <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-between gap-2">
                  <a 
                    href={report.fileUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-1 py-2 flex items-center justify-center gap-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Download className="w-4 h-4" /> View/Download
                  </a>
                  <button 
                    onClick={() => handleDelete(report.id!, report.storagePath)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
              No reports found.
            </div>
          )}
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog.Root open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-xl p-6 z-50">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">Upload Patient Report</Dialog.Title>
            <form onSubmit={handleUploadSubmit} className="space-y-4">
              
              <div>
                <label className="text-sm font-medium text-slate-700">Patient *</label>
                <select required value={formData.patientId} onChange={e => setFormData({...formData, patientId: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                  <option value="">Select Patient</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name} - {p.mobile}</option>)}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Report Type</label>
                <select required value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                  <option value="pdf">PDF Document</option>
                  <option value="xray">X-Ray Image</option>
                  <option value="image">General Image</option>
                  <option value="prescription">Prescription</option>
                  <option value="treatment-plan">Treatment Plan</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">File *</label>
                <input required type="file" onChange={e => setFormData({...formData, file: e.target.files?.[0] || null})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">Notes (Optional)</label>
                <textarea rows={2} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" placeholder="Description of the report..." />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsUploadOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium" disabled={uploading}>Cancel</button>
                <button type="submit" disabled={uploading || !formData.file || !formData.patientId} className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2">
                  {uploading ? <Activity className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  {uploading ? "Uploading..." : "Upload File"}
                </button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}