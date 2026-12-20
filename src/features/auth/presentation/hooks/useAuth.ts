import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useDeps } from '@/core/di/useDeps';
import type { LoginInput, SignupInput } from '../../domain/entities/User';
import { login as loginUc } from '../../domain/usecases/login';
import { signup as signupUc } from '../../domain/usecases/signup';
import { logout as logoutUc } from '../../domain/usecases/logout';
import { useAuthStore } from '../store/authStore';

export function useAuth() {
  const { authRepository } = useDeps();
  const qc = useQueryClient();
  const { user, status, setUser } = useAuthStore();

  const login = useCallback(async (input: LoginInput) => setUser(await loginUc(authRepository, input)), [authRepository, setUser]);
  const signup = useCallback(async (input: SignupInput) => setUser(await signupUc(authRepository, input)), [authRepository, setUser]);
  const logout = useCallback(async () => {
    try { await logoutUc(authRepository); } finally { setUser(null); qc.clear(); }
  }, [authRepository, qc, setUser]);

  return { user, status, login, signup, logout };
}
