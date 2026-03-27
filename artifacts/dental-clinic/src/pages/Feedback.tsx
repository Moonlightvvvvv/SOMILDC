import { useState } from "react";
import { motion } from "framer-motion";
import { Star, MessageSquareQuote, CheckCircle2 } from "lucide-react";
import emailjs from '@emailjs/browser';
import { EMAIL_CONFIG } from "@/data/constants";

export default function Feedback() {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({ name: "", message: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Please select a rating!");
      return;
    }
    
    setIsSubmitting(true);
    try {
      const templateParams = { ...formData, rating: `${rating} Stars` };
      
      if (EMAIL_CONFIG.publicKey !== "YOUR_EMAILJS_PUBLIC_KEY") {
        await emailjs.send(
          EMAIL_CONFIG.serviceId,
          EMAIL_CONFIG.feedbackTemplateId,
          templateParams,
          EMAIL_CONFIG.publicKey
        );
      } else {
        await new Promise(r => setTimeout(r, 800)); // Mock
      }
      
      setIsSuccess(true);
      setFormData({ name: "", message: "" });
      setRating(0);
      setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
      console.error(error);
      alert("Failed to submit feedback.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const dummyReviews = [
    { name: "Rahul S.", rating: 5, text: "Excellent experience! Dr. Priya was very gentle during my root canal. Highly recommend this clinic." },
    { name: "Anita K.", rating: 5, text: "Very clean clinic and professional staff. Pricing is transparent and affordable." },
    { name: "Vikram M.", rating: 4, text: "Good service. Got my teeth whitening done here and the results are amazing. Wait time was a bit long though." }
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
            Patient <span className="text-primary">Feedback</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg text-slate-600"
          >
            Your feedback helps us improve our services and continue providing the best dental care.
          </motion.p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          
          {/* Form */}
          <div className="bg-white rounded-3xl p-8 md:p-10 shadow-xl shadow-slate-200/50 border border-slate-100">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                <MessageSquareQuote className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold font-display">Leave a Review</h2>
            </div>

            {isSuccess ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Thank you!</h3>
                <p className="text-slate-600">We appreciate your valuable feedback.</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-3">Rate your experience</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="p-1 focus:outline-none transition-transform hover:scale-110"
                        onMouseEnter={() => setHoveredRating(star)}
                        onMouseLeave={() => setHoveredRating(0)}
                        onClick={() => setRating(star)}
                      >
                        <Star 
                          className={`w-10 h-10 ${
                            star <= (hoveredRating || rating) 
                              ? "fill-yellow-400 text-yellow-400" 
                              : "text-slate-300"
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Your Name</label>
                  <input
                    type="text" required
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Detailed Feedback</label>
                  <textarea
                    required rows={5}
                    value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-colors resize-none"
                    placeholder="Tell us about your experience..."
                  ></textarea>
                </div>

                <motion.button
                  type="submit" disabled={isSubmitting}
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className="w-full py-4 rounded-xl bg-primary text-white font-bold text-lg hover:bg-primary/90 transition-colors shadow-md disabled:opacity-70"
                >
                  {isSubmitting ? "Submitting..." : "Submit Feedback"}
                </motion.button>
              </form>
            )}
          </div>

          {/* Testimonials */}
          <div>
            <h3 className="text-2xl font-bold font-display mb-8">What our patients say</h3>
            <div className="space-y-6">
              {dummyReviews.map((review, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  whileHover={{ scale: 1.03, y: -4 }}
                  className="bg-white rounded-2xl p-6 shadow-md border border-slate-100"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="font-bold text-slate-900">{review.name}</div>
                    <div className="flex gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-200"}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-slate-600 italic">"{review.text}"</p>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
