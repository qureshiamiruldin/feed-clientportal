import { z } from 'zod';
import type { User } from '../../domain/entities/User';

export const UserModel = z.object({ id: z.string(), name: z.string(), email: z.string(), company: z.string() });
export type UserModel = z.infer<typeof UserModel>;
export const toUser = (m: UserModel): User => ({ id: m.id, name: m.name, email: m.email, company: m.company });

/** `GET /auth/me` → `{ user: User | null }` */
export const MeResponseModel = z.object({ user: UserModel.nullable() });
