import bcrypt from 'bcryptjs'
import { findUserByEmail, findUserByUsername, createUser, findUserById } from '@/api/repositories/userRepository.js'
import { generateToken } from '@/api/middleware/auth.js'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '@/shared/types.js'

export class AuthError extends Error {
  statusCode: number

  constructor(message: string, statusCode: number = 400) {
    super(message)
    this.statusCode = statusCode
  }
}

export async function register(data: RegisterRequest): Promise<AuthResponse> {
  if (!data.username || !data.email || !data.password) {
    throw new AuthError('请填写完整的注册信息')
  }

  if (data.password.length < 6) {
    throw new AuthError('密码长度至少为6位')
  }

  const existingEmail = findUserByEmail(data.email)
  if (existingEmail) {
    throw new AuthError('该邮箱已被注册')
  }

  const existingUsername = findUserByUsername(data.username)
  if (existingUsername) {
    throw new AuthError('该用户名已被使用')
  }

  const passwordHash = await bcrypt.hash(data.password, 10)

  const user = createUser({
    username: data.username,
    email: data.email,
    password: data.password,
    password_hash: passwordHash,
    phone: data.phone,
  })

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
  })

  return {
    token,
    user,
  }
}

export async function login(data: LoginRequest): Promise<AuthResponse> {
  if (!data.email || !data.password) {
    throw new AuthError('请填写邮箱和密码')
  }

  const user = findUserByEmail(data.email)
  if (!user) {
    throw new AuthError('邮箱或密码错误', 401)
  }

  const isValid = await bcrypt.compare(data.password, user.password_hash)
  if (!isValid) {
    throw new AuthError('邮箱或密码错误', 401)
  }

  const token = generateToken({
    id: user.id,
    email: user.email,
    role: user.role,
  })

  const userWithoutPassword: Omit<User, 'password_hash'> = {
    id: user.id,
    username: user.username,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    role: user.role,
    credit_score: user.credit_score,
    created_at: user.created_at,
    updated_at: user.updated_at,
  }

  return {
    token,
    user: userWithoutPassword,
  }
}

export function getCurrentUser(userId: number): Omit<User, 'password_hash'> | undefined {
  return findUserById(userId)
}
