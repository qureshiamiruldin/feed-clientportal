import { env } from '@/core/config/env';
import type { AuthRepository } from '@/features/auth/domain/repositories/AuthRepository';
import type { FeedRepository } from '@/features/feed-health/domain/repositories/FeedRepository';
import type { WorkspaceRepository } from '@/features/feeds/domain/repositories/WorkspaceRepository';
import type { RulesRepository } from '@/features/rules/domain/repositories/RulesRepository';
import type { ProductRepository } from '@/features/products/domain/repositories/ProductRepository';
import { AuthRepositoryImpl } from '@/features/auth/data/repositories/AuthRepositoryImpl';
import { authMock } from '@/features/auth/data/datasources/authMock';
import { authRemote } from '@/features/auth/data/datasources/authRemote';
import { FeedRepositoryImpl } from '@/features/feed-health/data/repositories/FeedRepositoryImpl';
import { feedMock } from '@/features/feed-health/data/datasources/feedMock';
import { feedRemote } from '@/features/feed-health/data/datasources/feedRemote';
import { ProductRepositoryImpl } from '@/features/products/data/repositories/ProductRepositoryImpl';
import { productMock } from '@/features/products/data/datasources/productMock';
import { productRemote } from '@/features/products/data/datasources/productRemote';
import { WorkspaceRepositoryImpl } from '@/features/feeds/data/repositories/WorkspaceRepositoryImpl';
import { workspaceMock } from '@/features/feeds/data/datasources/workspaceMock';
import { workspaceRemote } from '@/features/feeds/data/datasources/workspaceRemote';
import { RulesRepositoryImpl } from '@/features/rules/data/repositories/RulesRepositoryImpl';
import { rulesMock } from '@/features/rules/data/datasources/rulesMock';
import { rulesRemote } from '@/features/rules/data/datasources/rulesRemote';

export interface Dependencies {
  authRepository: AuthRepository;
  feedRepository: FeedRepository;
  productRepository: ProductRepository;
  workspaceRepository: WorkspaceRepository;
  rulesRepository: RulesRepository;
}

/** The only place that decides mock vs remote (VITE_USE_MOCKS). */
export function createContainer(useMocks = env.useMocks): Dependencies {
  return {
    authRepository: new AuthRepositoryImpl(useMocks ? authMock : authRemote),
    feedRepository: new FeedRepositoryImpl(useMocks ? feedMock : feedRemote),
    productRepository: new ProductRepositoryImpl(useMocks ? productMock : productRemote),
    workspaceRepository: new WorkspaceRepositoryImpl(useMocks ? workspaceMock : workspaceRemote),
    rulesRepository: new RulesRepositoryImpl(useMocks ? rulesMock : rulesRemote),
  };
}
