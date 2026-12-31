import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useDeps } from '@/core/di/useDeps';
import type { PreviewRequest, RuleSet, RulesState } from '../../domain/entities/Rule';

export function useRules(feedId: string | null) {
  const { rulesRepository } = useDeps();
  return useQuery({ queryKey: ['rules', feedId], queryFn: () => rulesRepository.get(feedId!), enabled: !!feedId, staleTime: Infinity });
}

/** The feed's detected columns and edit rights (for field suggestions). */
export function useFeedInfo(feedId: string | null) {
  const { workspaceRepository } = useDeps();
  return useQuery({ queryKey: ['feed', feedId], queryFn: () => workspaceRepository.getFeed(feedId!), enabled: !!feedId });
}

export function useDebounced<T>(value: T, ms = 400): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Live preview of the rules being edited; keeps the last result on screen while the next one loads. */
export function usePreview(feedId: string | null, req: PreviewRequest | null) {
  const { rulesRepository } = useDeps();
  const debounced = useDebounced(req ? JSON.stringify(req) : null);
  return useQuery({
    queryKey: ['rules-preview', feedId, debounced],
    queryFn: () => rulesRepository.preview(feedId!, JSON.parse(debounced!) as PreviewRequest),
    enabled: !!feedId && !!debounced,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: false,
  });
}

function useRulesMutation<A>(feedId: string | null, fn: (a: A) => Promise<RulesState>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (state) => {
      qc.setQueryData(['rules', feedId], state);
      void qc.invalidateQueries({ queryKey: ['rule-versions', feedId] });
    },
  });
}

export function useSaveDraft(feedId: string | null) {
  const { rulesRepository } = useDeps();
  return useRulesMutation(feedId, (set: RuleSet) => rulesRepository.saveDraft(feedId!, set));
}
export function useDiscardDraft(feedId: string | null) {
  const { rulesRepository } = useDeps();
  return useRulesMutation(feedId, () => rulesRepository.discardDraft(feedId!));
}
export function useRestoreVersion(feedId: string | null) {
  const { rulesRepository } = useDeps();
  return useRulesMutation(feedId, (version: number) => rulesRepository.restore(feedId!, version));
}

export function usePublish(feedId: string | null) {
  const { rulesRepository } = useDeps();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (note: string) => rulesRepository.publish(feedId!, note),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['rules', feedId] });
      void qc.invalidateQueries({ queryKey: ['rule-versions', feedId] });
      void qc.invalidateQueries({ queryKey: ['feeds'] });
      void qc.invalidateQueries({ queryKey: ['runs', feedId] });
    },
  });
}

export function useVersions(feedId: string | null, enabled: boolean) {
  const { rulesRepository } = useDeps();
  return useQuery({ queryKey: ['rule-versions', feedId], queryFn: () => rulesRepository.versions(feedId!), enabled: !!feedId && enabled });
}

/** Rules proposed from the audit, worked out after the rules on screen (saved or not). */
export function useSuggestions(feedId: string | null, set: RuleSet | null, enabled: boolean) {
  const { rulesRepository } = useDeps();
  const debounced = useDebounced(set ? JSON.stringify({ rules: set.rules, lookups: set.lookups }) : null, 700);
  return useQuery({
    queryKey: ['rules-suggestions', feedId, debounced],
    queryFn: () => rulesRepository.suggestions(feedId!, JSON.parse(debounced!) as RuleSet),
    enabled: enabled && !!feedId && !!debounced,
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    retry: false,
  });
}
