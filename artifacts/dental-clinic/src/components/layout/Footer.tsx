import { Link } from "wouter";
import { CLINIC_INFO } from "@/data/constants";
import { MapPin, Phone, Mail, Clock, Heart } from "lucide-react";
import {
  FaFacebook,
  FaLinkedinIn,
  FaInstagram,
  FaEnvelope,
} from "react-icons/fa";

export function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div>
            <Link
              href="/"
              className="flex items-center gap-2 mb-6 group inline-block"
            >
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white">
                <span className="font-display font-bold text-xl">S</span>
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-white">
                SDC<span className="text-primary"></span>
              </span>
            </Link>
            <p className="text-slate-400 leading-relaxed mb-6">
              Providing world-class dental care with a gentle touch. Your smile
              is our top priority.
            </p>
            <div className="flex gap-4">
              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <FaFacebook className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <FaLinkedinIn className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/persom_il10?igsh=YTBsdmtyYzBmZ3M4"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <FaInstagram className="w-4 h-4" />
              </a>
              <a
                href="mailto:somilg449@gmail.com"
                aria-label="Email"
                className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <FaEnvelope className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-display font-bold text-lg mb-6">
              Quick Links
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/treatments"
                  className="hover:text-primary transition-colors"
                >
                  Treatments & Pricing
                </Link>
              </li>
              <li>
                <Link
                  href="/book"
                  className="hover:text-primary transition-colors"
                >
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-primary transition-colors"
                >
                  Contact Us
                </Link>
              </li>
              <li>
                <Link
                  href="/feedback"
                  className="hover:text-primary transition-colors"
                >
                  Leave Feedback
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-display font-bold text-lg mb-6">
              Contact Info
            </h3>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span>{CLINIC_INFO.address}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <a
                  href={`tel:${CLINIC_INFO.phone}`}
                  className="hover:text-white transition-colors"
                >
                  {CLINIC_INFO.displayPhone}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <a
                  href={`mailto:${CLINIC_INFO.email}`}
                  className="hover:text-white transition-colors"
                >
                  {CLINIC_INFO.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Timing */}
          <div>
            <h3 className="text-white font-display font-bold text-lg mb-6">
              Clinic Hours
            </h3>
            <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-white mb-1">
                    Monday - Saturday
                  </p>
                  <p className="text-slate-400 mb-3">6:30 PM - 10:00 PM</p>

                  <p className="font-medium text-white mb-1">Sunday</p>
                  <p className="text-slate-400">Closed for Maintenance</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-slate-500">
          <p>
            © {new Date().getFullYear()} {CLINIC_INFO.name}. All rights
            reserved.
          </p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-4 h-4 text-red-500 mx-1" /> for
            better smiles
          </p>
        </div>
      </div>
    </footer>
  );
}
