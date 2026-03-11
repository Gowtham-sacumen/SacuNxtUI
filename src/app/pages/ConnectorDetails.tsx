import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router";
import { ArrowLeft, ShieldAlert, ArrowRight, Zap, Database, Loader2, X, ChevronRight, Globe, Server, Clock } from "lucide-react";
import { useData } from "../context/DataContext";
import { useConnectorDetails, useConnectorIngestions, useConnectorActions, useTenantIntegrations } from "../api/hooks";
import * as LucideIcons from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";

export function ConnectorDetails() {
  const { id } = useParams<{ id: string }>();
  const { integrations } = useData();
  const navigate = useNavigate();
  
  // Modal state
  const [showIngestionsModal, setShowIngestionsModal] = useState(false);
  const [showActionsModal, setShowActionsModal] = useState(false);
  const [expandedIngestion, setExpandedIngestion] = useState<string | null>(null);
  
  // Fetch full connector details from API
  const { data: connectorDetails, isLoading: connectorLoading } = useConnectorDetails(id || '');
  
  // Use real connector details or fallback to basic connector from context
  const connector = connectorDetails || integrations?.find((i: any) => i.connector_id === id);
  
  // Fetch connector ingestions and actions
  const { data: ingestionsData, isLoading: ingestionsLoading } = useConnectorIngestions(id || '');
  const { data: actionsData, isLoading: actionsLoading } = useConnectorActions(id || '');
  
  // Fetch tenant integrations for dynamic count
  // Try to get tenant_id from connector data, fallback to a default or env variable
  const tenantId = useAuth();
  const { data: tenantIntegrationsData, isLoading: tenantIntegrationsLoading } = useTenantIntegrations(tenantId);
  
  // Get integrations count from API - filter by current connector_id
  // Handle different possible API response structures
  const apiResponse = tenantIntegrationsData as any;
  const apiData = apiResponse?.data || apiResponse;
  const tenantIntegrations = apiData?.integrations || [];
  
  const connectorSpecificIntegrations = tenantIntegrations.filter(
    (integration: any) => integration.connector_id?.toLowerCase() === id?.toLowerCase()
  );
  
  const integrationsCount = connectorSpecificIntegrations.length > 0 
    ? connectorSpecificIntegrations.length 
    : (connector?.activeIntegrations || 0);

  // Extract arrays from responses
  const ingestions = ingestionsData?.data?.ingestions || [];
  const actions = actionsData?.data?.actions || [];

  if (!connector && !connectorLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <ShieldAlert size={64} className="mb-6 text-slate-300 drop-shadow-sm" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Connector Not Found</h2>
        <Link to="/connectors" className="mt-6 text-indigo-600 hover:text-indigo-700 font-semibold inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-5 py-2.5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
          <ArrowLeft size={18} /> Back to Connectors
        </Link>
      </div>
    );
  }

  if (connectorLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-500">
        <Loader2 size={64} className="mb-6 text-slate-300 drop-shadow-sm animate-spin" />
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Loading Connector...</h2>
      </div>
    );
  }

  const IconComponent = (LucideIcons as any)[connector?.iconName] || LucideIcons.Link;

  // Get counts from real connector data
  const ingestionsCount = connector?.ingestions ? Object.keys(connector.ingestions).length : 
                         ingestionsData?.data?.ingestions?.length || ingestionsData?.data?.total || 0;
  const actionsCount = connector?.actions ? Object.keys(connector.actions).length : 
                      actionsData?.data?.actions?.length || actionsData?.data?.total || 0;

  // Use real connector name
  const connectorName = connector?.connector_name || connector?.name || 'Unknown Connector';
  const connectorStatus = 'Idle'; // TODO: Get from jobs status API
  const lastRun = 'Never'; // TODO: Get from jobs status API

  const sections = [
    { 
      title: "Ingestions", 
      desc: `${ingestionsCount} data pipeline${ingestionsCount !== 1 ? 's' : ''} configured`, 
      count: ingestionsCount,
      isLoading: ingestionsLoading,
      icon: Database, 
      color: "text-blue-500", 
      bg: "bg-blue-50 dark:bg-blue-500/10", 
      onClick: () => setShowIngestionsModal(true)
    },
    { 
      title: "Actions", 
      desc: `${actionsCount} event trigger${actionsCount !== 1 ? 's' : ''} configured`, 
      count: actionsCount,
      isLoading: actionsLoading,
      icon: Zap, 
      color: "text-amber-500", 
      bg: "bg-amber-50 dark:bg-amber-500/10", 
      onClick: () => setShowActionsModal(true)
    }
  ];

  function StatusBadge({ status }: { status: string }) {
    const getBadgeStyle = () => {
      switch (status) {
        case "Running": return "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20";
        case "Idle": return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
        case "Error": return "bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
        default: return "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20";
      }
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBadgeStyle()}`}>
        {status}
      </span>
    );
  }

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto pb-10">
      <div>
        <Link to="/connectors" className="text-sm font-semibold text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1.5 transition-colors bg-white/50 dark:bg-slate-800/50 px-3 py-1.5 rounded-lg border border-slate-200/50 dark:border-slate-700/50 backdrop-blur-md">
          <ArrowLeft size={16} /> Back
        </Link>
      </div>

      {/* Top Header Section */}
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden relative">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <IconComponent size={160} className="dark:text-slate-100" />
        </div>
        
        <div className="p-8 sm:flex sm:items-center sm:justify-between relative z-10">
          <div className="sm:flex sm:space-x-6 items-center">
            <div className="flex-shrink-0 mb-4 sm:mb-0">
              <div className="h-24 w-24 bg-gradient-to-tr from-indigo-50 to-purple-50 dark:from-indigo-500/20 dark:to-purple-500/20 rounded-[1.5rem] flex items-center justify-center border border-indigo-100 dark:border-indigo-500/30 shadow-inner">
                <IconComponent className="h-12 w-12 text-indigo-600 dark:text-indigo-400 drop-shadow-sm" />
              </div>
            </div>
            <div className="mt-2 sm:mt-0 sm:pt-1">
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">{connectorName}</h1>
                <StatusBadge status={connectorStatus} />
              </div>
              <div className="flex items-center gap-4 text-sm font-medium text-slate-500 dark:text-slate-400">
                <span className="bg-slate-100/50 dark:bg-slate-700/50 px-3 py-1 rounded-lg border border-slate-200/50 dark:border-slate-600/50">Last run: {lastRun}</span>
                <span className="bg-slate-100/50 dark:bg-slate-700/50 px-3 py-1 rounded-lg border border-slate-200/50 dark:border-slate-600/50">
                  Integrations: {tenantIntegrationsLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin inline" />
                  ) : (
                    <>
                      {integrationsCount}
                      {/* Debug - remove after testing */}
                      <span className="text-[10px] text-slate-400 ml-1">
                        (API:{tenantIntegrations.length}|F:{connectorSpecificIntegrations.length})
                      </span>
                    </>
                  )}
                </span>
                <span className="bg-slate-100/50 dark:bg-slate-700/50 px-3 py-1 rounded-lg border border-slate-200/50 dark:border-slate-600/50">Last Updated: {connector?.updated_at ? new Date(connector.updated_at).toLocaleDateString() : 'N/A'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Connector Settings</h2>
        <button 
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors bg-indigo-50 dark:bg-indigo-500/10 px-4 py-2 rounded-xl"
        >
          View Associated Integrations <ArrowRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((section, idx) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            onClick={section.onClick}
            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/60 dark:border-slate-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-[1.5rem] p-6 flex flex-col items-start cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(99,102,241,0.08)] transition-all duration-300 group"
          >
            <div className={`p-4 rounded-2xl mb-4 ${section.bg}`}>
              <section.icon className={`h-8 w-8 ${section.color}`} />
            </div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{section.title}</h3>
              {section.isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
              ) : (
                <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-full">
                  {section.count}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 flex-1">{section.desc}</p>
            <div className="mt-6 flex items-center text-sm font-bold text-indigo-600 dark:text-indigo-400 group-hover:gap-2 transition-all">
              Manage <ArrowRight size={16} className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Ingestions Modal */}
      <AnimatePresence>
        {showIngestionsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setShowIngestionsModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-4xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-xl">
                    <Database size={24} className="text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Manage Ingestions</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{connectorName} • {ingestions.length} pipeline{ingestions.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowIngestionsModal(false)} 
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {ingestionsLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 size={40} className="animate-spin text-indigo-500 mb-4" />
                    <p className="text-slate-500 dark:text-slate-400">Loading ingestions...</p>
                  </div>
                ) : ingestions.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <Database size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
                    <p className="text-lg font-medium">No ingestions found</p>
                    <p className="text-sm mt-1">This connector has no configured ingestions</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {ingestions.map((ingestion: any, index: number) => (
                      <motion.div
                        key={ingestion.group_id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                      >
                        {/* Ingestion Header */}
                        <div 
                          className="p-5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
                          onClick={() => setExpandedIngestion(expandedIngestion === ingestion.group_id ? null : ingestion.group_id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <motion.div 
                                animate={{ rotate: expandedIngestion === ingestion.group_id ? 90 : 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <ChevronRight size={20} className="text-slate-400" />
                              </motion.div>
                              <div>
                                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-lg">{ingestion.group_name}</h4>
                                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                                  <span className="bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded font-medium">{ingestion.group_type}</span>
                                  <span>ID: {ingestion.group_id}</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-right">
                                <p className="text-xs text-slate-500 dark:text-slate-400">Schedule</p>
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                  Every {ingestion.job_config?.every} {ingestion.job_config?.unit}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        <AnimatePresence>
                          {expandedIngestion === ingestion.group_id && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <div className="px-5 pb-5 pt-2 border-t border-slate-200 dark:border-slate-700">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                  {/* Source Node */}
                                  <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-600">
                                    <div className="flex items-center gap-2 mb-3">
                                      <Globe size={16} className="text-indigo-500" />
                                      <h5 className="font-semibold text-slate-900 dark:text-slate-100">Source</h5>
                                    </div>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                                      <span className="font-medium">URL:</span> {ingestion.source_node?.base_url}
                                    </p>
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                                      <span className="font-medium">Auth:</span> {ingestion.source_node?.auth_type}
                                    </p>
                                    <p className="text-sm text-slate-600 dark:text-slate-400">
                                      <span className="font-medium">Retries:</span> {ingestion.source_node?.number_of_retries}
                                    </p>
                                    
                                    {/* Source Endpoints */}
                                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                                      <h6 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">Endpoints</h6>
                                      {Object.entries(ingestion.source_endpoints || {}).map(([epId, ep]: [string, any]) => (
                                        <div key={epId} className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 mb-2">
                                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{ep.title}</p>
                                          <p className="text-xs text-slate-500 dark:text-slate-400">{ep.method?.toUpperCase()} {ep.uri}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  {/* Destination Node */}
                                  <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-600">
                                    <div className="flex items-center gap-2 mb-3">
                                      <Server size={16} className="text-purple-500" />
                                      <h5 className="font-semibold text-slate-900 dark:text-slate-100">Destination</h5>
                                    </div>
                                    
                                    {/* Destination Endpoints */}
                                    {Object.entries(ingestion.destination_endpoint || {}).map(([epId, ep]: [string, any]) => (
                                      <div key={epId} className="flex items-center mb-2 ml-4">
                                        <span className="px-3 py-1.5 bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400 text-sm font-bold rounded-lg">
                                          {ep.endpoint_type}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Job Config */}
                                <div className="mt-4 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl p-4 border border-indigo-100 dark:border-indigo-500/20">
                                  <div className="flex items-center gap-2 mb-2">
                                    <Clock size={16} className="text-indigo-500" />
                                    <h5 className="font-semibold text-slate-900 dark:text-slate-100">Job Configuration</h5>
                                  </div>
                                  <div className="grid grid-cols-3 gap-4 text-sm">
                                    <div>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">Trigger</p>
                                      <p className="font-medium text-slate-700 dark:text-slate-300 capitalize">{ingestion.job_config?.trigger}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">Interval</p>
                                      <p className="font-medium text-slate-700 dark:text-slate-300">{ingestion.job_config?.every} {ingestion.job_config?.unit}</p>
                                    </div>
                                    <div>
                                      <p className="text-xs text-slate-500 dark:text-slate-400">Start Date</p>
                                      <p className="font-medium text-slate-700 dark:text-slate-300">{ingestion.job_config?.start_date}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Actions Modal */}
      <AnimatePresence>
        {showActionsModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setShowActionsModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-4xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-xl">
                    <Zap size={24} className="text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Manage Actions</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{connectorName} • {actions.length} action{actions.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowActionsModal(false)} 
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {actionsLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 size={40} className="animate-spin text-amber-500 mb-4" />
                    <p className="text-slate-500 dark:text-slate-400">Loading actions...</p>
                  </div>
                ) : actions.length === 0 ? (
                  <div className="text-center py-12 text-slate-500 dark:text-slate-400">
                    <Zap size={48} className="mx-auto mb-4 text-slate-300 dark:text-slate-600" />
                    <p className="text-lg font-medium">No actions yet</p>
                    <p className="text-sm mt-1">This connector has no configured actions</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {actions.map((action: any, index: number) => (
                      <motion.div
                        key={action.group_id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
                      >
                        {/* Action Header */}
                        <div className="p-5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div>
                                <h4 className="font-bold text-slate-900 dark:text-slate-100 text-lg">{action.group_name}</h4>
                                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                                  <span className="bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded font-medium">{action.group_type}</span>
                                  <span>ID: {action.group_id}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}