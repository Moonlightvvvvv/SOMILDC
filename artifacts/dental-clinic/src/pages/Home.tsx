import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Star,
  ShieldCheck,
  Clock,
  Award,
  Heart,
  HeartHandshake,
  Users,
  BadgeCheck,
  ThumbsUp,
  Copy,
  CheckCheck,
  QrCode,
  Smartphone,
} from "lucide-react";
import { DOCTOR_INFO, CLINIC_INFO } from "@/data/constants";
import { useUpdates } from "@/hooks/use-updates";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function Home() {
  const [isDonationOpen, setIsDonationOpen] = useState(false);
  const [upiCopied, setUpiCopied] = useState(false);
  const { updates } = useUpdates();

  const UPI_ID = "tanutapase@okicici";
  const UPI_NAME = "Tanu%20Dental%20Care";

  const copyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(UPI_ID);
    } catch {
      const el = document.createElement("textarea");
      el.value = UPI_ID;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setUpiCopied(true);
    setTimeout(() => setUpiCopied(false), 2500);
  };

  const openUpiPayment = (amount: number) => {
    const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${UPI_NAME}&am=${amount}&cu=INR`;
    window.location.href = upiUrl;
  };

  const features = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-primary" />,
      title: "Modern Equipment",
      desc: "State-of-the-art dental technology for painless treatments.",
    },
    {
      icon: <Award className="w-6 h-6 text-primary" />,
      title: "Experienced Team",
      desc: "Highly qualified professionals dedicated to your smile.",
    },
    {
      icon: <Star className="w-6 h-6 text-primary" />,
      title: "Affordable Prices",
      desc: "Quality care that doesn't break the bank.",
    },
    {
      icon: <Clock className="w-6 h-6 text-primary" />,
      title: "Emergency Care",
      desc: "Prompt attention for severe toothaches and injuries.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 overflow-hidden bg-slate-50">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-full h-full opacity-30 pointer-events-none">
          <img
            src={`${import.meta.env.BASE_URL}images/abstract-blue-wave.png`}
            alt="Abstract bg"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[120px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-primary font-medium text-sm mb-6">
                <Star className="w-4 h-4 fill-primary" /> Top Rated Dental
                Clinic in Mumbai
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 leading-tight mb-6 font-display">
                Dr Somil Dental Clinic Your Perfect{" "}
                <span className="text-gradient">Smile</span> <br />
                Starts Here
              </h1>
              <p className="text-lg text-slate-600 mb-8 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Experience world-class dental care in a comfortable, relaxing
                environment. From routine checkups to advanced cosmetic
                dentistry, we've got you covered.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <motion.a
                  href="/book"
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.96 }}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-primary text-white font-semibold text-lg shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-shadow flex items-center justify-center gap-2"
                >
                  Book Appointment <ArrowRight className="w-5 h-5" />
                </motion.a>
                <motion.a
                  href="/treatments"
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.96 }}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-slate-700 font-semibold text-lg border-2 border-slate-200 hover:border-primary hover:text-primary transition-colors text-center"
                >
                  View Treatments
                </motion.a>
              </div>

              <div className="mt-10 flex items-center justify-center lg:justify-start gap-4 text-sm text-slate-500 font-medium">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full border-2 border-white bg-slate-200"
                    />
                  ))}
                </div>
                <p>Trusted by 500+ Happy Patients</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative lg:h-[600px] rounded-3xl overflow-hidden shadow-2xl shadow-slate-200/50 group"
            >
              <img
                src={`${import.meta.env.BASE_URL}images/hero-clinic.png`}
                alt="Modern Dental Clinic"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent"></div>

              {/* Floating Badge */}
              <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md rounded-2xl p-4 flex items-center gap-4 shadow-lg border border-white/50">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <p className="font-bold text-slate-900">100% Pain-Free</p>
                  <p className="text-sm text-slate-600">
                    Advanced anesthesia techniques
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-14 bg-white border-y border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              {
                icon: <Users className="w-7 h-7 text-primary" />,
                number: "500+",
                label: "Happy Patients",
                bg: "bg-blue-50",
              },
              {
                icon: <BadgeCheck className="w-7 h-7 text-emerald-500" />,
                number: "1000+",
                label: "Treatments Done",
                bg: "bg-emerald-50",
              },
              {
                icon: <Award className="w-7 h-7 text-amber-500" />,
                number: "5+",
                label: "Years Experience",
                bg: "bg-amber-50",
              },
              {
                icon: <ThumbsUp className="w-7 h-7 text-violet-500" />,
                number: "98%",
                label: "Patient Satisfaction",
                bg: "bg-violet-50",
              },
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: idx * 0.1 }}
                whileHover={{ y: -6, scale: 1.04 }}
                className="flex flex-col items-center text-center bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all cursor-default"
              >
                <div
                  className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center mb-4 shadow-sm`}
                >
                  {stat.icon}
                </div>
                <p className="text-3xl font-extrabold text-slate-900 mb-1">
                  {stat.number}
                </p>
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.55 }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Why Choose SDC?
            </h2>
            <p className="text-slate-600">
              We combine expertise with empathy to provide you the best dental
              experience possible.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ scale: 1.04, y: -6 }}
                whileTap={{ scale: 0.97 }}
                className="bg-slate-50 rounded-2xl p-6 hover:bg-white hover:shadow-xl hover:shadow-primary/5 transition-colors border border-slate-100 group cursor-default"
              >
                <div className="w-14 h-14 rounded-xl bg-white shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary transition-all">
                  <div className="group-hover:text-white transition-colors">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Doctor Profile Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-3xl p-8 md:p-12 shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col md:flex-row gap-12 items-center"
          >
            <div className="w-full md:w-1/3 aspect-square max-w-sm rounded-2xl overflow-hidden relative shadow-lg">
              <img
                src={`${import.meta.env.BASE_URL}images/doctor-portrait.png`}
                alt={DOCTOR_INFO.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-primary/90 to-transparent p-6 pt-12">
                <p className="text-white font-bold text-xl">
                  {DOCTOR_INFO.name}
                </p>
                <p className="text-blue-100">{DOCTOR_INFO.qualifications}</p>
              </div>
            </div>

            <div className="w-full md:w-2/3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-primary font-medium text-sm mb-4">
                Meet Our Lead Dentist
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">
                Expert Care You Can Trust
              </h2>
              <p className="text-lg text-slate-600 mb-6 leading-relaxed">
                {DOCTOR_INFO.description}
              </p>

              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {DOCTOR_INFO.specializations.map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="font-medium text-slate-700">{spec}</span>
                  </div>
                ))}
              </div>

              <motion.a
                href="/book"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-medium hover:bg-primary transition-colors"
              >
                Book Consultation <ArrowRight className="w-4 h-4" />
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Donation Teaser Section */}
      <section className="py-24 bg-gradient-to-br from-primary to-accent relative overflow-hidden">
        {/* Decor */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "32px 32px",
          }}
        ></div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center"
        >
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-8 border border-white/30"
          >
            <HeartHandshake className="w-10 h-10 text-white" />
          </motion.div>
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 font-display">
            Help Poor Patients <span className="text-yellow-300">💛</span>
          </h2>
          <p className="text-xl text-blue-50 mb-10 leading-relaxed max-w-2xl mx-auto">
            100% of your donation is used to provide free or heavily subsidized
            dental treatments to those who cannot afford it.
          </p>

          <motion.button
            onClick={() => setIsDonationOpen(true)}
            whileHover={{ scale: 1.06, y: -3 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 bg-white text-primary rounded-xl font-bold text-lg shadow-xl"
          >
            Donate for Free Checkup
          </motion.button>

          <div className="mt-12 flex items-center justify-center gap-8 text-white/80 font-medium">
            <p className="flex items-center gap-2">
              <Heart className="w-4 h-4 fill-current" /> 50+ Patients Treated
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> 100% Transparent
            </p>
          </div>
        </motion.div>
      </section>

      {/* Daily Updates Section */}
      {updates.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5 }}
              className="text-center mb-10"
            >
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-primary font-semibold text-sm px-4 py-2 rounded-full mb-4">
                <BadgeCheck className="w-4 h-4" /> Live Updates
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-3">Daily Updates</h2>
              <p className="text-slate-500">See what our team has been doing — updated daily.</p>
            </motion.div>

            <div className="space-y-4">
              {updates.map((update, idx) => {
                const dateLabel = new Date(update.date + "T00:00:00").toLocaleDateString("en-IN", {
                  weekday: "long", day: "numeric", month: "long", year: "numeric",
                });
                return (
                  <motion.div
                    key={update.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{ duration: 0.4, delay: idx * 0.08 }}
                    whileHover={{ y: -3 }}
                    className="bg-slate-50 border border-slate-100 rounded-2xl p-6 hover:shadow-md hover:border-blue-100 transition-all"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <p className="text-sm font-semibold text-primary">{dateLabel}</p>
                      {idx === 0 && (
                        <span className="text-xs bg-green-100 text-green-700 font-bold px-2.5 py-1 rounded-full">Latest</span>
                      )}
                    </div>
                    <p className="text-slate-700 text-lg leading-relaxed mb-4">
                      Today we treated{" "}
                      <span className="text-2xl font-extrabold text-primary">{update.patients}</span>{" "}
                      patients and performed{" "}
                      <span className="font-bold text-slate-900">{update.treatments}</span>.
                    </p>
                    {update.notes && (
                      <p className="text-slate-500 text-sm border-t border-slate-200 pt-3 mt-3 italic">
                        {update.notes}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-4">
                      <div className="flex items-center gap-1.5 bg-blue-50 text-primary text-sm font-semibold px-3 py-1.5 rounded-full border border-blue-100">
                        <Users className="w-3.5 h-3.5" /> {update.patients} Patients
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Donation Dialog — UPI Payment */}
      <Dialog open={isDonationOpen} onOpenChange={setIsDonationOpen}>
        <DialogContent className="sm:max-w-lg p-0 overflow-hidden rounded-3xl border-0 shadow-2xl">
          {/* Header */}
          <div className="bg-gradient-to-br from-primary to-accent p-7 text-center text-white relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
                backgroundSize: "24px 24px",
              }}
            />
            <div className="relative z-10">
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/30">
                <HeartHandshake className="w-7 h-7 text-white" />
              </div>
              <DialogTitle className="text-2xl font-bold text-white mb-1">
                Donate via UPI
              </DialogTitle>
              <DialogDescription className="text-blue-100 text-sm">
                100% of your donation goes to help poor patients.
              </DialogDescription>
            </div>
          </div>

          <div className="p-6 space-y-5 bg-white">
            {/* UPI ID Display */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
                UPI ID
              </p>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {UPI_ID}
                </p>
                <motion.button
                  type="button"
                  onClick={copyUpiId}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.92 }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all shrink-0 ${
                    upiCopied
                      ? "bg-green-500 text-white"
                      : "bg-primary text-white hover:bg-primary/90"
                  }`}
                >
                  {upiCopied ? (
                    <>
                      <CheckCheck className="w-4 h-4" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" /> Copy
                    </>
                  )}
                </motion.button>
              </div>
            </div>

            {/* Quick Donate Buttons */}
            <div>
              <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-primary" />
                Tap to open UPI app &amp; pay instantly
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[50, 100, 500].map((amt) => (
                  <motion.button
                    key={amt}
                    type="button"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => openUpiPayment(amt)}
                    className="py-4 rounded-2xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/25 hover:bg-primary/90 transition-colors flex flex-col items-center gap-0.5"
                  >
                    <span className="text-xs font-semibold opacity-75">
                      Donate
                    </span>
                    ₹{amt}
                  </motion.button>
                ))}
              </div>
              <p className="text-xs text-slate-400 text-center mt-2">
                Opens Google Pay, PhonePe, Paytm, or any UPI app
              </p>
            </div>

            {/* QR Code Placeholder */}
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-5 flex items-center gap-5">
              <div className="w-20 h-20 bg-slate-100 rounded-xl flex flex-col items-center justify-center shrink-0 border border-slate-200">
                <QrCode className="w-9 h-9 text-slate-400 mb-1" />
                <span className="text-xs text-slate-400 font-medium">
                  QR Code
                </span>
              </div>
              <div>
                <p className="font-bold text-slate-800 mb-0.5">
                  Scan &amp; Pay
                </p>
                <p className="text-sm text-slate-500">
                  Scan the QR code with any UPI app — Google Pay, PhonePe,
                  Paytm, BHIM &amp; more.
                </p>
              </div>
            </div>

            {/* Trust message */}
            <div className="flex items-start gap-3 bg-green-50 border border-green-100 rounded-2xl p-4">
              <ShieldCheck className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
              <p className="text-sm text-green-800 font-medium">
                <span className="font-bold">100% transparent.</span> Every rupee
                you donate directly funds free or subsidised dental treatments
                for patients who cannot afford care.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
