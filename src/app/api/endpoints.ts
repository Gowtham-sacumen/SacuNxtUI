export const API_ENDPOINTS = {
  CONNECTORS: {
    IMPORT: "/api/v1/connectors/configurations/import", // POST
    LIST: "/api/v1/connectors/list", // GET
    LIST_INTEGRATED: "/api/v1/connectors/integrated", // GET
    START: (integrationId: string) => `/api/v1/connectors/start/${integrationId}`, // POST
    PAUSE: (integrationId: string) => `/api/v1/connectors/pause/${integrationId}`, // POST
    STOP: (integrationId: string) => `/api/v1/connectors/stop/${integrationId}`, // POST
    KILL: (integrationId: string) => `/api/v1/connectors/kill/${integrationId}`, // POST
    FORCE_START: (integrationId: string) => `/api/v1/connectors/forcestart/${integrationId}`, // POST
    LIST_INGESTIONS: (connectorId: string) => `/api/v1/connectors/${connectorId}/ingestions`, // GET
    LIST_ACTIONS: (connectorId: string) => `/api/v1/connectors/${connectorId}/actions`, // GET
    HEALTH: (integrationId: string) => `/api/v1/connectors/${integrationId}/health`, // GET
    STATUS: "/api/v1/connectors/status", // GET
    HISTORY: (integrationId: string) => `/api/v1/connectors/${integrationId}/history`, // GET
    START_ACTION: (integrationId: string, actionId: string) => `/api/v1/connectors/start/${integrationId}/action/${actionId}`, // POST
  },
  TENANTS: {
    CREATE_INTEGRATION: "/api/v1/tenants/integration", // POST
    LIST_INTEGRATIONS: (tenantId: string) => `/api/v1/tenants/${tenantId}/integrations`, // GET
    GET_INTEGRATION: (integrationId: string) => `/api/v1/tenants/details/${integrationId}`, // GET
    UPDATE_INTEGRATION: (tenantId: string, integrationId: string) => `/api/v1/tenants/${tenantId}/integration/${integrationId}`, // PUT
    DELETE_INTEGRATION: (tenantId: string, integrationId: string) => `/api/v1/tenants/${tenantId}/integration/${integrationId}`, // DELETE
    DELETE_TENANT: (tenantId: string) => `/api/v1/tenants/${tenantId}`, // DELETE
    TEST_CONNECTION: (tenantId: string) => `/api/v1/tenants/${tenantId}/test/connection`, // POST
  },
  METRICS: {
    SCRAPE: "/api/v1/metrics", // GET
  }
};
