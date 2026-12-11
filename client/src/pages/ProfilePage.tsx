import { FormEvent, useEffect, useState } from "react";
import * as authApi from "../api/auth-api";
import { Navbar } from "../components/Navbar";
import { SiteFooter } from "../components/SiteFooter";
import type { AuthUser } from "../types/auth";

interface ProfilePageProps {
  token: string | null;
  user: AuthUser | null;
  onUserUpdated: (user: AuthUser) => void;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function ProfilePage({
  token,
  user,
  onUserUpdated,
  onNavigate,
  onLogout,
}: ProfilePageProps) {
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  async function handleProfileSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setProfileError(null);
    setProfileMessage(null);
    setProfileSaving(true);
    try {
      const res = await authApi.updateProfile({ name, email }, token);
      onUserUpdated(res.user);
      setProfileMessage("Personal information updated successfully.");
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : "Failed to update profile");
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setPasswordError(null);
    setPasswordMessage(null);

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setPasswordSaving(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword }, token);
      setPasswordMessage(res.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : "Failed to change password");
    } finally {
      setPasswordSaving(false);
    }
  }

  return (
    <div className="page-shell">
      <header className="hero-section hero-compact">
        <div className="hero-inner">
          <Navbar
            currentPath="/profile"
            user={user}
            onNavigate={onNavigate}
            onLogout={onLogout}
          />
          <div className="hero-content">
            <h1>Account &amp; Profile</h1>
            <div className="hero-breadcrumb" aria-label="Breadcrumb">
              <span>CAMPUSHUB</span>
              <span className="hero-breadcrumb-sep">&rsaquo;</span>
              <span>PROFILE</span>
            </div>
            <p className="subtitle">
              View your student profile, update personal details, and keep your password secure.
            </p>
          </div>
        </div>
      </header>

      <main className="content-sheet">
        <div className="container">
          {!user ? (
            <div className="empty-state">
              <p>Sign in to view and manage your personal profile.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate("/auth")}
              >
                Sign In
              </button>
            </div>
          ) : (
            <div className="profile-layout">
              {/* Personal Info Summary Card */}
              <section className="card profile-summary-card" aria-label="Personal information summary">
                <div className="profile-avatar-lg" aria-hidden="true">
                  {getInitials(user.name)}
                </div>
                <h2>{user.name}</h2>
                <p className="meta" style={{ justifyContent: "center" }}>
                  {user.email}
                </p>
                {user.createdAt && (
                  <p className="profile-member-since">
                    Member since {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                )}
                <div className="profile-quick-links">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigate("/tickets")}
                  >
                    View My Tickets
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigate("/create")}
                  >
                    Create Event
                  </button>
                </div>
              </section>

              {/* Right Column: Update Profile + Change Password */}
              <div className="profile-forms-col">
                <form className="card" onSubmit={handleProfileSubmit}>
                  <h2>Personal Information</h2>
                  <p className="auth-panel-desc" style={{ marginBottom: "1rem" }}>
                    Update your display name and campus email address.
                  </p>

                  {profileError && (
                    <p className="error-banner" role="alert">
                      {profileError}
                    </p>
                  )}
                  {profileMessage && (
                    <p className="success-banner" role="status">
                      {profileMessage}
                    </p>
                  )}

                  <div className="profile-form-grid">
                    <div className="field">
                      <label htmlFor="profile-name">Full Name</label>
                      <input
                        id="profile-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="profile-email">Email</label>
                      <input
                        id="profile-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={profileSaving}>
                      {profileSaving ? "Saving..." : "Save Profile"}
                    </button>
                  </div>
                </form>

                <form className="card" onSubmit={handlePasswordSubmit}>
                  <h2>Change Password</h2>
                  <p className="auth-panel-desc" style={{ marginBottom: "1rem" }}>
                    Choose a strong password of at least 6 characters.
                  </p>

                  {passwordError && (
                    <p className="error-banner" role="alert">
                      {passwordError}
                    </p>
                  )}
                  {passwordMessage && (
                    <p className="success-banner" role="status">
                      {passwordMessage}
                    </p>
                  )}

                  <div className="profile-form-grid">
                    <div className="field field-full">
                      <label htmlFor="current-password">Current Password</label>
                      <input
                        id="current-password"
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="new-password">New Password</label>
                      <input
                        id="new-password"
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="confirm-password">Confirm New Password</label>
                      <input
                        id="confirm-password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={passwordSaving}>
                      {passwordSaving ? "Updating..." : "Update Password"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}

