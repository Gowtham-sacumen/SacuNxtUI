import { Link, useLocation } from "react-router";
import { 
  Link as LinkIcon, 
  Network, 
  BarChart3, 
  LifeBuoy, 
  ShieldAlert
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion } from "motion/react";

const navItems = [
  { name: "Integrations", path: "/", icon: Network },
  { name: "Connectors", path: "/connectors", icon: LinkIcon },
  { name: "Analytics", path: "/analytics", icon: BarChart3 },
  { name: "Support", path: "/support", icon: LifeBuoy },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-64 m-4 mr-0 rounded-[2rem] bg-slate-900/95 backdrop-blur-xl text-slate-300 flex flex-col flex-shrink-0 shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/10 z-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-purple-500/5 pointer-events-none" />
      
      <div className="h-20 flex items-center px-6 border-b border-white/5 relative z-10">
        <div className="flex items-center gap-3 text-white font-bold text-xl tracking-tight">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2 rounded-xl shadow-inner">
            <LinkIcon size={20} className="text-white" />
          </div>
          <span>SacuNxt</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2 relative z-10">
        {navItems.map((item) => {
          const isActive = 
            location.pathname === item.path || 
            (item.path !== "/" && location.pathname.startsWith(item.path));
            
          return (
            <Link
              key={item.name}
              to={item.path}
              className={twMerge(
                "relative flex items-center gap-3 px-3 py-3 rounded-2xl text-sm font-medium transition-all duration-300 group overflow-hidden",
                isActive 
                  ? "text-white" 
                  : "text-slate-400 hover:text-white"
              )}
            >
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-white/10 rounded-2xl"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <item.icon size={18} className={twMerge("relative z-10 transition-transform group-hover:scale-110 duration-300", isActive ? "text-indigo-400" : "text-slate-500")} />
              <span className="relative z-10">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/5 relative z-10">
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group">
          <div className="p-2 bg-emerald-500/20 rounded-xl group-hover:bg-emerald-500/30 transition-colors">
            <ShieldAlert className="text-emerald-400" size={18} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-white">System Status</span>
            <span className="text-xs text-emerald-400 font-medium">All Operational</span>
          </div>
        </div>
      </div>
    </aside>
  );
}