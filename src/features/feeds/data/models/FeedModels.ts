import { z } from 'zod';
import type { ColumnMapping, FeedSummary, Run, UploadResult, Workspace } from '../../domain/entities/Feed';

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

const SourceModel = z.object({
  id: z.string(), filename: z.string().nullable(), columns: z.array(z.string()), fileColumns: z.array(z.string()).optional(),
  rowCount: z.number(), sizeBytes: z.number(), createdAt: z.string(),
});
const toSource = (m: z.infer<typeof SourceModel>) => ({ ...m, fileColumns: m.fileColumns ?? m.columns });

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
  mapping: z.object({ added: z.array(z.object({ column: z.string(), field: z.string() })), missingRequired: z.array(z.string()) }).passthrough().optional(),
});

export const MappingModel = z.object({
  hasSource: z.boolean(),
  filename: z.string().nullable(),
  rowCount: z.number().optional(),
  columns: z.array(z.object({ name: z.string(), samples: z.array(z.string()), filled: z.number(), field: z.string().nullable(), suggested: z.string().nullable() })),
  fields: z.array(z.object({ field: z.string(), label: z.string(), required: z.boolean() })),
  missingRequired: z.array(z.string()),
  canEdit: z.boolean(),
});
export const SaveMappingModel = MappingModel.extend({ run: RunModel.nullable() });
export const toMapping = (m: z.infer<typeof MappingModel>): ColumnMapping => ({ ...m, rowCount: m.rowCount ?? 0 });

export const toWorkspace = (m: z.infer<typeof WorkspaceModel>): Workspace => ({ ...m });
export const toRun = (m: z.infer<typeof RunModel>): Run => ({
  id: m.id, status: m.status, trigger: m.trigger, ruleVersion: m.ruleVersion, createdAt: m.createdAt, finishedAt: m.finishedAt, error: m.error,
  counts: m.counts ? { rows: m.counts.rows, errors: m.counts.errors, warnings: m.counts.warnings, clean: m.counts.clean, cleanShare: m.counts.clean_share } : null,
});
export const toFeed = (m: z.infer<typeof FeedModel>): FeedSummary => ({ ...m, source: m.source ? toSource(m.source) : null, lastRun: m.lastRun ? toRun(m.lastRun) : null });
export const toUpload = (m: z.infer<typeof UploadModel>): UploadResult => ({ source: toSource(m.source), sample: m.sample, run: m.run ? toRun(m.run) : null,
  warnings: m.file?.warnings ?? [],
  encoding: m.file?.encoding ?? 'utf-8',
  delimiter: m.file?.delimiter ?? ',',
  mapping: m.mapping ? { added: m.mapping.added, missingRequired: m.mapping.missingRequired } : null,
});
