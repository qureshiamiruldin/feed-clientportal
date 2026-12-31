import { z } from 'zod';
import type { Lookups, PreviewResult, Rule, RulesState, RuleVersion, SuggestionsResult } from '../../domain/entities/Rule';

/** Rules are validated by the backend; here only the outer shape is checked. */
const RuleModel = z.object({ name: z.string(), order: z.number(), actions: z.array(z.record(z.string(), z.unknown())) }).passthrough();
const LookupsModel = z.record(z.string(), z.record(z.string(), z.string()));

const VersionModel = z.object({
  version: z.number(), note: z.string().nullable(), publishedAt: z.string(), publishedBy: z.string().nullable(),
  ruleCount: z.number(), rules: z.array(RuleModel), lookups: LookupsModel,
});

export const RulesStateModel = z.object({
  draft: z.object({ rules: z.array(RuleModel), lookups: LookupsModel, updatedAt: z.string().nullable() }),
  published: VersionModel.nullable(),
  hasUnpublishedChanges: z.boolean(),
  canEdit: z.boolean(),
});
export const VersionsModel = z.array(VersionModel);
export const PublishModel = z.object({ version: VersionModel });

const Sample = z.object({ id: z.string(), changed: z.boolean(), changes: z.array(z.object({ field: z.string(), before: z.string(), after: z.string() })) });
export const PreviewModel = z.object({
  rules: z.array(z.object({ id: z.string().optional(), order: z.number(), name: z.string(), rows_changed: z.number(), error: z.string().optional(), warnings: z.array(z.string()) })),
  after: z.object({
    totals: z.object({ products: z.number(), with_errors: z.number(), warnings_only: z.number(), clean: z.number(), clean_share: z.number() }),
    findings: z.array(z.object({ id: z.string(), check: z.string(), field: z.string(), severity: z.enum(['error', 'warning']), rows: z.number() }).passthrough()),
  }),
  rowCount: z.number(),
  focus: z.object({ ruleId: z.string(), rowsChanged: z.number(), warnings: z.array(z.string()), samples: z.array(Sample), lookup: Sample.nullable() }).nullable(),
});

export const SuggestionsModel = z.object({
  suggestions: z.array(
    z.object({
      id: z.string(), checkId: z.string(), check: z.string(), field: z.string(), severity: z.enum(['error', 'warning']),
      title: z.string(), why: z.string(), confidence: z.enum(['high', 'medium']),
      rule: z.object({ name: z.string(), condition: z.unknown(), actions: z.array(z.record(z.unknown())) }).passthrough(),
      lookups: z.record(z.record(z.string())),
      failing: z.number(), fixes: z.number(),
      samples: z.array(z.object({ id: z.string(), field: z.string(), before: z.string(), after: z.string() })),
    }),
  ),
  unsolved: z.array(z.object({ checkId: z.string(), check: z.string(), field: z.string(), failing: z.number() })),
});
export const toSuggestions = (m: z.infer<typeof SuggestionsModel>): SuggestionsResult => m as SuggestionsResult;

const asRules = (r: unknown[]) => r as Rule[];
const asLookups = (l: unknown) => l as Lookups;
const toVersion = (v: z.infer<typeof VersionModel>): RuleVersion => ({ ...v, rules: asRules(v.rules), lookups: asLookups(v.lookups) });

export const toRulesState = (m: z.infer<typeof RulesStateModel>): RulesState => ({
  draft: { rules: asRules(m.draft.rules), lookups: asLookups(m.draft.lookups), updatedAt: m.draft.updatedAt },
  published: m.published ? toVersion(m.published) : null,
  hasUnpublishedChanges: m.hasUnpublishedChanges,
  canEdit: m.canEdit,
});
export const toVersions = (m: z.infer<typeof VersionsModel>) => m.map(toVersion);
export const toPublish = (m: z.infer<typeof PublishModel>) => ({ version: toVersion(m.version) });
export const toPreview = (m: z.infer<typeof PreviewModel>): PreviewResult => m as PreviewResult;
