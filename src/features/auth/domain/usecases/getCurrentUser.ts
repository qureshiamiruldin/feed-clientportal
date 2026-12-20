import type { AuthRepository } from '../repositories/AuthRepository';
export const getCurrentUser = (repo: AuthRepository) => repo.me();
