import type { PreviewRequest, PreviewResult, RuleSet, RulesState, RuleVersion, SuggestionsResult } from '../entities/Rule';

export interface RulesRepository {
  get(feedId: string): Promise<RulesState>;
  saveDraft(feedId: string, set: RuleSet): Promise<RulesState>;
  discardDraft(feedId: string): Promise<RulesState>;
  preview(feedId: string, req: PreviewRequest): Promise<PreviewResult>;
  /** Rules proposed from the audit, worked out after the given rules. */
  suggestions(feedId: string, set: RuleSet): Promise<SuggestionsResult>;
  /** Publishes the saved draft as the next version; a run starts. */
  publish(feedId: string, note: string): Promise<{ version: RuleVersion }>;
  versions(feedId: string): Promise<RuleVersion[]>;
  /** Copies an old version into the draft. */
  restore(feedId: string, version: number): Promise<RulesState>;
}
