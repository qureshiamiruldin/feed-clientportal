import { request } from '@/core/api/httpClient';
import type { NewFeedInput } from '../../domain/entities/Feed';

const enc = encodeURIComponent;

export const workspaceRemote = {
  listWorkspaces: (): Promise<unknown> => request('/workspaces'),
  createWorkspace: (name: string): Promise<unknown> => request('/workspaces', { method: 'POST', body: { name } }),
  listFeeds: (wid: string): Promise<unknown> => request(`/workspaces/${enc(wid)}/feeds`),
  createFeed: (wid: string, input: NewFeedInput): Promise<unknown> => request(`/workspaces/${enc(wid)}/feeds`, { method: 'POST', body: input }),
  getFeed: (fid: string): Promise<unknown> => request(`/feeds/${enc(fid)}`),
  uploadSource: (fid: string, file: File): Promise<unknown> =>
    request(`/feeds/${enc(fid)}/source?filename=${enc(file.name)}`, {
      method: 'PUT',
      raw: file,
      contentType: /\.tsv$/i.test(file.name) ? 'text/tab-separated-values' : 'text/csv',
    }),
  getMapping: (fid: string): Promise<unknown> => request(`/feeds/${enc(fid)}/mapping`),
  saveMapping: (fid: string, map: Record<string, string>): Promise<unknown> => request(`/feeds/${enc(fid)}/mapping`, { method: 'PUT', body: { map } }),
  startRun: (fid: string): Promise<unknown> => request(`/feeds/${enc(fid)}/runs`, { method: 'POST', body: {} }),
  listRuns: (fid: string): Promise<unknown> => request(`/feeds/${enc(fid)}/runs`),
  downloadXml: (fid: string): Promise<unknown> => request(`/feeds/${enc(fid)}/export.xml`, { responseType: 'blob' }),
};
export type WorkspaceDataSource = typeof workspaceRemote;
