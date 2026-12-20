import type { LoginInput, SignupInput, User } from '../entities/User';

export interface AuthRepository {
  login(input: LoginInput): Promise<User>;
  signup(input: SignupInput): Promise<User>;
  logout(): Promise<void>;
  /** Current session's user, or null when logged out. */
  me(): Promise<User | null>;
}
