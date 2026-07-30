import { useState, useEffect } from "react";
import { useBranch } from "@/context/BranchContext";
import { getPatients, addPatient, updatePatient, deletePatient } from "@/lib/services/patients";
import { getAppointments } from "@/lib/services/appointments";
import { getTreatmentRecords } from "@/lib/services/treatmentService";
import { getPatientPayments } from "@/lib/services/payments";
import type { Patient, Appointment, TreatmentRecord, Payment } from "@/types";
import { Plus, Search, User as UserIcon, Phone, MapPin, Activity, X } from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";

export default function Patients() {
  const { selectedBranch } = useBranch();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  
  // Detail views data
  const [patientAppts, setPatientAppts] = useState<Appointment[]>([]);
  const [patientRecords, setPatientRecords] = useState<TreatmentRecord[]>([]);
  const [patientPayments, setPatientPayments] = useState<Payment[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"info" | "appointments" | "records" | "payments">("info");

  const [formData, setFormData] = useState<Partial<Patient>>({
    name: "", mobile: "", email: "", dob: "", gender: "male",
    address: "", medicalHistory: "", allergies: "", notes: ""
  });

  const loadPatients = () => {
    if (!selectedBranch) return;
    setLoading(true);
    getPatients(selectedBranch.id)
      .then(setPatients)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPatients();
  }, [selectedBranch]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranch) return;
    try {
      await addPatient({
        ...formData as Patient,
        branchId: selectedBranch.id
      });
      setIsAddOpen(false);
      setFormData({ name: "", mobile: "", email: "", dob: "", gender: "male", address: "", medicalHistory: "", allergies: "", notes: "" });
      loadPatients();
    } catch (err) {
      console.error(err);
      alert("Failed to add patient");
    }
  };

  const openPatientDetails = async (patient: Patient) => {
    setSelectedPatient(patient);
    setActiveTab("info");
    if (!patient.id) return;
    
    setDetailsLoading(true);
    try {
      // Need to filter appointments clientside by patientName/Mobile since patientId wasn't strictly enforced in booking
      const allAppts = await getAppointments();
      const filteredAppts = allAppts.filter(a => a.patientMobile === patient.mobile);
      setPatientAppts(filteredAppts);

      const records = await getTreatmentRecords(patient.id);
      setPatientRecords(records);

      const payments = await getPatientPayments(patient.id);
      setPatientPayments(payments);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const filtered = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.mobile.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Patients</h2>
        <button 
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Patient
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-wrap gap-4 items-center">
        <div className="relative flex-1 min-w-[250px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by name or mobile..."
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
                  <th className="px-6 py-4 font-medium">Patient Details</th>
                  <th className="px-6 py-4 font-medium">Contact</th>
                  <th className="px-6 py-4 font-medium">Registered</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((patient) => (
                  <tr key={patient.id} onClick={() => openPatientDetails(patient)} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {patient.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-slate-900">{patient.name}</div>
                          {patient.gender && <div className="text-xs text-slate-500 capitalize">{patient.gender} {patient.dob && `• ${new Date().getFullYear() - new Date(patient.dob).getFullYear()}y`}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1"><Phone className="w-3 h-3"/> {patient.mobile}</div>
                      {patient.email && <div className="text-xs text-slate-500 mt-1">{patient.email}</div>}
                    </td>
                    <td className="px-6 py-4">
                      {patient.createdAt?.toDate().toLocaleDateString() || "N/A"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-primary font-medium text-sm hover:underline">View Profile</button>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      No patients found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Patient Dialog */}
      <Dialog.Root open={isAddOpen} onOpenChange={setIsAddOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-2xl bg-white rounded-2xl shadow-xl p-6 z-50 max-h-[90vh] overflow-y-auto">
            <Dialog.Title className="text-xl font-bold text-slate-900 mb-4">Add New Patient</Dialog.Title>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Full Name *</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Mobile *</label>
                  <input required type="tel" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="text-sm font-medium text-slate-700">Email</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="col-span-2 sm:col-span-1 grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-sm font-medium text-slate-700">DOB</label>
                    <input type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-700">Gender</label>
                    <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as any})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white">
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Address</label>
                  <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Medical History / Allergies</label>
                  <textarea rows={2} value={formData.medicalHistory} onChange={e => setFormData({...formData, medicalHistory: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" placeholder="Diabetic, BP, Penicillin allergy etc." />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium text-slate-700">Notes</label>
                  <textarea rows={2} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-primary outline-none resize-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary/90">Save Patient</button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Patient Detail Drawer */}
      <Dialog.Root open={!!selectedPatient} onOpenChange={(open) => !open && setSelectedPatient(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 backdrop-blur-sm" />
          <Dialog.Content className="fixed right-0 top-0 bottom-0 w-full max-w-2xl bg-slate-50 shadow-2xl z-50 overflow-hidden flex flex-col">
            {selectedPatient && (
              <>
                <div className="bg-white p-6 border-b border-slate-200 flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white text-2xl font-bold">
                      {selectedPatient.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">{selectedPatient.name}</h2>
                      <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                        <span className="flex items-center gap-1"><Phone className="w-3 h-3"/> {selectedPatient.mobile}</span>
                        {selectedPatient.gender && <span className="capitalize">{selectedPatient.gender}</span>}
                      </div>
                    </div>
                  </div>
                  <button onClick={() => setSelectedPatient(null)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex px-6 bg-white border-b border-slate-200 gap-6">
                  {(["info", "appointments", "records", "payments"] as const).map(tab => (
                    <button 
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-900'}`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                  {detailsLoading ? (
                    <div className="flex justify-center py-12"><Activity className="w-8 h-8 animate-spin text-primary" /></div>
                  ) : (
                    <>
                      {activeTab === "info" && (
                        <div className="space-y-6">
                          <div className="bg-white p-5 rounded-xl border border-slate-200">
                            <h3 className="font-semibold text-slate-900 mb-4">Personal Info</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div><span className="text-slate-500 block mb-1">Email</span>{selectedPatient.email || '-'}</div>
                              <div><span className="text-slate-500 block mb-1">DOB</span>{selectedPatient.dob || '-'}</div>
                              <div className="col-span-2"><span className="text-slate-500 block mb-1">Address</span>{selectedPatient.address || '-'}</div>
                            </div>
                          </div>
                          <div className="bg-red-50 p-5 rounded-xl border border-red-100">
                            <h3 className="font-semibold text-red-900 mb-4 text-sm uppercase tracking-wide">Medical Alert</h3>
                            <p className="text-red-800 text-sm">{selectedPatient.medicalHistory || 'No specific medical history noted.'}</p>
                          </div>
                          {selectedPatient.notes && (
                            <div className="bg-white p-5 rounded-xl border border-slate-200">
                              <h3 className="font-semibold text-slate-900 mb-2">Notes</h3>
                              <p className="text-slate-600 text-sm whitespace-pre-wrap">{selectedPatient.notes}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {activeTab === "appointments" && (
                        <div className="space-y-3">
                          {patientAppts.map(appt => (
                            <div key={appt.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                              <div>
                                <div className="font-medium text-slate-900">{appt.date} at {appt.time}</div>
                                <div className="text-sm text-slate-500">{appt.treatment}</div>
                              </div>
                              <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize bg-slate-100 text-slate-700`}>
                                {appt.status}
                              </span>
                            </div>
                          ))}
                          {patientAppts.length === 0 && <p className="text-slate-500 text-center py-8">No appointments found.</p>}
                        </div>
                      )}

                      {activeTab === "records" && (
                        <div className="space-y-3">
                          {patientRecords.map(rec => (
                            <div key={rec.id} className="bg-white p-4 rounded-xl border border-slate-200">
                              <div className="flex justify-between items-start mb-2">
                                <div className="font-bold text-slate-900">{rec.treatmentName}</div>
                                <div className="text-sm font-medium text-primary">₹{rec.remainingAmount} Due</div>
                              </div>
                              <div className="text-sm text-slate-500 flex gap-4">
                                <span>Cost: ₹{rec.totalCost}</span>
                                <span>Paid: ₹{rec.paidAmount}</span>
                                <span>Sessions: {rec.completedSessions}/{rec.totalSessions}</span>
                              </div>
                            </div>
                          ))}
                          {patientRecords.length === 0 && <p className="text-slate-500 text-center py-8">No treatment records found.</p>}
                        </div>
                      )}

                      {activeTab === "payments" && (
                        <div className="space-y-3">
                          {patientPayments.map(pay => (
                            <div key={pay.id} className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center">
                              <div>
                                <div className="font-medium text-slate-900">{pay.invoiceNumber}</div>
                                <div className="text-sm text-slate-500">{pay.createdAt?.toDate().toLocaleDateString() || ""} • {pay.method}</div>
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-slate-900">₹{pay.amount}</div>
                                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{pay.status}</span>
                              </div>
                            </div>
                          ))}
                          {patientPayments.length === 0 && <p className="text-slate-500 text-center py-8">No payment records found.</p>}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

    </div>
  );
}