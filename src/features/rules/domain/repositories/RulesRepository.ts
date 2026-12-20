import type { PreviewRequest, PreviewResult, RuleSet, RulesState, RuleVersion } from '../entities/Rule';

export interface RulesRepository {
  get(feedId: string): Promise<RulesState>;
  saveDraft(feedId: string, set: RuleSet): Promise<RulesState>;
  discardDraft(feedId: string): Promise<RulesState>;
  preview(feedId: string, req: PreviewRequest): Promise<PreviewResult>;
  /** Publishes the saved draft as the next version; a run starts. */
  publish(feedId: string, note: string): Promise<{ version: RuleVersion }>;
  versions(feedId: string): Promise<RuleVersion[]>;
  /** Copies an old version into the draft. */
  restore(feedId: string, version: number): Promise<RulesState>;
}
