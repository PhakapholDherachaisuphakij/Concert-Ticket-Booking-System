import { ApiError, apiRequest } from '@/api/client';
import type { LoginInput, PublicUser, RegisterInput, User } from '@/types/user.type';

const USERS_ENDPOINT = '/users';

function toPublicUser(user: User): PublicUser {
  const { password: _password, ...publicUser } = user;
  return publicUser;
}

export const authApi = {
  async login({ username, password }: LoginInput): Promise<PublicUser> {
    const trimmedUsername = username.trim();
    const users = await apiRequest<User[]>(USERS_ENDPOINT, {
      method: 'GET',
      params: { username: trimmedUsername },
    });

    const matched = users.find(
      (user) => user.username === trimmedUsername && user.password === password,
    );

    if (!matched) {
      throw new ApiError({
        message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
        status: 401,
      });
    }

    return toPublicUser(matched);
  },

  async register({ username, password }: RegisterInput): Promise<PublicUser> {
    const trimmedUsername = username.trim();
    const existing = await apiRequest<User[]>(USERS_ENDPOINT, {
      method: 'GET',
      params: { username: trimmedUsername },
    });

    if (existing.some((user) => user.username.toLowerCase() === trimmedUsername.toLowerCase())) {
      throw new ApiError({
        message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว',
        status: 409,
      });
    }

    // Registration always assigns the standard "user" role (never "admin").
    const newUserPayload: Omit<User, 'id'> = {
      username: trimmedUsername,
      password,
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    const created = await apiRequest<User>(USERS_ENDPOINT, {
      method: 'POST',
      body: newUserPayload,
    });

    return toPublicUser(created);
  },
};
