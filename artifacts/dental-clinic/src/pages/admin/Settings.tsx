import { useState, useEffect } from "react";
import { getSettings, updateSettings } from "@/lib/services/settings";
import type { SiteSettings } from "@/types";
import { Save, Activity, Layout, Phone, Link2 } from "lucide-react";

export default function Settings() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings().then(res => {
      setSettings(res);
      setLoading(false);
    }).catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await updateSettings(settings);
      alert("Settings saved successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Activity className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-900">Site Settings</h2>
        <button 
          onClick={handleSubmit}
          disabled={saving}
          className="px-6 py-2 bg-primary text-white rounded-lg font-medium shadow-sm hover:bg-primary/90 flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? <Activity className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* General Info */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-6 text-slate-800 border-b border-slate-100 pb-4">
            <Layout className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Website Content</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="text-sm font-medium text-slate-700">Clinic Name</label>
              <input type="text" value={settings?.clinicName || ""} onChange={e => setSettings(s => ({...s, clinicName: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
            
            <div className="col-span-2 md:col-span-1">
              <label className="text-sm font-medium text-slate-700">Hero Title (Homepage)</label>
              <input type="text" value={settings?.heroTitle || ""} onChange={e => setSettings(s => ({...s, heroTitle: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
            
            <div className="col-span-2 md:col-span-1">
              <label className="text-sm font-medium text-slate-700">Hero Subtitle</label>
              <input type="text" value={settings?.heroSubtitle || ""} onChange={e => setSettings(s => ({...s, heroSubtitle: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>

            <div className="col-span-2">
              <label className="text-sm font-medium text-slate-700">About Description (Footer / About Section)</label>
              <textarea rows={3} value={settings?.aboutDescription || ""} onChange={e => setSettings(s => ({...s, aboutDescription: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none resize-none" />
            </div>
          </div>
        </div>

        {/* Contact Info */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-6 text-slate-800 border-b border-slate-100 pb-4">
            <Phone className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Contact Information</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-slate-700">Primary Phone</label>
              <input type="text" value={settings?.phone || ""} onChange={e => setSettings(s => ({...s, phone: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Primary Email</label>
              <input type="email" value={settings?.email || ""} onChange={e => setSettings(s => ({...s, email: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
            
            <div className="col-span-2">
              <label className="text-sm font-medium text-slate-700">Main Address</label>
              <input type="text" value={settings?.address || ""} onChange={e => setSettings(s => ({...s, address: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
            
            <div className="col-span-2">
              <label className="text-sm font-medium text-slate-700">Clinic Timings</label>
              <input type="text" value={settings?.timing || ""} onChange={e => setSettings(s => ({...s, timing: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">UPI ID for Donations/Payments</label>
              <input type="text" value={settings?.upiId || ""} onChange={e => setSettings(s => ({...s, upiId: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-6 text-slate-800 border-b border-slate-100 pb-4">
            <Link2 className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-lg">Social Media Links</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-slate-700">Instagram URL</label>
              <input type="url" value={settings?.instagramUrl || ""} onChange={e => setSettings(s => ({...s, instagramUrl: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Facebook URL</label>
              <input type="url" value={settings?.facebookUrl || ""} onChange={e => setSettings(s => ({...s, facebookUrl: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">LinkedIn URL</label>
              <input type="url" value={settings?.linkedinUrl || ""} onChange={e => setSettings(s => ({...s, linkedinUrl: e.target.value}))} className="w-full mt-1 px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary outline-none" />
            </div>
          </div>
        </div>

      </form>
    </div>
  );
}