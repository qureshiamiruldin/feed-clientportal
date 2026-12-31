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

/** columns: as rules and checks see them (after column mapping); fileColumns: as in the file. */
export interface FeedSource { id: string; filename: string | null; columns: string[]; fileColumns: string[]; rowCount: number; sizeBytes: number; createdAt: string }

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
  /** Columns matched to Google fields automatically on this upload, and required fields still missing. */
  mapping: { added: { column: string; field: string }[]; missingRequired: string[] } | null;
}

/** One column of the uploaded file and the Google field it is used as. */
export interface MappingColumn {
  name: string;
  samples: string[];
  filled: number;
  /** Google field it is used as; null keeps the column under its own name. */
  field: string | null;
  /** What Claude's matcher would pick, when it is not already the Google name. */
  suggested: string | null;
}
export interface GoogleField { field: string; label: string; required: boolean }
export interface ColumnMapping {
  hasSource: boolean;
  filename: string | null;
  rowCount: number;
  columns: MappingColumn[];
  fields: GoogleField[];
  missingRequired: string[];
  canEdit: boolean;
}

export const isRunActive = (r: Run | null | undefined) => r?.status === 'queued' || r?.status === 'running';
