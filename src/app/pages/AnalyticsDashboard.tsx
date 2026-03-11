import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { motion } from "motion/react";
import { Activity, ArrowUpRight, Zap, RefreshCcw, CheckCircle2, XCircle, Clock } from "lucide-react";
import { useState, useEffect } from "react";

const lineData = [
  { time: "00:00", throughput: 2400 },
  { time: "04:00", throughput: 1398 },
  { time: "08:00", throughput: 9800 },
  { time: "12:00", throughput: 3908 },
  { time: "16:00", throughput: 4800 },
  { time: "20:00", throughput: 3800 },
  { time: "24:00", throughput: 4300 },
];

const barData = [
  { day: "Mon", jobs: 4000 },
  { day: "Tue", jobs: 3000 },
  { day: "Wed", jobs: 2000 },
  { day: "Thu", jobs: 2780 },
  { day: "Fri", jobs: 1890 },
  { day: "Sat", jobs: 2390 },
  { day: "Sun", jobs: 3490 },
];

const pieData = [
  { name: "Success", value: 85 },
  { name: "Failed", value: 15 },
];

const PIE_COLORS = ["#10b981", "#f43f5e"];

export function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto pb-10">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Service Analytics</h1>
        <p className="mt-1.5 text-base text-slate-500 dark:text-slate-400">Global metrics and monitoring overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Total Jobs Executed", value: "24,592", icon: Zap, color: "text-indigo-500" },
          { title: "Success Rate", value: "98.5%", icon: CheckCircle2, color: "text-emerald-500" },
          { title: "Failure Rate", value: "1.5%", icon: XCircle, color: "text-rose-500" },
          { title: "Avg Latency", value: "245ms", icon: Clock, color: "text-amber-500" },
        ].map((metric, i) => (
          <motion.div
            key={metric.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-sm rounded-[1.5rem] p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400">{metric.title}</h3>
              <metric.icon className={`w-5 h-5 ${metric.color}`} />
            </div>
            {loading ? (
              <div className="h-8 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
            ) : (
              <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                {metric.value}
              </motion.h2>
            )}
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-sm rounded-[2rem] p-6 h-[400px]"
        >
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6">Throughput Over Time</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700/50" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)' }}
              />
              <Line type="monotone" dataKey="throughput" stroke="#6366f1" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-sm rounded-[2rem] p-6 h-[400px]"
        >
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-6">Jobs Executed (Last 7 Days)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700/50" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip 
                contentStyle={{ borderRadius: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)' }}
                cursor={{ fill: 'transparent' }}
              />
              <Bar dataKey="jobs" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
}