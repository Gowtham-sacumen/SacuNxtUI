import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { Connector, Integration, IntegrationStatus, APIIntegration, APIConnector } from '../data/mockData';
import { ConnectorAPI, TenantAPI, ConnectorControlAPI, JobsAPI } from '../api/services';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

// Helper function to map API integration to UI model
const mapAPIToUIIntegration = (apiIntegration: APIIntegration): Integration => ({
  id: apiIntegration.integration_id,
  connectorId: apiIntegration.connector_id,
  name: apiIntegration.identifier,
  tenantId: apiIntegration.tenant_id,
  replaceables: apiIntegration.replaceables,
  applicables: apiIntegration.applicables,
  ingestions: apiIntegration.ingestions,
  actions: apiIntegration.actions,
  // API doesn't provide these - set defaults
  status: 'Idle', // Default status since API doesn't provide it
  source: undefined,
  destination: undefined,
  lastRun: undefined,
  recordsPulled: undefined,
  recordsPushed: undefined,
});

// Helper function to map API connector to UI model
const mapAPIToUIConnector = (apiConnector: APIConnector): Connector => {
  // Dynamically compute counts from configuration objects
  const ingestionCount = apiConnector.ingestions 
    ? Object.keys(apiConnector.ingestions).length 
    : (apiConnector.numberOfIngestions || 0);
  
  const actionsCount = apiConnector.actions 
    ? Object.keys(apiConnector.actions).length 
    : (apiConnector.numberOfActions || 0);

  return {
    id: apiConnector.connector_id,
    name: apiConnector.connector_name,
    iconName: apiConnector.iconName || 'Database', // Default icon
    activeIntegrations: apiConnector.activeIntegrations || 0,
    numberOfIngestions: ingestionCount,
    numberOfActions: actionsCount,
  };
};

interface DataContextType {
  connectors: Connector[];
  integrations: Integration[];
  isLoading: boolean;
  error: string | null;
  
  // Connector operations
  fetchConnectors: () => Promise<void>;
  importConnector: (file: File) => Promise<void>;
  getConnectorIngestions: (connectorId: string) => Promise<{ group_id: string; group_name: string }[]>;
  getConnectorActions: (connectorId: string) => Promise<{ group_id: string; group_name: string }[]>;
  
  // Integration operations
  fetchIntegrations: (tenantId: string) => Promise<void>;
  addIntegration: (config: object) => Promise<void>;
  updateIntegration: (tenantId: string, integrationId: string, config: Record<string, unknown>) => Promise<void>;
  updateIntegrationStatus: (id: string, status: IntegrationStatus, tenantId: string) => Promise<void>;
  deleteIntegration: (tenantId: string, integrationId: string) => Promise<void>;
  
  // Control operations
  startConnector: (integrationId: string, tenantId: string) => Promise<void>;
  pauseConnector: (integrationId: string, tenantId: string) => Promise<void>;
  stopConnector: (integrationId: string, tenantId: string) => Promise<void>;
  killConnector: (integrationId: string, tenantId: string) => Promise<void>;
  forceStartConnector: (integrationId: string, tenantId: string) => Promise<void>;
  
  // Jobs/History
  fetchJobs: (tenantId: string) => Promise<unknown[]>;
  getConnectorHistory: (integrationId: string, tenantId: string) => Promise<Record<string, unknown>>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { tenantId } = useAuth();
  const [connectors, setConnectors] = useState<Connector[]>([]); // Empty initial state
  const [integrations, setIntegrations] = useState<Integration[]>([]); // Empty initial state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Use tenantId from auth context only - no fallbacks
  const currentTenantId = tenantId;

  // ============================================================================
  // Connector Operations
  // ============================================================================
  
