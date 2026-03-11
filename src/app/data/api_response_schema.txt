Section 1: Connector Endpoints
Endpoints for managing connector configurations, lifecycle, and monitoring.

1. Insert Configurations

Method
POST
Endpoint
/api/v1/connectors/configurations/import
Description
Imports and inserts connector configurations. Updates existing configuration if ID already exists.

Sample Output
{
  "success": true,
  "message": "Successfully updated the existing connector
              configurations with id
              `dbf31313-e59c-495c-a968-84fbb1384fe3`.",
  "data": {}
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data":    { "type": "object", "additionalProperties": true }
  },
  "required": ["success", "message", "data"]
}


2. List Connector

Method
GET
Endpoint
/api/v1/connectors/list
Description
Fetches a paginated list of all available connector configurations.

Sample Output
{
  "success": true,
  "message": "Connector list fetched successfully.",
  "data": {
    "connectors": [ {}, {} ],
    "total": 2,
    "size": 2
  },
  "pagination": {
    "limit": 10, "total": 2, "page": 1,
    "pages": 1, "order": "desc", "has_next": false
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "connectors": { "type": "array", "items": { "type": "object" } },
        "total": { "type": "integer" },
        "size":  { "type": "integer" }
      }
    },
    "pagination": {
      "type": "object",
      "properties": {
        "limit":    { "type": "integer" },
        "total":    { "type": "integer" },
        "page":     { "type": "integer" },
        "pages":    { "type": "integer" },
        "order":    { "type": "string" },
        "has_next": { "type": "boolean" }
      }
    }
  },
  "required": ["success", "message", "data", "pagination"]
}


3. List Integrated Connector

Method
GET
Endpoint
/api/v1/connectors/integrated
Description
Fetches a paginated list of integrated connectors. Returns empty array if no connectors match the filters.

Sample Output
{
  "success": true,
  "message": "No connectors found for the given filters.",
  "data": {
    "connectors": [],
    "total": 2,
    "size": 0
  },
  "pagination": {
    "limit": 10, "total": 2, "page": 1,
    "pages": 1, "order": "desc", "has_next": false
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "connectors": { "type": "array", "items": { "type": "object" } },
        "total": { "type": "integer" },
        "size":  { "type": "integer" }
      }
    },
    "pagination": {
      "type": "object",
      "properties": {
        "limit":    { "type": "integer" },
        "total":    { "type": "integer" },
        "page":     { "type": "integer" },
        "pages":    { "type": "integer" },
        "order":    { "type": "string" },
        "has_next": { "type": "boolean" }
      }
    }
  },
  "required": ["success", "message", "data", "pagination"]
}


4. Start Connector

Method
POST
Endpoint
/api/v1/connectors/start/{integration_id}
Description
Triggers all ingestions for a connector to start for the specified tenant integration.

Sample Output
{
  "success": true,
  "message": "Successfully triggered to start connector's
              ingestions for tenant with id
              `b284f374-624c-4c69-9176-b925dc026bd8`.",
  "data": {
    "started_ingestions": [
      "b281b8ae-aecd-4658-9d17-f864c28d7d7f",
      "879e246f-21a6-4a34-9b2a-864463d2bec9"
    ]
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "started_ingestions": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    }
  },
  "required": ["success", "message", "data"]
}


5. Pause Connector

Method
POST
Endpoint
/api/v1/connectors/pause/{integration_id}
Description
Triggers all running jobs for a connector to pause.

Sample Output
{
  "success": true,
  "message": "Successfully triggered to pause connector's jobs.",
  "data": {
    "Jobs_to_pause": [
      "b284f374-...:66b8042e-...:b281b8ae-...",
      "b284f374-...:66b8042e-...:879e246f-..."
    ]
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "Jobs_to_pause": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    }
  },
  "required": ["success", "message", "data"]
}


6. Kill Connector

Method
POST
Endpoint
/api/v1/connectors/kill/{integration_id}
Description
Forcefully kills all running jobs for the specified connector integration.

Sample Output
{
  "success": true,
  "message": "Successfully triggered to Kill connector's jobs.",
  "data": {
    "Jobs_to_kill": [
      "b284f374-...:66b8042e-...:b281b8ae-...",
      "b284f374-...:66b8042e-...:879e246f-..."
    ]
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "Jobs_to_kill": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    }
  },
  "required": ["success", "message", "data"]
}


