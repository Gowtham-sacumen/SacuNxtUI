import { API_ENDPOINTS } from "./endpoints";
import { APIIntegration, APIConnector } from "../data/mockData";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";

// ============================================================================
// ApiResponse Type (from apiservice.ts)
// ============================================================================

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    limit: number;
    total: number;
    page: number;
    pages: number;
    order: string;
    has_next: boolean;
  };
}

// ============================================================================
// API Service Class (from apiservice.ts) - Consolidated Service Module
// ============================================================================

class ApiService {
  private baseUrl: string;

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`API Error (${response.status}):`, errorText);
        throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  }

  // Connector Endpoints
  async importConnector(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
      `${this.baseUrl}${API_ENDPOINTS.CONNECTORS.IMPORT}`,
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Upload failed" }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return await response.json() as { success: boolean; message: string; data: any };
  }

  async getConnectors() {
    return this.request(API_ENDPOINTS.CONNECTORS.LIST);
  }

  async getConnectorDetails(connectorId: string) {
    const response = await this.request<{ connectors: any[] }>(API_ENDPOINTS.CONNECTORS.LIST);
    const connectors = response.data.connectors;
    return connectors.find((c: any) => c.connector_id === connectorId);
  }

  async getIntegratedConnectors() {
    return this.request<{ connectors: any[]; total: number; size: number }>(
      API_ENDPOINTS.CONNECTORS.LIST_INTEGRATED
    );
  }

  async startConnector(integrationId: string) {
    return this.request<{ started_ingestions: string[] }>(
      API_ENDPOINTS.CONNECTORS.START(integrationId),
      { method: "POST" }
    );
  }

  async pauseConnector(integrationId: string) {
    return this.request<{ Jobs_to_pause: string[] }>(
      API_ENDPOINTS.CONNECTORS.PAUSE(integrationId),
      { method: "POST" }
    );
  }

  async stopConnector(integrationId: string) {
    return this.request<{ stopped_ingestions: string[] }>(
      API_ENDPOINTS.CONNECTORS.STOP(integrationId),
      { method: "POST" }
    );
  }

  async killConnector(integrationId: string) {
    return this.request<{ Jobs_to_kill: string[] }>(
      API_ENDPOINTS.CONNECTORS.KILL(integrationId),
      { method: "POST" }
    );
  }

  async forceStartConnector(integrationId: string) {
    return this.request<{ started_ingestions: string[] }>(
      API_ENDPOINTS.CONNECTORS.FORCE_START(integrationId),
      { method: "POST" }
    );
  }

  async getConnectorIngestions(connectorId: string) {
    return this.request<{ total: number; ingestions: any[] }>(
      API_ENDPOINTS.CONNECTORS.LIST_INGESTIONS(connectorId)
    );
  }

  async getConnectorActions(connectorId: string) {
    return this.request<{ total: number; actions: any[] }>(
      API_ENDPOINTS.CONNECTORS.LIST_ACTIONS(connectorId)
    );
  }

  async getConnectorHealth(integrationId: string) {
    return this.request<{ source_health: string; destination_health: string }>(
      API_ENDPOINTS.CONNECTORS.HEALTH(integrationId)
    );
  }

  async getJobsStatus() {
    return this.request<{ jobs: any[]; total: number; size: number }>(
      API_ENDPOINTS.CONNECTORS.STATUS
    );
  }

  async getConnectorHistory(integrationId: string) {
    return this.request<Record<string, any[]>>(
      API_ENDPOINTS.CONNECTORS.HISTORY(integrationId)
    );
  }

  async startAction(integrationId: string, actionId: string) {
    return this.request<{}>(
      API_ENDPOINTS.CONNECTORS.START_ACTION(integrationId, actionId),
      { method: "POST" }
    );
  }

  // Tenant Endpoints
  async getTenantIntegrations(tenantId: string) {
    return this.request<{ tenant_id: string; integrations: any[]; total: number; size: number; pagination: any }>(
      API_ENDPOINTS.TENANTS.LIST_INTEGRATIONS(tenantId)
    );
  }

  // Metrics
  async getMetrics() {
    return this.request<string>(API_ENDPOINTS.METRICS.SCRAPE);
  }
}

