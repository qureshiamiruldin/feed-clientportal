import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useDeps } from '@/core/di/useDeps';
import { useSelectionStore } from '@/core/state/selectionStore';
import { isRunActive, type FeedSummary, type NewFeedInput } from '../../domain/entities/Feed';

/** Query keys that hold one feed's results; refreshed when a run finishes. */
const RESULT_KEYS = ['feed-health', 'overview', 'products', 'rules-preview'];
export const refreshResults = (qc: QueryClient) => RESULT_KEYS.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));

export function useWorkspaces() {
  const { workspaceRepository } = useDeps();
  return useQuery({ queryKey: ['workspaces'], queryFn: () => workspaceRepository.listWorkspaces() });
}

export function useFeeds(workspaceId: string | null) {
  const { workspaceRepository } = useDeps();
  return useQuery({
    queryKey: ['feeds', workspaceId],
    queryFn: () => workspaceRepository.listFeeds(workspaceId!),
    enabled: !!workspaceId,
    // Poll while any feed is running so status and counts stay live.
    refetchInterval: (q) => (q.state.data?.some((f) => isRunActive(f.lastRun)) ? 2000 : false),
  });
}

/**
 * Keeps the selected workspace and feed valid: falls back to the first ones the user can see.
 * Returns the current workspace and feed objects.
 */
export function useSelection() {
  const { workspaceId, feedId, setWorkspace, setFeed, setReady } = useSelectionStore();
  const workspaces = useWorkspaces();
  const validWorkspace = workspaces.data?.find((w) => w.id === workspaceId) ?? workspaces.data?.[0] ?? null;
  const feeds = useFeeds(validWorkspace?.id ?? null);
  const validFeed = feeds.data?.find((f) => f.id === feedId) ?? feeds.data?.[0] ?? null;

  useEffect(() => {
    if (workspaces.data && (validWorkspace?.id ?? null) !== workspaceId) setWorkspace(validWorkspace?.id ?? null);
  }, [workspaces.data, validWorkspace, workspaceId, setWorkspace]);
  useEffect(() => {
    if (feeds.data && (validFeed?.id ?? null) !== feedId) setFeed(validFeed?.id ?? null);
  }, [feeds.data, validFeed, feedId, setFeed]);

  const settled = !!workspaces.data && (!validWorkspace || !!feeds.data) && (validFeed?.id ?? null) === feedId;
  useEffect(() => setReady(settled), [settled, setReady]);

  return { workspaces, feeds, workspace: validWorkspace, feed: validFeed };
}

/** Switching workspace drops every cached result so nothing from the old workspace shows. */
export function useSwitchWorkspace() {
  const qc = useQueryClient();
  const setWorkspace = useSelectionStore((s) => s.setWorkspace);
  return (id: string) => {
    setWorkspace(id);
    qc.removeQueries({ predicate: (q) => q.queryKey[0] !== 'workspaces' && q.queryKey[0] !== 'feeds' });
  };
}

/** When the current feed's run finishes, refresh the pages that show its results. */
export function useRunWatcher(feed: FeedSummary | null) {
  const qc = useQueryClient();
  const last = useRef<string | null>(null);
  const key = feed?.lastRun ? `${feed.id}:${feed.lastRun.id}:${feed.lastRun.status}` : null;
  useEffect(() => {
    if (last.current && key && last.current !== key && feed?.lastRun?.status === 'done') refreshResults(qc);
    last.current = key;
  }, [key, feed, qc]);
}

export function useCreateWorkspace() {
  const { workspaceRepository } = useDeps();
  const qc = useQueryClient();
  const switchTo = useSwitchWorkspace();
  return useMutation({
    mutationFn: (name: string) => workspaceRepository.createWorkspace(name),
    onSuccess: async (ws) => {
      await qc.invalidateQueries({ queryKey: ['workspaces'] });
      switchTo(ws.id);
    },
  });
}

export function useCreateFeed(workspaceId: string | null) {
  const { workspaceRepository } = useDeps();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: NewFeedInput) => workspaceRepository.createFeed(workspaceId!, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['feeds', workspaceId] }),
  });
}

export function useUploadSource() {
  const { workspaceRepository } = useDeps();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ feedId, file }: { feedId: string; file: File }) => workspaceRepository.uploadSource(feedId, file),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['feeds'] }),
  });
}

export function useStartRun() {
  const { workspaceRepository } = useDeps();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (feedId: string) => workspaceRepository.startRun(feedId),
    onSuccess: (_r, feedId) => {
      void qc.invalidateQueries({ queryKey: ['feeds'] });
      void qc.invalidateQueries({ queryKey: ['runs', feedId] });
    },
  });
}

export function useRuns(feedId: string | null) {
  const { workspaceRepository } = useDeps();
  return useQuery({
    queryKey: ['runs', feedId],
    queryFn: () => workspaceRepository.listRuns(feedId!),
    enabled: !!feedId,
    refetchInterval: (q) => (q.state.data?.some((r) => isRunActive(r)) ? 2000 : false),
  });
}

export function useDownloadXml() {
  const { workspaceRepository } = useDeps();
  return useMutation({ mutationFn: (feedId: string) => workspaceRepository.downloadXml(feedId) });
}

/** The feed's columns and which Google field each one is used as. */
export function useMapping(feedId: string | null) {
  const { workspaceRepository } = useDeps();
  return useQuery({ queryKey: ['mapping', feedId], queryFn: () => workspaceRepository.getMapping(feedId!), enabled: !!feedId });
}

/** Saves the mapping; the audit runs again, so the feed list and the rules' field list refresh. */
export function useSaveMapping(feedId: string | null) {
  const { workspaceRepository } = useDeps();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (map: Record<string, string>) => workspaceRepository.saveMapping(feedId!, map),
    onSuccess: ({ mapping }) => {
      qc.setQueryData(['mapping', feedId], mapping);
      void qc.invalidateQueries({ queryKey: ['feeds'] });
      void qc.invalidateQueries({ queryKey: ['feed', feedId] });
      void qc.invalidateQueries({ queryKey: ['rules-suggestions'] });
    },
  });
}
