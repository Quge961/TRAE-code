import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Home from "@/pages/Home";
import DestinationsPage from "@/pages/DestinationsPage";
import DestinationDetail from "@/pages/DestinationDetail";
import GuidesPage from "@/pages/GuidesPage";
import GuideDetail from "@/pages/GuideDetail";
import ItinerariesPage from "@/pages/ItinerariesPage";
import ItineraryDetail from "@/pages/ItineraryDetail";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/destinations"} component={DestinationsPage} />
      <Route path={"/destination/:slug"} component={DestinationDetail} />
      <Route path={"/guides"} component={GuidesPage} />
      <Route path={"/guide/:slug"} component={GuideDetail} />
      <Route path={"/itineraries"} component={ItinerariesPage} />
      <Route path={"/itinerary/:id"} component={ItineraryDetail} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
