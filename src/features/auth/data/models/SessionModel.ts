import { z } from 'zod';
import { UserModel } from './UserModel';

/** `POST /auth/login | /auth/signup | /auth/refresh` → `{ user, session }`. */
export const SessionResponseModel = z.object({
  user: UserModel,
  session: z.object({
    accessToken: z.string(),
    tokenType: z.literal('Bearer'),
    expiresIn: z.number(),
    refreshToken: z.string(),
  }),
});
