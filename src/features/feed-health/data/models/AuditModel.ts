import { z } from 'zod';
import type { AuditSnapshot, FeedHealth } from '../../domain/entities/FeedHealth';

const TotalsModel = z.object({
  products: z.number(),
  with_errors: z.number(),
  warnings_only: z.number(),
  clean: z.number(),
  clean_share: z.number(),
});

const FindingModel = z.object({
  id: z.string(),
  check: z.string(),
  field: z.string(),
  severity: z.enum(['error', 'warning']),
  rows: z.number(),
  share: z.number(),
  samples: z.array(z.object({ id: z.string(), value: z.string() })),
});

const SnapshotModel = z.object({ totals: TotalsModel, findings: z.array(FindingModel) });

export const AuditModel = z.object({
  feed_id: z.string(),
  generated_at: z.string(),
  before_rules: SnapshotModel,
  after_rules: SnapshotModel,
  rules_applied: z.array(z.object({ order: z.number(), name: z.string(), rows_changed: z.number() })),
  source_file: z.object({ filename: z.string().nullable(), rows: z.number(), uploaded_at: z.string() }).nullish(),
  newer_run: z.object({ status: z.string(), error: z.string().nullable() }).nullish(),
});
export type AuditModel = z.infer<typeof AuditModel>;

const snapshot = (s: z.infer<typeof SnapshotModel>): AuditSnapshot => ({
  totals: {
    products: s.totals.products,
    withErrors: s.totals.with_errors,
    warningsOnly: s.totals.warnings_only,
    clean: s.totals.clean,
    cleanShare: s.totals.clean_share,
  },
  findings: s.findings.map((f) => ({ ...f, samples: f.samples.map((x) => ({ ...x })) })),
});

export const toFeedHealth = (m: AuditModel): FeedHealth => ({
  feedId: m.feed_id,
  generatedAt: m.generated_at,
  before: snapshot(m.before_rules),
  after: snapshot(m.after_rules),
  rulesApplied: m.rules_applied.map((r) => ({ order: r.order, name: r.name, rowsChanged: r.rows_changed })),
  source: m.source_file ? { filename: m.source_file.filename, rows: m.source_file.rows, uploadedAt: m.source_file.uploaded_at } : null,
  newerRun: m.newer_run ?? null,
});
