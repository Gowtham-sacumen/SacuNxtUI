Enhance and refine the **existing SaaS dashboard design** for a **Connector Management Platform**. Do not recreate the design from scratch. Improve the current UI layout, interactions, animations, and data presentation based on the following requirements.

The platform manages **connectors, integrations, ingestion pipelines, mapping configurations, analytics, and operational monitoring**. The interface must scale to **1000+ connectors and integrations** and follow modern enterprise dashboard patterns similar to **Datadog, Airbyte, Stripe, or Snowflake dashboards**.

The UI should be **data-focused, operationally oriented, and optimized for monitoring integrations and controlling jobs in real time**.

---

GLOBAL VISUAL ENHANCEMENTS

Apply a refreshed color theme across the entire website so the UI feels modern and distinct.

Suggested palette:

theme: cool revival
Success: Emerald Green
Warning: Amber
Error: Red
Background: Dark Slate or Soft Neutral Gray
Cards: Elevated panels with subtle shadows

Charts should use **soft gradients and smooth transitions**.

Support **Dark Mode and Light Mode**, with a toggle available inside the **user profile dropdown menu**.

Animations should be **smooth, minimal, and performance-friendly**.

Buttons should include **sliding state transitions** when switching between actions such as Start, Pause, Stop, Kill, and Force Start.

Metric numbers should **animate when loading**.

Whenever a user **hovers over any button or feature**, a **tooltip should appear with a short and clear description explaining the feature**.

---

SIDEBAR NAVIGATION

The sidebar should include the following navigation items:

Integrations (Home Page)
Connectors
Analytics
Support

Remove Dashboard and Settings navigation items.

Icons should be simple and consistent.

---

INTEGRATIONS PAGE (HOME PAGE)

This page lists **all integrations across all connectors**.

Top section should contain animated metric cards showing:

Total Integrations
Active Integrations
Failed Integrations
Total Jobs Executed Today

Numbers should animate while loading.

---

INTEGRATIONS TABLE

Display integrations in a **table optimized for operational monitoring**.

Columns:

Integration Name
Connector Name
Source System
Destination System
Status
Last Run Time

Remove these columns if present:

Records Pulled
Records Pushed
Actions

Also remove **connector logos** from the connector column.

Each row should contain **job control buttons**:

Start
Pause
Stop
Kill
Force Start

Buttons should include **animated sliding transitions between states**.

The **entire row should be clickable** to open the Integration Details page.

Add UI animations for:

Row hover effects
Filtering transitions
Skeleton loading states

---

CREATE INTEGRATION

Add a **Create Integration button** on the Integrations page.

When clicked, open a **Create Integration modal form**.

The form should include:

Source Credentials
Destination Credentials
Extras block

The **Extras block must accept JSON text input**.

When the user submits the form:

Combine the Source Credentials, Destination Credentials, and Extras fields into a **single JSON object**.

Send this combined JSON payload to the backend endpoint responsible for **creating the integration**.

---

UPDATE INTEGRATION

Each integration should support an **Update Integration** feature.

Provide an **Update Integration button**.

When clicked:

Open a modal that accepts **JSON text input**.

The user can modify integration configuration using JSON.

Send the JSON payload to the backend endpoint responsible for **updating the integration**.

---

INTEGRATION DETAILS PAGE

When an integration is opened, display a **detailed monitoring interface**.

Top section should show:

Integration Name
Connector Name
Source System
Destination System
Current Status
Last Execution Time

Display control buttons:

Start
Pause
Stop
Kill
Force Start

Remove any **Records Pulled summary block below these buttons**.

---

SUPPORT TICKET FLOW

Include a **Raise Support Ticket button** on the Integration Details page.

When clicked:

Open a **modal popup window** showing the ticket details that will be submitted.

Ticket information should include:

Integration Name
Connector Name
Last Run Time
Status
Error Details (if available)

Include a checkbox:

"Also post a message to the Slack channel associated with this ticket."

Provide actions:

Confirm Ticket Creation
Cancel

Upon confirmation:

