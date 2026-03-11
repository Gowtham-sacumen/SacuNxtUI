import { Outlet, useLocation } from "react-router";
import { Sidebar } from "../components/Sidebar";
import { Header } from "../components/Header";
import { motion, AnimatePresence } from "motion/react";
import { Toaster } from "sonner";

export function MainLayout() {
  const location = useLocation();
  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 overflow-hidden font-sans text-slate-900 dark:text-slate-100 selection:bg-indigo-100 selection:text-indigo-900 relative transition-colors duration-300">
      <Toaster position="top-right" richColors />
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100/40 via-slate-50 to-slate-100 dark:from-indigo-900/20 dark:via-slate-900 dark:to-slate-950 pointer-events-none transition-colors duration-300" />
      
      <Sidebar />
      <div className="flex-1 flex flex-col w-full relative z-10">
        <Header />
        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15, scale: 0.995 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.995 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="h-full overflow-y-auto w-full p-6 lg:p-8 scroll-smooth"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}