import { mockDelay } from '@/core/api/mockDelay';
import { AppError } from '@/core/errors/AppError';
import type { LoginInput, SignupInput } from '../../domain/entities/User';
import type { AuthDataSource } from './authRemote';

interface StoredUser { id: string; name: string; email: string; company: string; password: string }

const USERS_KEY = 'rc_users';
const SESSION_KEY = 'rc_session';
export const DEMO_USER: StoredUser = { id: 'u_demo', name: 'Demo User', email: 'demo@rulecraft.app', company: 'Lenora Diamonds', password: 'Demo1234!' };

const readUsers = (): StoredUser[] => {
  try {
    const list = JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as StoredUser[];
    return list.some((u) => u.email === DEMO_USER.email) ? list : [DEMO_USER, ...list];
  } catch {
    return [DEMO_USER];
  }
};
const writeUsers = (u: StoredUser[]) => localStorage.setItem(USERS_KEY, JSON.stringify(u));
const publicUser = (u: StoredUser) => ({ id: u.id, name: u.name, email: u.email, company: u.company });
const clearSession = () => { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY); };
const setSession = (id: string, remember: boolean) => {
  clearSession();
  (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, id);
};
const sessionId = () => localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);

/** Mock auth: users in localStorage (demo user seeded), session in local/sessionStorage. */
export const authMock: AuthDataSource = {
  async login({ email, password, remember }: LoginInput) {
    await mockDelay();
    const user = readUsers().find((u) => u.email === email && u.password === password);
    if (!user) throw new AppError('unauthorized', 'Incorrect email or password.', 401);
    setSession(user.id, remember);
    return publicUser(user);
  },
  async signup({ name, email, company, password }: SignupInput) {
    await mockDelay();
    const users = readUsers();
    if (users.some((u) => u.email === email)) throw new AppError('conflict', 'An account with this email already exists.', 409);
    const user: StoredUser = { id: `u_${Date.now().toString(36)}`, name, email, company, password };
    writeUsers([...users, user]);
    setSession(user.id, false);
    return publicUser(user);
  },
  async logout() {
    await mockDelay(100, 200);
    clearSession();
    return null;
  },
  async me() {
    await mockDelay(200, 400);
    const id = sessionId();
    const user = id ? readUsers().find((u) => u.id === id) : undefined;
    return { user: user ? publicUser(user) : null };
  },
};
