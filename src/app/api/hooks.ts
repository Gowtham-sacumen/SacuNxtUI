import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService, ApiResponse } from './services';

// Query keys for caching
export const QUERY_KEYS = {
  CONNECTORS: 'connectors',
  INTEGRATED_CONNECTORS: 'integrated-connectors',
  JOBS_STATUS: 'jobs-status',
  CONNECTOR_DETAILS: 'connector-details',
  METRICS: 'metrics',
  TENANT_INTEGRATIONS: 'tenant-integrations',
} as const;

// Connectors
export const useConnectors = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.CONNECTORS],
    queryFn: () => apiService.getConnectors(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useIntegratedConnectors = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.INTEGRATED_CONNECTORS],
    queryFn: () => apiService.getIntegratedConnectors(),
    staleTime: 5 * 60 * 1000,
  });
};

// Jobs Status
export const useJobsStatus = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.JOBS_STATUS],
    queryFn: () => apiService.getJobsStatus(),
    refetchInterval: 30000, // Refresh every 30 seconds
    staleTime: 10000,
  });
};

export const useConnectorDetails = (connectorId: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CONNECTOR_DETAILS, connectorId, 'details'],
    queryFn: () => apiService.getConnectorDetails(connectorId),
    enabled: !!connectorId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Connector Details
export const useConnectorIngestions = (connectorId: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CONNECTOR_DETAILS, connectorId, 'ingestions'],
    queryFn: () => apiService.getConnectorIngestions(connectorId),
    enabled: !!connectorId,
  });
};

export const useConnectorActions = (connectorId: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CONNECTOR_DETAILS, connectorId, 'actions'],
    queryFn: () => apiService.getConnectorActions(connectorId),
    enabled: !!connectorId,
  });
};

export const useConnectorHealth = (integrationId: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CONNECTOR_DETAILS, integrationId, 'health'],
    queryFn: () => apiService.getConnectorHealth(integrationId),
    enabled: !!integrationId,
    refetchInterval: 60000, // Refresh every minute
  });
};

export const useConnectorHistory = (integrationId: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.CONNECTOR_DETAILS, integrationId, 'history'],
    queryFn: () => apiService.getConnectorHistory(integrationId),
    enabled: !!integrationId,
  });
};

// Mutations
export const useStartConnector = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (integrationId: string) => apiService.startConnector(integrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.JOBS_STATUS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CONNECTOR_DETAILS] });
    },
  });
};

export const usePauseConnector = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (integrationId: string) => apiService.pauseConnector(integrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.JOBS_STATUS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CONNECTOR_DETAILS] });
    },
  });
};

export const useStopConnector = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (integrationId: string) => apiService.stopConnector(integrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.JOBS_STATUS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CONNECTOR_DETAILS] });
    },
  });
};

export const useKillConnector = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (integrationId: string) => apiService.killConnector(integrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.JOBS_STATUS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CONNECTOR_DETAILS] });
    },
  });
};

export const useForceStartConnector = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (integrationId: string) => apiService.forceStartConnector(integrationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.JOBS_STATUS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CONNECTOR_DETAILS] });
    },
  });
};

export const useStartAction = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ integrationId, actionId }: { integrationId: string; actionId: string }) =>
      apiService.startAction(integrationId, actionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.JOBS_STATUS] });
    },
  });
};

// Import Connector
export const useImportConnector = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (file: File) => apiService.importConnector(file),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.CONNECTORS] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.INTEGRATED_CONNECTORS] });
    },
  });
};

// Metrics
export const useGetMetrics = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.METRICS],
    queryFn: () => apiService.getMetrics(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Tenant Integrations
export const useTenantIntegrations = (tenantId: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.TENANT_INTEGRATIONS, tenantId],
    queryFn: () => apiService.getTenantIntegrations(tenantId),
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
