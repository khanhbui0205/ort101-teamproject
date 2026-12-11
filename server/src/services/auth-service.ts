import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma";
import { AppError } from "../errors";

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  createdAt?: Date;
}

export interface AuthResult {
  token: string;
  user: AuthUser;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable must be set in production");
  }
  return "local-dev-secret-change-me";
}

function signToken(user: AuthUser): string {
  return jwt.sign({ sub: user.id, email: user.email, name: user.name }, getJwtSecret(), {
    algorithm: "HS256",
    expiresIn: "7d",
  });
}

export function verifyAuthToken(token: string): AuthUser {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    }) as unknown as {
      sub: number;
      email: string;
      name: string;
    };
    if (!decoded || typeof decoded.sub !== "number" || typeof decoded.email !== "string") {
      throw new AppError(401, "Invalid authentication token");
    }
    return {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
    };
  } catch {
    throw new AppError(401, "Authentication required");
  }
}

export async function registerUser(input: { name: string; email: string; password: string }): Promise<AuthResult> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new AppError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(input.password, 10);
  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
    },
    select: {
      id: true,
      email: true,
      name: true,
    },
  });

  return {
    token: signToken(user),
    user,
  };
}

export async function loginUser(input: { email: string; password: string }): Promise<AuthResult> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const matches = await bcrypt.compare(input.password, user.passwordHash);
  if (!matches) {
    throw new AppError(401, "Invalid email or password");
  }

  const safeUser: AuthUser = { id: user.id, email: user.email, name: user.name };
  return {
    token: signToken(safeUser),
    user: safeUser,
  };
}

export async function getUserProfile(userId: number): Promise<AuthUser> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true },
  });
  if (!user) {
    throw new AppError(401, "Authentication required");
  }
  return user;
}

export async function updateUserProfile(
  userId: number,
  input: { name: string; email: string }
): Promise<AuthUser> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing && existing.id !== userId) {
    throw new AppError(409, "Email is already in use by another account");
  }

  return prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name.trim(),
      email: normalizedEmail,
    },
    select: { id: true, email: true, name: true, createdAt: true },
  });
}

export async function changeUserPassword(
  userId: number,
  input: { currentPassword: string; newPassword: string }
): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError(401, "Authentication required");
  }

  const matches = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!matches) {
    throw new AppError(400, "Current password is incorrect");
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
}

