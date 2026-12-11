import type { AuthUser } from "../types/auth";

export type AppRoute =
  | "/"
  | "/create"
  | "/tickets"
  | "/profile"
  | "/auth"
  | `/events/${number}`
  | `/events/${number}/edit`;

interface NavbarProps {
  currentPath: string;
  user: AuthUser | null;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Navbar({ currentPath, user, onNavigate, onLogout }: NavbarProps) {
  const isEventsActive = currentPath === "/" || currentPath.startsWith("/events/");
  const isCreateActive = currentPath === "/create" || currentPath.endsWith("/edit");
  const isTicketsActive = currentPath === "/tickets";
  const isProfileActive = currentPath === "/profile";

  return (
    <nav className="floating-navbar" aria-label="Primary navigation">
      <a
        href="/"
        className="brand-mark"
        onClick={(e) => {
          e.preventDefault();
          onNavigate("/");
        }}
      >
        <span className="brand-logo-icon" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
        </span>
        <span>CampusHub</span>
      </a>

      <ul className="nav-links">
        <li>
          <a
            href="/"
            className={`nav-link-btn${isEventsActive && !isCreateActive ? " active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/");
            }}
          >
            Events
          </a>
        </li>
        <li>
          <a
            href="/create"
            className={`nav-link-btn${isCreateActive ? " active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/create");
            }}
          >
            Create Event
          </a>
        </li>
        <li>
          <a
            href="/tickets"
            className={`nav-link-btn${isTicketsActive ? " active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/tickets");
            }}
          >
            My Tickets
          </a>
        </li>
        <li>
          <a
            href="/profile"
            className={`nav-link-btn${isProfileActive ? " active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate("/profile");
            }}
          >
            Profile
          </a>
        </li>
      </ul>

      <div className="nav-actions">
        {user ? (
          <div className="auth-status">
            <button
              type="button"
              className="user-avatar-chip user-avatar-btn"
              onClick={() => onNavigate("/profile")}
              title="View your profile"
            >
              <span className="user-avatar" aria-hidden="true">
                {getInitials(user.name)}
              </span>
              <span className="user-signed-text">
                <strong>{user.name}</strong>
              </span>
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
              Sign Out
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="nav-cta-pill"
            onClick={() => onNavigate("/auth")}
          >
            <span>Sign In</span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M7 7h10v10" />
            </svg>
          </button>
        )}
      </div>
    </nav>
  );
}

