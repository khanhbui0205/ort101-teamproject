import { AuthPanel } from "../components/AuthPanel";
import { Navbar } from "../components/Navbar";
import { SiteFooter } from "../components/SiteFooter";
import type { AuthResponse, AuthUser } from "../types/auth";

interface AuthPageProps {
  user: AuthUser | null;
  onAuthSuccess: (auth: AuthResponse) => void;
  onLogout: () => void;
  onNavigate: (path: string) => void;
}

export function AuthPage({ user, onAuthSuccess, onLogout, onNavigate }: AuthPageProps) {
  return (
    <div className="page-shell">
      <header className="hero-section hero-compact">
        <div className="hero-inner">
          <Navbar
            currentPath="/auth"
            user={user}
            onNavigate={onNavigate}
            onLogout={onLogout}
          />
          <div className="hero-content">
            <h1>Student Account</h1>
            <div className="hero-breadcrumb" aria-label="Breadcrumb">
              <span>CAMPUSHUB</span>
              <span className="hero-breadcrumb-sep">&rsaquo;</span>
              <span>SIGN IN</span>
            </div>
            <p className="subtitle">
              Sign in or create your campus account to book event tickets and publish club activities.
            </p>
          </div>
        </div>
      </header>

      <main className="content-sheet">
        <div className="container narrow-container">
          <AuthPanel
            user={user}
            onAuthSuccess={(auth) => {
              onAuthSuccess(auth);
              onNavigate("/");
            }}
            onLogout={onLogout}
          />
        </div>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}

