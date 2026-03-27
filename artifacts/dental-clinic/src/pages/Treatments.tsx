import { motion } from "framer-motion";
import { Link } from "wouter";
import { TREATMENTS } from "@/data/constants";
import * as Icons from "lucide-react";

export default function Treatments() {
  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 font-display">
              Our <span className="text-primary">Treatments</span> & Prices
            </h1>
            <p className="text-lg text-slate-600">
              Transparent pricing for world-class dental care. Select a treatment below to easily book your appointment.
            </p>
          </motion.div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TREATMENTS.map((treatment, idx) => {
            const IconComponent = (Icons as any)[treatment.icon] || Icons.Stethoscope;
            
            return (
              <motion.div
                key={treatment.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: (idx % 3) * 0.1 }}
                whileHover={{ scale: 1.03, y: -6 }}
                whileTap={{ scale: 0.98 }}
                className="bg-white rounded-2xl p-6 shadow-lg shadow-slate-200/40 border border-slate-100 flex flex-col h-full group"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div className="bg-green-50 text-green-700 px-3 py-1 rounded-full font-bold text-sm border border-green-100">
                    From ₹{treatment.price}
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 mb-3">{treatment.name}</h3>
                <p className="text-slate-600 mb-8 flex-grow text-sm leading-relaxed">
                  {treatment.description}
                </p>
                
                <motion.a 
                  href={`/book?treatment=${treatment.id}`}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  className="w-full py-3 rounded-xl border-2 border-slate-100 text-slate-700 font-semibold text-center hover:border-primary hover:bg-primary hover:text-white transition-all block"
                >
                  Book Now
                </motion.a>
              </motion.div>
            )
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="mt-20 bg-primary rounded-3xl p-8 md:p-12 text-center text-white relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
          <div className="relative z-10">
            <h2 className="text-3xl font-bold font-display mb-4">Need a Custom Treatment Plan?</h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Every smile is unique. Book a basic consultation and our experts will provide a detailed diagnosis and custom pricing plan.
            </p>
            <motion.a
              href="/book"
              whileHover={{ scale: 1.06, y: -3 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-primary rounded-xl font-bold text-lg shadow-xl"
            >
              Book General Consultation
            </motion.a>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
