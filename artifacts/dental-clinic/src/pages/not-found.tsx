import { Link } from "wouter";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] w-full flex items-center justify-center bg-slate-50">
      <div className="text-center bg-white p-12 rounded-3xl shadow-xl border border-slate-100 max-w-md w-full mx-4">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="w-10 h-10" />
        </div>
        <h1 className="text-4xl font-bold font-display text-slate-900 mb-4">404</h1>
        <p className="text-lg text-slate-600 mb-8">
          Oops! The page you are looking for does not exist or has been moved.
        </p>
        <Link 
          href="/"
          className="inline-flex px-8 py-3 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors shadow-md shadow-primary/20"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}
