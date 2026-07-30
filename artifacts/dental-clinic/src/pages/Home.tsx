import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ChevronRight, Calendar, Star, Users, Activity, Award, ShieldAlert, Sparkles, Stethoscope, Droplets, Sun, Maximize, Crown, Anchor, Baby, CheckCircle, Quote, Heart } from "lucide-react";
import { TREATMENTS, DOCTOR_INFO, CLINIC_INFO } from "@/data/constants";
import { getSettings } from "@/lib/services/settings";
import { getVisibleReviews } from "@/lib/services/reviews";
import { getDailyUpdates } from "@/lib/services/dailyUpdates";
import type { SiteSettings, Review, DailyUpdate } from "@/types";
import useEmblaCarousel from "embla-carousel-react";

import drPic from "@assets/dr_pic_1774643329820.png";
// @ts-ignore - using generated assets
import heroPic from "@assets/generated_images/hero-clinic.png";
// @ts-ignore - using generated assets
import bgWave from "@assets/generated_images/abstract-blue-wave.png";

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
};

const defaultReviews: Review[] = [
  { patientName: "Rahul Sharma", rating: 5, comment: "Excellent experience. Dr. Somil is very patient and explains everything clearly. Highly recommended for root canal.", isVisible: true, source: "manual" },
  { patientName: "Priya Patel", rating: 5, comment: "Painless extraction and very clean clinic. The staff is polite and professional.", isVisible: true, source: "manual" },
  { patientName: "Amit Desai", rating: 4, comment: "Got my braces done here. Great progress so far. Pricing is also very transparent.", isVisible: true, source: "manual" },
];