7. Force Start Connector

Method
POST
Endpoint
/api/v1/connectors/forcestart/{integration_id}
Description
Force-starts all ingestions for the specified connector integration, bypassing normal start conditions.

Sample Output
{
  "success": true,
  "message": "Successfully triggered to force-start connector's
              ingestions for tenant with id
              `b284f374-624c-4c69-9176-b925dc026bd8`.",
  "data": {
    "started_ingestions": [
      "b281b8ae-aecd-4658-9d17-f864c28d7d7f",
      "879e246f-21a6-4a34-9b2a-864463d2bec9"
    ]
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "started_ingestions": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    }
  },
  "required": ["success", "message", "data"]
}


8. Stop Connector

Method
POST
Endpoint
/api/v1/connectors/stop/{integration_id}
Description
Stops all running ingestions for the specified connector integration.

Sample Output
{
  "success": true,
  "message": "Successfully triggered to stop connector's
              ingestions for tenant with id
              `b284f374-624c-4c69-9176-b925dc026bd8`.",
  "data": {
    "stopped_ingestions": [
      "b281b8ae-aecd-4658-9d17-f864c28d7d7f",
      "879e246f-21a6-4a34-9b2a-864463d2bec9"
    ]
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "stopped_ingestions": {
          "type": "array",
          "items": { "type": "string" }
        }
      }
    }
  },
  "required": ["success", "message", "data"]
}


9. List Ingestions

Method
GET
Endpoint
/api/v1/connectors/{connector_id}/ingestions
Description
Fetches all ingestion groups configured for the specified connector.

Sample Output
{
  "success": true,
  "message": "Ingestion list for connector with ID
              dbf31313-e59c-495c-a968-84fbb1384fe3
              fetched successfully.",
  "data": {
    "total": 2,
    "ingestions": [
      {
        "group_id": "b281b8ae-aecd-4658-9d17-f864c28d7d7f",
        "group_name": "Countries",
        "group_type": "ingestion",
        "source_node": { ... },
        "request_type": "normal",
        "chain_info": [],
        "source_endpoints": { ... },
        "destination_node": { ... },
        "destination_endpoint": { ... },
        "mapping_configuration": [ ... ],
        "job_config": { ... }
      }
    ]
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "total": { "type": "integer" },
        "ingestions": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "group_id":             { "type": "string" },
              "group_name":           { "type": "string" },
              "group_type":           { "type": "string" },
              "source_node":          { "type": "object" },
              "request_type":         { "type": "string" },
              "chain_info":           { "type": "array" },
              "source_endpoints":     { "type": "object" },
              "destination_node":     { "type": "object" },
              "destination_endpoint": { "type": "object" },
              "mapping_configuration":{ "type": "array" },
              "job_config":           { "type": "object" }
            }
          }
        }
      }
    }
  },
  "required": ["success", "message", "data"]
}


10. List Actions

Method
GET
Endpoint
/api/v1/connectors/{connector_id}/actions
Description
Fetches all actions configured for the specified connector. Returns empty array if no actions exist.

Sample Output
{
  "success": true,
  "message": "No actions found for the connector with ID
              dbf31313-e59c-495c-a968-84fbb1384fe3.",
  "data": {
    "total": 0,
    "actions": []
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "total":   { "type": "integer" },
        "actions": { "type": "array", "items": { "type": "object" } }
      }
    }
  },
  "required": ["success", "message", "data"]
}


11. Get Ingestions Status

Method
GET
Endpoint
/api/v1/connectors/{integration_id}/health
Description
Checks the health status of source and destination credentials for the specified connector integration.

Sample Output
{
  "success": true,
  "message": "Credentials for connector with ID
              `dbf31313-e59c-495c-a968-84fbb1384fe3`
              is healthy.",
  "data": {
    "source_health": "Active",
    "destination_health": "Active"
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "source_health":      { "type": "string" },
        "destination_health": { "type": "string" }
      }
    }
  },
  "required": ["success", "message", "data"]
}


12. Get Jobs Status

Method
GET
Endpoint
/api/v1/connectors/status
Description
Fetches the current status of all jobs for the tenant, with pagination support.

