import { AppError } from '@/core/errors/AppError';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import { MeResponseModel, toUser, UserModel } from '../models/UserModel';
import type { AuthDataSource } from '../datasources/authRemote';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly ds: AuthDataSource) {}

  login: AuthRepository['login'] = async (input) => toUser(UserModel.parse(await this.ds.login(input)));
  signup: AuthRepository['signup'] = async (input) => toUser(UserModel.parse(await this.ds.signup(input)));
  logout = async () => { await this.ds.logout(); };
  me = async () => {
    try {
      const { user } = MeResponseModel.parse(await this.ds.me());
      return user ? toUser(user) : null;
    } catch (e) {
      if (e instanceof AppError && e.kind === 'unauthorized') return null;
      throw e;
    }
  };
}
