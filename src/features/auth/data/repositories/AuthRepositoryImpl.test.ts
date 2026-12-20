import { authMock } from '../datasources/authMock';
import { AuthRepositoryImpl } from './AuthRepositoryImpl';

describe('AuthRepositoryImpl (mock)', () => {
  const repo = new AuthRepositoryImpl(authMock);

  it('logs in the seeded demo user and keeps the session', async () => {
    expect(await repo.me()).toBeNull();
    const u = await repo.login({ email: 'demo@rulecraft.app', password: 'Demo1234!', remember: true });
    expect(u.email).toBe('demo@rulecraft.app');
    expect((await repo.me())?.id).toBe(u.id);
    await repo.logout();
    expect(await repo.me()).toBeNull();
  });

  it('rejects bad credentials and duplicate signups', async () => {
    await expect(repo.login({ email: 'demo@rulecraft.app', password: 'x', remember: false })).rejects.toMatchObject({ kind: 'unauthorized' });
    await expect(repo.signup({ name: 'A', email: 'demo@rulecraft.app', company: 'B', password: 'Abcdefg1' })).rejects.toMatchObject({ kind: 'conflict' });
  });
});
