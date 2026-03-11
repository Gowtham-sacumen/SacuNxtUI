Create a modern SaaS dashboard UI for a **Connector Management Platform** used to monitor and manage data connectors, integrations, ingestion pipelines, analytics, and operational health.

The interface should be clean, professional, and optimized for handling **large numbers of connectors (1000+)**. The design should follow modern dashboard patterns similar to **Datadog, Airbyte, or Stripe dashboards**.

The application should use a **left sidebar navigation layout**, a **top header bar**, and a **main content area**.

GLOBAL LAYOUT

The application layout should contain:

* Left Sidebar Navigation
* Top Header Bar
* Main Content Area

Sidebar Navigation Items:

* Dashboard / Home
* Connectors
* Integrations
* Analytics
* Support
* Settings

The sidebar should include icons and labels and allow easy navigation between pages.

The top header should contain:

* a search bar to search connectors
* notification icon
* user profile icon
* quick system status indicator

---

PAGE 1 — CONNECTORS DASHBOARD (HOME PAGE)

This page provides an overview of all connectors.

Since the platform may contain **1000+ connectors**, the UI should support:

* search
* filtering
* scalable viewing

Top Section:
Display summary statistic cards such as:

* Total Connectors
* Active Connectors
* Idle Connectors
* Failed Connectors
* Total Records Processed Today

Main Section:

Display connectors as **tiles/cards in a grid layout**.

Each connector card should include:

* Connector name
* Connector icon/logo
* Status indicator (running / Idle / Error)
* Last run timestamp
* Number of active integrations
* Quick action button (View Details)

Connector cards should be **color coded based on status**.

Provide a **search bar and filtering options** to quickly locate connectors.

---

PAGE 2 — CONNECTOR DETAILS / INTEGRATIONS PAGE

When a user clicks on a connector, open the **Connector Details page**.

Top Section:
Display connector information including:

* Connector name
* Connector icon
* Connector status
* Last run time
* Total integrations
* Health indicator

Below the header include **tab navigation**:

* Overview
* Integrations
* Actions
* Credentials
* Metrics

The **Integrations tab** should show a table of integrations.

Integration table columns:

* Integration name
* Source system
* Destination system
* Status (running / Idle / Failed)
* Last run time
* Records processed
* Actions button

Each integration row should allow navigation to integration details.

---

PAGE 3 — INTEGRATION ANALYTICS & HISTORY PAGE

When a user clicks an integration, open the **Integration Detail page**.

Top Section:
Display integration information including:

* Integration name
* Source system
* Destination system
* Current status
* Last execution time
* Health status indicator

Analytics Section:

Display data visualization charts showing integration performance.

Charts should include:

* Records pulled from source over time (line chart)
* Records pushed to destination over time (line chart)
* Success vs failure ratio (pie chart)
* Efficiency percentage of successful runs

Charts should appear in a **grid layout dashboard style**.

Integration History Section:

Display a table of execution history with columns:

* Run ID
* Timestamp
* Status
* Records Pulled
* Records Pushed
* Errors
* Execution Duration

Rows should allow expanding to view detailed error logs.

---

PAGE 4 — SUPPORT / TICKET PAGE

Provide a page where users can raise support tickets.

Top Section:
Support page header with description.

Include a **Support Ticket Form** with fields:

* Issue title
* Connector affected
* Integration affected
* Issue category dropdown
* Priority level
* Description text area
* Option to attach logs or screenshots

Below the form include a **table of previously raised tickets**.

Ticket table columns:

* Ticket ID
* Issue Title
* Status
* Created Date
* Last Updated
* Assigned Support Agent

Status badges should include:

* Open
* In Progress
* Resolved

---

DESIGN STYLE

The design should be:

* modern SaaS dashboard
* minimalistic and professional
* data focused
* scalable for large datasets
* easy to navigate

Use:

* card components
* clean data tables
* interactive charts
* clear status indicators
* consistent spacing

Use colors to indicate system status:

* green for healthy
* yellow for warning
* red for errors

The UI should prioritize:

* operational monitoring
* system health visibility
* quick navigation between connectors and integrations
* clear analytics and execution history
* ability to raise support requests easily.
