import { request } from '@/core/api/httpClient';
import type { PreviewRequest, RuleSet } from '../../domain/entities/Rule';

const base = (fid: string) => `/feeds/${encodeURIComponent(fid)}/rules`;

export const rulesRemote = {
  get: (fid: string): Promise<unknown> => request(base(fid)),
  saveDraft: (fid: string, set: RuleSet): Promise<unknown> => request(`${base(fid)}/draft`, { method: 'PUT', body: set }),
  discardDraft: (fid: string): Promise<unknown> => request(`${base(fid)}/draft/discard`, { method: 'POST', body: {} }),
  preview: (fid: string, req: PreviewRequest): Promise<unknown> => request(`${base(fid)}/preview`, { method: 'POST', body: req }),
  suggestions: (fid: string, set: RuleSet): Promise<unknown> => request(`${base(fid)}/suggestions`, { method: 'POST', body: set }),
  publish: (fid: string, note: string): Promise<unknown> => request(`${base(fid)}/publish`, { method: 'POST', body: note ? { note } : {} }),
  versions: (fid: string): Promise<unknown> => request(`${base(fid)}/versions`),
  restore: (fid: string, version: number): Promise<unknown> => request(`${base(fid)}/versions/${version}/restore`, { method: 'POST', body: {} }),
};
export type RulesDataSource = typeof rulesRemote;
