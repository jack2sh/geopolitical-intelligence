import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route } from 'react-router-dom';
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatedRoutes } from "@/components/AnimatedRoutes";
import { PageTransition } from "@/components/PageTransition";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import Dashboard from "./pages/Dashboard";
import LogUpload from "./pages/LogUpload";
import LogsList from "./pages/LogsList";
import RulesConfig from "./pages/RulesConfig";
import ClustersPage from "./pages/ClustersPage";
import NotFound from "./pages/NotFound";

/**
 * Configure TanStack Query client with optimized defaults
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data considered fresh for 1 minute
      staleTime: 60 * 1000,
      // Cache data for 5 minutes
      gcTime: 5 * 60 * 1000,
      // Retry failed requests once
      retry: 1,
      // Don't refetch on window focus by default
      refetchOnWindowFocus: false,
      // Don't refetch on reconnect by default
      refetchOnReconnect: false,
    },
    mutations: {
      // Retry failed mutations once
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <div className="flex min-h-screen" style={{ backgroundColor: 'var(--background)' }}>
            <Sidebar />
            <div className="flex-1 flex flex-col">
              <Header />
              <main className="flex-1 overflow-auto">
                <AnimatedRoutes>
                  <Route path="/" data-genie-title="Dashboard" data-genie-key="Dashboard" element={<PageTransition transition="fade"><Dashboard /></PageTransition>} />
                  <Route path="/logs/upload" data-genie-title="Log Upload" data-genie-key="LogUpload" element={<PageTransition transition="slide-up"><LogUpload /></PageTransition>} />
                  <Route path="/logs" data-genie-title="Logs List" data-genie-key="LogsList" element={<PageTransition transition="fade"><LogsList /></PageTransition>} />
                  <Route path="/rules" data-genie-title="Rules Config" data-genie-key="RulesConfig" element={<PageTransition transition="fade"><RulesConfig /></PageTransition>} />
                  <Route path="/clusters" data-genie-title="Clusters" data-genie-key="Clusters" element={<PageTransition transition="fade"><ClustersPage /></PageTransition>} />
                  <Route path="*" data-genie-key="NotFound" data-genie-title="Not Found" element={<PageTransition transition="fade"><NotFound /></PageTransition>} />
                </AnimatedRoutes>
              </main>
            </div>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App
