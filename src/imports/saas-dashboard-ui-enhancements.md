Enhance and refine the **existing SaaS dashboard UI design** for a **Connector Management Platform**. Do not redesign from scratch. Instead improve the existing layout, navigation structure, and user interactions while keeping the current visual style consistent.

The platform is used to manage **connectors, integrations, ingestion pipelines, mapping configurations, analytics, and operational monitoring** and must support **large scale usage (1000+ connectors and integrations)**.

Follow modern SaaS dashboard patterns similar to **Datadog, Airbyte, Stripe, or Snowflake dashboards**.

Ensure the interface remains **clean, scalable, and optimized for data-heavy workflows**.

---

GLOBAL NAVIGATION CHANGES

Remove the **Dashboard** tab from the sidebar.

Update the sidebar navigation to contain:

Integrations (Home Page)
Connectors
Analytics
Support

Keep the sidebar icon-based with labels for easy navigation.

In the **top header bar**, keep:

Global search bar
Notifications icon
User profile icon

Inside the **profile dropdown**, add a **Dark Mode / Light Mode toggle**.
Remove any Settings page or settings button from the sidebar.

---

INTEGRATIONS PAGE AS THE HOME PAGE

Make the **Integrations page the default landing page**.

This page should list **all integrations across all connectors**.

Display integrations in a **data table layout optimized for large datasets**.

Integration table columns should include:

Integration Name
Connector Name
Source System
Destination System
Status (running / Idle / Failed)
Last Run Time
Records Pulled
Records Pushed
Actions Menu

Users should be able to:

Open integration details
Create a new integration
Delete an integration

Provide controls for:

Searching integrations
Filtering by connector
Filtering by status
Sorting by last run time

Filtering and search interactions should include **smooth transition animations**.

---

INTEGRATION DETAILS PAGE

When a user clicks an integration, open the **Integration Details page**.

Top information section should include:

Integration Name
Connector Name
Source System
Destination System
Current Status
Last Run Time
Health Indicator

Add a **Raise Support Ticket button** in this section.

---

SUPPORT TICKET INTEGRATION

When the user clicks **Raise Support Ticket**:

A **Jira ticket should be created automatically** using the integration details visible on the page.

Ticket information should include:

Integration Name
Connector Name
Last Run Time
Current Status
Error Details if available

After creating the ticket, the system should also **send a notification message to Slack** informing the support team.

Display a **success toast notification** confirming the ticket creation.

---

INTEGRATION ANALYTICS AND HISTORY

Improve the integration details page by adding **analytics and operational insights**.

Add data visualizations showing:

Records Pulled Over Time (Line Chart)
Records Pushed Over Time (Line Chart)
Success vs Failure Ratio (Pie Chart)
Execution Efficiency Score

Charts should be arranged in a **dashboard grid layout**.

Below the charts, add an **Integration Execution History table** with columns:

Run ID
Timestamp
Status
Records Pulled
Records Pushed
Errors
Execution Duration

Rows should support **expanding to show error details and logs**.

---

CONNECTORS PAGE

The connectors page should only display **connector level information**.

Display connectors in a **card or tile grid layout**.

Each connector card should show:

Connector Name
Connector Icon
Status Indicator
Total Integrations
Last Run Time

Each connector card should include an option to **download the connector JSON configuration file**.

---

CONNECTOR DETAILS INTERACTION

When a user clicks a connector, open a **Connector Details page or panel**.

This page should show clickable sections representing:

Ingestions
Actions
Mapping Configuration

Each section should appear as **clickable buttons or cards**.

Clicking these items should open detailed information related to that configuration.

Provide a navigation option from this page to **view integrations filtered by that connector**.

---

ANIMATIONS AND MICRO INTERACTIONS

Enhance the UI with subtle animations including:

Skeleton loading states when data is loading
Animated counters for statistics numbers
Smooth transitions when filtering or sorting data
Hover animations on cards and table rows
Animated chart loading transitions
Smooth page transitions between views

Animations should remain **lightweight and performance friendly**.

---

COLOR AND VISUAL IMPROVEMENTS

Improve the color palette to follow modern SaaS design systems.

Recommended color system:

Primary color: Indigo or Electric Blue
Success: Emerald Green
Warning: Amber
Error: Red
Background: Neutral Gray or Dark Slate

Cards should have subtle elevation and soft shadows.

Charts should use soft gradients and smooth transitions.

---

UX PRIORITIES

The design should prioritize:

Operational monitoring of integrations
Fast troubleshooting and visibility into failures
Efficient navigation between connectors and integrations
Clear analytics and execution history
Easy escalation through support ticket creation

The UI should feel **fast, responsive, and optimized for monitoring complex data integrations at scale**.
