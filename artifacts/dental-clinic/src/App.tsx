import { Switch, Route, Router as WouterRouter } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Chatbot } from "@/components/Chatbot";

import Home from "@/pages/Home";
import Treatments from "@/pages/Treatments";
import Book from "@/pages/Book";
import Contact from "@/pages/Contact";
import Feedback from "@/pages/Feedback";
import Admin from "@/pages/Admin";
import NotFound from "@/pages/not-found";
import { useRoute } from "wouter";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/treatments" component={Treatments} />
      <Route path="/book" component={Book} />
      <Route path="/contact" component={Contact} />
      <Route path="/feedback" component={Feedback} />
      <Route path="/admin" component={Admin} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Shell() {
  const [isAdmin] = useRoute("/admin");
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      {!isAdmin && <Navbar />}
      <main className="flex-1">
        <Router />
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <Chatbot />}
    </div>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <Shell />
    </WouterRouter>
  );
}

export default App;
