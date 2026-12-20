import type { AuthRepository } from '../repositories/AuthRepository';
export const logout = (repo: AuthRepository) => repo.logout();