  const fetchConnectors = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await ConnectorAPI.listConnectors();
      if (response.data?.connectors) {
        // Map API response to UI model using helper function
        const mappedConnectors = response.data.connectors.map(mapAPIToUIConnector);
        setConnectors(mappedConnectors);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch connectors');
      toast.error('Failed to fetch connectors');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const importConnector = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      await ConnectorAPI.importConfigurations(file);
      toast.success('Connector imported successfully');
      await fetchConnectors(); // Refresh list
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to import connector');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchConnectors]);

  const getConnectorIngestions = useCallback(async (connectorId: string) => {
    try {
      const response = await ConnectorAPI.listIngestions(connectorId);
      return response.data?.ingestions || [];
    } catch (err) {
      toast.error('Failed to fetch ingestions');
      return [];
    }
  }, []);

  const getConnectorActions = useCallback(async (connectorId: string) => {
    try {
      const response = await ConnectorAPI.listActions(connectorId);
      return response.data?.actions || [];
    } catch (err) {
      toast.error('Failed to fetch actions');
      return [];
    }
  }, []);

  // ============================================================================
  // Integration Operations (Following API Integration Spec)
  // ============================================================================

  /**
   * Fetch integrations dashboard data using 3 APIs:
   * 1. LIST_INTEGRATIONS - Get integration groups
   * 2. LIST_INTEGRATED - Get connector metadata with source/destination
   * 3. STATUS - Get job status for each integration
   */
  const fetchIntegrations = useCallback(async (tenantId: string = currentTenantId) => {
    if (!tenantId) {
      setError('No tenant ID available');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Step 1: Fetch all 3 APIs in parallel
      const [listIntegrationsRes, listIntegratedRes, statusRes] = await Promise.all([
        TenantAPI.listIntegrations(tenantId),
        ConnectorAPI.listIntegrated(tenantId),
        ConnectorAPI.getStatus(tenantId),
      ]);

      // Step 2: Build Connector Map from LIST_INTEGRATED
      const connectorMap: Record<string, {
        connector_name: string;
        source: string;
        destination: string;
      }> = {};

      if (listIntegratedRes.data?.connectors) {
        for (const connector of listIntegratedRes.data.connectors) {
          let source = '-';
          let destination = '-';

          // Extract source and destination from ingestions
          if (connector.ingestions) {
            const ingestionEntries = Object.entries(connector.ingestions);
            if (ingestionEntries.length > 0) {
              const [_, ingestionData] = ingestionEntries[0];
              
              // Extract source from source_node.base_url
              if (ingestionData?.source_node?.base_url) {
                source = ingestionData.source_node.base_url;
              }

              // Extract destination from destination_endpoint
              if (ingestionData?.destination_endpoint) {
                const destEntries = Object.entries(ingestionData.destination_endpoint);
                if (destEntries.length > 0) {
                  const [__, destData] = destEntries[0];
                  if (destData?.endpoint_type) {
                    destination = destData.endpoint_type;
                  } else if (destData?.topic) {
                    destination = destData.topic;
                  }
                }
              }
            }
          }

          connectorMap[connector.connector_id] = {
            connector_name: connector.connector_name || 'Unknown',
            source,
            destination,
          };
        }
      }

      // Step 3: Build Status Map from STATUS
      const statusMap: Record<string, {
        job_status: string;
        started_at: string | null;
      }> = {};
      if (statusRes.data?.jobs) {
        for (const statusItem of statusRes.data.jobs) {
          // Extract integration_id from composite ID (format: tenant_id:integration_id:group_id)
          if (statusItem.id) {
            const idParts = statusItem.id.split(':');
            if (idParts.length === 3) {
              const integrationId = idParts[1];
              statusMap[integrationId] = {
                job_status: statusItem.job_status || 'Un available',
                started_at: statusItem.track?.started_at || null,
              };
            }
          }
        }
      }

      // Step 4: Build Integration Rows from LIST_INTEGRATIONS
      const mappedIntegrations: Integration[] = [];

      if (listIntegrationsRes.data?.integrations) {
        
        for (const apiIntegration of listIntegrationsRes.data.integrations) {
          const integrationId = apiIntegration.integration_id;
          const connectorId = apiIntegration.connector_id;

          // Get connector metadata from connectorMap
          const connectorMeta = connectorMap[connectorId] || {
            connector_name: 'Unknown',
            source: '-',
            destination: '-',
          };

          // Get status from statusMap
          const statusMeta = statusMap[integrationId] || {
            job_status: 'Not Started',
            started_at: null,
          };

          // Build final integration object
          mappedIntegrations.push({
            id: integrationId,
            connectorId: connectorId,
            name: apiIntegration.identifier || 'Unnamed Integration',
            tenantId: apiIntegration.tenant_id,
            replaceables: apiIntegration.replaceables,
            applicables: apiIntegration.applicables,
            ingestions: apiIntegration.ingestions,
            actions: apiIntegration.actions,
            connector_name: connectorMeta.connector_name,
            // Use mapped values from LIST_INTEGRATED and STATUS
            status: statusMeta.job_status as IntegrationStatus,
            source: connectorMeta.source,
            destination: connectorMeta.destination,
            lastRun: statusMeta.started_at,
            recordsPulled: undefined,
            recordsPushed: undefined,
          });
        }
      }

      setIntegrations(mappedIntegrations);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch integrations');
      toast.error('Failed to fetch integrations');
    } finally {
      setIsLoading(false);
    }
  }, [currentTenantId]);

  const addIntegration = useCallback(async (
    config: object
  ) => {
    setIsLoading(true);
    try {
      const payload = {
        payload: config
      };

      await TenantAPI.createIntegration(payload);
      toast.success('Integration created successfully');
      await fetchIntegrations(tenantId); // Refresh list
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create integration');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchIntegrations]);

  const updateIntegration = useCallback(async (
    tenantId: string = currentTenantId,
    integrationId: string,
    config: Record<string, unknown>
  ) => {
    setIsLoading(true);
    try {
      // Pass the full config as the payload - API expects identifier, base_url, source_credentials, etc.
      await TenantAPI.updateIntegration(tenantId, integrationId, config as IntegrationUpdatePayload);
      toast.success('Integration updated successfully');
      await fetchIntegrations(tenantId); // Refresh list
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update integration');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchIntegrations, currentTenantId]);

  const deleteIntegration = useCallback(async (
    tenantId: string = currentTenantId,
    integrationId: string
  ) => {
    setIsLoading(true);
    try {
      await TenantAPI.deleteIntegration(tenantId, integrationId);
      toast.success('Integration deleted successfully');
      await fetchIntegrations(tenantId); // Refresh list
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete integration');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [fetchIntegrations]);

  // ============================================================================
  // Connector Control Operations (Start, Pause, Stop, Kill, ForceStart)
  // ============================================================================

  const updateIntegrationStatus = useCallback(async (
    integrationId: string,
    status: IntegrationStatus,
    tenantId: string = currentTenantId
  ) => {
    try {
      switch (status) {
        case 'running':
          await ConnectorControlAPI.start(integrationId, tenantId);
          toast.success('Connector started');
          break;
        case 'Paused':
          await ConnectorControlAPI.pause(integrationId, tenantId);
          toast.success('Connector paused');
          break;
        case 'stopped':
          await ConnectorControlAPI.stop(integrationId, tenantId);
          toast.success('Connector stopped');
          break;
        case 'Terminated':
          await ConnectorControlAPI.kill(integrationId, tenantId);
          toast.success('Connector killed');
          break;
        case 'Force_Started':
          await ConnectorControlAPI.forceStart(integrationId, tenantId);
          toast.success('Connector force started');
          break;
        default:
          break;
      }
      
      // Update local state
      setIntegrations(prev => prev.map(i => 
        i.id === integrationId ? { ...i, status } : i
      ));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update status');
      throw err;
    }
  }, []);

  // Individual control methods for explicit API calls
  const startConnector = useCallback(async (integrationId: string, tenantId: string = currentTenantId) => {
    await updateIntegrationStatus(integrationId, 'running', tenantId);
  }, [updateIntegrationStatus]);

  const pauseConnector = useCallback(async (integrationId: string, tenantId: string = currentTenantId) => {
    await updateIntegrationStatus(integrationId, 'Paused', tenantId);
  }, [updateIntegrationStatus]);

  const stopConnector = useCallback(async (integrationId: string, tenantId: string = currentTenantId) => {
    await updateIntegrationStatus(integrationId, 'stopped', tenantId);
  }, [updateIntegrationStatus]);

  const killConnector = useCallback(async (integrationId: string, tenantId: string = currentTenantId) => {
    await updateIntegrationStatus(integrationId, 'Terminated', tenantId);
  }, [updateIntegrationStatus]);

  const forceStartConnector = useCallback(async (integrationId: string, tenantId: string = currentTenantId) => {
    await updateIntegrationStatus(integrationId, 'Force_Started', tenantId);
  }, [updateIntegrationStatus]);

  // ============================================================================
  // Jobs & History Operations
  // ============================================================================

  const fetchJobs = useCallback(async (tenantId: string = currentTenantId) => {
    try {
      const response = await JobsAPI.getJobsStatus(tenantId);
      // console.log(response);
      // Jobs data can be used for analytics
      return response.data?.jobs || [];
    } catch (err) {
      toast.error('Failed to fetch jobs');
      return [];
    }
  }, []);
  
  const getConnectorHistory = useCallback(async (integrationId: string, tenantId: string = currentTenantId) => {
    try {
      const response = await ConnectorAPI.getConnectorHistory(integrationId, tenantId);
      return response.data || {};
    } catch (err) {
      toast.error('Failed to fetch connector history');
      return {};
    }
  }, []);

  // ============================================================================
  // Initial Data Load
  // ============================================================================

  useEffect(() => {
    // Load data from API when tenantId is available
    if (currentTenantId) {
      fetchConnectors();
      fetchIntegrations(currentTenantId);
    }
  }, [fetchConnectors, fetchIntegrations, currentTenantId]);

  return (
    <DataContext.Provider value={{
      connectors,
      integrations,
      isLoading,
      error,
      fetchConnectors,
      importConnector,
      getConnectorIngestions,
      getConnectorActions,
      fetchIntegrations,
      addIntegration,
      updateIntegration,
      updateIntegrationStatus,
      deleteIntegration,
      startConnector,
      pauseConnector,
      stopConnector,
      killConnector,
      forceStartConnector,
      fetchJobs,
      getConnectorHistory,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used within DataProvider');
  return context;
};