export default function Home() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [updates, setUpdates] = useState<DailyUpdate[]>([]);
  const [emblaRef] = useEmblaCarousel({ loop: true });

  useEffect(() => {
    getSettings().then(setSettings).catch(console.error);
    getVisibleReviews().then(res => setReviews(res.length ? res : defaultReviews)).catch(console.error);
    getDailyUpdates().then(setUpdates).catch(console.error);
  }, []);

  const title = settings?.heroTitle || "Your Perfect Smile Starts Here";
  const subtitle = settings?.heroSubtitle || "Top Rated Dental Care in Mumbai";

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 lg:pt-36 lg:pb-40 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src={bgWave} alt="Background Wave" className="w-full h-full object-cover opacity-60" onError={(e) => e.currentTarget.style.display = 'none'} />
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/80 to-white"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 font-medium text-sm mb-6 border border-blue-100">
                <Star className="w-4 h-4 fill-blue-600" />
                Trusted by 500+ Happy Patients
              </div>
              <h1 className="text-5xl lg:text-7xl font-display font-bold text-slate-900 leading-tight mb-6">
                {title.split('Starts Here')[0]}
                <span className="text-blue-600">Starts Here</span>
              </h1>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed max-w-lg">
                {subtitle}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/book" className="px-8 py-4 bg-blue-600 text-white rounded-full font-semibold shadow-lg shadow-blue-600/20 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-600/30 transition-all flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Book Appointment
                </Link>
                <Link href="/treatments" className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-semibold shadow-sm hover:border-slate-300 hover:bg-slate-50 transition-all flex items-center gap-2">
                  View Treatments
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative lg:h-[600px] rounded-3xl overflow-hidden shadow-2xl border-8 border-white"
            >
              <div className="absolute inset-0 bg-blue-100 animate-pulse"></div>
              <img 
                src={heroPic} 
                alt="Clinic Interior" 
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.parentElement!.classList.remove('animate-pulse');
                  e.currentTarget.parentElement!.classList.add('bg-slate-100');
                }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-slate-100">
            {[
              { label: "Happy Patients", value: "500+", icon: Users },
              { label: "Treatments Done", value: "1000+", icon: Activity },
              { label: "Years Experience", value: "10+", icon: Award },
              { label: "Satisfaction Rate", value: "98%", icon: Star },
            ].map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center px-4"
              >
                <div className="w-12 h-12 mx-auto bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-4">
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="text-3xl font-display font-bold text-slate-900 mb-1">{stat.value}</div>
                <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Treatments Preview */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-display font-bold text-slate-900 mb-4">Premium Dental Services</h2>
            <p className="text-slate-600">World-class treatments using state-of-the-art technology, tailored for your perfect smile.</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TREATMENTS.slice(0, 6).map((treatment, i) => {
              const Icon = iconMap[treatment.icon] || Sparkles;
              return (
                <motion.div 
                  key={treatment.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{treatment.name}</h3>
                  <p className="text-slate-600 mb-6 line-clamp-2">{treatment.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="font-semibold text-slate-900">Starts at ₹{treatment.price}</span>
                    <Link href={`/book?treatment=${treatment.id}`} className="text-blue-600 font-medium hover:underline flex items-center gap-1">
                      Book <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/treatments" className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700 transition-colors">
              View All Treatments <ChevronRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Doctor Section */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="w-full lg:w-1/2 relative"
            >
              <div className="aspect-square max-w-md mx-auto relative rounded-[2rem] overflow-hidden bg-slate-100">
                <img src={drPic} alt={DOCTOR_INFO.name} className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-white p-6 rounded-2xl shadow-xl border border-slate-100 hidden md:block">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-slate-900">10+ Years</div>
                    <div className="text-sm text-slate-500 font-medium">Experience</div>
                  </div>
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="w-full lg:w-1/2"
            >
              <h2 className="text-3xl lg:text-4xl font-display font-bold text-slate-900 mb-2">{DOCTOR_INFO.name}</h2>
              <div className="text-xl text-blue-600 font-medium mb-6">{DOCTOR_INFO.qualifications}</div>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                {DOCTOR_INFO.description}
              </p>
              
              <div className="space-y-4 mb-8">
                {DOCTOR_INFO.specializations.map((spec, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-slate-700">{spec}</span>
                  </div>
                ))}
              </div>
              
              <Link href="/book" className="inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-full font-semibold hover:bg-slate-800 transition-colors">
                Book Consultation
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Reviews Carousel */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-display font-bold text-slate-900 mb-4">Patient Stories</h2>
            <p className="text-slate-600">Don't just take our word for it. Here's what our patients have to say about their experience.</p>
          </div>
          
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-6 -ml-4 pl-4 py-4">
              {reviews.map((review, i) => (
                <div key={i} className="flex-[0_0_85%] md:flex-[0_0_40%] lg:flex-[0_0_30%] min-w-0">
                  <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm h-full flex flex-col">
                    <Quote className="w-10 h-10 text-blue-100 mb-4" />
                    <p className="text-slate-700 text-lg mb-6 flex-1">"{review.comment}"</p>
                    <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-50">
                      <div>
                        <div className="font-bold text-slate-900">{review.patientName}</div>
                        {review.treatment && <div className="text-sm text-slate-500">{review.treatment}</div>}
                      </div>
                      <div className="flex gap-1">
                        {Array.from({ length: 5 }).map((_, j) => (
                          <Star key={j} className={`w-4 h-4 ${j < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Daily Updates (Optional) */}
      {updates.length > 0 && (
        <section className="py-16 bg-white border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              Clinic Updates
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {updates.slice(0, 3).map((u, i) => (
                <div key={i} className="p-5 rounded-2xl bg-blue-50/50 border border-blue-100">
                  <div className="text-sm text-blue-600 font-medium mb-2">{new Date(u.date).toLocaleDateString()}</div>
                  <div className="font-bold text-slate-900 mb-1">{u.patientsTreated} Patients Treated Today</div>
                  <p className="text-sm text-slate-600">{u.treatmentsDone}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Donation/CSR Section */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Heart className="w-12 h-12 text-red-500 mx-auto mb-6 fill-red-500/20" />
          <h2 className="text-3xl font-display font-bold mb-4">Support Free Dental Camps</h2>
          <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto">
            We regularly conduct free dental checkups and treatments for the underprivileged. Your small contribution helps us bring a smile to someone in need.
          </p>
          <div className="bg-white/10 p-6 rounded-3xl backdrop-blur-sm max-w-sm mx-auto border border-white/10">
            <div className="text-sm text-slate-300 mb-2">Scan or use UPI ID</div>
            <div className="font-mono text-xl font-bold tracking-wider mb-6 text-white bg-black/30 py-3 rounded-xl">tanutapase@okicici</div>
            <div className="flex justify-center gap-3">
              {[100, 500, 1000].map((amt) => (
                <a 
                  key={amt}
                  href={`upi://pay?pa=tanutapase@okicici&pn=Somil%20Dental&am=${amt}&cu=INR`}
                  className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg font-medium transition-colors"
                >
                  ₹{amt}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-5xl font-display font-bold text-white mb-6">Ready to transform your smile?</h2>
          <p className="text-blue-100 text-lg mb-10">Book your consultation today and take the first step towards perfect dental health.</p>
          <Link href="/book" className="inline-flex items-center gap-2 px-10 py-4 bg-white text-blue-600 rounded-full font-bold text-lg hover:shadow-xl hover:scale-105 transition-all">
            Book an Appointment
          </Link>
        </div>
      </section>
    </div>
  );
}