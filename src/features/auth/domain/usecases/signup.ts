import type { SignupInput } from '../entities/User';
import type { AuthRepository } from '../repositories/AuthRepository';
export const signup = (repo: AuthRepository, input: SignupInput) =>
  repo.signup({ ...input, name: input.name.trim(), company: input.company.trim(), email: input.email.trim().toLowerCase() });
