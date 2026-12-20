import type { LoginInput } from '../entities/User';
import type { AuthRepository } from '../repositories/AuthRepository';
export const login = (repo: AuthRepository, input: LoginInput) => repo.login({ ...input, email: input.email.trim().toLowerCase() });
