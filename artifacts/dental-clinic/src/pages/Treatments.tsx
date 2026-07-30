import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, ChevronRight, Stethoscope, Sparkles, Activity, ShieldAlert, Droplets, Sun, Maximize, Crown, Anchor, Baby, Heart } from "lucide-react";
import { TREATMENTS } from "@/data/constants";

const iconMap: Record<string, any> = {
  Stethoscope,
  Sparkles,
  Activity,
  ShieldAlert,
  Droplets,
  Sun,
  Maximize,
  Crown,
  Anchor,
  Baby,
  Gums: Heart, // Fallback
};

export default function Treatments() {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = TREATMENTS.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-6"
          >
            Treatments & Pricing
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-slate-600 mb-8"
          >
            Transparent pricing for world-class dental care. Select a treatment below to learn more or book an appointment directly.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-xl mx-auto"
          >
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search treatments (e.g. Root Canal, Cleaning)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl shadow-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-shadow text-slate-900"
            />
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {filtered.map((treatment, i) => {
            const Icon = iconMap[treatment.icon] || Sparkles;
            return (
              <motion.div 
                key={treatment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group flex flex-col"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <Icon className="w-7 h-7" />
                  </div>
                  <div className="bg-slate-50 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700">
                    ₹{treatment.price}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{treatment.name}</h3>
                <p className="text-slate-600 mb-8 flex-1">{treatment.description}</p>
                <Link 
                  href={`/book?treatment=${treatment.id}`} 
                  className="w-full py-3.5 px-4 bg-slate-50 hover:bg-blue-50 text-slate-900 hover:text-blue-600 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2 group-hover:bg-blue-600 group-hover:text-white"
                >
                  Book this Treatment
                </Link>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-24 bg-white rounded-3xl border border-slate-100">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No treatments found</h3>
            <p className="text-slate-500">Try adjusting your search terms.</p>
          </div>
        )}

      </div>
    </div>
  );
}