import { LucideIcon, Database, Cloud, MessageCircle, Mail, Globe, HardDrive, ShoppingCart, Zap, CreditCard, Code } from "lucide-react";

export type ConnectorStatus = "running" | "Idle" | "Error";
export type IntegrationStatus = "running" | "Idle" | "Failed" | "Paused" | "stopped" | "Terminated" | "Force_Started";
export type TicketStatus = "Open" | "In Progress" | "Resolved";

// API Response interfaces based on api_response_schema.txt
export interface APIIntegration {
  identifier: string;
  connector_id: string;
  integration_id: string;
  tenant_id: string;
  replaceables: Record<string, unknown> | null;
  applicables: Record<string, unknown> | null;
  // Optional fields that may be present in detailed responses
  ingestions?: { ingestion_id: string; ingestion_name: string }[];
  actions?: { action_id: string; action_name: string }[];
}

export interface APIConnector {
  connector_id: string;
  connector_name: string;
  iconName?: string;
  activeIntegrations?: number;
  // Dynamic count fields - computed from configuration objects
  numberOfIngestions?: number;
  numberOfActions?: number;
  // Raw configuration objects for dynamic count calculation
  ingestions?: Record<string, unknown>;
  actions?: Record<string, unknown>;
}

// UI Model interfaces
export interface Connector {
  id: string;
  name: string;
  connector_name?:string,
  iconName: string;
  activeIntegrations: number;
  numberOfIngestions: number;
  numberOfActions: number;
}

export interface Integration {
  id: string;
  connectorId: string;
  name: string;
  // Fields from API - now optional since API doesn't provide them
  source?: string;
  destination?: string;
  connector_name?:string;
  status: IntegrationStatus;
  lastRun?: string;
  recordsPulled?: number;
  recordsPushed?: number;
  configJson?: string;
  // Additional API fields
  tenantId?: string;
  replaceables?: Record<string, unknown> | null;
  applicables?: Record<string, unknown> | null;
}

export interface Ticket {
  id: string;
  title: string;
  status: TicketStatus;
  dateCreated: string;
  lastUpdated: string;
  assignedTo: string;
}

// Pie chart colors for execution health
export const PIE_COLORS = ["#10b981", "#f43f5e"];