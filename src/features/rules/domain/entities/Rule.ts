/** Rule format: the same contract the backend engine runs (FRONTEND_SPEC section 5). */
export type Op =
  | 'is_empty' | 'is_not_empty' | 'equals' | 'not_equals' | 'contains' | 'not_contains'
  | 'starts_with' | 'ends_with' | 'matches_regex' | 'not_matches_regex' | 'in_list' | 'not_in_list'
  | 'longer_than' | 'shorter_than' | 'greater_than' | 'less_than' | 'is_duplicate' | 'differs_from';

export interface Leaf { field: string; op: Op; value?: string | number | string[]; other?: string; ignore_case?: boolean }
export type Condition = { all: Condition[] } | { any: Condition[] } | { not: Condition } | Leaf;

export type Action = { type: string; target?: string; [key: string]: unknown };

export interface Rule {
  id?: string;
  name: string;
  order: number;
  status?: 'draft' | 'published' | 'disabled';
  condition: Condition | null;
  actions: Action[];
  expected_count?: number;
}

export type Lookups = Record<string, Record<string, string>>;
export interface RuleSet { rules: Rule[]; lookups: Lookups }

export interface RuleVersion { version: number; note: string | null; publishedAt: string; publishedBy: string | null; ruleCount: number; rules: Rule[]; lookups: Lookups }

export interface RulesState {
  draft: RuleSet & { updatedAt: string | null };
  published: RuleVersion | null;
  hasUnpublishedChanges: boolean;
  canEdit: boolean;
}

export interface FieldChange { field: string; before: string; after: string }
export interface SampleRow { id: string; changed: boolean; changes: FieldChange[] }
export interface RuleReport { id?: string; order: number; name: string; rows_changed: number; error?: string; warnings: string[] }
export interface PreviewTotals { products: number; with_errors: number; warnings_only: number; clean: number; clean_share: number }
export interface PreviewResult {
  rules: RuleReport[];
  after: { totals: PreviewTotals; findings: { id: string; check: string; field: string; severity: 'error' | 'warning'; rows: number }[] };
  rowCount: number;
  focus: null | { ruleId: string; rowsChanged: number; warnings: string[]; samples: SampleRow[]; lookup: SampleRow | null };
}
/** A rule proposed from the audit, already checked to fix products and break none. */
export interface Suggestion {
  id: string;
  checkId: string;
  check: string;
  field: string;
  severity: 'error' | 'warning';
  title: string;
  why: string;
  confidence: 'high' | 'medium';
  rule: Omit<Rule, 'id' | 'order' | 'status'>;
  lookups: Lookups;
  failing: number;
  fixes: number;
  samples: { id: string; field: string; before: string; after: string }[];
}
export interface SuggestionsResult {
  suggestions: Suggestion[];
  unsolved: { checkId: string; check: string; field: string; failing: number }[];
}

export interface PreviewRequest extends RuleSet { focusRuleId?: string; lookupId?: string; onlyChanged?: boolean }

export const OPS: { op: Op; label: string; value: 'none' | 'text' | 'number' | 'list' | 'field' }[] = [
  { op: 'is_empty', label: 'is empty', value: 'none' },
  { op: 'is_not_empty', label: 'is not empty', value: 'none' },
  { op: 'equals', label: 'equals', value: 'text' },
  { op: 'not_equals', label: 'does not equal', value: 'text' },
  { op: 'contains', label: 'contains', value: 'text' },
  { op: 'not_contains', label: 'does not contain', value: 'text' },
  { op: 'starts_with', label: 'starts with', value: 'text' },
  { op: 'ends_with', label: 'ends with', value: 'text' },
  { op: 'matches_regex', label: 'matches pattern', value: 'text' },
  { op: 'not_matches_regex', label: 'does not match pattern', value: 'text' },
  { op: 'in_list', label: 'is one of', value: 'list' },
  { op: 'not_in_list', label: 'is not one of', value: 'list' },
  { op: 'longer_than', label: 'is longer than', value: 'number' },
  { op: 'shorter_than', label: 'is shorter than', value: 'number' },
  { op: 'greater_than', label: 'is greater than', value: 'number' },
  { op: 'less_than', label: 'is less than', value: 'number' },
  { op: 'is_duplicate', label: 'is a duplicate', value: 'none' },
  { op: 'differs_from', label: 'differs from field', value: 'field' },
];

/** Action types with their editable string fields (others are edited as JSON). */
export const ACTIONS: { type: string; label: string; fields: { key: string; label: string; kind?: 'field' | 'bool' | 'case' }[] }[] = [
  { type: 'set_value', label: 'Set value', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'value', label: 'Value' }] },
  { type: 'copy_field', label: 'Copy from field', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'source', label: 'From', kind: 'field' }] },
  { type: 'replace_text', label: 'Replace text', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'find', label: 'Find' }, { key: 'with', label: 'Replace with' }, { key: 'regex', label: 'Pattern', kind: 'bool' }] },
  { type: 'add_start', label: 'Add to start', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'text', label: 'Text' }] },
  { type: 'add_end', label: 'Add to end', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'text', label: 'Text' }] },
  { type: 'remove_text', label: 'Remove text', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'find', label: 'Text' }] },
  { type: 'tidy', label: 'Tidy spaces', fields: [{ key: 'target', label: 'Field', kind: 'field' }] },
  { type: 'change_case', label: 'Change case', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'mode', label: 'Case', kind: 'case' }] },
  { type: 'extract', label: 'Extract with pattern', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'source', label: 'From', kind: 'field' }, { key: 'pattern', label: 'Pattern' }, { key: 'default', label: 'Default' }] },
  { type: 'lookup', label: 'Look up in table', fields: [{ key: 'target', label: 'Field', kind: 'field' }, { key: 'source', label: 'From', kind: 'field' }, { key: 'table', label: 'Table' }, { key: 'default', label: 'Default' }] },
  { type: 'exclude_row', label: 'Exclude product', fields: [] },
  { type: 'drop_field', label: 'Remove field', fields: [{ key: 'target', label: 'Field', kind: 'field' }] },
];

export const isLeaf = (c: Condition): c is Leaf => 'field' in c;

/** True when the condition fits the simple builder: Always, one row, or one flat ALL/ANY group of rows. */
export function isSimpleCondition(c: Condition | null): boolean {
  if (!c) return true;
  if (isLeaf(c)) return true;
  if ('all' in c) return c.all.every(isLeaf);
  if ('any' in c) return c.any.every(isLeaf);
  return false;
}

export const newRuleId = () => `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
