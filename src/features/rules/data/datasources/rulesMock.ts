import { mockDelay } from '@/core/api/mockDelay';
import { AppError } from '@/core/errors/AppError';
import type { Lookups, PreviewRequest, Rule, RuleSet, RuleVersion } from '../../domain/entities/Rule';
import type { RulesDataSource } from './rulesRemote';

/** Mock mode: a few Lenora rules, in-memory draft and versions. Preview returns fixed counts (no engine in the browser). */
const RULES: Rule[] = [
  { id: 'r_lenora_01', order: 1, name: 'Metal label', status: 'published', condition: { field: 'material', op: 'is_not_empty' }, actions: [{ type: 'lookup', table: 'metal_labels', source: 'material', target: 'metal_label', default: '' }] },
  { id: 'r_lenora_04', order: 2, name: 'Spelling in title', status: 'published', condition: { field: 'title', op: 'contains', value: 'engagment' }, actions: [{ type: 'replace_text', target: 'title', find: 'Engagment', with: 'Engagement' }] },
  { id: 'r_lenora_05', order: 3, name: 'Tidy titles', status: 'published', condition: null, actions: [{ type: 'tidy', target: 'title' }] },
];
const LOOKUPS: Lookups = { metal_labels: { '18k white gold': 'White Gold', platinum: 'Platinum' } };
const now = '2026-12-13T06:00:00Z';
const clone = <T,>(v: T): T => structuredClone(v);
const state = {
  draft: { rules: clone(RULES), lookups: clone(LOOKUPS), updatedAt: null as string | null },
  versions: [{ version: 1, note: 'First version', publishedAt: now, publishedBy: 'Demo User', ruleCount: RULES.length, rules: clone(RULES), lookups: clone(LOOKUPS) }] as RuleVersion[],
};
const view = () => {
  const published = state.versions[state.versions.length - 1] ?? null;
  return clone({
    draft: state.draft,
    published,
    hasUnpublishedChanges: !published || JSON.stringify([state.draft.rules, state.draft.lookups]) !== JSON.stringify([published.rules, published.lookups]),
    canEdit: true,
  });
};
const check = (fid: string) => { if (fid !== 'feed_lenora_gs_uk') throw new AppError('notFound', 'Feed not found.'); };

export const rulesMock: RulesDataSource = {
  async get(fid) { await mockDelay(100, 200); check(fid); return view(); },
  async saveDraft(fid, set: RuleSet) { await mockDelay(); check(fid); state.draft = { ...clone(set), updatedAt: new Date().toISOString() }; return view(); },
  async discardDraft(fid) { await mockDelay(); check(fid); const p = state.versions[state.versions.length - 1]!; state.draft = { rules: clone(p.rules), lookups: clone(p.lookups), updatedAt: null }; return view(); },
  async preview(fid, req: PreviewRequest) {
    await mockDelay(150, 300); check(fid);
    const on = req.rules.filter((r) => r.status !== 'disabled');
    const focus = req.focusRuleId ? on.find((r) => r.id === req.focusRuleId) : undefined;
    return {
      rules: on.map((r, i) => ({ id: r.id, order: r.order, name: r.name, rows_changed: (i * 37 + 12) % 400, warnings: [] })),
      after: { totals: { products: 1794, with_errors: 0, warnings_only: 181, clean: 1613, clean_share: 89.9 }, findings: [] },
      rowCount: 1794,
      focus: focus ? { ruleId: focus.id!, rowsChanged: 12, warnings: [], lookup: null, samples: [{ id: 'LD-1001', changed: true, changes: [{ field: 'title', before: 'Engagment Ring  Platinum', after: 'Engagement Ring Platinum' }] }] } : null,
    };
  },
  async suggestions(fid, set: RuleSet) {
    await mockDelay(200, 400); check(fid);
    const has = (name: string) => set.rules.some((r) => r.name === name);
    const all = [
      {
        id: 'mock_unit', checkId: 'chk_7', check: 'shipping_weight has no unit', field: 'shipping_weight', severity: 'error' as const,
        title: 'Add "g" to shipping_weight', why: 'No product shows a unit, so grams are assumed. Check this is right.', confidence: 'medium' as const,
        rule: { name: 'Unit for shipping_weight', condition: { field: 'shipping_weight', op: 'matches_regex' as const, value: '^\\d+(\\.\\d+)?$' }, actions: [{ type: 'add_end', target: 'shipping_weight', text: ' g' }] },
        lookups: {}, failing: 1609, fixes: 1609, samples: [{ id: 'SHETR0012_W', field: 'shipping_weight', before: '3.75', after: '3.75 g' }],
      },
      {
        id: 'mock_typo', checkId: 'chk_11', check: "title contains 'Engagment'", field: 'title', severity: 'error' as const,
        title: 'Correct "engagment" to "Engagement" in title', why: '"Engagement" is used 252 times in this feed, so "engagment" looks like a typo.', confidence: 'high' as const,
        rule: { name: 'Spelling in title', condition: { field: 'title', op: 'contains' as const, value: 'engagment' }, actions: [{ type: 'replace_text', target: 'title', find: 'engagment', with: 'Engagement' }] },
        lookups: {}, failing: 248, fixes: 248, samples: [{ id: 'SRGHAL0107_W', field: 'title', before: 'Halo Engagment Ring in 9K White Gold', after: 'Halo Engagement Ring in 9K White Gold' }],
      },
    ];
    return {
      suggestions: all.filter((x) => !has(x.rule.name)),
      unsolved: [{ checkId: 'chk_8', check: 'google_product_category is empty', field: 'google_product_category', failing: 181 }],
    };
  },
  async publish(fid, note) {
    await mockDelay(); check(fid);
    const v: RuleVersion = { version: state.versions.length + 1, note: note || null, publishedAt: new Date().toISOString(), publishedBy: 'Demo User', ruleCount: state.draft.rules.length, rules: clone(state.draft.rules), lookups: clone(state.draft.lookups) };
    state.versions.push(v);
    return { version: clone(v) };
  },
  async versions(fid) { await mockDelay(100, 200); check(fid); return clone([...state.versions].reverse()); },
  async restore(fid, version) {
    await mockDelay(); check(fid);
    const v = state.versions.find((x) => x.version === version);
    if (!v) throw new AppError('notFound', 'Version not found.');
    state.draft = { rules: clone(v.rules), lookups: clone(v.lookups), updatedAt: new Date().toISOString() };
    return view();
  },
};