Sample Output
{
  "success": true,
  "message": "Jobs list for tenant with id
              b284f374-624c-4c69-9176-b925dc026bd8
              fetched successfully.",
  "data": {
    "jobs": [
      {
        "id": "b284f374-...:66b8042e-...:879e246f-...",
        "job_status": "stopped",
        "log_collector_status": null,
        "normalizer_status": null,
        "publisher_status": null,
        "track": { ... },
        "is_scheduled": false,
        "created_at": "2026-03-06T16:00:16.436484"
      }
    ],
    "total": 2,
    "size": 2
  },
  "pagination": {
    "limit": 10, "total": 2, "page": 1,
    "pages": 1, "order": "desc", "has_next": false
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "jobs": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id":                   { "type": "string" },
              "job_status":           { "type": "string" },
              "log_collector_status": { "type": ["string", "null"] },
              "normalizer_status":    { "type": ["string", "null"] },
              "publisher_status":     { "type": ["string", "null"] },
              "track":                { "type": "object" },
              "is_scheduled":         { "type": "boolean" },
              "created_at":           { "type": "string" }
            }
          }
        },
        "total": { "type": "integer" },
        "size":  { "type": "integer" }
      }
    },
    "pagination": {
      "type": "object",
      "properties": {
        "limit":    { "type": "integer" },
        "total":    { "type": "integer" },
        "page":     { "type": "integer" },
        "pages":    { "type": "integer" },
        "order":    { "type": "string" },
        "has_next": { "type": "boolean" }
      }
    }
  },
  "required": ["success", "message", "data", "pagination"]
}


13. Get Connector History

Method
GET
Endpoint
/api/v1/connectors/{integration_id}/history
Description
Fetches job execution history for the specified connector integration. Keys in data are dynamic job IDs.

Sample Output
{
  "success": true,
  "message": "Successfully fetched connector's job history
              for Integration with ID
              66b8042e-da1b-41f0-9c7a-a11945a14fac.",
  "data": {
    "<job_id_1>": [
      {
        "status": "started",
        "log_collector_count": 0,
        "normalizer_count": 0,
        "publisher_count": 0,
        "normalizer_consumed_count": 0,
        "publisher_consumed_count": 0,
        "error_message": {},
        "started_at": "2026-03-06T16:06:01.332544",
        "stopped_at": null
      }
    ],
    "<job_id_2>": [ { ... } ]
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "additionalProperties": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "status":                    { "type": "string" },
            "log_collector_count":       { "type": "integer" },
            "normalizer_count":          { "type": "integer" },
            "publisher_count":           { "type": "integer" },
            "normalizer_consumed_count": { "type": "integer" },
            "publisher_consumed_count":  { "type": "integer" },
            "error_message":             { "type": "object" },
            "started_at":                { "type": "string" },
            "stopped_at":                { "type": ["string","null"] }
          }
        }
      }
    }
  },
  "required": ["success", "message", "data"]
}


14. Start Action

Method
POST
Endpoint
/api/v1/connectors/start/{integration_id}/action/{action_id}
Description
Triggers a specific action for the given connector integration.

Note: Sample output unavailable as no actions are currently configured. Schema is based on the standard response pattern.

Sample Output
(No sample output available — no actions configured for current connectors.)

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data":    { "type": "object", "additionalProperties": true }
  },
  "required": ["success", "message", "data"]
}


16. Get Details

Method
GET
Endpoint
/api/v1/tenants/details/{integration_id}
Description
Fetches integration details for a specific integration ID under a tenant.

Sample Output
{
  "success": true,
  "message": "Integration details with id
              `66b8042e-da1b-41f0-9c7a-a11945a14fac`
              fetched successfully.",
  "data": {
    "identifier": "Numverify",
    "connector_id": "dbf31313-e59c-495c-a968-84fbb1384fe3",
    "integration_id": "66b8042e-da1b-41f0-9c7a-a11945a14fac",
    "tenant_id": "b284f374-624c-4c69-9176-b925dc026bd8",
    "replaceables": null,
    "applicables": null,
    "ingestions": [
      { "ingestion_id": "b281b8ae-...", "ingestion_name": "Countries" },
      { "ingestion_id": "879e246f-...", "ingestion_name": "VerifyNumber" }
    ],
    "actions": []
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "identifier":     { "type": "string" },
        "connector_id":   { "type": "string" },
        "integration_id": { "type": "string" },
        "tenant_id":      { "type": "string" },
        "replaceables":   { "type": ["object", "null"] },
        "applicables":    { "type": ["object", "null"] },
        "ingestions": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "ingestion_id":   { "type": "string" },
              "ingestion_name": { "type": "string" }
            }
          }
        },
        "actions": { "type": "array", "items": { "type": "object" } }
      }
    }
  },
  "required": ["success", "message", "data"]
}


