import { useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { setUnauthorizedHandler } from '@/core/api/httpClient';
import { useDeps } from '@/core/di/useDeps';
import { FullPageSpinner } from '@/core/ui/Spinner';
import { getCurrentUser } from '../../domain/usecases/getCurrentUser';
import { useAuthStore } from '../store/authStore';

/** Calls auth.me() on start (full-page spinner until it answers) and handles 401s from the API. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { authRepository } = useDeps();
  const { status, setUser } = useAuthStore();
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    let active = true;
    getCurrentUser(authRepository)
      .then((u) => active && setUser(u))
      .catch(() => active && setUser(null));
    return () => { active = false; };
  }, [authRepository, setUser]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      qc.clear();
      const next = window.location.pathname + window.location.search;
      navigate(`/login?next=${encodeURIComponent(next)}`, { replace: true });
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate, qc, setUser]);

  if (status === 'loading') return <FullPageSpinner />;
  return <>{children}</>;
}
