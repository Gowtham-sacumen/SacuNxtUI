import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { ArrowLeft, Play, Pause, Square, PowerOff, Zap, Clock, Database, Server, RefreshCcw, ChevronDown, ChevronRight, Activity, LifeBuoy, CheckCircle2, X, Loader2 } from "lucide-react";
import { IntegrationStatus, PIE_COLORS } from "../data/mockData";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { clsx } from "clsx";
import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";

const CustomDot = (props: any) => {
  const { cx, cy, payload } = props;
  let fill = "#10b981"; // Success (Green)
  if (payload.status === "Failed") fill = "#f43f5e"; // Failed (Red)
  if (payload.status === "Warning") fill = "#f59e0b"; // Warning (Yellow)

  return (
    <circle 
      cx={cx} 
      cy={cy} 
      r={6} 
      stroke="#fff" 
      strokeWidth={2} 
      fill={fill} 
      className="cursor-pointer hover:r-8 transition-all"
    />
  );
};

export function IntegrationDetails() {
  const { id } = useParams<{ id: string }>();
  const { integrations, updateIntegrationStatus, getConnectorHistory } = useData();
  const integration = integrations.find((i) => i.id === id);
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [highlightedRow, setHighlightedRow] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [historyData, setHistoryData] = useState<Record<string, unknown>>({});
  const [historyLoading, setHistoryLoading] = useState(true);

  // Default tenant ID
  const { tenantId } = useAuth();
  const currentTenantId = tenantId;

  // Fetch history data from API
  useEffect(() => {
    if (!id) return;
    
    const fetchHistory = async () => {
      setHistoryLoading(true);
      try {
        const data = await getConnectorHistory(id, currentTenantId);
        setHistoryData(data);
      } catch (err) {
        toast.error("Failed to load execution history");
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchHistory();
  }, [id, getConnectorHistory]);

  if (!integration) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <Database size={64} className="mb-6 text-slate-300 drop-shadow-sm" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Integration Not Found</h2>
        <Link to="/" className="mt-6 text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-5 py-2.5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <ArrowLeft size={18} /> Back to Integrations
        </Link>
      </div>
    );
  }

  const toggleRow = (runId: string) => {
    const next = new Set(expandedRows);
    if (next.has(runId)) {
      next.delete(runId);
    } else {
      next.add(runId);
    }
    setExpandedRows(next);
  };

  const handleRaiseTicket = (e: React.FormEvent) => {
    e.preventDefault();
    setShowTicketModal(false);
    toast.success("Jira Ticket Created", {
      description: `Ticket T-1004 created for ${integration.name}.${postToSlack ? " Notification sent to Slack." : ""}`,
      icon: <CheckCircle2 className="text-emerald-500" />
    });
  };

  const handleChartClick = (data: any) => {
    if (data && data.activePayload && data.activePayload.length > 0) {
      const payload = data.activePayload[0].payload;
      const runId = payload.id;
      if (runId) {
        setHighlightedRow(runId);
        const next = new Set(expandedRows);
        next.add(runId);
        setExpandedRows(next);
      }
    }
  };

  // Transform history data for display
  // HISTORY response format: { "tenant_id:integration_id:group_id": [ { status, started_at, stopped_at, log_collector_count, normalizer_count, publisher_count } ] }
  interface HistoryItem {
    id: string; // group_id extracted from key
    status: string;
    startedAt: string;
    stoppedAt: string;
    logCollectorCount: number;
    normalizerCount: number;
    publisherCount: number;
  }

  const transformedHistory: HistoryItem[] = Object.entries(historyData).flatMap(([key, records]: [string, unknown]) => {
    // Extract group_id from key format: tenant_id:integration_id:group_id
    const keyParts = key.split(':');
    const groupId = keyParts.length === 3 ? keyParts[2] : key;
    
    const recordArray = Array.isArray(records) ? records : [];
    
    return recordArray.map((record: Record<string, unknown>) => ({
      id: groupId,
      status: String(record.status || 'Unknown'),
      startedAt: String(record.started_at || ''),
      stoppedAt: String(record.stopped_at || ''),
      logCollectorCount: Number(record.log_collector_count || 0),
      normalizerCount: Number(record.normalizer_count || 0),
      publisherCount: Number(record.publisher_count || 0),
    }));
  });

  // Transform history data for the line chart
  // Group by started_at time and aggregate counts
  const chartData = transformedHistory
    .filter(item => item.startedAt) // Only include items with a start time
    .map(item => ({
      time: new Date(item.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      fullTime: item.startedAt,
      pulled: item.logCollectorCount + item.normalizerCount,
      pushed: item.publisherCount,
      status: item.status,
      id: item.id,
    }))
    .sort((a, b) => new Date(a.fullTime).getTime() - new Date(b.fullTime).getTime()); // Sort by time ascending

  // Use mock data as fallback if no history data available
  const displayHistory = transformedHistory;
  
  const successCount = displayHistory.filter(h => h.status === "completed" || h.status === "Success").length;
  const failCount = displayHistory.filter(h => h.status === "failed" || h.status === "Failed" || h.status === "error").length;
  const pieData = [
    { name: "Success", value: successCount },
    { name: "Failed", value: failCount }
  ];
  
  const efficiency = Math.round((successCount / (successCount + failCount)) * 100) || 0;

  // Ticket Modal State
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [postToSlack, setPostToSlack] = useState(true);

  // Handle control action with loading state
  const handleControlAction = async (action: "running" | "Paused" | "stopped" | "Terminated" | "Force_Started") => {
    if (!integration) return;
    setIsProcessing(true);
    try {
      await updateIntegrationStatus(integration.id, action, currentTenantId);
    } catch (err) {
      // Error handled in DataContext
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto pb-10">
      <div className="flex justify-between items-center">
        <Link to="/" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 inline-flex items-center gap-1.5 transition-colors bg-white/50 dark:bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-md">
          <ArrowLeft size={16} /> Back to Integrations
        </Link>
        <button 
          onClick={() => setShowTicketModal(true)}
          className="inline-flex items-center gap-2 bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 px-4 py-2 rounded-xl text-sm font-bold transition-colors border border-rose-200/60 dark:border-rose-500/20"
        >
          <LifeBuoy size={16} />
          Raise Support Ticket
        </button>
      </div>

      {/* Top Header Section */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6"
      >
        <div>
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{integration.name}</h1>
            <IntegrationStatusBadge status={integration.status} />
            <div className="px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-sm font-bold border border-emerald-200 dark:border-emerald-500/20 shadow-sm flex items-center gap-1.5">
              <Activity size={14} /> Health: {efficiency}%
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm font-bold text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700/50 px-4 py-2 rounded-xl border border-slate-200/60 dark:border-slate-600/50 shadow-sm">
              <Database size={16} className="text-indigo-500 dark:text-indigo-400" />
              <span className="text-slate-700 dark:text-slate-200">{integration.source || 'N/A'}</span>
            </div>
            <div className="text-slate-300 dark:text-slate-600">
              <ArrowLeft className="rotate-180" size={18} />
            </div>
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700/50 px-4 py-2 rounded-xl border border-slate-200/60 dark:border-slate-600/50 shadow-sm">
              <Server size={16} className="text-purple-500 dark:text-purple-400" />
              <span className="text-slate-700 dark:text-slate-200">{integration.destination || 'N/A'}</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-4 bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl border border-slate-200/60 dark:border-slate-700/60">
            <button 
              onClick={() => handleControlAction('running')} 
              disabled={isProcessing}
              className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all disabled:opacity-50", integration.status === 'running' ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20" : "text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10")}
            >
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} className={integration.status === 'running' ? 'fill-current' : ''} />} Start
            </button>
            <button 
              onClick={() => handleControlAction('Paused')} 
              disabled={isProcessing}
              className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all disabled:opacity-50", integration.status === 'Paused' ? "bg-amber-500 text-white shadow-md shadow-amber-500/20" : "text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10")}
            >
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Pause size={16} className={integration.status === 'Paused' ? 'fill-current' : ''} />} Pause
            </button>
            <button 
              onClick={() => handleControlAction('stopped')} 
              disabled={isProcessing}
              className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all disabled:opacity-50", integration.status === 'stopped' ? "bg-slate-700 text-white shadow-md shadow-slate-700/20" : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700")}
            >
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Square size={16} className={integration.status === 'stopped' ? 'fill-current' : ''} />} Stop
            </button>
            <div className="w-px h-8 bg-slate-200 dark:bg-slate-700 mx-1"></div>
            <button 
              onClick={() => handleControlAction('Terminated')} 
              disabled={isProcessing}
              className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all disabled:opacity-50", integration.status === 'Terminated' ? "bg-rose-600 text-white shadow-md shadow-rose-600/20" : "text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10")}
            >
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <PowerOff size={16} />} Kill
            </button>
            <button 
              onClick={() => handleControlAction('Force_Started')} 
              disabled={isProcessing}
              className={clsx("flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all disabled:opacity-50", integration.status === 'Force_Started' ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10")}
            >
              {isProcessing ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} className={integration.status === 'Force_Started' ? 'fill-current' : ''} />} Force Start
            </button>
          </div>
          
          <div className="flex items-center gap-6 justify-end text-sm">
            <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 font-medium">
              <Clock size={16} className="text-slate-400" /> 
              Last Execution: <span className="text-slate-900 dark:text-slate-100 font-bold">{integration.lastRun || 'Never'}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Analytics Grid */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Line Chart Area */}
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-8 flex flex-col relative overflow-hidden group hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] transition-all duration-500">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
            <Activity size={100} />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-6 relative z-10">Throughput (Last 24h)</h3>
          <div className="flex-1 min-h-[350px] w-full relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }} onClick={handleChartClick}>
                <defs>
                  <linearGradient id="colorPulled" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPushed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700/50" />
                <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)', padding: '12px' }}
                  itemStyle={{ fontWeight: 600 }}
                  labelStyle={{ fontWeight: 700, color: '#334155', marginBottom: '4px' }}
                />
                <Legend iconType="circle" wrapperStyle={{ fontWeight: 600, paddingTop: '20px' }} />
                <Line type="monotone" dataKey="pulled" name="Records Pulled" stroke="#6366f1" strokeWidth={3} dot={<CustomDot />} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="pushed" name="Records Pushed" stroke="#10b981" strokeWidth={3} dot={<CustomDot />} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Efficiency Pie Chart */}
        <div className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] p-8 flex flex-col items-center hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] transition-all duration-500">
          <h3 className="text-xl font-bold text-slate-900 w-full mb-6 text-center">Execution Health</h3>
          
          <div className="relative w-full aspect-square max-h-[220px] mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ fontWeight: 600, color: '#0f172a' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none bg-white/40 rounded-full scale-75 blur-2xl"></div>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
              <span className="text-4xl font-extrabold text-slate-900 tracking-tight">{efficiency}%</span>
              <span className="text-sm text-slate-500 font-bold uppercase tracking-wider mt-1">Efficiency</span>
            </div>
          </div>
          
          <div className="mt-8 grid grid-cols-2 gap-4 w-full text-center">
            <div className="bg-emerald-50/80 rounded-2xl p-4 border border-emerald-100/50 shadow-sm">
              <div className="text-3xl font-bold text-emerald-600">{successCount}</div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 mt-1">Successful</div>
            </div>
            <div className="bg-rose-50/80 rounded-2xl p-4 border border-rose-100/50 shadow-sm">
              <div className="text-3xl font-bold text-rose-600">{failCount}</div>
              <div className="text-xs font-bold uppercase tracking-wider text-rose-800 mt-1">Failed</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* History Table */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden"
      >
        <div className="px-8 py-6 border-b border-slate-200/50 dark:border-slate-700/50">
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Execution History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200/50 dark:divide-slate-700/50">
            <thead className="bg-slate-50/50 dark:bg-slate-900/50">
              <tr>
                <th scope="col" className="w-12 px-8 py-4"></th>
                <th scope="col" className="px-4 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Group ID</th>
                <th scope="col" className="px-4 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Started At</th>
                <th scope="col" className="px-4 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Log Collector</th>
                <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Normalizer</th>
                <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Publisher</th>
                <th scope="col" className="px-4 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">stopped At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-transparent">
              {historyLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-8 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24"></div></td>
                    <td className="px-4 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-32"></div></td>
                    <td className="px-4 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-36"></div></td>
                    <td className="px-4 py-5"><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-20"></div></td>
                    <td className="px-4 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-16 ml-auto"></div></td>
                    <td className="px-4 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-16 ml-auto"></div></td>
                    <td className="px-4 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-16 ml-auto"></div></td>
                    <td className="px-4 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-36 ml-auto"></div></td>
                  </tr>
                ))
              ) : (
                displayHistory.map((run) => {
                  const isExpanded = expandedRows.has(run.id);
                  return (
                <React.Fragment key={run.id}>
                    <tr 
                      className={clsx(
                        "hover:bg-slate-50/80 dark:hover:bg-slate-700/50 cursor-pointer transition-all duration-200", 
                        isExpanded && "bg-slate-50/80 dark:bg-slate-700/50 shadow-inner",
                        highlightedRow === run.id && "bg-indigo-50/80 dark:bg-indigo-500/10 ring-2 ring-indigo-500/50 ring-inset"
                      )}
                      onClick={() => toggleRow(run.id)}
                    >
                      <td className="px-8 py-5 whitespace-nowrap text-slate-400">
                        <motion.div animate={{ rotate: isExpanded ? 90 : 0 }} transition={{ duration: 0.2 }}>
                          <ChevronRight size={18} />
                        </motion.div>
                      </td>
                      <td className="px-4 py-5 whitespace-nowrap text-sm font-bold text-indigo-600 dark:text-indigo-400">
                        {run.id}
                      </td>
                      <td className="px-4 py-5 whitespace-nowrap text-sm font-semibold text-slate-600 dark:text-slate-300">
                        {run.startedAt}
                      </td>
                      <td className="px-4 py-5 whitespace-nowrap">
                        <HistoryStatusBadge status={run.status} />
                      </td>
                      <td className="px-4 py-5 whitespace-nowrap text-sm font-bold text-slate-900 dark:text-slate-100 text-right">
                        {run.logCollectorCount}
                      </td>
                      <td className="px-4 py-5 whitespace-nowrap text-sm font-bold text-slate-900 dark:text-slate-100 text-right">
                        {run.normalizerCount}
                      </td>
                      <td className="px-4 py-5 whitespace-nowrap text-sm font-bold text-slate-900 dark:text-slate-100 text-right">
                        {run.publisherCount}
                      </td>
                      <td className="px-4 py-5 whitespace-nowrap text-sm font-semibold text-slate-500 dark:text-slate-400 text-right">
                        {run.stoppedAt}
                      </td>
                    </tr>
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.tr
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <td colSpan={8} className="px-8 py-6 bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200/50 dark:border-slate-700/50">
                            <div className="rounded-[1rem] bg-slate-900 p-5 text-sm font-mono text-emerald-400 overflow-x-auto shadow-inner border border-slate-800">
                              {run.status === "Failed" ? (
                                <div className="text-rose-400 leading-relaxed">
                                  <span className="text-slate-500">[{run.timestamp}]</span> <span className="text-rose-500 font-bold">[ERROR]</span> Failed to map source fields.<br/>
                                  <span className="text-slate-500">[{run.timestamp}]</span> <span className="text-amber-500 font-bold">[TRACE]</span> NullPointerException in destination transformer.<br/>
                                  <span className="text-slate-500">[{run.timestamp}]</span> <span className="text-rose-500 font-bold">[FATAL]</span> Terminating job. 1500 records discarded.
                                </div>
                              ) : (
                                <div className="leading-relaxed">
                                  <span className="text-slate-500">[{run.timestamp}]</span> <span className="text-blue-400 font-bold">[INFO]</span> Job initialized.<br/>
                                  <span className="text-slate-500">[{run.timestamp}]</span> <span className="text-blue-400 font-bold">[INFO]</span> Successfully mapped {run.pulled} records.<br/>
                                  <span className="text-slate-500">[{run.timestamp}]</span> <span className="text-blue-400 font-bold">[INFO]</span> Completed data push to destination in {run.duration}.<br/>
                                  <span className="text-slate-500">[{run.timestamp}]</span> <span className="text-emerald-500 font-bold">[SUCCESS]</span> Job finished with 0 errors.
                                </div>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                );
              }))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Ticket Modal */}
      <AnimatePresence>
        {showTicketModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setShowTicketModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <LifeBuoy size={20} className="text-rose-500" /> Raise Support Ticket
                </h3>
                <button onClick={() => setShowTicketModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleRaiseTicket} className="p-8 space-y-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Integration Name</span>
                    <span className="text-slate-900 dark:text-slate-100 font-bold">{integration.name}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Connector Name</span>
                    <span className="text-slate-900 dark:text-slate-100 font-bold">{integration.source || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Last Run Time</span>
                    <span className="text-slate-900 dark:text-slate-100 font-bold">{integration.lastRun || 'Never'}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-100 dark:border-slate-800 pb-2">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Status</span>
                    <IntegrationStatusBadge status={integration.status} />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Error Details (if available)</label>
                  <textarea 
                    rows={3} 
                    className="block w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors shadow-inner text-sm dark:text-slate-300"
                    placeholder="Describe the issue or include logs..."
                  />
                </div>
                
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center justify-center w-5 h-5 border-2 border-slate-300 dark:border-slate-600 rounded bg-white dark:bg-slate-800 group-hover:border-indigo-500 transition-colors">
                    <input 
                      type="checkbox" 
                      checked={postToSlack}
                      onChange={(e) => setPostToSlack(e.target.checked)}
                      className="peer sr-only"
                    />
                    <div className="absolute inset-0 bg-indigo-500 rounded flex items-center justify-center opacity-0 peer-checked:opacity-100 transition-opacity">
                      <CheckCircle2 size={14} className="text-white" />
                    </div>
                  </div>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 select-none">
                    Also post a message to the Slack channel associated with this ticket.
                  </span>
                </label>
                
                <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                  <button type="button" onClick={() => setShowTicketModal(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Cancel
                  </button>
                  <button type="submit" className="px-6 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-[0_4px_14px_rgba(79,70,229,0.3)] transition-all hover:-translate-y-0.5 flex items-center gap-2">
                    Confirm Creation
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function IntegrationStatusBadge({ status }: { status: IntegrationStatus }) {
  const getBadgeStyle = () => {
    switch (status) {
      case "running": return "bg-emerald-50 text-emerald-700 border-emerald-200 shadow-emerald-500/10 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
      case "Paused": return "bg-amber-50 text-amber-700 border-amber-200 shadow-amber-500/10 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "Failed":
      case "Terminated": return "bg-rose-50 text-rose-700 border-rose-200 shadow-rose-500/10 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20";
      default: return "bg-slate-50 text-slate-700 border-slate-200 shadow-slate-500/10 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    }
  };

  const getDotStyle = () => {
    switch (status) {
      case "running": return "bg-emerald-500 animate-pulse";
      case "Paused": return "bg-amber-500";
      case "Failed":
      case "Terminated": return "bg-rose-500";
      default: return "bg-slate-400";
    }
  };

  return (
    <span className={clsx("inline-flex items-center px-4 py-1.5 rounded-full text-sm font-bold border shadow-sm", getBadgeStyle())}>
      <span className={clsx("w-2 h-2 rounded-full mr-2.5", getDotStyle())} />
      {status}
    </span>
  );
}

function HistoryStatusBadge({ status }: { status: string }) {
  if (status === "completed" || status === "Success") return <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-emerald-100/50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-500/20">Success</span>;
  if (status === "failed" || status === "Failed") return <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-rose-100/50 dark:bg-rose-500/20 text-rose-800 dark:text-rose-400 border border-rose-200/50 dark:border-rose-500/20">Failed</span>;
  if (status === "killed") return <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-amber-100/50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-400 border border-amber-200/50 dark:border-amber-500/20">Killed</span>;
  return <span className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700">Pending</span>;
}