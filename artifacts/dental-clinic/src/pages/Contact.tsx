import { useState } from "react";
import { motion } from "framer-motion";
import { CLINIC_INFO, EMAIL_CONFIG } from "@/data/constants";
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from "lucide-react";
import emailjs from '@emailjs/browser';

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (EMAIL_CONFIG.publicKey !== "YOUR_EMAILJS_PUBLIC_KEY") {
        await emailjs.send(
          EMAIL_CONFIG.serviceId,
          EMAIL_CONFIG.contactTemplateId,
          formData,
          EMAIL_CONFIG.publicKey
        );
      } else {
        // Mock send
        await new Promise(r => setTimeout(r, 1000));
        console.log("Mock Contact Sent:", formData);
      }
      
      setIsSuccess(true);
      setFormData({ name: "", email: "", message: "" });
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
      console.error("Failed to send message", error);
      alert("Failed to send message. Please try calling us instead.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactCards = [
    { icon: <Phone className="w-6 h-6" />, title: "Phone", info: CLINIC_INFO.displayPhone, link: `tel:${CLINIC_INFO.phone}` },
    { icon: <Mail className="w-6 h-6" />, title: "Email", info: CLINIC_INFO.email, link: `mailto:${CLINIC_INFO.email}` },
    { icon: <Clock className="w-6 h-6" />, title: "Timings", info: CLINIC_INFO.timing, link: null },
  ];

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55 }}
            className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 font-display"
          >
            Get in <span className="text-primary">Touch</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-slate-600"
          >
            Have a question or need to schedule an emergency appointment? We're here to help.
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          {contactCards.map((card, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.12 }}
              whileHover={{ scale: 1.04, y: -6 }}
              className="bg-white rounded-2xl p-8 text-center shadow-lg shadow-slate-200/50 border border-slate-100"
            >
              <div className="w-14 h-14 bg-blue-50 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
                {card.icon}
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-900">{card.title}</h3>
              {card.link ? (
                <a href={card.link} className="text-slate-600 hover:text-primary transition-colors">{card.info}</a>
              ) : (
                <p className="text-slate-600">{card.info}</p>
              )}
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          
          {/* Map / Address Area */}
          <div className="h-full min-h-[400px] bg-slate-100 relative p-8 md:p-12 flex flex-col justify-center">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white shadow-lg rounded-2xl flex items-center justify-center mb-8 text-primary">
                <MapPin className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-bold font-display text-slate-900 mb-4">Visit Our Clinic</h2>
              <p className="text-lg text-slate-700 leading-relaxed mb-8">
                {CLINIC_INFO.address}
              </p>
              <motion.a 
                href={`https://maps.google.com/?q=${encodeURIComponent(CLINIC_INFO.address)}`} 
                target="_blank" rel="noopener noreferrer"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl font-medium hover:bg-primary transition-colors"
              >
                Open in Google Maps
              </motion.a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="p-8 md:p-12">
            <h2 className="text-2xl font-bold font-display text-slate-900 mb-6">Send us a Message</h2>
            
            {isSuccess ? (
              <div className="bg-green-50 border border-green-200 text-green-800 rounded-xl p-6 text-center">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <h3 className="font-bold text-lg mb-1">Message Sent!</h3>
                <p className="text-sm">Thank you for reaching out. We will get back to you shortly.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Your Name</label>
                  <input
                    type="text" required
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors"
                    placeholder="Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                  <input
                    type="email" required
                    value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors"
                    placeholder="jane@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Message</label>
                  <textarea
                    required rows={4}
                    value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors resize-none"
                    placeholder="How can we help you?"
                  ></textarea>
                </div>
                <motion.button
                  type="submit" disabled={isSubmitting}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className="w-full py-4 rounded-xl bg-primary text-white font-bold text-lg hover:bg-primary/90 transition-colors shadow-md flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isSubmitting ? "Sending..." : <><Send className="w-5 h-5" /> Send Message</>}
                </motion.button>
              </form>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
