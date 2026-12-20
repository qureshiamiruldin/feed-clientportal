import type { FeedSummary, NewFeedInput, Run, UploadResult, Workspace } from '../entities/Feed';

export interface WorkspaceRepository {
  listWorkspaces(): Promise<Workspace[]>;
  createWorkspace(name: string): Promise<Workspace>;
  listFeeds(workspaceId: string): Promise<FeedSummary[]>;
  createFeed(workspaceId: string, input: NewFeedInput): Promise<FeedSummary>;
  getFeed(feedId: string): Promise<FeedSummary>;
  /** Uploads a CSV/TSV file as the feed's new source; a background run starts. */
  uploadSource(feedId: string, file: File): Promise<UploadResult>;
  startRun(feedId: string): Promise<Run>;
  listRuns(feedId: string): Promise<Run[]>;
  /** Google Shopping XML of the latest run. */
  downloadXml(feedId: string): Promise<Blob>;
}