export const apiService = new ApiService();
export default apiService;

// ============================================================================
// Helper Functions for API Calls
// ============================================================================
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  return response.json();
}

// Helper for file uploads
async function uploadFile<T>(endpoint: string, file: File): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(url, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  return response.json();
}

// ============================================================================
// Connector API Services
// ============================================================================

export interface ConnectorListResponse {
  data: {
    connectors: APIConnector[];
    total: number;
    size: number;
  };
  pagination?: {
    limit: number;
    total: number;
    page: number;
    pages: number;
    order: string;
    has_next: boolean;
  };
}

export interface IngestionItem {
  group_id: string;
  group_name: string;
  source_endpoints?: Record<string, unknown>;
  destination_endpoints?: Record<string, unknown>;
  schedule?: string;
}

export interface IngestionsResponse {
  data: {
    total: number;
    ingestions: IngestionItem[];
  };
}

export interface ActionItem {
  group_id: string;
  group_name: string;
  source_node?: Record<string, unknown>;
  destination_node?: Record<string, unknown>;
  mapping_configuration?: Record<string, unknown>[];
  source_endpoints?: Record<string, unknown>;
}

export interface ActionsResponse {
  data: {
    total: number;
    actions: ActionItem[];
  };
}

export const ConnectorAPI = {
  /** 1. Import connector configurations - Insert Configurations */
  importConfigurations: (file: File) => {
    return uploadFile<{ message: string; success: boolean }>(
      API_ENDPOINTS.CONNECTORS.IMPORT,
      file
    );
  },

  /** 2. List all connectors - List Connector */
  listConnectors: (page = 1, limit = 50, search?: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append("page", String(page));
    queryParams.append("limit", String(limit));
    if (search) queryParams.append("search", search);
    
    return apiCall<ConnectorListResponse>(
      `${API_ENDPOINTS.CONNECTORS.LIST}?${queryParams.toString()}`
    );
  },

  /** 9. List ingestions for a connector - List Ingestions */
  listIngestions: (connectorId: string) => {
    return apiCall<IngestionsResponse>(
      API_ENDPOINTS.CONNECTORS.LIST_INGESTIONS(connectorId)
    );
  },

  /** 10. List actions for a connector - List Actions */
  listActions: (connectorId: string) => {
    return apiCall<ActionsResponse>(
      API_ENDPOINTS.CONNECTORS.LIST_ACTIONS(connectorId)
    );
  },

  /** 12. Get connector execution history - Get Connector History */
  getConnectorHistory: (integrationId: string, tenantId: string, ingestions?: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    if (ingestions) queryParams.append("ingestions", ingestions);
    
    return apiCall<{ data: Record<string, unknown>; message: string; success: boolean }>(
      `${API_ENDPOINTS.CONNECTORS.HISTORY(integrationId)}?${queryParams.toString()}`
    );
  },

  /** List integrated connectors - List Integrated */
  listIntegrated: (tenantId: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    
    return apiCall<{
      data: {
        connectors: Array<{
          connector_id: string;
          connector_name: string;
          ingestions: Record<string, {
            source_node?: { base_url?: string };
            destination_endpoint?: Record<string, { endpoint_type?: string; topic?: string }>;
          }>;
        }>;
      };
      message: string;
      success: boolean;
    }>(`${API_ENDPOINTS.CONNECTORS.LIST_INTEGRATED}?${queryParams.toString()}`);
  },

  /** Get connector status - Status */
  getStatus: (tenantId: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    
    return apiCall<{
      data: Array<{
        id: string;
        job_status: string;
        track?: { started_at?: string };
      }>;
      message: string;
      success: boolean;
    }>(`${API_ENDPOINTS.CONNECTORS.STATUS}?${queryParams.toString()}`);
  },

  /** Get job status - Job Status */
  getJobStatus: (tenantId: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    
    return apiCall<{
      data: {
        jobs: Array<{
          id: string;
          job_status: string;
          track?: { started_at?: string };
        }>;
      };
      message: string;
      success: boolean;
    }>(`${API_ENDPOINTS.CONNECTORS.JOB_STATUS}?${queryParams.toString()}`);
  },
};

