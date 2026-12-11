import { FormEvent, useState } from "react";
import * as authApi from "../api/auth-api";
import type { AuthResponse, AuthUser } from "../types/auth";

interface AuthPanelProps {
  user: AuthUser | null;
  onAuthSuccess: (auth: AuthResponse) => void;
  onLogout: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AuthPanel({ user, onAuthSuccess, onLogout }: AuthPanelProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return (
      <div className="auth-status">
        <span className="user-avatar-chip">
          <span className="user-avatar" aria-hidden="true">
            {getInitials(user.name)}
          </span>
          <span className="user-signed-text">
            Signed in as <strong>{user.name}</strong> ({user.email})
          </span>
        </span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
          Sign Out
        </button>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result =
        mode === "register"
          ? await authApi.register({ name, email, password })
          : await authApi.login({ email, password });
      onAuthSuccess(result);
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="auth-section" className="card auth-panel" aria-label="Account authentication">
      <div className="auth-panel-header">
        <div>
          <h2 className="auth-panel-title">
            {mode === "register" ? "Join the Campus Community" : "Welcome Back, Student"}
          </h2>
          <p className="auth-panel-desc">
            Sign in or create an account to RSVP for events and publish club activities.
          </p>
        </div>

        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={`btn ${mode === "login" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => {
              setMode("login");
              setError(null);
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={`btn ${mode === "register" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => {
              setMode("register");
              setError(null);
            }}
          >
            Sign Up
          </button>
        </div>
      </div>

      {error && (
        <p className="error-banner" role="alert">
          {error}
        </p>
      )}

      <form className="auth-form-grid" onSubmit={handleSubmit}>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="auth-name">Full Name</label>
            <input
              id="auth-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Minh Anh"
              required
            />
          </div>
        )}
        <div className="field">
          <label htmlFor="auth-email">Email</label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@campus.edu"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="auth-password">Password</label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            required
          />
        </div>
        <div className="auth-submit">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Please wait..." : mode === "register" ? "Create Account" : "Sign In"}
          </button>
        </div>
      </form>
    </section>
  );
}
