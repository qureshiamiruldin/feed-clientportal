import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Which workspace and feed the user is looking at. Remembered across visits. */
interface SelectionState {
  workspaceId: string | null;
  feedId: string | null;
  /** True once the workspace and feed lists have loaded and the selection is settled (not persisted). */
  ready: boolean;
  setWorkspace: (id: string | null) => void;
  setFeed: (id: string | null) => void;
  setReady: (ready: boolean) => void;
}

export const useSelectionStore = create<SelectionState>()(
  persist(
    (set) => ({
      workspaceId: null,
      feedId: null,
      ready: false,
      setWorkspace: (workspaceId) => set((s) => (s.workspaceId === workspaceId ? s : { workspaceId, feedId: null })),
      setFeed: (feedId) => set({ feedId }),
      setReady: (ready) => set((s) => (s.ready === ready ? s : { ready })),
    }),
    { name: 'selection', partialize: (s) => ({ workspaceId: s.workspaceId, feedId: s.feedId }) },
  ),
);

/** The feed every feed page reads (null until feeds have loaded, or when the workspace has none). */
export const useCurrentFeedId = () => useSelectionStore((s) => s.feedId);

/** feedId to load, and noFeed when the lists have loaded and there is nothing to show. */
export function useFeedScope() {
  const feedId = useSelectionStore((s) => s.feedId);
  const ready = useSelectionStore((s) => s.ready);
  return { feedId, noFeed: ready && !feedId };
}