// ============================================================================
// Tenant/Integration API Services
// ============================================================================

export interface IntegrationCreatePayload {
  payload: object;
}

export interface IntegrationUpdatePayload {
  identifier?: string;
  base_url?: string;
  source_credentials?: Record<string, unknown>;
  destination_credentials?: Record<string, unknown>;
  mapping_configurations?: Record<string, Record<string, unknown>>;
}

export interface IntegrationListResponse {
  data: {
    tenant_id: string;
    integrations: APIIntegration[];
    total: number;
    size: number;
  };
  pagination?: {
    has_next: boolean;
    page: number;
    total: number;
    limit: number;
    pages: number;
  };
}

export interface IntegrationDetailResponse {
  data: APIIntegration & {
    ingestions?: { ingestion_id: string; ingestion_name: string }[];
    actions?: { action_id: string; action_name: string }[];
  };
  message: string;
  success: boolean;
}

export const TenantAPI = {
  /** 15. Create integration - Define Integration For Tenant */
  createIntegration: (data: IntegrationCreatePayload) => {
    const queryParams = new URLSearchParams();
    return apiCall<{ data: IntegrationDetailResponse; message: string; success: boolean }>(
      `${API_ENDPOINTS.TENANTS.CREATE_INTEGRATION}?${queryParams.toString()}`,
      {
        method: "POST",
        body: JSON.stringify(data.payload),
      }
    );
  },

  /** 3. List tenant integrations - List Tenant Integrations */
  listIntegrations: (tenantId: string, page = 1, limit = 50, connectorId?: string, status?: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append("page", String(page));
    queryParams.append("limit", String(limit));
    if (connectorId) queryParams.append("connector_id", connectorId);
    if (status) queryParams.append("status", status);
    
    return apiCall<IntegrationListResponse>(
      `${API_ENDPOINTS.TENANTS.LIST_INTEGRATIONS(tenantId)}?${queryParams.toString()}`
    );
  },

  /** Get integration details */
  getIntegration: (integrationId: string, tenantId: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    
    return apiCall<IntegrationDetailResponse>(
      `${API_ENDPOINTS.TENANTS.GET_INTEGRATION(integrationId)}?${queryParams.toString()}`
    );
  },

  /** 13. Update integration - Update Integration Group */
  updateIntegration: (tenantId: string, integrationId: string, data: IntegrationUpdatePayload) => {
    return apiCall<{ data: Integration; message: string; success: boolean }>(
      API_ENDPOINTS.TENANTS.UPDATE_INTEGRATION(tenantId, integrationId),
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
  },

  /** 14. Delete integration - Delete Integration Group */
  deleteIntegration: (tenantId: string, integrationId: string) => {
    return apiCall<{ message: string; success: boolean }>(
      API_ENDPOINTS.TENANTS.DELETE_INTEGRATION(tenantId, integrationId),
      {
        method: "DELETE",
      }
    );
  },

  /** Test connection for a connector */
  testConnection: (tenantId: string, data: { connector_id: string; base_url?: string; source_credentials?: Record<string, unknown>; destination_credentials?: Record<string, unknown> }) => {
    return apiCall<{ data: { result: unknown }; message: string; success: boolean }>(
      API_ENDPOINTS.TENANTS.TEST_CONNECTION(tenantId),
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },
};

// ============================================================================
// Connector Control API Services (Start, Pause, Stop, Kill, ForceStart)
// ============================================================================

export interface ControlResponse {
  message: string;
  data: {
    started_ingestions?: string[];
    stopped_ingestions?: string[];
    Jobs_to_pause?: string[];
    Jobs_to_kill?: string[];
  };
  success: boolean;
}

export const ConnectorControlAPI = {
  /** 4. Start connector - Start Connector */
  start: (integrationId: string, tenantId: string, options?: { ingestions?: string[]; ignore_paused?: boolean; disable_scheduler?: boolean; checkpoint2now?: boolean }) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    if (options?.ingestions?.length) queryParams.append("ingestions", options.ingestions.join(","));
    if (options?.ignore_paused) queryParams.append("ignore_paused", "true");
    if (options?.disable_scheduler) queryParams.append("disable_scheduler", "true");
    if (options?.checkpoint2now) queryParams.append("checkpoint2now", "true");
    
    return apiCall<ControlResponse>(
      `${API_ENDPOINTS.CONNECTORS.START(integrationId)}?${queryParams.toString()}`,
      { method: "POST" }
    );
  },

  /** 5. Pause connector - Pause Connector */
  pause: (integrationId: string, tenantId: string, ingestions?: string[]) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    if (ingestions?.length) queryParams.append("ingestions", ingestions.join(","));
    
    return apiCall<ControlResponse>(
      `${API_ENDPOINTS.CONNECTORS.PAUSE(integrationId)}?${queryParams.toString()}`,
      { method: "POST" }
    );
  },

  /** 6. Kill connector - Kill Connector */
  kill: (integrationId: string, tenantId: string, options?: { ingestions?: string[]; also_stop?: boolean }) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    if (options?.ingestions?.length) queryParams.append("ingestions", options.ingestions.join(","));
    if (options?.also_stop) queryParams.append("also_stop", "true");
    
    return apiCall<ControlResponse>(
      `${API_ENDPOINTS.CONNECTORS.KILL(integrationId)}?${queryParams.toString()}`,
      { method: "POST" }
    );
  },

  /** 7. Force start connector - Force Start Connector */
  forceStart: (integrationId: string, tenantId: string, options?: { ingestions?: string[]; ignore_paused?: boolean }) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    if (options?.ingestions?.length) queryParams.append("ingestions", options.ingestions.join(","));
    if (options?.ignore_paused) queryParams.append("ignore_paused", "true");
    
    return apiCall<ControlResponse>(
      `${API_ENDPOINTS.CONNECTORS.FORCE_START(integrationId)}?${queryParams.toString()}`,
      { method: "POST" }
    );
  },

  /** 8. Stop connector - Stop Connector */
  stop: (integrationId: string, tenantId: string, ingestions?: string[]) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    if (ingestions?.length) queryParams.append("ingestions", ingestions.join(","));
    
    return apiCall<ControlResponse>(
      `${API_ENDPOINTS.CONNECTORS.STOP(integrationId)}?${queryParams.toString()}`,
      { method: "POST" }
    );
  },
};

// ============================================================================
// Jobs/Status API Services
// ============================================================================

export interface JobItem {
  id: string;
  job_status: string;
  started_at?: string;
  updated_at?: string;
  records_count?: number;
}

export interface JobsListResponse {
  data: {
    jobs: JobItem[];
    total: number;
    size: number;
  };
}

export const JobsAPI = {
  getJobsStatus: (tenantId: string, page = 1, limit = 50, status?: string) => {
    const queryParams = new URLSearchParams();
    queryParams.append("tenant_id", tenantId);
    queryParams.append("page", String(page));
    queryParams.append("limit", String(limit));
    if (status) queryParams.append("status", status);
    
    return apiCall<JobsListResponse>(
      `${API_ENDPOINTS.CONNECTORS.STATUS}?${queryParams.toString()}`
    );
  },
};

// ============================================================================
// Metrics API Services
// ============================================================================

export const MetricsAPI = {
  /** 16. Scrape metrics - Scrape Metrics */
  scrapeMetrics: () => {
    return apiCall<string>(API_ENDPOINTS.METRICS.SCRAPE);
  },
};