Create a Jira ticket using the integration details.

If the checkbox is selected, also **post a notification message to the relevant Slack channel**.

Display a **success toast notification** after the ticket is created.

---

INTEGRATION ANALYTICS

Display analytics charts representing integration performance.

Charts should include:

Records Pulled Over Time
Records Pushed Over Time
Success vs Failure Ratio
Execution Efficiency Score

Graph behavior:

Each job execution appears as a **dot on the graph**.

Dot colors:

Green → successful run
Red → failed run
Yellow → warning

Clicking a dot should **highlight the corresponding job execution row in the history table below**.

Charts should animate smoothly while loading.

---

EXECUTION HISTORY

Below analytics, display an **execution history table**.

Columns:

Run ID
Timestamp
Status
Records Pulled
Records Pushed
Errors
Execution Duration

Rows should expand to show **detailed error logs and execution information**.

---

CONNECTORS PAGE

Display connectors as **grid tiles**.

Add a **larger and more visible "Download Connector JSON" button** on each connector tile.

Also include an **Import Connector button** on this page.

The Import Connector button should allow uploading a **connector JSON file** to add a new connector.

Each connector tile should display:

Connector Name
Total Integrations
Number of Ingestions
Number of Actions

Remove running or idle state indicators.

Clicking a connector tile should navigate to the **Integrations page filtered by that connector**.

---

CONNECTOR DETAILS

When opening a connector, display sections as clickable cards:

Ingestions
Actions

Mapping Configuration should **not appear globally**.

Instead, mapping configuration should be **inside each specific ingestion page**.

---

INGESTION DETAILS

Each ingestion page should display:

Ingestion metadata
Mapping Configuration specific to that ingestion
Source and destination schema mappings

Mappings should appear in **structured tables**.

---

ANALYTICS PAGE

The analytics page should show **service-level metrics**.

Examples:

Total Jobs Executed
Success Rate
Failure Rate
Throughput
Latency Trends

Use line charts, bar charts, and pie charts.

Metrics should animate while loading.

---

ANIMATIONS AND MICRO-INTERACTIONS

Enhance the UI with subtle animations:

Skeleton loading states
Animated metric counters
Sliding button transitions
Smooth chart animations
Row hover highlights
Page transition animations

Animations should remain lightweight and performant.

---

BACKEND API INTEGRATION ARCHITECTURE

The UI will connect to backend services through **REST API endpoints**.

All API endpoints used in the application must be defined in a **single centralized configuration file**.

This file should contain:

API endpoints
Mapping between endpoints and UI components
Data schema mapping

Every page, button action, metric card, chart, and table should reference endpoints defined in this single file.

If an endpoint changes, it should be possible to **update it in one place without modifying UI components**.

The UI should dynamically bind fields from the backend response schema to the appropriate UI elements.

---

BACKEND API ROUTING GUIDELINES

Refer to the **connector-api-documentation** for endpoint implementation details.

Map UI actions to backend APIs as follows:

Import Connector button on connectors page → Insert Configurations
List connectors on connectors page → List Connector
List integrations on integrations page → List Tenant Integrations

Integration control buttons:

Start button → Start Connector
Pause button → Pause Connector
Stop button → Stop Connector
Kill button → Kill Connector
Force Start button → Force Start Connector

Connector details actions:

Click Ingestions in connector page → List Ingestions
Click Actions in connector page → List Actions

Integration monitoring:

Integration history table and analytics graph → Get Connector History

Integration management:

Update Integration button → Update Integration Group
Delete Integration button → Delete Integration Group
Create Integration button → Define Integration For Tenant

Analytics page:

Service metrics → Scrape Metrics

Ensure UI components clearly correspond to these backend operations.

---

DESIGN OBJECTIVE

The final interface should feel like a **modern enterprise integration platform dashboard** focused on:

Operational monitoring
Integration lifecycle management
Connector configuration visibility
Real-time analytics
Fast troubleshooting through support ticket creation

The UI should feel **fast, intuitive, scalable, and optimized for engineers managing large integration infrastructures**.
