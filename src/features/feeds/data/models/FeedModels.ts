import { z } from 'zod';
import type { FeedSummary, Run, UploadResult, Workspace } from '../../domain/entities/Feed';

export const WorkspaceModel = z.object({
  id: z.string(), name: z.string(),
  role: z.enum(['platform_owner', 'agency_admin', 'client_admin', 'analyst', 'viewer']),
});

export const RunModel = z.object({
  id: z.string(),
  status: z.enum(['queued', 'running', 'done', 'failed']),
  trigger: z.string(),
  ruleVersion: z.number().nullable(),
  createdAt: z.string(),
  finishedAt: z.string().nullable(),
  error: z.string().nullable(),
  counts: z.object({ rows: z.number(), errors: z.number(), warnings: z.number(), clean: z.number(), clean_share: z.number() }).nullable(),
});

const SourceModel = z.object({ id: z.string(), filename: z.string().nullable(), columns: z.array(z.string()), rowCount: z.number(), sizeBytes: z.number(), createdAt: z.string() });

export const FeedModel = z.object({
  id: z.string(), workspaceId: z.string(), name: z.string(),
  channel: z.enum(['google_shopping', 'meta_catalog', 'custom']), country: z.string(), canEdit: z.boolean(),
  source: SourceModel.nullable(), lastRun: RunModel.nullable(), publishedVersion: z.number().nullable(), exportPath: z.string().nullable(),
});

export const UploadModel = z.object({
  source: SourceModel,
  sample: z.array(z.record(z.string(), z.string())),
  run: RunModel.nullable(),
  file: z.object({ encoding: z.string(), delimiter: z.string(), warnings: z.array(z.string()) }).optional(),
});

export const toWorkspace = (m: z.infer<typeof WorkspaceModel>): Workspace => ({ ...m });
export const toRun = (m: z.infer<typeof RunModel>): Run => ({
  id: m.id, status: m.status, trigger: m.trigger, ruleVersion: m.ruleVersion, createdAt: m.createdAt, finishedAt: m.finishedAt, error: m.error,
  counts: m.counts ? { rows: m.counts.rows, errors: m.counts.errors, warnings: m.counts.warnings, clean: m.counts.clean, cleanShare: m.counts.clean_share } : null,
});
export const toFeed = (m: z.infer<typeof FeedModel>): FeedSummary => ({ ...m, source: m.source ? { ...m.source } : null, lastRun: m.lastRun ? toRun(m.lastRun) : null });
export const toUpload = (m: z.infer<typeof UploadModel>): UploadResult => ({ source: { ...m.source }, sample: m.sample, run: m.run ? toRun(m.run) : null,
  warnings: m.file?.warnings ?? [],
  encoding: m.file?.encoding ?? 'utf-8',
  delimiter: m.file?.delimiter ?? ',',
});
