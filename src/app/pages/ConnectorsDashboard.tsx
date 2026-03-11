import { useState } from "react";
import { useNavigate } from "react-router";
import { Search, Filter, Download, Loader2 } from "lucide-react";
import { ConnectorStatus } from "../data/mockData";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";
import { clsx } from "clsx";
import * as LucideIcons from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "sonner";
import { useTenantIntegrations } from "../api/hooks";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export function ConnectorsDashboard() {
  const navigate = useNavigate();
  const { connectors, importConnector } = useData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ConnectorStatus | "All">("All");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const { tenantId } = useAuth();
  console.log("tenantId", tenantId);
  // Fetch tenant integrations for all connectors
  const { data: tenantIntegrationsData, isLoading: tenantIntegrationsLoading } = useTenantIntegrations(tenantId);
  
  // Get integrations array from API response
  const apiResponse = tenantIntegrationsData as any;
  const apiData = apiResponse?.data || apiResponse;
  const allTenantIntegrations = apiData?.integrations || [];

  const filteredConnectors = (connectors || []).filter((c) => {
    const matchesSearch = c?.name?.toLowerCase().includes(searchTerm.toLowerCase()) || false;
    const matchesStatus = statusFilter === "All" || c?.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const [showImport, setShowImport] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;
    
    setIsImporting(true);
    try {
      // Call import with File - matches Swagger UI behavior
      const result = await importConnector(selectedFile);
      
      // Read file content for display purposes
      const fileContent = await selectedFile.text();
      const configData = JSON.parse(fileContent);
      
      // Store the import result
      setImportResult({
        configData,
        apiResponse: result
      });
      
      toast.success("Connector Imported", { 
        description: result.message || `${configData.connector_name || 'Configuration'} imported successfully.` 
      });
    } catch (error) {
      toast.error("Import Failed", { 
        description: error instanceof Error ? error.message : "File upload failed" 
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleStartImported = async () => {
    if (!importResult) return;
    
    setIsStarting(true);
    try {
      const { configData } = importResult;
      
      toast.success("Connector Imported", { 
        description: `${configData.connector_name || 'Imported'} is ready to use.` 
      });
      
      // Reset and close
      setImportResult(null);
      setSelectedFile(null);
      setShowImport(false);
    } catch (error) {
      toast.error("Failed to Start", { 
        description: error instanceof Error ? error.message : "Could not start connector" 
      });
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Connectors</h1>
          <p className="mt-1.5 text-base text-slate-500 dark:text-slate-400">View and manage your active source systems.</p>
        </div>
        <button 
          onClick={() => setShowImport(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_rgba(79,70,229,0.3)] hover:bg-indigo-500 transition-all"
        >
          <LucideIcons.Upload size={18} /> Import Connector
        </button>
      </div>

      {/* Actions / Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl p-4 rounded-[1.5rem] border border-white/40 dark:border-slate-700/60 shadow-[0_4px_20px_rgb(0,0,0,0.03)]">
        <div className="w-full sm:max-w-xs relative text-slate-400 group">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search size={18} className="group-focus-within:text-indigo-500 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-11 pr-4 py-2.5 border border-slate-200/60 dark:border-slate-700/60 rounded-xl text-sm bg-white/50 dark:bg-slate-900/50 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/50 transition-all dark:text-slate-100"
            placeholder="Search connectors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 hide-scrollbar">
          <Filter size={18} className="text-slate-400 mr-2" />
          {["All", "Running", "Idle", "Error"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status as any)}
              className={clsx(
                "px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-200 shadow-sm",
                statusFilter === status
                  ? "bg-slate-900 dark:bg-indigo-600 text-white shadow-slate-900/20 dark:shadow-indigo-600/30 scale-105"
                  : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700"
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        {filteredConnectors.map((connector) => {
          const IconComponent = (LucideIcons as any)[connector?.iconName || "Link"] || LucideIcons.Link;
          return (
            <motion.div
              variants={itemVariants}
              key={connector.id}
              className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-[1.5rem] border border-white/60 dark:border-slate-700/60 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden flex flex-col hover:shadow-[0_8px_30px_rgb(99,102,241,0.1)] hover:-translate-y-1 transition-all duration-300 group"
            >
              <div 
                className="block p-6 flex-1 flex flex-col relative z-10 cursor-pointer"
                onClick={() => {
                  // Navigate to connector details when clicking the main card area
                  navigate(`/connectors/${connector.id}`);
                }}
              >
                <div className="absolute top-0 right-0 p-6 pointer-events-none opacity-5 group-hover:opacity-10 transition-opacity">
                   <IconComponent size={80} className="dark:text-slate-100" />
                </div>
                
                <div className="flex justify-between items-start mb-5 relative z-10">
                  <div className="p-3 bg-gradient-to-tr from-indigo-500/10 to-purple-500/10 border border-indigo-500/10 dark:border-indigo-500/20 rounded-2xl">
                    <IconComponent className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1 relative z-10">{connector.name}</h3>
                
                <div className="space-y-3 mt-5 text-sm text-slate-500 dark:text-slate-400 flex-1 relative z-10">
                  <div 
                    className="flex justify-between items-center bg-slate-50/50 dark:bg-slate-700/50 p-2.5 rounded-xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors integrations-click-area"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      // Navigate to Integrations Dashboard with connector filter
                      navigate(`/?connector=${connector.id}`);
                    }}
                  >
                    <span className="font-medium text-slate-600 dark:text-slate-300">Total Integrations</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md shadow-sm border border-slate-100 dark:border-slate-700">
                      {tenantIntegrationsLoading ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        allTenantIntegrations.filter((i: any) => i.connector_id?.toLowerCase() === connector.id?.toLowerCase()).length || connector.activeIntegrations
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span>Ingestions</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{connector.numberOfIngestions}</span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span>Actions</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">{connector.numberOfActions}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
      
      {filteredConnectors.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 text-center bg-white/50 dark:bg-slate-800/50 backdrop-blur-md rounded-[2rem] border border-white/40 dark:border-slate-700/60 shadow-sm">
          <LucideIcons.SearchX className="mx-auto h-16 w-16 text-slate-300 dark:text-slate-600" />
          <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-slate-100">No connectors found</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Try adjusting your search or status filters.</p>
        </motion.div>
      )}
      <AnimatePresence>
        {showImport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 dark:bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setShowImport(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden"
            >
              <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Import Connector</h3>
                <button onClick={() => setShowImport(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 p-2 rounded-full transition-colors">
                  <LucideIcons.X size={20} />
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                {!importResult ? (
                  <>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">
                        Upload Connector JSON File
                      </label>
                      <div className="relative">
                        <input
                          type="file"
                          accept=".json,application/json"
                          onChange={handleFileSelect}
                          className="hidden"
                          id="connector-file-input"
                        />
                        <label
                          htmlFor="connector-file-input"
                          className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl bg-slate-50/50 dark:bg-slate-800/50 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors"
                        >
                          <LucideIcons.Upload className="w-8 h-8 text-slate-400 mb-2" />
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            {selectedFile ? selectedFile.name : 'Click to upload JSON file'}
                          </span>
                          {selectedFile && (
                            <span className="text-xs text-slate-500 mt-1">
                              {(selectedFile.size / 1024).toFixed(1)} KB
                            </span>
                          )}
                        </label>
                      </div>
                    </div>
                    
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                      <button 
                        type="button" 
                        onClick={() => { setShowImport(false); setSelectedFile(null); setImportResult(null); }} 
                        className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        type="button"
                        disabled={!selectedFile || isImporting}
                        onClick={handleImport}
                        className="px-6 py-2.5 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_14px_rgba(79,70,229,0.3)] transition-all hover:-translate-y-0.5 inline-flex items-center gap-2"
                      >
                        {isImporting ? (
                          <>
                            <LucideIcons.Loader2 className="w-4 h-4 animate-spin" />
                            Importing...
                          </>
                        ) : (
                          <>
                            <LucideIcons.Upload className="w-4 h-4" />
                            Import
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-center space-y-4">
                      <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
                        <LucideIcons.CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                      </div>
                      <div>
                        <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                          {importResult.configData.connector_name || 'Connector'} Imported
                        </h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          Connector ID: {importResult.configData.connector_id}
                        </p>
                      </div>
                      <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 text-left">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Configuration Groups:</p>
                        <div className="flex flex-wrap gap-2">
                          {importResult.configData.connector_configs?.map((config: any, idx: number) => (
                            <span key={idx} className="px-2 py-1 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs rounded-lg font-medium">
                              {config.group_name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                      <button 
                        type="button" 
                        onClick={() => { setShowImport(false); setSelectedFile(null); setImportResult(null); }} 
                        className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        Close
                      </button>
                      <button 
                        type="button"
                        disabled={isStarting}
                        onClick={handleStartImported}
                        className="px-6 py-2.5 rounded-xl font-bold text-white bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_14px_rgba(16,185,129,0.3)] transition-all hover:-translate-y-0.5 inline-flex items-center gap-2"
                      >
                        {isStarting ? (
                          <>
                            <LucideIcons.Loader2 className="w-4 h-4 animate-spin" />
                            Starting...
                          </>
                        ) : (
                          <>
                            <LucideIcons.Play className="w-4 h-4" />
                            Start Connector
                          </>
                        )}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}