17. List Tenant Integrations

Method
GET
Endpoint
/api/v1/tenants/{tenant_id}/integrations
Description
Fetches a paginated list of all integration groups belonging to the specified tenant.

Sample Output
{
  "success": true,
  "message": "All existing integration groups list for tenant
              with `b284f374-624c-4c69-9176-b925dc026bd8`
              fetched successfully.",
  "data": {
    "tenant_id": "b284f374-624c-4c69-9176-b925dc026bd8",
    "integrations": [
      {
        "identifier": "Numverify",
        "connector_id": "dbf31313-e59c-495c-a968-84fbb1384fe3",
        "integration_id": "66b8042e-da1b-41f0-9c7a-a11945a14fac",
        "tenant_id": "b284f374-624c-4c69-9176-b925dc026bd8",
        "replaceables": null,
        "applicables": null
      }
    ],
    "total": 1,
    "size": 1
  },
  "pagination": {
    "limit": 10, "total": 1, "page": 1,
    "pages": 1, "order": "desc", "has_next": false
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "tenant_id": { "type": "string" },
        "integrations": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "identifier":     { "type": "string" },
              "connector_id":   { "type": "string" },
              "integration_id": { "type": "string" },
              "tenant_id":      { "type": "string" },
              "replaceables":   { "type": ["object", "null"] },
              "applicables":    { "type": ["object", "null"] }
            }
          }
        },
        "total": { "type": "integer" },
        "size":  { "type": "integer" }
      }
    },
    "pagination": {
      "type": "object",
      "properties": {
        "limit":    { "type": "integer" },
        "total":    { "type": "integer" },
        "page":     { "type": "integer" },
        "pages":    { "type": "integer" },
        "order":    { "type": "string" },
        "has_next": { "type": "boolean" }
      }
    }
  },
  "required": ["success", "message", "data", "pagination"]
}


18. Update Integration Group

Method
PUT
Endpoint
/api/v1/tenants/{tenant_id}/integration/{integration_id}
Description
Updates an existing integration group for the specified tenant.

Sample Output
{
  "success": true,
  "message": "Successfully updated integration group with
              identifier `66b8042e-da1b-41f0-9c7a-a11945a14fac`.",
  "data": {
    "identifier": "Numverify1",
    "connector_id": "dbf31313-e59c-495c-a968-84fbb1384fe3",
    "integration_id": "66b8042e-da1b-41f0-9c7a-a11945a14fac",
    "tenant_id": "b284f374-624c-4c69-9176-b925dc026bd8",
    "replaceables": null,
    "applicables": null,
    "mapping_configurations": null
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "identifier":             { "type": "string" },
        "connector_id":           { "type": "string" },
        "integration_id":         { "type": "string" },
        "tenant_id":              { "type": "string" },
        "replaceables":           { "type": ["object", "null"] },
        "applicables":            { "type": ["object", "null"] },
        "mapping_configurations": { "type": ["object", "null"] }
      }
    }
  },
  "required": ["success", "message", "data"]
}


19. Delete Integration Group

Method
DELETE
Endpoint
/api/v1/tenants/{tenant_id}/integration/{integration_id}
Description
Triggers deletion of the specified integration group for the tenant.

Sample Output
{
  "success": true,
  "message": "Successfully triggered to delete integration
              with id `66b8042e-da1b-41f0-9c7a-a11945a14fac`.",
  "data": {}
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data":    { "type": "object", "additionalProperties": true }
  },
  "required": ["success", "message", "data"]
}


20. Delete Tenant

Method
DELETE
Endpoint
/api/v1/tenants/{tenant_id}
Description
Deletes the specified tenant and triggers deletion of all integration groups owned by that tenant.

Sample Output
{
  "success": true,
  "message": "Tenant with id `b284f374-...` deleted
              successfully. All Integration groups owned
              by this tenant, triggered to get deleted.",
  "data": {}
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data":    { "type": "object", "additionalProperties": true }
  },
  "required": ["success", "message", "data"]
}


