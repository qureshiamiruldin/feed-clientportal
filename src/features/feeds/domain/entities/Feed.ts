export type Role = 'platform_owner' | 'agency_admin' | 'client_admin' | 'analyst' | 'viewer';

export interface Workspace { id: string; name: string; role: Role }

export type RunStatus = 'queued' | 'running' | 'done' | 'failed';
export interface Run {
  id: string;
  status: RunStatus;
  trigger: string;
  ruleVersion: number | null;
  createdAt: string;
  finishedAt: string | null;
  error: string | null;
  counts: { rows: number; errors: number; warnings: number; clean: number; cleanShare: number } | null;
}

export interface FeedSource { id: string; filename: string | null; columns: string[]; rowCount: number; sizeBytes: number; createdAt: string }

export type Channel = 'google_shopping' | 'meta_catalog' | 'custom';
export const CHANNEL_LABELS: Record<Channel, string> = { google_shopping: 'Google Shopping', meta_catalog: 'Meta Catalog', custom: 'Custom' };

export interface FeedSummary {
  id: string;
  workspaceId: string;
  name: string;
  channel: Channel;
  country: string;
  canEdit: boolean;
  source: FeedSource | null;
  lastRun: Run | null;
  publishedVersion: number | null;
  /** Path of the secret public feed URL (editors only). */
  exportPath: string | null;
}

export interface NewFeedInput { name: string; channel: Channel; country: string }

export interface UploadResult {
  source: FeedSource;
  sample: Record<string, string>[];
  run: Run | null;
  /** Things the user should check, e.g. rows with extra values. The upload still succeeded. */
  warnings: string[];
  encoding: string;
  delimiter: string;
}

export const isRunActive = (r: Run | null | undefined) => r?.status === 'queued' || r?.status === 'running';
