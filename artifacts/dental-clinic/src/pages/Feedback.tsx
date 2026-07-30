import { useState } from "react";
import { motion } from "framer-motion";
import { Star, User, MessageSquare, Tag, CheckCircle } from "lucide-react";
import { addReview, getVisibleReviews } from "@/lib/services/reviews";
import { TREATMENTS } from "@/data/constants";
import type { Review } from "@/types";
import { useEffect } from "react";

export default function Feedback() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [formData, setFormData] = useState({
    patientName: "",
    comment: "",
    treatment: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [recentReviews, setRecentReviews] = useState<Review[]>([]);

  useEffect(() => {
    getVisibleReviews().then(res => setRecentReviews(res.slice(0, 6)));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return alert("Please select a rating");
    setIsSubmitting(true);
    try {
      await addReview({
        patientName: formData.patientName,
        rating,
        comment: formData.comment,
        treatment: formData.treatment,
        isVisible: false, // Pending moderation
        source: "manual"
      });
      setIsSuccess(true);
    } catch (err) {
      console.error(err);
      alert("Failed to submit feedback.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 lg:py-24">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 mb-4">Share Your Experience</h1>
          <p className="text-lg text-slate-600">Your feedback helps us provide better care for everyone.</p>
        </div>

        <div className="grid md:grid-cols-5 gap-12">
          
          <div className="md:col-span-3">
            {isSuccess ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-10 rounded-[2rem] shadow-xl text-center border border-slate-100"
              >
                <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Thank you!</h3>
                <p className="text-slate-600 mb-8">Your feedback has been submitted successfully and helps us improve our services.</p>
                <button 
                  onClick={() => {
                    setIsSuccess(false);
                    setRating(0);
                    setFormData({ patientName: "", comment: "", treatment: "" });
                  }}
                  className="px-6 py-3 bg-blue-50 text-blue-600 rounded-xl font-semibold hover:bg-blue-100 transition-colors"
                >
                  Submit Another
                </button>
              </motion.div>
            ) : (
              <motion.form 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                onSubmit={handleSubmit}
                className="bg-white p-8 md:p-10 rounded-[2rem] shadow-xl border border-slate-100 space-y-8"
              >
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-4 text-center">How would you rate your visit?</label>
                  <div className="flex justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-2 transition-transform hover:scale-110"
                      >
                        <Star 
                          className={`w-10 h-10 transition-colors ${
                            star <= (hoverRating || rating) 
                              ? 'fill-amber-400 text-amber-400' 
                              : 'text-slate-200'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Your Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                      <input
                        required
                        type="text"
                        value={formData.patientName}
                        onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Treatment Received (Optional)</label>
                    <div className="relative">
                      <Tag className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                      <select
                        value={formData.treatment}
                        onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all appearance-none"
                      >
                        <option value="">Select Treatment</option>
                        {TREATMENTS.map(t => (
                          <option key={t.id} value={t.name}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Your Feedback</label>
                    <div className="relative">
                      <MessageSquare className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                      <textarea
                        required
                        rows={4}
                        value={formData.comment}
                        onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all resize-none"
                        placeholder="Tell us about your experience..."
                      ></textarea>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || rating === 0}
                  className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Submit Feedback"}
                </button>
              </motion.form>
            )}
          </div>

          <div className="md:col-span-2 space-y-6">
            <h3 className="font-display font-bold text-xl text-slate-900 mb-6">Recent Reviews</h3>
            {recentReviews.map((review, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
              >
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className={`w-4 h-4 ${j < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                  ))}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed mb-4">"{review.comment}"</p>
                <div className="flex items-center justify-between mt-auto">
                  <div className="font-semibold text-slate-900 text-sm">{review.patientName}</div>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}