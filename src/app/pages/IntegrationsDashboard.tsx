import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Search, Filter, Play, Pause, Square, PowerOff, Zap, Plus, X, Activity, Server, AlertTriangle, Loader2, Trash2, Pencil } from "lucide-react";
import { IntegrationStatus, Integration } from "../data/mockData";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { clsx } from "clsx";
import { motion, AnimatePresence } from "motion/react";
import * as LucideIcons from "lucide-react";
import { toast } from "sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@radix-ui/react-tooltip";

export function IntegrationsDashboard() {
  const { 
    integrations, 
    connectors, 
    isLoading: dataLoading, 
    addIntegration, 
    updateIntegration, 
    deleteIntegration, 
    updateIntegrationStatus 
  } = useData();
  const { tenantId } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<IntegrationStatus | "All">("All");
  const [connectorFilter, setConnectorFilter] = useState<string>(searchParams.get("connector") || "All");
  const [isProcessing, setIsProcessing] = useState(false);

  // Use tenantId from auth context - no fallback
  const currentTenantId = tenantId;

  // Stats
  const totalIntegrations = integrations.length;
  const activeIntegrations = integrations.filter(i => i.status === "running").length;
  const failedIntegrations = integrations.filter(i => i.status === "Failed").length;

  // Modal State for Create
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newIntName, setNewIntName] = useState("");
  const [newIntConnector, setNewIntConnector] = useState("");
  const [newIntSourceCreds, setNewIntSourceCreds] = useState("");
  const [newIntDestCreds, setNewIntDestCreds] = useState("");
  const [newIntExtras, setNewIntExtras] = useState("{}");

  // Handle create=true query parameter from connector import
  useEffect(() => {
    const shouldCreate = searchParams.get("create") === "true";
    if (shouldCreate) {
      setShowCreateModal(true);
      // Remove the query param without reloading
      navigate("/", { replace: true });
    }
  }, [searchParams, navigate]);

  const filteredIntegrations = integrations.filter((i) => {
    const matchesSearch = i.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || i.status === statusFilter;
    const matchesConnector = connectorFilter === "All" || i.connectorId === connectorFilter;
    return matchesSearch && matchesStatus && matchesConnector;
  });


  // Handle delete integration
  const handleDeleteIntegration = useCallback(async (e: React.MouseEvent, integrationId: string) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this integration?")) return;
    
    setIsProcessing(true);
    try {
      await deleteIntegration(currentTenantId, integrationId);
    } catch (err) {
      // Error handled in DataContext
    } finally {
      setIsProcessing(false);
    }
  }, [deleteIntegration]);

  // Handle action (start, pause, stop, kill, force start)
  const handleAction = useCallback(async (e: React.MouseEvent, id: string, action: "running" | "Paused" | "stopped" | "Terminated" | "Force_Started") => {
    e.stopPropagation();
    setIsProcessing(true);
    try {
      await updateIntegrationStatus(id, action, currentTenantId);
    } catch (err) {
      // Error handled in DataContext
    } finally {
      setIsProcessing(false);
    }
  }, [updateIntegrationStatus]);

  // Modal State for Update
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateTarget, setUpdateTarget] = useState<Integration | null>(null);
  const [updateJson, setUpdateJson] = useState("");

  const openUpdateModal = (e: React.MouseEvent, integration: Integration) => {
    e.stopPropagation(); // prevent row click
    setUpdateTarget(integration);
    setUpdateJson(integration.configJson || "{}");
    setShowUpdateModal(true);
  };

  const handleCreateIntegration = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsProcessing(true);
    try {
      const extras = newIntExtras ? JSON.parse(newIntExtras) : {};

      await addIntegration(
        extras
      );
      
      setNewIntName("");
      setNewIntConnector("");
      setNewIntSourceCreds("");
      setNewIntDestCreds("");
      setNewIntExtras("{}");
      setShowCreateModal(false);
    } catch (err) {
      // Error handled in DataContext
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateIntegration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateTarget) return;

    setIsProcessing(true);
    try {
      const parsedConfig = JSON.parse(updateJson);
      await updateIntegration(currentTenantId, updateTarget.id, parsedConfig);
      setShowUpdateModal(false);
      setUpdateTarget(null);
      setUpdateJson("");
    } catch (err) {
      toast.error("Invalid JSON configuration");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <TooltipProvider delayDuration={200}>
      <div className="space-y-8 max-w-[1600px] mx-auto pb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Integrations</h1>
            <p className="mt-1.5 text-base text-slate-500 dark:text-slate-400">Manage all data pipelines across your infrastructure.</p>
          </div>
          <button 
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(79,70,229,0.3)] hover:bg-indigo-500 hover:shadow-[0_6px_20px_rgba(79,70,229,0.4)] transition-all hover:-translate-y-0.5"
          >
            <Plus size={18} /> Create Integration
          </button>
        </div>

        {/* Top Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Total Integrations", value: totalIntegrations, icon: Server, color: "text-indigo-600 dark:text-indigo-400", bg: "bg-indigo-50 dark:bg-indigo-500/10" },
            { label: "Active Integrations", value: activeIntegrations, icon: Activity, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
            { label: "Failed Integrations", value: failedIntegrations, icon: AlertTriangle, color: "text-rose-600 dark:text-rose-400", bg: "bg-rose-50 dark:bg-rose-500/10" },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[1.5rem] p-5 flex flex-col"
            >
              <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-bold text-slate-500 dark:text-slate-400">{stat.label}</span>
                <div className={clsx("p-2 rounded-xl", stat.bg)}>
                  <stat.icon className={clsx("w-4 h-4", stat.color)} />
                </div>
              </div>
              <div className="mt-auto">
                <AnimatePresence mode="wait">
                  {dataLoading ? (
                    <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-8 w-16 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse" />
                  ) : (
                    <motion.h3 key="value" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                      {stat.value.toLocaleString()}
                    </motion.h3>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Filters Bar */}
        <div className="flex flex-col sm:flex-row flex-wrap justify-between items-center gap-4 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl p-4 rounded-[1.5rem] border border-white/40 dark:border-slate-700/60 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
          <div className="w-full sm:max-w-sm relative text-slate-400 group flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search size={18} className="group-focus-within:text-indigo-500 transition-colors" />
            </div>
            <input
              type="text"
              className="block w-full pl-11 pr-4 py-2.5 border border-slate-200/60 dark:border-slate-700/60 rounded-xl text-sm bg-white/50 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all dark:text-white"
              placeholder="Search integrations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 hide-scrollbar flex-1 justify-end">
            <div className="flex items-center gap-2 bg-slate-100/50 dark:bg-slate-800 rounded-xl p-1 border border-slate-200/60 dark:border-slate-700/60">
              <Filter size={16} className="text-slate-400 ml-2" />
              <select 
                value={connectorFilter}
                onChange={(e) => setConnectorFilter(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-700 dark:text-slate-300 py-1.5 px-2 focus:outline-none cursor-pointer"
              >
                <option value="All">All Sources</option>
                {connectors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-2 bg-slate-100/50 dark:bg-slate-800 rounded-xl p-1 border border-slate-200/60 dark:border-slate-700/60">
              <select 
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-transparent text-sm font-medium text-slate-700 dark:text-slate-300 py-1.5 px-2 focus:outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="running">running</option>
                <option value="Idle">Idle</option>
                <option value="Failed">Failed</option>
                <option value="Paused">Paused</option>
                <option value="stopped">stopped</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden">
          <div className="overflow-x-auto min-h-[400px]">
            <table className="min-w-full table-fixed divide-y divide-slate-200/50 dark:divide-slate-700/50">
              <thead className="bg-slate-50/50 dark:bg-slate-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[20%]">Integration Name</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[18%]">Connector</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[15%]">Source</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[15%]">Destination</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[12%]">Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[14%]">Last Run</th>
                  <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-[16%]">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-transparent relative">
                {dataLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div></td>
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div></td>
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div></td>
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-2/3"></div></td>
                      <td className="px-6 py-5"><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-full w-20"></div></td>
                      <td className="px-6 py-5"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-24"></div></td>
                      <td className="px-6 py-5"><div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-40 ml-auto"></div></td>
                    </tr>
                  ))
                ) : (
                  <AnimatePresence>
                    { 
                    filteredIntegrations.map((integration, idx) => {
                      const connector = connectors.find(c => c.id === integration.connectorId);
                      // console.log(integration)
                      return (
                        <motion.tr 
                          key={integration.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.2, delay: idx * 0.05 }}
                          onClick={() => navigate(`/integrations/${integration.id}`)}
                          className="hover:bg-slate-50/80 dark:hover:bg-slate-700/50 group transition-colors cursor-pointer"
                        >
                          <td className="px-6 py-5 whitespace-nowrap">
                            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {integration.name}
                            </span>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{integration.connector_name || connector?.name || 'Unknown'}</span>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                            {integration.source || '-'}
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                            {integration.destination || '-'}
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <IntegrationStatusBadge status={integration.status} />
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 font-medium">
                            {integration.lastRun || <span className="text-slate-400">No runs yet</span>}
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap text-right">
                            {/* Sliding State Controls */}
                            <div 
                              className="inline-flex items-center bg-slate-100 dark:bg-slate-800/80 rounded-xl p-1 border border-slate-200/60 dark:border-slate-700/60 shadow-inner gap-1"
                              onClick={(e) => e.stopPropagation()} // Prevent row click when clicking controls
                            >
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button 
                                    onClick={(e) => handleAction(e, integration.id, 'running')} 
                                    disabled={['running', 'Force_Started'].includes(integration.status) || isProcessing}
                                    className={clsx("p-2 rounded-lg transition-all duration-300 ease-out flex items-center justify-center", integration.status === 'running' ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20" : "text-emerald-600 dark:text-emerald-400 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed")}
                                  >
                                    <Play size={14} className={integration.status === 'running' ? 'fill-current' : ''} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-slate-900 text-white text-xs px-2 py-1 rounded font-medium z-50" sideOffset={5}>
                                  Start Connector (/api/v1/connectors/start)
                                </TooltipContent>
                              </Tooltip>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button 
                                    onClick={(e) => handleAction(e, integration.id, 'Paused')} 
                                    disabled={!['running'].includes(integration.status) || isProcessing}
                                    className={clsx("p-2 rounded-lg transition-all duration-300 ease-out flex items-center justify-center", integration.status === 'Paused' ? "bg-amber-500 text-white shadow-md shadow-amber-500/20" : "text-amber-600 dark:text-amber-400 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed")}
                                  >
                                    <Pause size={14} className={integration.status === 'Paused' ? 'fill-current' : ''} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-slate-900 text-white text-xs px-2 py-1 rounded font-medium z-50" sideOffset={5}>
                                  Pause Connector (/api/v1/connectors/pause)
                                </TooltipContent>
                              </Tooltip>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button 
                                    onClick={(e) => handleAction(e, integration.id, 'stopped')} 
                                    disabled={!['running', 'Paused'].includes(integration.status) || isProcessing}
                                    className={clsx("p-2 rounded-lg transition-all duration-300 ease-out flex items-center justify-center", integration.status === 'stopped' ? "bg-slate-600 text-white shadow-md shadow-slate-600/20" : "text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed")}
                                  >
                                    <Square size={14} className={integration.status === 'stopped' ? 'fill-current' : ''} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-slate-900 text-white text-xs px-2 py-1 rounded font-medium z-50" sideOffset={5}>
                                  Stop Connector (/api/v1/connectors/stop)
                                </TooltipContent>
                              </Tooltip>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button 
                                    onClick={(e) => handleAction(e, integration.id, 'Terminated')} 
                                    disabled={!['running', 'Paused'].includes(integration.status) || isProcessing}
                                    className={clsx("p-2 rounded-lg transition-all duration-300 ease-out flex items-center justify-center", integration.status === 'Terminated' ? "bg-rose-600 text-white shadow-md shadow-rose-600/20" : "text-rose-600 dark:text-rose-400 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed")}
                                  >
                                    <PowerOff size={14} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-slate-900 text-white text-xs px-2 py-1 rounded font-medium z-50" sideOffset={5}>
                                  Kill Connector (/api/v1/connectors/kill)
                                </TooltipContent>
                              </Tooltip>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button 
                                    onClick={(e) => handleAction(e, integration.id, 'Force_Started')} 
                                    disabled={['running', 'Force_Started'].includes(integration.status) || isProcessing}
                                    className={clsx("p-2 rounded-lg transition-all duration-300 ease-out flex items-center justify-center", integration.status === 'Force_Started' ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "text-indigo-600 dark:text-indigo-400 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed")}
                                  >
                                    <Zap size={14} className={integration.status === 'Force_Started' ? 'fill-current' : ''} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-slate-900 text-white text-xs px-2 py-1 rounded font-medium z-50" sideOffset={5}>
                                  Force Start (/api/v1/connectors/forcestart)
                                </TooltipContent>
                              </Tooltip>

                              <div className="w-px h-6 bg-slate-300 dark:bg-slate-600 mx-1" />

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button 
                                    onClick={(e) => openUpdateModal(e, integration)}
                                    disabled={isProcessing}
                                    className="p-2 rounded-lg transition-all duration-300 ease-out flex items-center justify-center text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/20"
                                  >
                                    <Pencil size={14} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-slate-900 text-white text-xs px-2 py-1 rounded font-medium z-50" sideOffset={5}>
                                  Update Integration
                                </TooltipContent>
                              </Tooltip>

                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <button 
                                    onClick={(e) => handleDeleteIntegration(e, integration.id)}
                                    disabled={isProcessing}
                                    className="p-2 rounded-lg transition-all duration-300 ease-out flex items-center justify-center text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/20"
                                  >
                                    <LucideIcons.Trash2 size={14} />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent className="bg-slate-900 text-white text-xs px-2 py-1 rounded font-medium z-50" sideOffset={5}>
                                  Delete Integration
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                )}
              </tbody>
            </table>
            
            {!dataLoading && filteredIntegrations.length === 0 && (
              <div className="py-20 text-center flex flex-col items-center">
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-4">
                  <LucideIcons.SearchX className="h-8 w-8 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">No integrations found</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Try adjusting your filters or search query.</p>
              </div>
            )}
          </div>
        </div>

        {/* Create Integration Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm"
                onClick={() => setShowCreateModal(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
              >
                <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Create New Integration</h3>
                  <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-full transition-colors">
                    <X size={20} />
                  </button>
                </div>
                
                <form onSubmit={handleCreateIntegration} className="p-8 space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Payload (JSON format)</label>
                    <textarea
                      rows={4}
                      value={newIntExtras}
                      onChange={(e) => setNewIntExtras(e.target.value)}
                      className="block w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50 font-mono text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors dark:text-slate-300"
                    />
                  </div>
                  
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                    <button type="button" onClick={() => setShowCreateModal(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={isProcessing}
                      className="px-6 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-[0_4px_14px_rgba(79,70,229,0.3)] transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <LucideIcons.Loader2 className="animate-spin" size={18} />
                          Creating...
                        </>
                      ) : (
                        "Submit Payload"
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Update Integration Modal */}
        <AnimatePresence>
          {showUpdateModal && updateTarget && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm"
                onClick={() => setShowUpdateModal(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                transition={{ type: "spring", damping: 25, stiffness: 300 }}
                className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
              >
                <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Update Configuration</h3>
                  <button onClick={() => setShowUpdateModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-full transition-colors">
                    <X size={20} />
                  </button>
                </div>
                
                <form onSubmit={handleUpdateIntegration} className="p-8 space-y-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Configuration Payload (JSON)</label>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Update configuration for: <span className="font-semibold text-indigo-600">{updateTarget.name}</span></p>
                    <textarea
                      rows={12}
                      value={updateJson}
                      onChange={(e) => setUpdateJson(e.target.value)}
                      className="block w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/50 font-mono text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors dark:text-slate-300 shadow-inner"
                    />
                  </div>
                  
                  <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                    <button type="button" onClick={() => setShowUpdateModal(false)} className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      disabled={isProcessing}
                      className="px-6 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-[0_4px_14px_rgba(79,70,229,0.3)] transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isProcessing ? (
                        <>
                          <LucideIcons.Loader2 className="animate-spin" size={18} />
                          Saving...
                        </>
                      ) : (
                        "Save Changes"
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </TooltipProvider>
  );
}

function IntegrationStatusBadge({ status }: { status: IntegrationStatus }) {
  const getBadgeStyle = () => {
    switch (status) {
      case "running": return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
      case "Paused": return "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20";
      case "Failed":
      case "Terminated": return "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20";
      case "Force_Started": return "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20";
      default: return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    }
  };

  const getDotStyle = () => {
    switch (status) {
      case "running": return "bg-emerald-500 animate-pulse";
      case "Paused": return "bg-amber-500";
      case "Failed":
      case "Terminated": return "bg-rose-500";
      case "Force_Started": return "bg-indigo-500 animate-pulse";
      default: return "bg-slate-400";
    }
  };

  const formattedStatus = status === "Force_Started" ? "Force Started" : status;

  return (
    <span className={clsx("inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border shadow-sm", getBadgeStyle())}>
      <span className={clsx("w-1.5 h-1.5 rounded-full mr-1.5", getDotStyle())} />
      {formattedStatus}
    </span>
  );
}