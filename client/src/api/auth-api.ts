import { API_BASE_URL } from "./base";
import type { AuthResponse, AuthUser } from "../types/auth";

async function handleAuthResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function register(input: { name: string; email: string; password: string }): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleAuthResponse<AuthResponse>(res);
}

export async function login(input: { email: string; password: string }): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return handleAuthResponse<AuthResponse>(res);
}

export async function fetchMe(token: string): Promise<{ user: AuthUser }> {
  const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return handleAuthResponse<{ user: AuthUser }>(res);
}

export async function updateProfile(
  input: { name: string; email: string },
  token: string
): Promise<{ user: AuthUser }> {
  const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });
  return handleAuthResponse<{ user: AuthUser }>(res);
}

export async function changePassword(
  input: { currentPassword: string; newPassword: string },
  token: string
): Promise<{ message: string }> {
  const res = await fetch(`${API_BASE_URL}/api/auth/password`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
  });
  return handleAuthResponse<{ message: string }>(res);
}