21. Test Connection

Method
POST
Endpoint
/api/v1/tenants/{tenant_id}/test/connection
Description
Tests the source and destination connection for the specified connector under the tenant.

Sample Output
{
  "success": true,
  "message": "Test connection for Connector with ID
              `dbf31313-e59c-495c-a968-84fbb1384fe3`
              was successfully.",
  "data": {
    "result": {
      "source": "Passed",
      "destination": "Passed"
    }
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "result": {
          "type": "object",
          "properties": {
            "source":      { "type": "string" },
            "destination": { "type": "string" }
          }
        }
      }
    }
  },
  "required": ["success", "message", "data"]
}


Section 2: Tenant Endpoints
Endpoints for managing tenant integrations, connections, and lifecycle.

15. Define Integration For Tenant

Method
POST
Endpoint
/api/v1/tenants/integration
Description
Creates a new integration group for a tenant and triggers it. Returns integration details with ingestion list.

Sample Output
{
  "success": true,
  "message": "Integration group for tenant with id
              `b284f374-624c-4c69-9176-b925dc026bd8`
              created and triggered successfully.",
  "data": {
    "identifier": "Numverify",
    "connector_id": "dbf31313-e59c-495c-a968-84fbb1384fe3",
    "integration_id": "66b8042e-da1b-41f0-9c7a-a11945a14fac",
    "tenant_id": "b284f374-624c-4c69-9176-b925dc026bd8",
    "replaceables": null,
    "applicables": null,
    "ingestions": [
      { "ingestion_id": "b281b8ae-...", "ingestion_name": "Countries" },
      { "ingestion_id": "879e246f-...", "ingestion_name": "VerifyNumber" }
    ],
    "actions": []
  }
}

JSON Schema
{
  "type": "object",
  "properties": {
    "success": { "type": "boolean" },
    "message": { "type": "string" },
    "data": {
      "type": "object",
      "properties": {
        "identifier":     { "type": "string" },
        "connector_id":   { "type": "string" },
        "integration_id": { "type": "string" },
        "tenant_id":      { "type": "string" },
        "replaceables":   { "type": ["object", "null"] },
        "applicables":    { "type": ["object", "null"] },
        "ingestions": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "ingestion_id":   { "type": "string" },
              "ingestion_name": { "type": "string" }
            }
          }
        },
        "actions": { "type": "array", "items": { "type": "object" } }
      }
    }
  },
  "required": ["success", "message", "data"]
}


Section 3: Metrics Endpoint
Prometheus metrics endpoint for monitoring and observability.

22. Scrape Metrics

Method
GET
Endpoint
/api/v1/metrics
Description
Exposes application and process metrics in Prometheus exposition format for scraping by monitoring tools.
Content-Type
text/plain; version=0.0.4
Format
Prometheus Exposition Format  (#HELP, #TYPE, metric{labels} value)

Metrics Reference
Metric
Type
Description
python_gc_objects_collected_total
counter
Objects collected during GC per generation
python_gc_objects_uncollectable_total
counter
Uncollectable objects found during GC
python_gc_collections_total
counter
Number of times each generation was collected
python_info
gauge
Python platform information
process_virtual_memory_bytes
gauge
Virtual memory size in bytes
process_resident_memory_bytes
gauge
Resident memory size in bytes
process_start_time_seconds
gauge
Process start time since unix epoch
process_cpu_seconds_total
counter
Total user and system CPU time in seconds
process_open_fds
gauge
Number of open file descriptors
process_max_fds
gauge
Maximum number of open file descriptors
consumed_data_counter_total
counter
Total number of successful API requests
consumed_data_counter_created
gauge
Timestamp when consumed_data_counter was created
successful_action_counter_total
counter
Total number of successful action requests
successful_action_counter_created
gauge
Timestamp when successful_action_counter was created

Sample Output Format
# HELP <metric_name> <description>
# TYPE <metric_name> <type: counter | gauge>
<metric_name>{<label>="<value>"} <numeric_value>

Example:
# HELP process_cpu_seconds_total Total user and system CPU time spent in seconds.
# TYPE process_cpu_seconds_total counter
process_cpu_seconds_total 191.15