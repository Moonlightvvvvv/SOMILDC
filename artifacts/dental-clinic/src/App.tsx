import { Switch, Route, Router as WouterRouter } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Chatbot } from "@/components/Chatbot";

import Home from "@/pages/Home";
import Treatments from "@/pages/Treatments";
import Book from "@/pages/Book";
import Contact from "@/pages/Contact";
import Feedback from "@/pages/Feedback";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/treatments" component={Treatments} />
      <Route path="/book" component={Book} />
      <Route path="/contact" component={Contact} />
      <Route path="/feedback" component={Feedback} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <div className="flex flex-col min-h-screen bg-background text-foreground">
        <Navbar />
        <main className="flex-1">
          <Router />
        </main>
        <Footer />
        <Chatbot />
      </div>
    </WouterRouter>
  );
}

export default App;
