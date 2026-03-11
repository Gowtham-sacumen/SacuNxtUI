import { useState, useRef, useEffect } from "react";
import { Search, Bell, User, Moon, Sun, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

export function Header() {
  const [showProfile, setShowProfile] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const { tenantId, logout } = useAuth();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="h-24 bg-transparent flex items-center justify-between px-8 shrink-0 z-50 sticky top-0 backdrop-blur-md">
      <div className="flex-1 flex items-center">
        {/* <div className="w-full max-w-md relative text-slate-400 focus-within:text-indigo-600 transition-colors group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={18} className="group-focus-within:text-indigo-500 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-2.5 bg-white/60 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 rounded-2xl leading-5 placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 sm:text-sm transition-all shadow-[0_2px_10px_rgb(0,0,0,0.02)] backdrop-blur-xl dark:text-slate-100"
            placeholder="Search connectors, integrations..."
          />
        </div> */}
      </div>
      
      <div className="ml-4 flex items-center gap-5">
        <button className="bg-white/60 dark:bg-slate-800/60 p-2.5 rounded-full text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 relative transition-all shadow-[0_2px_10px_rgb(0,0,0,0.02)] backdrop-blur-xl border border-slate-200/60 dark:border-slate-700/60 hover:-translate-y-0.5">
          <span className="sr-only">View notifications</span>
          <Bell size={20} />
          <span className="absolute top-2 right-2.5 block h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-800" />
        </button>

        <div className="relative flex-shrink-0" ref={profileRef}>
          <button 
            onClick={() => setShowProfile(!showProfile)}
            className="bg-white/60 dark:bg-slate-800/60 rounded-full flex text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 border border-slate-200/60 dark:border-slate-700/60 p-1 shadow-[0_2px_10px_rgb(0,0,0,0.02)] backdrop-blur-xl hover:bg-white dark:hover:bg-slate-700 transition-all hover:-translate-y-0.5"
          >
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold shadow-inner">
              <User size={18} />
            </div>
          </button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200/60 dark:border-slate-700/60 overflow-hidden backdrop-blur-xl"
              >
                <div className="py-2">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700/50">
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Tenant</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">{tenantId}</p>
                  </div>
                  <button 
                    onClick={() => setIsDark(!isDark)}
                    className="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center gap-2"
                  >
                    {isDark ? <Sun size={16} /> : <Moon size={16} />}
                    {isDark ? "Light Mode" : "Dark Mode"}
                  </button>
                  <button 
                    onClick={logout}
                    className="w-full text-left px-4 py-3 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors flex items-center gap-2 border-t border-slate-100 dark:border-slate-700/50"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}