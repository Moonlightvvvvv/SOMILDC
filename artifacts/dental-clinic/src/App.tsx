import { Switch, Route, Router as WouterRouter } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Chatbot } from "@/components/Chatbot";
import { AuthProvider } from "@/context/AuthContext";
import { BranchProvider } from "@/context/BranchContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminShell } from "@/components/admin/AdminShell";

import Home from "@/pages/Home";
import Treatments from "@/pages/Treatments";
import Book from "@/pages/Book";
import Contact from "@/pages/Contact";
import Feedback from "@/pages/Feedback";

import Login from "@/pages/admin/Login";
import Dashboard from "@/pages/admin/Dashboard";
import Appointments from "@/pages/admin/Appointments";
import Patients from "@/pages/admin/Patients";
import TreatmentRecords from "@/pages/admin/TreatmentRecords";
import Payments from "@/pages/admin/Payments";
import Doctors from "@/pages/admin/Doctors";
import Reports from "@/pages/admin/Reports";
import Gallery from "@/pages/admin/Gallery";
import Reviews from "@/pages/admin/Reviews";
import Branches from "@/pages/admin/Branches";
import Settings from "@/pages/admin/Settings";

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center px-4">
      <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
      <p className="text-slate-600 mb-8">The page you are looking for does not exist.</p>
      <a href="/" className="px-6 py-2 bg-primary text-white rounded-full font-medium">Return Home</a>
    </div>
  );
}

function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="flex-1 pt-[72px]">
        {children}
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
}

function AppContent() {
  return (
    <Switch>
      {/* Admin Login Route (No Shell) */}
      <Route path="/admin/login">
        <Login />
      </Route>

      {/* Admin Protected Routes */}
      <Route path="/admin/*">
        <ProtectedRoute>
          <AdminShell>
            <Switch>
              <Route path="/admin" component={Dashboard} />
              <Route path="/admin/appointments" component={Appointments} />
              <Route path="/admin/patients" component={Patients} />
              <Route path="/admin/treatment-records" component={TreatmentRecords} />
              <Route path="/admin/payments" component={Payments} />
              <Route path="/admin/doctors" component={Doctors} />
              <Route path="/admin/reports" component={Reports} />
              <Route path="/admin/gallery" component={Gallery} />
              <Route path="/admin/reviews" component={Reviews} />
              <Route path="/admin/branches" component={Branches} />
              <Route path="/admin/settings" component={Settings} />
              <Route component={NotFound} />
            </Switch>
          </AdminShell>
        </ProtectedRoute>
      </Route>

      {/* Public Routes */}
      <Route>
        <PublicShell>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/treatments" component={Treatments} />
            <Route path="/book" component={Book} />
            <Route path="/contact" component={Contact} />
            <Route path="/feedback" component={Feedback} />
            <Route component={NotFound} />
          </Switch>
        </PublicShell>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <AuthProvider>
        <BranchProvider>
          <AppContent />
        </BranchProvider>
      </AuthProvider>
    </WouterRouter>
  );
}

export default App;
